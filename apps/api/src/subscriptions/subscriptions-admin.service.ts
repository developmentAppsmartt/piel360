import {
  BadRequestException,
  Inject,
  Injectable,
  forwardRef,
} from '@nestjs/common';
import { syncOrganizationSeatLimitForUser } from '../organizations/org-seat-limit.util';
import { PlanPoolAvailabilityService } from '../plans/plan-pool-availability.service';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateSubscriptionDto } from './dto/create-subscription.dto';
import type { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import {
  assertUserMatchesPlanType,
  loadAdminSubscriptionById,
  serializeAdminSubscription,
} from './subscription-admin.util';
import {
  computeSubscriptionEndsAt,
  ensureSubscriptionEndsAt,
} from './subscription-ends.util';
import { SubscriptionPoolService } from './subscription-pool.service';

/**
 * CRUD de suscripciones del admin, sin pasar por Wompi — equivalente al
 * «el admin puede activar suscripciones sin pago» de MIGRACION.md §2.4.
 */
@Injectable()
export class SubscriptionsAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly subscriptionPool: SubscriptionPoolService,
    @Inject(forwardRef(() => PlanPoolAvailabilityService))
    private readonly planPool: PlanPoolAvailabilityService,
  ) {}

  private readonly adminSubscriptionInclude = {
    user: {
      select: {
        id: true,
        name: true,
        email: true,
        doctor: {
          select: {
            empresa: true,
            empresaReferida: true,
            membershipType: true,
          },
        },
        patient: { select: { id: true } },
      },
    },
    plan: { include: { provider: true } },
  } as const;

  private async listAllProviders() {
    return this.prisma.analysisProvider.findMany({ orderBy: { id: 'asc' } });
  }

  /** Creación manual (admin), sin pasar por Wompi — activa por defecto. */
  async createManual(dto: CreateSubscriptionDto) {
    const plan = await this.prisma.plan.findUnique({
      where: { id: BigInt(dto.planId) },
    });
    if (!plan) throw new BadRequestException('Plan no encontrado');

    const user = await this.prisma.user.findUnique({
      where: { id: BigInt(dto.userId) },
      include: {
        doctor: {
          select: {
            empresa: true,
            empresaReferida: true,
            membershipType: true,
          },
        },
        patient: { select: { id: true } },
      },
    });
    if (!user) throw new BadRequestException('Usuario no encontrado');
    assertUserMatchesPlanType(user, plan);

    // Cancelado = cancelado. «Activo» sin bolsa suficiente → prebolsa
    // (pending + awaitingPool): la compra no se bloquea; el cron o Activar
    // apartan créditos cuando la bolsa alcance el plan.
    const wantsActive = dto.status !== 'cancelled';
    let status: 'active' | 'pending' | 'cancelled' = wantsActive
      ? 'active'
      : 'cancelled';
    let awaitingPool = false;
    let endsAt: Date | null = null;

    if (wantsActive) {
      const pool = await this.planPool.evaluatePlan(
        plan,
        await this.planPool.getBalances(),
      );
      if (pool.poolPurchasable) {
        endsAt = computeSubscriptionEndsAt(plan);
      } else {
        status = 'pending';
        awaitingPool = true;
      }
    }

    const subscription = await this.prisma.subscription.create({
      data: {
        userId: user.id,
        planId: plan.id,
        status,
        awaitingPool,
        endsAt,
      },
    });

    if (subscription.status === 'active') {
      await this.subscriptionPool.allocateForSubscription(
        this.prisma,
        subscription.id,
        plan,
      );
    }

    if (subscription.status === 'active' && plan.planType === 'business') {
      await syncOrganizationSeatLimitForUser(this.prisma, subscription.userId);
    }

    const providers = await this.listAllProviders();
    return loadAdminSubscriptionById(this.prisma, subscription.id, providers);
  }

  /** `GET /admin/subscriptions` — lista completa para el CRUD admin. `select`
   * explícito en `user` (no `include: true`) para no filtrar el hash de la
   * contraseña, mismo cuidado que en `doctors.service.ts`. */
  async findAllAdmin() {
    const [rows, providers] = await Promise.all([
      this.prisma.subscription.findMany({
        include: this.adminSubscriptionInclude,
        orderBy: { id: 'desc' },
      }),
      this.listAllProviders(),
    ]);

    await Promise.all(
      rows
        .filter((row) => row.status === 'active' && !row.endsAt)
        .map(async (row) => {
          row.endsAt = await ensureSubscriptionEndsAt(this.prisma, row);
        }),
    );

    await this.subscriptionPool.syncActiveSubscriptionPools();

    return rows.map((row) => serializeAdminSubscription(row, providers));
  }

  /** Edición manual (admin) — bypass del flujo Wompi, igual que el
   * `SubscriptionForm` del Laravel viejo permitía fijar cualquier campo
   * directamente. */
  async update(id: string, dto: UpdateSubscriptionDto) {
    const existing = await this.prisma.subscription.findUnique({
      where: { id: BigInt(id) },
      include: {
        plan: true,
        user: {
          include: {
            doctor: {
              select: {
                empresa: true,
                empresaReferida: true,
                membershipType: true,
              },
            },
            patient: { select: { id: true } },
          },
        },
      },
    });
    if (!existing) {
      throw new BadRequestException('Suscripción no encontrada');
    }

    const nextUserId = dto.userId ? BigInt(dto.userId) : existing.userId;
    const nextPlanId = dto.planId ? BigInt(dto.planId) : existing.planId;

    const [nextUser, nextPlan] = await Promise.all([
      nextUserId === existing.userId
        ? Promise.resolve(existing.user)
        : this.prisma.user.findUnique({
            where: { id: nextUserId },
            include: {
              doctor: {
                select: {
                  empresa: true,
                  empresaReferida: true,
                  membershipType: true,
                },
              },
              patient: { select: { id: true } },
            },
          }),
      nextPlanId === existing.planId
        ? Promise.resolve(existing.plan)
        : this.prisma.plan.findUnique({ where: { id: nextPlanId } }),
    ]);

    if (!nextUser) throw new BadRequestException('Usuario no encontrado');
    if (!nextPlan) throw new BadRequestException('Plan no encontrado');
    assertUserMatchesPlanType(nextUser, nextPlan);

    const nextStatus = dto.status ?? existing.status;
    const wasActive = existing.status === 'active';
    const willBeActive = nextStatus === 'active';
    const willBeCancelled = nextStatus === 'cancelled';
    const activating = willBeActive && !wasActive;
    const planChanged = nextPlanId !== existing.planId;

    const needsPoolAllocation =
      activating ||
      (willBeActive && wasActive && planChanged) ||
      (willBeActive && !existing.endsAt);

    let holdInPrebolsa = false;
    if (needsPoolAllocation) {
      const allocation =
        await this.prisma.subscriptionPoolAllocation.findUnique({
          where: { subscriptionId: existing.id },
          select: { returned: true },
        });
      // Reactivar tras cancelar solo re-compromete el restante ya devuelto,
      // no exige el total del plan en bolsa.
      const isReactivation =
        activating && allocation != null && allocation.returned > 0;
      if (!isReactivation) {
        const pool = await this.planPool.evaluatePlan(
          nextPlan,
          await this.planPool.getBalances(),
        );
        // Sin créditos: no se bloquea la edición; queda en prebolsa.
        holdInPrebolsa = !pool.poolPurchasable;
      }
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      if (willBeCancelled && wasActive) {
        await this.subscriptionPool.returnUnusedCredits(tx, existing.id);
      }

      const reactivate = willBeActive && wasActive && planChanged && !holdInPrebolsa;

      if (reactivate || (holdInPrebolsa && wasActive)) {
        await this.subscriptionPool.returnUnusedCredits(tx, existing.id);
        await tx.subscriptionPoolAllocation.deleteMany({
          where: { subscriptionId: existing.id },
        });
      }

      if (holdInPrebolsa && willBeActive) {
        return tx.subscription.update({
          where: { id: BigInt(id) },
          data: {
            userId: dto.userId ? nextUserId : undefined,
            planId: dto.planId ? nextPlanId : undefined,
            status: 'pending',
            awaitingPool: true,
            endsAt: null,
          },
          include: { plan: { select: { planType: true } } },
        });
      }

      const endsAt = willBeActive
        ? computeSubscriptionEndsAt(
            nextPlan,
            activating || reactivate || !existing.endsAt
              ? new Date()
              : (existing.endsAt ?? new Date()),
          )
        : existing.endsAt;

      return tx.subscription.update({
        where: { id: BigInt(id) },
        data: {
          userId: dto.userId ? nextUserId : undefined,
          planId: dto.planId ? nextPlanId : undefined,
          status: dto.status ?? existing.status,
          awaitingPool: willBeActive ? false : existing.awaitingPool,
          endsAt: willBeActive ? endsAt : existing.endsAt,
        },
        include: { plan: { select: { planType: true } } },
      });
    });

    if (updated.status === 'active') {
      await this.subscriptionPool.allocateForSubscription(
        this.prisma,
        updated.id,
        nextPlan,
      );
    }

    if (updated.status === 'active' && updated.plan.planType === 'business') {
      await syncOrganizationSeatLimitForUser(this.prisma, updated.userId);
    }

    const providers = await this.listAllProviders();
    return loadAdminSubscriptionById(this.prisma, updated.id, providers);
  }

  /** Activa una compra que sigue en prebolsa y aparta los créditos del plan. */
  async activatePrebolsa(id: string) {
    const existing = await this.prisma.subscription.findUnique({
      where: { id: BigInt(id) },
      include: { plan: true },
    });
    if (!existing || existing.status !== 'pending') {
      throw new BadRequestException('Esta prebolsa ya no está pendiente');
    }
    if (!existing.plan.isActive) {
      throw new BadRequestException('Plan no disponible');
    }
    const pool = await this.planPool.evaluatePlan(
      existing.plan,
      await this.planPool.getBalances(),
    );
    if (!pool.poolPurchasable) {
      throw new BadRequestException('No hay créditos en bolsa');
    }
    const endsAt = computeSubscriptionEndsAt(existing.plan);

    await this.prisma.$transaction(async (tx) => {
      await tx.subscription.update({
        where: { id: existing.id },
        data: { status: 'active', awaitingPool: false, endsAt },
      });
      await this.subscriptionPool.allocateForSubscription(
        tx,
        existing.id,
        existing.plan,
      );
      if (existing.plan.planType === 'business') {
        await syncOrganizationSeatLimitForUser(tx, existing.userId);
      }
    });

    return { id, status: 'active' as const };
  }

  /**
   * Saca la petición de la prebolsa. Si el pago ya entró, se cancela y se
   * conserva la factura. Si nadie pagó, se borra la compra a medias.
   */
  async discardPrebolsa(id: string) {
    const existing = await this.prisma.subscription.findUnique({
      where: { id: BigInt(id) },
    });
    if (!existing || existing.status !== 'pending') {
      throw new BadRequestException('Esta prebolsa ya no está pendiente');
    }
    if (existing.awaitingPool) {
      await this.prisma.subscription.update({
        where: { id: existing.id },
        data: { status: 'cancelled', awaitingPool: false },
      });
      return { id, removed: 'cancelled' as const };
    }
    await this.prisma.subscription.delete({ where: { id: existing.id } });
    return { id, removed: 'deleted' as const };
  }

  /** Borra la suscripción — cascada solo sobre su propio `SubscriptionUsage`
   * (`onDelete: Cascade` en el schema), no afecta otras suscripciones ni los
   * `Analysis` en sí. */
  remove(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.findUnique({
        where: { id: BigInt(id) },
      });
      if (!sub) throw new BadRequestException('Suscripción no encontrada');
      if (sub.status === 'active') {
        await this.subscriptionPool.returnUnusedCredits(tx, sub.id);
      }
      await tx.subscription.delete({ where: { id: sub.id } });
    });
  }
}
