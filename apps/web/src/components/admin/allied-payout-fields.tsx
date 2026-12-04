"use client";

import type {
  AlliedOrg,
  WompiBank,
} from "@/components/admin/allied-organization-types";

type Props = {
  org: AlliedOrg;
  editing: boolean;
  banks: WompiBank[];
  banksError: boolean;
  bankId: string;
  bankAccountType: string;
  bankAccountNumber: string;
  payoutBeneficiaryName: string;
  payoutBeneficiaryEmail: string;
  payoutLegalIdType: string;
  payoutLegalId: string;
  onBankId: (v: string) => void;
  onBankAccountType: (v: string) => void;
  onBankAccountNumber: (v: string) => void;
  onPayoutBeneficiaryName: (v: string) => void;
  onPayoutBeneficiaryEmail: (v: string) => void;
  onPayoutLegalIdType: (v: string) => void;
  onPayoutLegalId: (v: string) => void;
};

/** Campos de beneficiario / cuenta Wompi (opcionales al guardar comisión). */
export function AlliedPayoutFields({
  org,
  editing,
  banks,
  banksError,
  bankId,
  bankAccountType,
  bankAccountNumber,
  payoutBeneficiaryName,
  payoutBeneficiaryEmail,
  payoutLegalIdType,
  payoutLegalId,
  onBankId,
  onBankAccountType,
  onBankAccountNumber,
  onPayoutBeneficiaryName,
  onPayoutBeneficiaryEmail,
  onPayoutLegalIdType,
  onPayoutLegalId,
}: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <div className="rounded-lg bg-muted/40 p-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Beneficiario
        </p>
        {editing ? (
          <input
            value={payoutBeneficiaryName}
            onChange={(e) => onPayoutBeneficiaryName(e.target.value)}
            placeholder="Nombre del titular"
            className="mt-2 h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
        ) : (
          <p className="mt-1 text-sm font-medium">
            {org.payoutBeneficiaryName?.trim() || "Sin configurar"}
          </p>
        )}
      </div>
      <div className="rounded-lg bg-muted/40 p-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Email beneficiario
        </p>
        {editing ? (
          <input
            type="email"
            value={payoutBeneficiaryEmail}
            onChange={(e) => onPayoutBeneficiaryEmail(e.target.value)}
            placeholder="correo@empresa.com"
            className="mt-2 h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
        ) : (
          <p className="mt-1 text-sm font-medium">
            {org.payoutBeneficiaryEmail?.trim() || "Sin configurar"}
          </p>
        )}
      </div>
      <div className="rounded-lg bg-muted/40 p-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Documento beneficiario
        </p>
        {editing ? (
          <div className="mt-2 flex gap-2">
            <select
              value={payoutLegalIdType}
              onChange={(e) => onPayoutLegalIdType(e.target.value)}
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            >
              <option value="CC">CC</option>
              <option value="NIT">NIT</option>
              <option value="CE">CE</option>
            </select>
            <input
              value={payoutLegalId}
              onChange={(e) => onPayoutLegalId(e.target.value)}
              placeholder="Número"
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            />
          </div>
        ) : (
          <p className="mt-1 text-sm font-medium">
            {org.payoutLegalIdType && org.payoutLegalId
              ? `${org.payoutLegalIdType} ${org.payoutLegalId}`
              : "Sin configurar"}
          </p>
        )}
      </div>
      <div className="rounded-lg bg-muted/40 p-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Banco (Wompi)
        </p>
        {editing ? (
          <select
            value={bankId}
            onChange={(e) => onBankId(e.target.value)}
            className="mt-2 h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">Seleccionar banco</option>
            {banks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
                {b.code ? ` (${b.code})` : ""}
              </option>
            ))}
          </select>
        ) : (
          <p className="mt-1 text-sm font-medium">
            {org.bankName?.trim() || "Sin configurar"}
          </p>
        )}
        {editing && banksError ? (
          <p className="mt-1 text-[11px] text-destructive">
            No se pudo cargar el catálogo Wompi. Revisa credenciales de Payouts
            en Pasarelas.
          </p>
        ) : null}
      </div>
      <div className="rounded-lg bg-muted/40 p-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Tipo de cuenta
        </p>
        {editing ? (
          <select
            value={bankAccountType}
            onChange={(e) => onBankAccountType(e.target.value)}
            className="mt-2 h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="AHORROS">Ahorros</option>
            <option value="CORRIENTE">Corriente</option>
          </select>
        ) : (
          <p className="mt-1 text-sm font-medium">{org.bankAccountType ?? "—"}</p>
        )}
      </div>
      <div className="rounded-lg bg-muted/40 p-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Número de cuenta
        </p>
        {editing ? (
          <input
            value={bankAccountNumber}
            onChange={(e) => onBankAccountNumber(e.target.value)}
            placeholder="Solo dígitos"
            className="mt-2 h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
        ) : (
          <p className="mt-1 font-mono text-sm font-medium">
            {org.bankAccountNumber?.trim() || "Sin configurar"}
          </p>
        )}
      </div>
    </div>
  );
}
