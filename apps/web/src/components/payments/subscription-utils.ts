import { DEFAULT_BILLING_RATES } from "@piel360/shared";
import { ANALYSIS_PROVIDER_STATIC_LABELS } from "@/lib/analysis-provider-label";
import type { Subscription } from "@/lib/queries/subscriptions";

/** Valor cobrado: factura interna (incluye IVA) o, si no existe, precio del plan. */
export function subscriptionAmount(sub: Subscription): number {
  const value = Number(sub.invoice?.grossAmount ?? sub.plan.price);
  return Number.isFinite(value) ? value : 0;
}

export type SubscriptionTaxBreakdown = {
  subtotal: number;
  ivaAmount: number;
  ivaPercent: number;
  total: number;
};

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Desglose Subtotal / IVA / Total para comprobante y detalle.
 * Usa la factura si liquidó IVA; si no hay factura pero el plan lleva IVA,
 * estima sobre el precio base del plan.
 */
export function subscriptionTaxBreakdown(
  sub: Subscription,
): SubscriptionTaxBreakdown | null {
  const invBase = Number(sub.invoice?.planBaseAmount ?? 0);
  const invIva = Number(sub.invoice?.ivaAmount ?? 0);
  const invGross = Number(sub.invoice?.grossAmount ?? 0);
  const invPercent = Number(sub.invoice?.ivaPercent ?? 0);

  if (invBase > 0) {
    const total = invGross > 0 ? invGross : subscriptionAmount(sub);
    let ivaAmount = invIva;
    if (ivaAmount <= 0 && total > invBase) {
      ivaAmount = roundMoney(total - invBase);
    }
    if (ivaAmount > 0) {
      const ivaPercent =
        invPercent > 0
          ? invPercent
          : roundMoney((ivaAmount / invBase) * 100);
      return {
        subtotal: invBase,
        ivaAmount,
        ivaPercent,
        total,
      };
    }
  }

  if (!sub.plan.ivaEnabled) return null;
  const subtotal = Number(sub.plan.price);
  if (!Number.isFinite(subtotal) || subtotal <= 0) return null;
  const ivaPercent = DEFAULT_BILLING_RATES.ivaPercentDefault;
  const ivaAmount = roundMoney((subtotal * ivaPercent) / 100);
  if (ivaAmount <= 0) return null;
  return {
    subtotal,
    ivaAmount,
    ivaPercent,
    total: roundMoney(subtotal + ivaAmount),
  };
}

export function formatIvaPercentLabel(percent: number): string {
  const n = Math.round(percent * 100) / 100;
  const text = Number.isInteger(n) ? String(n) : String(n);
  return `IVA ${text} %`;
}

export function subscriptionPurchaseDate(sub: Subscription): string {
  return sub.invoice?.createdAt ?? sub.createdAt;
}

export type PlanKind = "both" | "derm" | "aesthetic" | "fototipo" | "other";

export function subscriptionPlanKind(sub: Subscription): PlanKind {
  const limits = sub.plan.analysisLimits ?? {};
  const derm = (limits.analisisdermapiel360 ?? 0) > 0;
  const aesthetic = (limits.aesthetic ?? 0) > 0;
  if (derm && aesthetic) return "both";
  if (derm) return "derm";
  if (aesthetic) return "aesthetic";
  const slug = sub.plan.provider.slug;
  if (slug === "analisisdermapiel360") return "derm";
  if (slug === "analisispiel360") return "aesthetic";
  if (slug === "fitzpatrick") return "fototipo";
  return "other";
}

export function subscriptionPlanSubtitle(sub: Subscription): string {
  switch (subscriptionPlanKind(sub)) {
    case "both":
      return "Análisis estético + dermatológico";
    case "derm":
      return "Análisis dermatológico";
    case "aesthetic":
      return "Análisis estético";
    case "fototipo":
      return "Análisis de fototipo";
    default:
      return providerLabel(sub.plan.provider.slug, sub.plan.provider.name);
  }
}

export function subscriptionPlanIncludes(sub: Subscription): string {
  const description = sub.plan.description?.trim();
  if (description) return description;
  const features = (sub.plan.features ?? []).filter((f) => f.included).map((f) => f.label);
  return features.length > 0 ? features.join(" · ") : subscriptionPlanSubtitle(sub);
}

export const SUBSCRIPTION_STATUS_LABELS: Record<Subscription["status"], string> = {
  active: "Activa",
  pending: "Pendiente",
  cancelled: "Cancelada",
};

export function formatCOP(price: string | number) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

export function providerLabel(slug: string, fallbackName?: string) {
  const fromMap = (ANALYSIS_PROVIDER_STATIC_LABELS as Record<string, string>)[slug];
  return fromMap ?? fallbackName ?? slug;
}

export function formatAdminDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type SubscriptionEndsAtInput = Pick<Subscription, "endsAt" | "createdAt" | "status"> & {
  plan: Pick<Subscription["plan"], "durationDays">;
};

/**
 * Fecha de vigencia: `endsAt` guardado o fecha de compra + duración del plan.
 * `null` cuando el plan no tiene duración o la suscripción ya no corre.
 */
export function subscriptionEndsAtDate(sub: SubscriptionEndsAtInput): Date | null {
  const durationDays = Number(sub.plan?.durationDays ?? 0);
  if (durationDays <= 0) return null;

  if (sub.endsAt) {
    const parsed = new Date(sub.endsAt);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }

  if (sub.status !== "active" && sub.status !== "pending") return null;

  const purchaseDate = new Date(sub.createdAt);
  if (Number.isNaN(purchaseDate.getTime())) return null;

  const ends = new Date(purchaseDate);
  ends.setDate(ends.getDate() + durationDays);
  return ends;
}

/** Vigencia en texto, para mostrar. */
export function subscriptionEndsAtDisplay(sub: SubscriptionEndsAtInput): string {
  const ends = subscriptionEndsAtDate(sub);
  if (!ends) return "—";
  return ends.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatAdminDateTime(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("es-CO", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function subscriptionUsage(sub: Subscription) {
  const used = Math.max(0, sub.plan.analysisLimit - sub.remainingCredits);
  const percent =
    sub.plan.analysisLimit > 0 ? Math.min(100, (used / sub.plan.analysisLimit) * 100) : 0;
  return { used, percent };
}

/**
 * Grupo con el que se presenta una suscripción. No es el `status` de la base:
 * "consumido" no existe allí y se deriva de los créditos y la vigencia.
 */
export type SubscriptionBucket = "active" | "consumed" | "pending" | "cancelled";

/** Orden en que se muestran los grupos (pendientes antes que cancelados: ahí sí puede actuar). */
export const SUBSCRIPTION_BUCKETS: SubscriptionBucket[] = [
  "active",
  "consumed",
  "pending",
  "cancelled",
];

export const SUBSCRIPTION_BUCKET_LABELS: Record<SubscriptionBucket, string> = {
  active: "Activos",
  consumed: "Consumidos",
  pending: "Pendientes",
  cancelled: "Cancelados",
};

/** Título de la sección de cada grupo. */
export const SUBSCRIPTION_BUCKET_HEADINGS: Record<SubscriptionBucket, string> = {
  active: "Planes activos (con créditos disponibles)",
  consumed: "Planes consumidos (sin créditos o vencidos)",
  pending: "Planes pendientes de pago",
  cancelled: "Planes cancelados",
};

/** Etiqueta del distintivo dentro de la ficha. */
export const SUBSCRIPTION_BUCKET_PILL_LABELS: Record<SubscriptionBucket, string> = {
  active: "Activo",
  consumed: "Consumido",
  pending: "Pendiente",
  cancelled: "Cancelado",
};

/**
 * El orden de las reglas importa: una cancelada sin créditos es cancelada, no
 * consumida.
 */
export function subscriptionBucket(
  sub: Pick<Subscription, "status" | "remainingCredits" | "endsAt" | "createdAt"> & {
    plan: Pick<Subscription["plan"], "durationDays">;
  },
  now: Date = new Date(),
): SubscriptionBucket {
  if (sub.status === "cancelled") return "cancelled";
  if (sub.status === "pending") return "pending";
  if (sub.remainingCredits <= 0) return "consumed";
  const ends = subscriptionEndsAtDate(sub);
  if (ends && ends.getTime() < now.getTime()) return "consumed";
  return "active";
}
