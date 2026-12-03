/**
 * Espejo de `packages/shared/src/support.ts`.
 * Si cambias el original en shared, copia el cambio aquí.
 */
export const SUPPORT_REQUEST_TYPES = [
  { value: 'platform', label: 'Problema con la plataforma' },
  { value: 'plans', label: 'Planes y pagos' },
  { value: 'analysis', label: 'Análisis y resultados' },
  { value: 'account', label: 'Mi cuenta' },
  { value: 'other', label: 'Otro' },
] as const;

export type SupportRequestType = (typeof SUPPORT_REQUEST_TYPES)[number]['value'];

export const SUPPORT_ATTACHMENT_MAX_BYTES = 5 * 1024 * 1024;

export const SUPPORT_EMAIL = 'soporte@piel360.com';
