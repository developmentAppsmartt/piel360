"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AlliedOrganizationCard } from "@/components/admin/allied-organization-card";
import {
  formatAlliedCop,
  type AlliedOrg,
  type AlliedUpdateBody,
  type WompiBank,
} from "@/components/admin/allied-organization-types";
import { ApiError } from "@/lib/api-error";
import { apiClientFetch } from "@/lib/api-client";

export default function AdminEmpresasAliadasPage() {
  const qc = useQueryClient();
  const [banksNeeded, setBanksNeeded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["admin", "organizations", "allied"],
    queryFn: () =>
      apiClientFetch<AlliedOrg[]>("/admin/organizations/allied"),
  });

  const banks = useQuery({
    queryKey: ["admin", "organizations", "allied", "wompi-banks"],
    queryFn: () =>
      apiClientFetch<WompiBank[]>("/admin/organizations/allied/wompi-banks"),
    retry: false,
    enabled: banksNeeded,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: AlliedUpdateBody }) =>
      apiClientFetch<AlliedOrg>(`/admin/organizations/${id}/allied`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: ["admin", "organizations", "allied"],
      });
      setError(null);
    },
    onError: (err) => {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo guardar la configuración.",
      );
    },
  });

  const disperse = useMutation({
    mutationFn: (id: string) =>
      apiClientFetch<{
        dispersedCount: number;
        dispersedAmount: number;
        status?: string;
        bankName: string | null;
        bankAccountNumber: string | null;
        wompiPayoutId?: string | null;
        reference?: string;
      }>(`/admin/organizations/${id}/allied/disperse`, {
        method: "POST",
      }),
    onSuccess: (result) => {
      void qc.invalidateQueries({
        queryKey: ["admin", "organizations", "allied"],
      });
      void qc.invalidateQueries({ queryKey: ["admin", "billing"] });
      if (result.dispersedCount === 0) {
        setInfo("No había comisiones pendientes.");
      } else if (result.status === "total_payment") {
        setInfo(
          `Pago Wompi aprobado: ${formatAlliedCop(result.dispersedAmount)} → ${result.bankName} · ${result.bankAccountNumber}`,
        );
      } else {
        setInfo(
          `Lote Wompi enviado (${result.status ?? "processing"}): ${formatAlliedCop(result.dispersedAmount)}. Ref ${result.reference ?? "—"}${
            result.wompiPayoutId ? ` · id ${result.wompiPayoutId}` : ""
          }`,
        );
      }
      setError(null);
    },
    onError: (err) => {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo registrar la dispersión.",
      );
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Empresa aliada</h1>
        <p className="text-sm text-muted-foreground">
          Cada aliada es un beneficiario distinto. El cron del día 1 (o
          &quot;Dispersar todas&quot; en Facturación) envía un solo lote Wompi con
          muchas transacciones — una por empresa con saldo pendiente.
        </p>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {info ? <p className="text-sm text-emerald-700">{info}</p> : null}

      {query.isLoading ? (
        <p className="text-sm text-muted-foreground">Cargando…</p>
      ) : query.isError ? (
        <p className="text-sm text-destructive">
          No se pudieron cargar las empresas aliadas.
        </p>
      ) : (query.data ?? []).length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          Aún no hay empresas aliadas registradas.
        </p>
      ) : (
        <div className="grid gap-4">
          {query.data!.map((org) => (
            <AlliedOrganizationCard
              key={org.id}
              org={org}
              banks={banks.data ?? []}
              banksError={banks.isError}
              updatePending={update.isPending}
              dispersePending={disperse.isPending}
              onEditStart={() => setBanksNeeded(true)}
              onSave={async (body) => {
                await update.mutateAsync({ id: org.id, body });
              }}
              onDisperse={() => disperse.mutate(org.id)}
              onError={setError}
            />
          ))}
        </div>
      )}
    </div>
  );
}
