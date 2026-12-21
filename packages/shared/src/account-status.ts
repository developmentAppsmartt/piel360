/** Código de error del API cuando la cuenta fue deshabilitada por un admin. */
export const ACCOUNT_DISABLED = "ACCOUNT_DISABLED";

export const ACCOUNT_DISABLED_MESSAGE =
  "Tu cuenta está deshabilitada. Comunícate con soporte para más información.";

/** Días que se conservan los datos analíticos tras vencer una suscripción. */
export const EXPIRED_PLAN_DATA_RETENTION_DAYS = 60;

/**
 * Aviso suave de créditos bajos: de este tope hacia 1 análisis restante
 * (inclusive). En 0 pasa a `depletedPlans`.
 */
export const LOW_CREDIT_WARNING_MAX = 10;

export type ExpiredPlanInfo = {
  planName: string;
  endedAt: string;
  /** `endedAt` + EXPIRED_PLAN_DATA_RETENTION_DAYS. */
  dataDeletionAt: string;
};

/**
 * Plan consumido mientras la cuenta conserva otro plan vigente: o gastó todos
 * sus análisis (`credits`) o venció por fecha (`expired`).
 */
export type DepletedPlanInfo = {
  subscriptionId: string;
  planName: string;
  reason: "credits" | "expired";
  analysisLimit: number;
  /** Análisis que le quedaban (0 si `credits`). */
  remaining: number;
  /** Fin de vigencia (ISO); `null` si no vence. */
  endsAt: string | null;
  /** Solo `expired`: `endsAt` + EXPIRED_PLAN_DATA_RETENTION_DAYS. */
  dataDeletionAt: string | null;
};

/** Plan vigente con pocos análisis (1…LOW_CREDIT_WARNING_MAX). */
export type LowCreditPlanInfo = {
  subscriptionId: string;
  planName: string;
  remaining: number;
  analysisLimit: number;
};

export type AccountStatus = {
  disabled: boolean;
  disabledReason: string | null;
  disabledAt: string | null;
  /** `organization`: el deshabilitado es el dueño de la empresa del usuario. */
  disabledScope: "user" | "organization" | null;
  /**
   * `true` cuando el profesional verificado no tiene plan vigente ni prebolsa
   * pagada, y ya pasaron los 60 días de consulta (o nunca tuvo suscripción).
   * Pago confirmado en prebolsa (`pending` + `awaitingPool`) deja esto en
   * `false` para abrir el menú completo. Durante los 60 días post-vencimiento
   * también es `false` y `expiredPlans` trae las fechas.
   */
  planRestricted: boolean;
  /** Planes vencidos más recientes (uno por plan) — vacío si nunca tuvo plan. */
  expiredPlans: ExpiredPlanInfo[];
  /** Planes sin créditos o vencidos con otro plan aún vigente (vacío si `planRestricted`). */
  depletedPlans: DepletedPlanInfo[];
  /**
   * Planes vigentes con 1…10 análisis restantes. Vacío si `planRestricted` o
   * si no hay cupo bajo. Opcional: clientes viejos no lo leen.
   */
  lowCreditPlans?: LowCreditPlanInfo[];
  /** `false`: debe aceptar términos y política de datos (`LEGAL_VERSION`)
   * antes de usar el panel o la app. Los administradores siempre `true`.
   * Opcional: las apps instaladas antes del cambio no lo conocen. */
  termsAccepted?: boolean;
};

/** Módulos del CRM que siguen disponibles sin plan activo. */
export const NO_PLAN_ALLOWED_CLINICAL_PREFIXES = [
  "/doctor/home",
  "/doctor/reportes",
  "/doctor/planes",
  "/doctor/soporte",
  /** Retorno del checkout y comprobantes: no aparece en el menú. */
  "/doctor/facturacion",
] as const;

export const NO_PLAN_MENU_HREFS = [
  "/doctor/home",
  "/doctor/reportes",
  "/doctor/planes",
  "/doctor/soporte",
] as const;

/** El detalle de un análisis ya hecho: se abre desde el registro del plan. */
const ANALYSIS_DETAIL_PATH =
  /^\/doctor\/pacientes\/[^/]+\/analisis\/[^/]+$/;

export function clinicalPathAllowedWithoutPlan(pathname: string): boolean {
  if (ANALYSIS_DETAIL_PATH.test(pathname)) return true;
  return NO_PLAN_ALLOWED_CLINICAL_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
