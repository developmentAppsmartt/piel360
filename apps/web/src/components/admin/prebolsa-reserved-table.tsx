"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type {
  PrebolsaItem,
  PrebolsaSaleType,
  PrebolsaStage,
} from "@/lib/queries/admin-bolsa-units";

const STAGE_LABEL: Record<PrebolsaStage, string> = {
  pendingPayment: "Pendiente de pago",
  awaitingCredits: "Esperando créditos",
  ready: "Listo para activar",
};

const STAGE_TONE: Record<PrebolsaStage, string> = {
  pendingPayment: "bg-amber-50 text-amber-900",
  awaitingCredits: "bg-sky-50 text-sky-900",
  ready: "bg-emerald-50 text-emerald-900",
};

type TypeFilter = "all" | Exclude<PrebolsaSaleType, "mixed">;

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "aesthetic", label: "Estético" },
  { value: "derm", label: "Dermatológico" },
  { value: "fototipo", label: "Fototipo" },
];

type Props = {
  items: PrebolsaItem[];
  loading?: boolean;
};

function matchesFilter(item: PrebolsaItem, filter: TypeFilter): boolean {
  if (filter === "all") return true;
  if (item.saleType) return item.saleType === filter;
  // API viejo sin saleType: derm vs bolsa estética (estético+fototipo juntos).
  if (filter === "derm") return item.poolProvider === "analisisdermapiel360";
  return item.poolProvider === "analisispiel360";
}

/** Créditos que aún no salieron de la bolsa: pedidos en prebolsa. */
export function PrebolsaReservedTable({ items, loading }: Props) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");

  const filtered = useMemo(
    () => items.filter((item) => matchesFilter(item, typeFilter)),
    [items, typeFilter],
  );
  const totalReserved = filtered.reduce(
    (sum, item) => sum + item.poolRequired,
    0,
  );

  return (
    <div className="mt-5 space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Créditos apartados en prebolsa</p>
          <p className="text-xs text-muted-foreground">
            Pedidos que aún no descontaron la bolsa. Al activarse el plan se
            restan de aquí y de la bolsa.
          </p>
        </div>
        <p className="text-sm tabular-nums text-muted-foreground">
          Total pedido:{" "}
          <span className="font-semibold text-foreground">
            {totalReserved.toLocaleString("es-CO")}
          </span>
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {TYPE_FILTERS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setTypeFilter(opt.value)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
              typeFilter === opt.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5 font-medium">Usuario</th>
              <th className="px-3 py-2.5 font-medium">Plan</th>
              <th className="px-3 py-2.5 font-medium">Tipo</th>
              <th className="px-3 py-2.5 font-medium">Créditos</th>
              <th className="px-3 py-2.5 font-medium">En bolsa</th>
              <th className="px-3 py-2.5 font-medium">Estado</th>
              <th className="px-3 py-2.5 font-medium">Desde</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-muted-foreground">
                  Cargando prebolsas…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-muted-foreground">
                  No hay créditos apartados en prebolsa
                  {typeFilter === "all"
                    ? "."
                    : ` para ${TYPE_FILTERS.find((f) => f.value === typeFilter)?.label.toLowerCase()}.`}
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="px-3 py-2.5">
                    <p className="font-medium">{item.user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.user.email}
                    </p>
                  </td>
                  <td className="px-3 py-2.5">{item.plan.name}</td>
                  <td className="px-3 py-2.5">
                    {item.saleTypeLabel ?? item.poolLabel}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums font-semibold">
                    {item.poolRequired.toLocaleString("es-CO")}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-muted-foreground">
                    {item.poolAvailable.toLocaleString("es-CO")}
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${STAGE_TONE[item.stage]}`}
                    >
                      {STAGE_LABEL[item.stage]}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-muted-foreground tabular-nums">
                    {new Date(item.createdAt).toLocaleDateString("es-CO")}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
