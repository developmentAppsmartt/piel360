/** Filtros y exportación del reporte de referidos. Sin React. */
import { colombiaDateKey } from "@piel360/shared";
import { normalizeText } from "@/lib/normalize-text";

/** Una fila por compra del referido (o una sin plan si aún no compra). */
export type ReferralReportRow = {
  id: string;
  organization: { id: string; name: string };
  code: string;
  professional: { name: string; email: string };
  specialty: string | null;
  planName: string | null;
  commissionPercent: number | null;
  commissionValue: number;
  commissionValueUsd: number | null;
  date: string;
};

export type ReferralFilters = {
  organization: string;
  professional: string;
  plan: string;
  /** Día exacto (AAAA-MM-DD, día de Colombia). */
  day: string;
  from: string;
  to: string;
  specialty: string;
};

export const EMPTY_FILTERS: ReferralFilters = {
  organization: "",
  professional: "",
  plan: "",
  day: "",
  from: "",
  to: "",
  specialty: "",
};

export function hasFilters(filters: ReferralFilters): boolean {
  return Object.values(filters).some((value) => value.trim() !== "");
}

/** Los filtros se eligen de una lista: comparan el valor exacto, sin
 * distinguir acentos ni mayúsculas. */
const sameAs = (value: string | null | undefined, selected: string) =>
  !selected || normalizeText(value ?? "") === normalizeText(selected);

export function matchesReferral(
  row: ReferralReportRow,
  f: ReferralFilters,
): boolean {
  // Días de Colombia: una compra de las 21:00 de Bogotá no cae al día siguiente.
  const day = colombiaDateKey(new Date(row.date));
  return (
    sameAs(row.organization.name, f.organization) &&
    sameAs(row.professional.name, f.professional) &&
    sameAs(row.planName, f.plan) &&
    (!f.day || day === f.day) &&
    (!f.from || day >= f.from) &&
    (!f.to || day <= f.to) &&
    sameAs(row.specialty, f.specialty)
  );
}

export type ReferralFilterOptions = Record<
  "organization" | "professional" | "plan" | "specialty",
  string[]
>;

const distinctSorted = (values: (string | null)[]) =>
  [...new Set(values.filter((v): v is string => !!v?.trim()))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );

/** Las opciones de cada lista salen del propio reporte (no hay catálogo). */
export function referralFilterOptions(
  rows: ReferralReportRow[],
): ReferralFilterOptions {
  return {
    organization: distinctSorted(rows.map((r) => r.organization.name)),
    professional: distinctSorted(rows.map((r) => r.professional.name)),
    plan: distinctSorted(rows.map((r) => r.planName)),
    specialty: distinctSorted(rows.map((r) => r.specialty)),
  };
}

export function referralCsvRows(
  rows: ReferralReportRow[],
  withOrganization: boolean,
): (string | number | null)[][] {
  const header = [
    ...(withOrganization ? ["Empresa aliada"] : []),
    "Código",
    "Profesional",
    "Correo",
    "Nombre plan",
    "Especialidad",
    "% Comisión",
    "Valor comisión (COP)",
    "Valor comisión (USD)",
    "Fecha",
  ];
  return [
    header,
    ...rows.map((r) => [
      ...(withOrganization ? [r.organization.name] : []),
      r.code,
      r.professional.name,
      r.professional.email,
      r.planName ?? "",
      r.specialty ?? "",
      r.commissionPercent,
      Math.round(r.commissionValue),
      r.commissionValueUsd,
      colombiaDateKey(new Date(r.date)),
    ]),
  ];
}
