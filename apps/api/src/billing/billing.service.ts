import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  computeApiTokenCostCop,
  computeSaleEconomics,
  parsePlanApiCosts,
  toPublicProviderKeys,
  type BillingRates,
  BILLING_CONFIG_KEYS,
  DEFAULT_BILLING_RATES,
  resolveEffectiveFxRate,
} from '@piel360/shared';
import { EncryptionService } from '../common/encryption.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  copToWompiCents,
  WompiPayoutsClient,
  type WompiPayoutCredentials,
} from './wompi-payouts.client';
import { INVOICE_INCLUDE, serializeInvoice } from './invoice-serializer';

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function normalizeLegalIdType(value: string | null | undefined): string {
  const v = (value ?? 'NIT').trim().toUpperCase();
  if (v === 'CC' || v === 'NIT' || v === 'CE') return v;
  if (v === 'CEDULA' || v === 'CÉDULA') return 'CC';
  return 'NIT';
}

export type RecordSubscriptionSaleInput = {
  subscriptionId: bigint;
  userId: bigint;
  planId: bigint;
  planPrice: Prisma.Decimal | number;
  wompiTransactionId: string | null;
  /** % fee de la pasarela; si null se lee de GatewayConfig activa. */
  gatewayFeePercent?: number | null;
};

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
  ) {}

  async getBillingRates(): Promise<BillingRates> {
    const keys = Object.values(BILLING_CONFIG_KEYS);
    const rows = await this.prisma.appConfig.findMany({
      where: { key: { in: [...keys] } },
    });
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const num = (key: string, fallback: number) => {
      const raw = map.get(key);
      const n = raw != null && raw !== '' ? Number(raw) : NaN;
      return Number.isFinite(n) ? n : fallback;
    };
    const usdMarket = Math.max(
      0,
      num(BILLING_CONFIG_KEYS.usdToCop, DEFAULT_BILLING_RATES.usdMarket),
    );
    const eurMarket = Math.max(
      0,
      num(BILLING_CONFIG_KEYS.eurToCop, DEFAULT_BILLING_RATES.eurMarket),
    );
    const usdBalance = num(BILLING_CONFIG_KEYS.usdToCopBalance, 0);
    const eurBalance = num(BILLING_CONFIG_KEYS.eurToCopBalance, 0);
    const fxUpdatedAt = map.get(BILLING_CONFIG_KEYS.fxRatesUpdatedAt) || null;

    return {
      usdMarket,
      eurMarket,
      usdBalance,
      eurBalance,
      usdToCop: resolveEffectiveFxRate(usdMarket, usdBalance),
      eurToCop: resolveEffectiveFxRate(eurMarket, eurBalance),
      usdtToCop: usdMarket,
      ivaPercentDefault: Math.max(
        0,
        num(
          BILLING_CONFIG_KEYS.ivaPercentDefault,
          DEFAULT_BILLING_RATES.ivaPercentDefault,
        ),
      ),
      fxUpdatedAt: fxUpdatedAt && fxUpdatedAt.length > 0 ? fxUpdatedAt : null,
    };
  }

  /**
   * Crea factura interna al activar una suscripción pagada.
   * Wompi % sobre cobro cliente (con IVA si aplica); el IVA no es ingreso
   * (base − Wompi − gasto op.% − tokens = base comisión); si hay referido
   * aliado, comisión = base × % aliado; resto → plataforma.
   */
  async recordSubscriptionSale(input: RecordSubscriptionSaleInput) {
    const existing = await this.prisma.subscriptionInvoice.findUnique({
      where: { subscriptionId: input.subscriptionId },
    });
    if (existing) {
      // Factura ya creada como «venta común» pero el comprador sí es referido:
      // completa comisión aliada sin recalcular bruto/fees (snapshot intacto).
      if (!existing.isReferredSale) {
        const patched = await this.backfillAlliedCommissionOnInvoice(
          existing,
          input.userId,
        );
        if (patched) return patched;
      }
      return existing;
    }

    const plan = await this.prisma.plan.findUnique({
      where: { id: input.planId },
      select: { price: true, ivaEnabled: true, apiCosts: true },
    });
    const planPrice = roundMoney(Number(plan?.price ?? input.planPrice));

    const gateway = await this.prisma.gatewayConfig.findFirst({
      where: { isActive: true },
      orderBy: { id: 'desc' },
    });

    let feePercent = input.gatewayFeePercent;
    if (feePercent == null) {
      feePercent =
        gateway?.feePercent != null ? Number(gateway.feePercent) : 2.65;
    }
    const feeFixed =
      gateway?.feeFixed != null ? Number(gateway.feeFixed) : 700;
    const feeIvaPercent =
      gateway?.feeIvaPercent != null ? Number(gateway.feeIvaPercent) : 19;

    const rates = await this.getBillingRates();
    // La columna guarda los slugs internos; `parsePlanApiCosts` ya habla el
    // publico, que es el unico que sale al navegador.
    const apiCosts = parsePlanApiCosts(
      toPublicProviderKeys(plan?.apiCosts as Record<string, unknown> | null),
    );
    const apiTokenCostCop = computeApiTokenCostCop(apiCosts, rates);

    const { org, alliedPercent } = await this.resolveAlliedReferral(
      input.userId,
    );

    const economics = computeSaleEconomics({
      planPrice,
      ivaEnabled: Boolean(plan?.ivaEnabled),
      ivaPercent: rates.ivaPercentDefault,
      gatewayFeePercent: Number(feePercent),
      gatewayFeeFixed: feeFixed,
      gatewayFeeIvaPercent: feeIvaPercent,
      operationalCostPercent:
        gateway?.operationalCostPercent != null
          ? Number(gateway.operationalCostPercent)
          : 0,
      operationalCostFixed:
        gateway?.operationalCostFixed != null
          ? Number(gateway.operationalCostFixed)
          : 0,
      apiTokenCostCop,
      alliedCommissionPercent: alliedPercent,
    });

    return this.prisma.subscriptionInvoice.create({
      data: {
        subscriptionId: input.subscriptionId,
        userId: input.userId,
        planId: input.planId,
        organizationId: economics.isReferredSale ? org!.id : null,
        planBaseAmount: new Prisma.Decimal(economics.planBaseAmount),
        ivaPercent: new Prisma.Decimal(economics.ivaPercent),
        ivaAmount: new Prisma.Decimal(economics.ivaAmount),
        grossAmount: new Prisma.Decimal(economics.grossAmount),
        gatewayFeePercent: new Prisma.Decimal(economics.gatewayFeePercent),
        gatewayFeeAmount: new Prisma.Decimal(economics.gatewayFeeAmount),
        netAfterGateway: new Prisma.Decimal(economics.netAfterGateway),
        operationalCostPercent: new Prisma.Decimal(
          economics.operationalCostPercent,
        ),
        operationalCostAmount: new Prisma.Decimal(
          economics.operationalCostAmount,
        ),
        apiTokenCostAmount: new Prisma.Decimal(economics.apiTokenCostAmount),
        usdRateSnapshot: new Prisma.Decimal(rates.usdToCop),
        eurRateSnapshot: new Prisma.Decimal(rates.eurToCop),
        commissionBaseAmount: new Prisma.Decimal(
          economics.commissionBaseAmount,
        ),
        isReferredSale: economics.isReferredSale,
        alliedCommissionPercent: economics.isReferredSale
          ? new Prisma.Decimal(economics.alliedCommissionPercent as number)
          : null,
        alliedCommissionAmount: new Prisma.Decimal(
          economics.alliedCommissionAmount,
        ),
        platformNetAmount: new Prisma.Decimal(economics.platformNetAmount),
        currency: 'COP',
        wompiTransactionId: input.wompiTransactionId,
        alliedPayoutStatus: economics.isReferredSale ? 'pending' : 'none',
      },
    });
  }

  /** Referido de empresa aliada del comprador (si existe). */
  private async resolveAlliedReferral(userId: bigint) {
    const referral = await this.prisma.referral.findFirst({
      where: {
        referredUserId: userId,
        organization: { type: 'empresa_aliada' },
      },
      include: {
        organization: {
          select: {
            id: true,
            referralCommissionPercent: true,
            type: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
    const org = referral?.organization ?? null;
    const alliedPercent =
      org?.referralCommissionPercent != null
        ? Number(org.referralCommissionPercent)
        : null;
    return { org, alliedPercent };
  }

  /**
   * Corrige facturas que se grabaron sin comisión porque la aliada aún no
   * tenía % configurado (o el % se cargó después del pago).
   */
  async backfillAlliedCommissionOnInvoice(
    invoice: {
      id: bigint;
      isReferredSale: boolean;
      commissionBaseAmount: Prisma.Decimal;
      alliedPayoutStatus: string;
    },
    userId: bigint,
  ) {
    if (invoice.isReferredSale) return null;
    const { org, alliedPercent } = await this.resolveAlliedReferral(userId);
    if (!org || alliedPercent == null || alliedPercent <= 0) return null;

    const base = roundMoney(Number(invoice.commissionBaseAmount));
    const alliedCommissionAmount = roundMoney((base * alliedPercent) / 100);
    const platformNetAmount = roundMoney(base - alliedCommissionAmount);

    this.logger.log(
      `Backfill comisión aliada factura ${invoice.id}: ${alliedPercent}% → ${alliedCommissionAmount}`,
    );

    return this.prisma.subscriptionInvoice.update({
      where: { id: invoice.id },
      data: {
        organizationId: org.id,
        isReferredSale: true,
        alliedCommissionPercent: new Prisma.Decimal(alliedPercent),
        alliedCommissionAmount: new Prisma.Decimal(alliedCommissionAmount),
        platformNetAmount: new Prisma.Decimal(platformNetAmount),
        alliedPayoutStatus:
          invoice.alliedPayoutStatus === 'none'
            ? 'pending'
            : invoice.alliedPayoutStatus,
      },
    });
  }

  /** Rellena % por defecto en aliadas y liquida facturas «venta común» con referido. */
  async repairMissingAlliedCommissions(): Promise<{
    orgsUpdated: number;
    invoicesUpdated: number;
  }> {
    const orgs = await this.prisma.organization.updateMany({
      where: {
        type: 'empresa_aliada',
        referralCommissionPercent: null,
      },
      data: { referralCommissionPercent: new Prisma.Decimal(10) },
    });

    const candidates = await this.prisma.subscriptionInvoice.findMany({
      where: { isReferredSale: false },
      select: {
        id: true,
        userId: true,
        isReferredSale: true,
        commissionBaseAmount: true,
        alliedPayoutStatus: true,
      },
    });

    let invoicesUpdated = 0;
    for (const inv of candidates) {
      const patched = await this.backfillAlliedCommissionOnInvoice(
        inv,
        inv.userId,
      );
      if (patched) invoicesUpdated += 1;
    }

    return { orgsUpdated: orgs.count, invoicesUpdated };
  }

  async listInvoices() {
    const invoices = await this.prisma.subscriptionInvoice.findMany({
      include: INVOICE_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return invoices.map(serializeInvoice);
  }

  async getAlliedBalances() {
    const orgs = await this.prisma.organization.findMany({
      where: { type: 'empresa_aliada' },
      orderBy: { name: 'asc' },
    });

    const pending = await this.prisma.subscriptionInvoice.groupBy({
      by: ['organizationId'],
      where: {
        organizationId: { not: null },
        alliedPayoutStatus: { in: ['pending', 'processing'] },
      },
      _sum: { alliedCommissionAmount: true },
      _count: { id: true },
    });
    const dispersed = await this.prisma.subscriptionInvoice.groupBy({
      by: ['organizationId'],
      where: {
        organizationId: { not: null },
        alliedPayoutStatus: 'dispersed',
      },
      _sum: { alliedCommissionAmount: true },
      _count: { id: true },
    });

    const pendingMap = new Map(
      pending.map((p) => [
        p.organizationId!.toString(),
        {
          amount: Number(p._sum.alliedCommissionAmount ?? 0),
          count: p._count.id,
        },
      ]),
    );
    const dispersedMap = new Map(
      dispersed.map((p) => [
        p.organizationId!.toString(),
        {
          amount: Number(p._sum.alliedCommissionAmount ?? 0),
          count: p._count.id,
        },
      ]),
    );

    return orgs.map((org) => {
      const id = org.id.toString();
      const pend = pendingMap.get(id) ?? { amount: 0, count: 0 };
      const disp = dispersedMap.get(id) ?? { amount: 0, count: 0 };
      return {
        id,
        name: org.name,
        bankName: org.bankName,
        bankId: org.bankId,
        bankAccountType: org.bankAccountType,
        bankAccountNumber: org.bankAccountNumber,
        referralCommissionPercent:
          org.referralCommissionPercent != null
            ? Number(org.referralCommissionPercent)
            : null,
        earnedPending: roundMoney(pend.amount),
        earnedDispersed: roundMoney(disp.amount),
        earnedTotal: roundMoney(pend.amount + disp.amount),
        pendingInvoiceCount: pend.count,
        dispersedInvoiceCount: disp.count,
        canDisperse: this.orgReadyForPayout(org) && pend.count > 0,
        payoutReady: this.orgReadyForPayout(org),
      };
    });
  }

  async listWompiPayoutBanks() {
    const client = await this.getPayoutsClient();
    return client.listBanks();
  }

  /** Igual que listWompiPayoutBanks pero sin lanzar si payouts no está configurado. */
  async listWompiPayoutBanksSafe() {
    try {
      return await this.listWompiPayoutBanks();
    } catch (err) {
      this.logger.warn(
        `Catálogo Wompi banks no disponible: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      return [];
    }
  }

  async disperseAlliedCommissions(
    organizationId: string,
    adminUserId: string | null,
    triggeredBy: 'manual' | 'cron' = 'manual',
  ) {
    const org = await this.prisma.organization.findUnique({
      where: { id: BigInt(organizationId) },
      include: {
        owner: { select: { email: true, name: true } },
      },
    });
    if (!org || org.type !== 'empresa_aliada') {
      throw new NotFoundException('Empresa aliada no encontrada');
    }
    this.assertOrgReadyForPayout(org);

    const pending = await this.prisma.subscriptionInvoice.findMany({
      where: {
        organizationId: org.id,
        alliedPayoutStatus: 'pending',
      },
    });
    if (pending.length === 0) {
      return {
        organizationId: org.id.toString(),
        dispersedCount: 0,
        dispersedAmount: 0,
        status: 'noop',
        bankName: org.bankName,
        bankAccountNumber: org.bankAccountNumber,
      };
    }

    const amount = roundMoney(
      pending.reduce((sum, inv) => sum + Number(inv.alliedCommissionAmount), 0),
    );
    if (amount <= 0) {
      throw new BadRequestException('El monto a dispersar debe ser mayor a 0');
    }

    const reference = `ALI-${org.id}-${Date.now()}`;
    const beneficiaryName = org.payoutBeneficiaryName!.trim();
    const beneficiaryEmail = org.payoutBeneficiaryEmail!.trim();
    const legalIdType = normalizeLegalIdType(org.payoutLegalIdType);
    const legalId = (org.payoutLegalId ?? '').replace(/\D/g, '');
    if (!legalId) {
      throw new BadRequestException(
        'La empresa aliada necesita documento del beneficiario (NIT/CC) en la cuenta de dispersión.',
      );
    }

    const batch = await this.prisma.alliedPayoutBatch.create({
      data: {
        organizationId: org.id,
        reference,
        status: 'submitted',
        totalAmount: new Prisma.Decimal(amount),
        triggeredBy,
        adminUserId: adminUserId ? BigInt(adminUserId) : null,
      },
    });

    await this.prisma.subscriptionInvoice.updateMany({
      where: { id: { in: pending.map((p) => p.id) } },
      data: {
        alliedPayoutStatus: 'processing',
        alliedPayoutBatchId: batch.id,
      },
    });

    try {
      const client = await this.getPayoutsClient();
      const accountType =
        org.bankAccountType === 'CORRIENTE' ? 'CORRIENTE' : 'AHORROS';
      const wompi = await client.createPayoutBatch({
        reference,
        paymentType: 'PROVIDERS',
        transactionStatus:
          (await this.getActiveGatewayEnvironment()) === 'sandbox'
            ? 'APPROVED'
            : undefined,
        transactions: [
          {
            legalIdType,
            legalId,
            bankId: org.bankId!,
            accountType,
            accountNumber: org.bankAccountNumber!.replace(/\D/g, ''),
            name: beneficiaryName,
            email: beneficiaryEmail,
            amount: copToWompiCents(amount),
            reference: `${reference}-TX`,
          },
        ],
      });

      const wompiStatus = (wompi.status ?? 'PENDING').toUpperCase();
      const finalized = this.mapWompiBatchStatus(wompiStatus);

      await this.prisma.alliedPayoutBatch.update({
        where: { id: batch.id },
        data: {
          wompiPayoutId: wompi.id ?? null,
          status: finalized.batchStatus,
        },
      });

      if (finalized.invoiceStatus === 'dispersed') {
        const now = new Date();
        await this.prisma.subscriptionInvoice.updateMany({
          where: { alliedPayoutBatchId: batch.id },
          data: {
            alliedPayoutStatus: 'dispersed',
            alliedDispersedAt: now,
            alliedDispersedByUserId: adminUserId ? BigInt(adminUserId) : null,
          },
        });
      } else if (finalized.invoiceStatus === 'pending') {
        await this.prisma.subscriptionInvoice.updateMany({
          where: { alliedPayoutBatchId: batch.id },
          data: {
            alliedPayoutStatus: 'pending',
            alliedPayoutBatchId: null,
          },
        });
      }

      this.logger.log(
        `Dispersión Wompi org=${org.id} batch=${batch.id} status=${finalized.batchStatus} amount=${amount}`,
      );

      return {
        organizationId: org.id.toString(),
        organizationName: org.name,
        batchId: batch.id.toString(),
        wompiPayoutId: wompi.id ?? null,
        reference,
        dispersedCount: pending.length,
        dispersedAmount: amount,
        status: finalized.batchStatus,
        bankName: org.bankName,
        bankAccountNumber: org.bankAccountNumber,
        dispersedAt:
          finalized.invoiceStatus === 'dispersed'
            ? new Date().toISOString()
            : null,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await this.prisma.alliedPayoutBatch.update({
        where: { id: batch.id },
        data: { status: 'failed', errorMessage: message.slice(0, 2000) },
      });
      await this.prisma.subscriptionInvoice.updateMany({
        where: { alliedPayoutBatchId: batch.id },
        data: {
          alliedPayoutStatus: 'pending',
          alliedPayoutBatchId: null,
        },
      });
      this.logger.error(`Fallo dispersión Wompi org=${org.id}: ${message}`);
      throw new BadRequestException(
        `No se pudo crear el lote de pago en Wompi: ${message}`,
      );
    }
  }

  /** Cron / disperse-all: un solo lote Wompi con N transacciones (una por aliada). */
  async disperseAllPendingCommissions(
    triggeredBy: 'cron' | 'manual' = 'cron',
    adminUserId: string | null = null,
  ) {
    const orgs = await this.prisma.organization.findMany({
      where: { type: 'empresa_aliada' },
      include: {
        owner: { select: { email: true, name: true } },
      },
      orderBy: { id: 'asc' },
    });

    type ReadyOrg = {
      org: (typeof orgs)[number];
      pending: Array<{ id: bigint; alliedCommissionAmount: Prisma.Decimal }>;
      amount: number;
      legalId: string;
      legalIdType: string;
      beneficiaryName: string;
      beneficiaryEmail: string;
    };

    const ready: ReadyOrg[] = [];
    const skipped: Array<Record<string, unknown>> = [];

    for (const org of orgs) {
      if (!this.orgReadyForPayout(org)) {
        const pendingCount = await this.prisma.subscriptionInvoice.count({
          where: { organizationId: org.id, alliedPayoutStatus: 'pending' },
        });
        if (pendingCount > 0) {
          skipped.push({
            organizationId: org.id.toString(),
            name: org.name,
            reason: 'datos_bancarios_incompletos',
            pendingInvoiceCount: pendingCount,
          });
        }
        continue;
      }

      const legalId = (org.payoutLegalId ?? '').replace(/\D/g, '');
      if (!legalId) {
        skipped.push({
          organizationId: org.id.toString(),
          name: org.name,
          reason: 'sin_documento_beneficiario',
        });
        continue;
      }

      const pending = await this.prisma.subscriptionInvoice.findMany({
        where: { organizationId: org.id, alliedPayoutStatus: 'pending' },
      });
      if (pending.length === 0) continue;

      const amount = roundMoney(
        pending.reduce(
          (sum, inv) => sum + Number(inv.alliedCommissionAmount),
          0,
        ),
      );
      if (amount <= 0) continue;

      ready.push({
        org,
        pending,
        amount,
        legalId,
        legalIdType: normalizeLegalIdType(org.payoutLegalIdType),
        beneficiaryName: org.payoutBeneficiaryName!.trim(),
        beneficiaryEmail: org.payoutBeneficiaryEmail!.trim(),
      });
    }

    if (ready.length === 0) {
      return {
        processed: 0,
        beneficiaryCount: 0,
        totalAmount: 0,
        wompiPayoutId: null,
        reference: null,
        results: [],
        skipped,
      };
    }

    const reference = `ALI-MULTI-${Date.now()}`;
    const totalAmount = roundMoney(
      ready.reduce((sum, row) => sum + row.amount, 0),
    );

    const localBatches: Array<{
      batchId: bigint;
      organizationId: bigint;
      invoiceIds: bigint[];
      amount: number;
    }> = [];

    for (const row of ready) {
      const batch = await this.prisma.alliedPayoutBatch.create({
        data: {
          organizationId: row.org.id,
          reference: `${reference}-ORG${row.org.id}`,
          status: 'submitted',
          totalAmount: new Prisma.Decimal(row.amount),
          triggeredBy,
          adminUserId: adminUserId ? BigInt(adminUserId) : null,
        },
      });
      await this.prisma.subscriptionInvoice.updateMany({
        where: { id: { in: row.pending.map((p) => p.id) } },
        data: {
          alliedPayoutStatus: 'processing',
          alliedPayoutBatchId: batch.id,
        },
      });
      localBatches.push({
        batchId: batch.id,
        organizationId: row.org.id,
        invoiceIds: row.pending.map((p) => p.id),
        amount: row.amount,
      });
    }

    try {
      const client = await this.getPayoutsClient();
      const wompi = await client.createPayoutBatch({
        reference,
        paymentType: 'PROVIDERS',
        transactionStatus:
          (await this.getActiveGatewayEnvironment()) === 'sandbox'
            ? 'APPROVED'
            : undefined,
        transactions: ready.map((row, index) => ({
          legalIdType: row.legalIdType,
          legalId: row.legalId,
          bankId: row.org.bankId!,
          accountType:
            row.org.bankAccountType === 'CORRIENTE' ? 'CORRIENTE' : 'AHORROS',
          accountNumber: row.org.bankAccountNumber!.replace(/\D/g, ''),
          name: row.beneficiaryName,
          email: row.beneficiaryEmail,
          amount: copToWompiCents(row.amount),
          reference: `${reference}-TX${index + 1}-ORG${row.org.id}`,
        })),
      });

      const wompiStatus = (wompi.status ?? 'PENDING').toUpperCase();
      const finalized = this.mapWompiBatchStatus(wompiStatus);
      const now = new Date();

      for (const local of localBatches) {
        await this.prisma.alliedPayoutBatch.update({
          where: { id: local.batchId },
          data: {
            wompiPayoutId: wompi.id ?? null,
            status: finalized.batchStatus,
          },
        });

        if (finalized.invoiceStatus === 'dispersed') {
          await this.prisma.subscriptionInvoice.updateMany({
            where: { alliedPayoutBatchId: local.batchId },
            data: {
              alliedPayoutStatus: 'dispersed',
              alliedDispersedAt: now,
              alliedDispersedByUserId: adminUserId ? BigInt(adminUserId) : null,
            },
          });
        } else if (finalized.invoiceStatus === 'pending') {
          await this.prisma.subscriptionInvoice.updateMany({
            where: { alliedPayoutBatchId: local.batchId },
            data: {
              alliedPayoutStatus: 'pending',
              alliedPayoutBatchId: null,
            },
          });
        }
      }

      this.logger.log(
        `Dispersión multi Wompi: ${ready.length} aliadas, COP ${totalAmount}, status=${finalized.batchStatus}, payout=${wompi.id ?? 'n/a'}`,
      );

      return {
        processed: ready.length,
        beneficiaryCount: ready.length,
        totalAmount,
        wompiPayoutId: wompi.id ?? null,
        reference,
        status: finalized.batchStatus,
        results: ready.map((row, i) => ({
          organizationId: row.org.id.toString(),
          organizationName: row.org.name,
          batchId: localBatches[i]!.batchId.toString(),
          dispersedCount: row.pending.length,
          dispersedAmount: row.amount,
          bankName: row.org.bankName,
          bankAccountNumber: row.org.bankAccountNumber,
        })),
        skipped,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      for (const local of localBatches) {
        await this.prisma.alliedPayoutBatch.update({
          where: { id: local.batchId },
          data: { status: 'failed', errorMessage: message.slice(0, 2000) },
        });
        await this.prisma.subscriptionInvoice.updateMany({
          where: { alliedPayoutBatchId: local.batchId },
          data: {
            alliedPayoutStatus: 'pending',
            alliedPayoutBatchId: null,
          },
        });
      }
      this.logger.error(`Fallo dispersión multi Wompi: ${message}`);
      throw new BadRequestException(
        `No se pudo crear el lote multi-beneficiario en Wompi: ${message}`,
      );
    }
  }

  /** Reconcilia lotes en processing consultando Wompi. */
  async reconcileProcessingPayouts() {
    const batches = await this.prisma.alliedPayoutBatch.findMany({
      where: {
        status: {
          in: ['submitted', 'processing', 'PENDING', 'PENDING_APPROVAL'],
        },
        wompiPayoutId: { not: null },
      },
      take: 50,
      orderBy: { id: 'asc' },
    });
    if (batches.length === 0) return { updated: 0 };

    let client: WompiPayoutsClient;
    try {
      client = await this.getPayoutsClient();
    } catch {
      return { updated: 0, skipped: 'payouts_not_configured' };
    }

    let updated = 0;
    for (const batch of batches) {
      try {
        const remote = await client.getPayoutBatch(batch.wompiPayoutId!);
        const mapped = this.mapWompiBatchStatus(
          (remote.status ?? batch.status).toUpperCase(),
        );
        if (mapped.batchStatus === batch.status) continue;

        await this.prisma.alliedPayoutBatch.update({
          where: { id: batch.id },
          data: { status: mapped.batchStatus },
        });

        if (mapped.invoiceStatus === 'dispersed') {
          await this.prisma.subscriptionInvoice.updateMany({
            where: {
              alliedPayoutBatchId: batch.id,
              alliedPayoutStatus: 'processing',
            },
            data: {
              alliedPayoutStatus: 'dispersed',
              alliedDispersedAt: new Date(),
            },
          });
        } else if (mapped.invoiceStatus === 'pending') {
          await this.prisma.subscriptionInvoice.updateMany({
            where: {
              alliedPayoutBatchId: batch.id,
              alliedPayoutStatus: 'processing',
            },
            data: {
              alliedPayoutStatus: 'pending',
              alliedPayoutBatchId: null,
            },
          });
        }
        updated += 1;
      } catch (err) {
        this.logger.warn(
          `No se pudo reconciliar batch ${batch.id}: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
      }
    }
    return { updated };
  }

  private orgReadyForPayout(org: {
    bankId: string | null;
    bankAccountNumber: string | null;
    bankAccountType: string | null;
    payoutBeneficiaryName: string | null;
    payoutBeneficiaryEmail: string | null;
    payoutLegalId: string | null;
  }) {
    return Boolean(
      org.bankId?.trim() &&
      org.bankAccountNumber?.trim() &&
      org.bankAccountType?.trim() &&
      org.payoutBeneficiaryName?.trim() &&
      org.payoutBeneficiaryEmail?.trim() &&
      org.payoutLegalId?.trim(),
    );
  }

  private assertOrgReadyForPayout(org: {
    bankId: string | null;
    bankName: string | null;
    bankAccountNumber: string | null;
    bankAccountType: string | null;
    payoutBeneficiaryName: string | null;
    payoutBeneficiaryEmail: string | null;
    payoutLegalId: string | null;
  }) {
    if (!this.orgReadyForPayout(org)) {
      throw new BadRequestException(
        'Configura beneficiario (nombre, email, documento), banco Wompi, tipo y número de cuenta antes de dispersar.',
      );
    }
  }

  private mapWompiBatchStatus(status: string): {
    batchStatus: string;
    invoiceStatus: 'processing' | 'dispersed' | 'pending';
  } {
    const s = status.toUpperCase();
    if (s === 'TOTAL_PAYMENT' || s === 'APPROVED') {
      return { batchStatus: 'total_payment', invoiceStatus: 'dispersed' };
    }
    if (
      s === 'REJECTED' ||
      s === 'NOT_APPROVED' ||
      s === 'FAILED' ||
      s === 'CANCELLED' ||
      s === 'PARTIAL_PAYMENT'
    ) {
      return { batchStatus: s.toLowerCase(), invoiceStatus: 'pending' };
    }
    return { batchStatus: 'processing', invoiceStatus: 'processing' };
  }

  private async getActiveGatewayEnvironment(): Promise<
    'sandbox' | 'production'
  > {
    const gateway = await this.prisma.gatewayConfig.findFirst({
      where: { isActive: true },
      orderBy: { id: 'desc' },
    });
    return gateway?.environment === 'production' ? 'production' : 'sandbox';
  }

  private async getPayoutCredentials(): Promise<WompiPayoutCredentials> {
    const gateway = await this.prisma.gatewayConfig.findFirst({
      where: { isActive: true },
      orderBy: { id: 'desc' },
    });
    if (!gateway) {
      throw new BadRequestException(
        'No hay pasarela Wompi activa. Configúrala en Admin → Pasarelas.',
      );
    }
    if (
      !gateway.payoutApiKey ||
      !gateway.payoutUserPrincipalId ||
      !gateway.payoutAccountId
    ) {
      throw new BadRequestException(
        'Faltan credenciales de Pagos a Terceros (API key, user principal id y accountId) en la pasarela activa.',
      );
    }
    try {
      return {
        apiKey: this.encryption.decrypt(gateway.payoutApiKey),
        userPrincipalId: this.encryption.decrypt(gateway.payoutUserPrincipalId),
        accountId: gateway.payoutAccountId,
        environment:
          gateway.environment === 'production' ? 'production' : 'sandbox',
      };
    } catch {
      throw new BadRequestException(
        'No se pudieron leer las credenciales de Pagos a Terceros. Vuelve a guardarlas en Pasarelas.',
      );
    }
  }

  private async getPayoutsClient() {
    return new WompiPayoutsClient(await this.getPayoutCredentials());
  }
}
