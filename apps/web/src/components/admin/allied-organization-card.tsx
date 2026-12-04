"use client";

import { useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import { AlliedPayoutFields } from "@/components/admin/allied-payout-fields";
import {
  ALLIED_STATUS_LABELS,
  formatAlliedCop,
  type AlliedOrg,
  type AlliedUpdateBody,
  type WompiBank,
} from "@/components/admin/allied-organization-types";
import { Button } from "@/components/ui/button";

function QrImage({ url }: { url: string }) {
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(url)}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Código QR de referido"
      width={180}
      height={180}
      className="rounded-lg border border-border bg-white p-2"
    />
  );
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    /* ignore */
  }
}

type Props = {
  org: AlliedOrg;
  banks: WompiBank[];
  banksError: boolean;
  updatePending: boolean;
  dispersePending: boolean;
  onEditStart: () => void;
  onSave: (body: AlliedUpdateBody) => Promise<void>;
  onDisperse: () => void;
  onError: (message: string) => void;
};

export function AlliedOrganizationCard({
  org,
  banks,
  banksError,
  updatePending,
  dispersePending,
  onEditStart,
  onSave,
  onDisperse,
  onError,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [percent, setPercent] = useState("");
  const [bankId, setBankId] = useState("");
  const [bankAccountType, setBankAccountType] = useState("AHORROS");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [payoutBeneficiaryName, setPayoutBeneficiaryName] = useState("");
  const [payoutBeneficiaryEmail, setPayoutBeneficiaryEmail] = useState("");
  const [payoutLegalIdType, setPayoutLegalIdType] = useState("NIT");
  const [payoutLegalId, setPayoutLegalId] = useState("");

  const canDisperse = org.earnedPending > 0 && org.payoutReady;

  function startEditing() {
    setPercent(
      org.referralCommissionPercent != null
        ? String(org.referralCommissionPercent)
        : "10",
    );
    setBankId(org.bankId ?? "");
    setBankAccountType(org.bankAccountType ?? "AHORROS");
    setBankAccountNumber(org.bankAccountNumber ?? "");
    setPayoutBeneficiaryName(org.payoutBeneficiaryName ?? "");
    setPayoutBeneficiaryEmail(org.payoutBeneficiaryEmail ?? "");
    setPayoutLegalIdType(org.payoutLegalIdType ?? "NIT");
    setPayoutLegalId(org.payoutLegalId ?? "");
    setEditing(true);
    onEditStart();
  }

  async function save() {
    const value = Number(percent);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      onError("El porcentaje debe estar entre 0 y 100.");
      return;
    }

    // La comisión se guarda sola: la cuenta Wompi es opcional aquí y solo
    // bloquea la dispersión (`payoutReady`), no este formulario.
    const selected = banks.find((b) => b.id === bankId);
    try {
      await onSave({
        referralCommissionPercent: value,
        bankId: bankId || undefined,
        bankName: selected?.name ?? org.bankName ?? undefined,
        bankAccountType,
        bankAccountNumber: bankAccountNumber.trim() || undefined,
        payoutBeneficiaryName: payoutBeneficiaryName.trim() || undefined,
        payoutBeneficiaryEmail: payoutBeneficiaryEmail.trim() || undefined,
        payoutLegalIdType,
        payoutLegalId: payoutLegalId.trim() || undefined,
      });
      setEditing(false);
    } catch {
      /* el padre ya pone el mensaje de error */
    }
  }

  return (
    <article className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <div>
            <h2 className="text-lg font-semibold">{org.name}</h2>
            <p className="text-sm text-muted-foreground">
              {org.owner.name} · {org.owner.email}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Estado: {ALLIED_STATUS_LABELS[org.status] ?? org.status} ·{" "}
              {org.referralsCount} referido
              {org.referralsCount === 1 ? "" : "s"}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-lg bg-muted/40 p-3">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Código de referido
              </p>
              <div className="mt-1 flex items-center gap-2">
                <p className="font-mono text-lg font-semibold">
                  {org.referralCode ?? "—"}
                </p>
                {org.referralCode ? (
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => void copyText(org.referralCode!)}
                    aria-label="Copiar código"
                  >
                    <Copy className="size-4" />
                  </button>
                ) : null}
              </div>
            </div>

            <div className="rounded-lg bg-muted/40 p-3">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Comisión
              </p>
              {editing ? (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.01}
                    value={percent}
                    onChange={(e) => setPercent(e.target.value)}
                    className="h-9 max-w-[120px] rounded-md border border-input bg-background px-3 text-sm"
                  />
                  <span className="text-sm text-muted-foreground">%</span>
                </div>
              ) : (
                <p className="mt-1 text-lg font-semibold">
                  {org.referralCommissionPercent != null
                    ? `${org.referralCommissionPercent}%`
                    : "Sin definir"}
                </p>
              )}
            </div>

            <div className="rounded-lg bg-amber-50 p-3">
              <p className="text-xs font-medium tracking-wide text-amber-800/70 uppercase">
                Ganado pendiente
              </p>
              <p className="mt-1 text-lg font-semibold text-amber-800">
                {formatAlliedCop(org.earnedPending)}
              </p>
              <p className="text-[11px] text-amber-800/70">
                {org.pendingInvoiceCount} factura
                {org.pendingInvoiceCount === 1 ? "" : "s"}
              </p>
            </div>

            <div className="rounded-lg bg-emerald-50 p-3">
              <p className="text-xs font-medium tracking-wide text-emerald-800/70 uppercase">
                Total ganado
              </p>
              <p className="mt-1 text-lg font-semibold text-emerald-800">
                {formatAlliedCop(org.earnedTotal)}
              </p>
              <p className="text-[11px] text-emerald-800/70">
                Dispersado: {formatAlliedCop(org.earnedDispersed)}
              </p>
            </div>
          </div>

          <AlliedPayoutFields
            org={org}
            editing={editing}
            banks={banks}
            banksError={banksError}
            bankId={bankId}
            bankAccountType={bankAccountType}
            bankAccountNumber={bankAccountNumber}
            payoutBeneficiaryName={payoutBeneficiaryName}
            payoutBeneficiaryEmail={payoutBeneficiaryEmail}
            payoutLegalIdType={payoutLegalIdType}
            payoutLegalId={payoutLegalId}
            onBankId={setBankId}
            onBankAccountType={setBankAccountType}
            onBankAccountNumber={setBankAccountNumber}
            onPayoutBeneficiaryName={setPayoutBeneficiaryName}
            onPayoutBeneficiaryEmail={setPayoutBeneficiaryEmail}
            onPayoutLegalIdType={setPayoutLegalIdType}
            onPayoutLegalId={setPayoutLegalId}
          />

          <div className="rounded-lg bg-muted/40 p-3">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              URL de registro aliado
            </p>
            {org.referralUrl ? (
              <div className="mt-1 flex items-start gap-2">
                <a
                  href={org.referralUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all text-sm text-sky-600 underline"
                >
                  {org.referralUrl}
                </a>
                <button
                  type="button"
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                  onClick={() => void copyText(org.referralUrl!)}
                  aria-label="Copiar URL"
                >
                  <Copy className="size-4" />
                </button>
              </div>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                Guarda la configuración para generar URL y QR.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {editing ? (
              <>
                <Button
                  type="button"
                  disabled={updatePending}
                  onClick={() => void save()}
                >
                  Guardar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(false)}
                >
                  Cancelar
                </Button>
              </>
            ) : (
              <Button type="button" variant="outline" onClick={startEditing}>
                Configurar
              </Button>
            )}
            <Button
              type="button"
              disabled={dispersePending || !canDisperse}
              onClick={() => {
                if (
                  !window.confirm(
                    `¿Enviar lote de pago Wompi por ${formatAlliedCop(org.earnedPending)} a ${org.bankName} · ${org.bankAccountNumber}?`,
                  )
                ) {
                  return;
                }
                onDisperse();
              }}
            >
              {dispersePending ? "Enviando a Wompi…" : "Dispersión Wompi"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={updatePending}
              onClick={() => void onSave({ regenerateCode: true })}
            >
              <RefreshCw className="mr-2 size-4" />
              Regenerar código
            </Button>
            {!org.referralUrl ? (
              <Button
                type="button"
                disabled={updatePending}
                onClick={() =>
                  void onSave({
                    referralCommissionPercent:
                      org.referralCommissionPercent ?? 10,
                  })
                }
              >
                Generar URL / QR
              </Button>
            ) : null}
          </div>
          {!canDisperse && org.earnedPending > 0 ? (
            <p className="text-xs text-amber-700">
              Para dispersar: documento CC/NIT del representante, banco Wompi,
              tipo/número de cuenta, y credenciales de Payouts en Pasarelas.
            </p>
          ) : null}
        </div>

        {org.referralUrl ? (
          <div className="flex flex-col items-center gap-2">
            <QrImage url={org.referralUrl} />
            <p className="text-xs text-muted-foreground">QR de registro aliado</p>
          </div>
        ) : null}
      </div>
    </article>
  );
}
