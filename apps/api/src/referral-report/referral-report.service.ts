import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type ReferralReportRow = {
  id: string;
  organization: { id: string; name: string };
  code: string;
  professional: { name: string; email: string };
  specialty: string | null;
  planName: string | null;
  commissionPercent: number | null;
  commissionValue: number;
  /** COP ÷ tasa USD del snapshot de la factura; null si no hay tasa. */
  commissionValueUsd: number | null;
  /** Fecha de la compra; sin compras, la del registro con el código. */
  date: string;
};

const ALLIED = 'empresa_aliada';

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Referidos de las empresas aliadas: una fila por compra del profesional
 * referido (su factura guarda el plan, el % y el valor de la comisión que se
 * le paga a la aliada) y una fila sin plan para el que todavía no compra.
 */
@Injectable()
export class ReferralReportService {
  constructor(private readonly prisma: PrismaService) {}

  /** La aliada de la que es dueño el usuario; 403 si no tiene. */
  async alliedOrganizationOf(userId: string): Promise<bigint> {
    const org = await this.prisma.organization.findFirst({
      where: { ownerUserId: BigInt(userId), type: ALLIED },
      select: { id: true },
    });
    if (!org) {
      throw new ForbiddenException(
        'Solo las empresas aliadas tienen reporte de referidos',
      );
    }
    return org.id;
  }

  async rows(organizationId?: bigint): Promise<ReferralReportRow[]> {
    const referrals = await this.prisma.referral.findMany({
      where: {
        referredUserId: { not: null },
        ...(organizationId ? { organizationId } : {}),
      },
      include: {
        organization: {
          select: { id: true, name: true, referralCommissionPercent: true },
        },
        referredUser: {
          select: {
            id: true,
            name: true,
            email: true,
            doctor: { select: { specialty: true } },
          },
        },
      },
    });
    if (referrals.length === 0) return [];

    const referredUserIds = referrals.map((r) => r.referredUserId!);

    // Por userId del referido: las facturas «venta común» (organizationId
    // null) también cuentan; el backfill de comisión las marca después.
    const invoices = await this.prisma.subscriptionInvoice.findMany({
      where: { userId: { in: referredUserIds } },
      select: {
        id: true,
        userId: true,
        organizationId: true,
        alliedCommissionPercent: true,
        alliedCommissionAmount: true,
        commissionBaseAmount: true,
        usdRateSnapshot: true,
        createdAt: true,
        plan: { select: { name: true } },
      },
    });

    const rows = referrals.flatMap((referral): ReferralReportRow[] => {
      const user = referral.referredUser!;
      const orgPercent =
        referral.organization.referralCommissionPercent != null
          ? Number(referral.organization.referralCommissionPercent)
          : null;
      const base = {
        organization: {
          id: referral.organization.id.toString(),
          name: referral.organization.name,
        },
        code: referral.code,
        professional: { name: user.name, email: user.email },
        specialty: user.doctor?.specialty ?? null,
      };

      const own = invoices.filter((inv) => {
        if (inv.userId !== user.id) return false;
        // Compra atribuida a otra empresa: no es de esta aliada.
        if (
          inv.organizationId != null &&
          inv.organizationId !== referral.organizationId
        ) {
          return false;
        }
        return true;
      });

      if (own.length === 0) {
        return [
          {
            ...base,
            id: `referral-${referral.id.toString()}`,
            planName: null,
            commissionPercent: orgPercent,
            commissionValue: 0,
            commissionValueUsd: null,
            date: referral.createdAt.toISOString(),
          },
        ];
      }

      return own.map((inv) => {
        const percent =
          inv.alliedCommissionPercent != null
            ? Number(inv.alliedCommissionPercent)
            : orgPercent;
        let value = Number(inv.alliedCommissionAmount);
        // Si la factura aún no liquidó comisión pero hay % y base, se calcula
        // para el reporte (mismo criterio que el backfill).
        if (
          (value === 0 || Number.isNaN(value)) &&
          percent != null &&
          percent > 0
        ) {
          value = roundMoney(
            (Number(inv.commissionBaseAmount) * percent) / 100,
          );
        }
        const usdRate =
          inv.usdRateSnapshot != null ? Number(inv.usdRateSnapshot) : null;
        const commissionValueUsd =
          usdRate != null && usdRate > 0 ? roundMoney(value / usdRate) : null;

        return {
          ...base,
          id: `invoice-${inv.id.toString()}`,
          planName: inv.plan.name,
          commissionPercent: percent,
          commissionValue: value,
          commissionValueUsd,
          date: inv.createdAt.toISOString(),
        };
      });
    });

    return rows.sort((a, b) => b.date.localeCompare(a.date));
  }
}
