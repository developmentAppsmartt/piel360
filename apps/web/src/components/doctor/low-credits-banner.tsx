"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BatteryWarning, X } from "lucide-react";
import type { LowCreditPlanInfo } from "@piel360/shared";

/**
 * Aviso suave (1…10 análisis restantes). No es modal: barra descartable.
 * La clave incluye el cupo restante, así al consumir otro análisis vuelve a
 * aparecer con el número actualizado.
 */
export function LowCreditsBanner({
  userId,
  lowCreditPlans,
}: {
  userId: string;
  lowCreditPlans: LowCreditPlanInfo[];
}) {
  const signature = lowCreditPlans
    .map((plan) => `${plan.subscriptionId}:${plan.remaining}`)
    .sort()
    .join(",");
  const storageKey = `piel360:low-credit:${userId}:${signature}`;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(storageKey)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(true);
  }, [storageKey]);

  if (!visible || lowCreditPlans.length === 0) return null;

  const lowest = lowCreditPlans.reduce((a, b) =>
    a.remaining <= b.remaining ? a : b,
  );
  const remainingLabel =
    lowest.remaining === 1
      ? "1 análisis"
      : `${lowest.remaining} análisis`;
  const planPhrase =
    lowCreditPlans.length > 1 ? (
      "en al menos un plan"
    ) : (
      <>
        en <strong className="font-semibold">{lowest.planName}</strong>
      </>
    );

  function dismiss() {
    sessionStorage.setItem(storageKey, "1");
    setVisible(false);
  }

  return (
    <div
      role="status"
      className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
          <BatteryWarning className="size-4" aria-hidden />
        </span>
        <p className="min-w-0 leading-snug">
          Te quedan <strong>{remainingLabel}</strong> {planPhrase}. Compra o
          renueva tu plan para no quedarte sin cupo.
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
        <Link
          href="/doctor/planes"
          className="inline-flex items-center gap-1.5 font-semibold text-amber-900 underline underline-offset-2"
        >
          Ver planes
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex size-8 items-center justify-center rounded-lg text-amber-800/80 transition hover:bg-amber-100 hover:text-amber-950"
          aria-label="Cerrar aviso"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
