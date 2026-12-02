"use client";

import { useState, type ReactNode } from "react";
import { Building2, Microscope, ScanFace, User } from "lucide-react";
import { cn } from "@/lib/utils";

export type PricingType = "aesthetic" | "derm";
export type PricingSegment = "individual" | "business";
export type PricingPanelKey = `${PricingType}-${PricingSegment}`;

const TYPE_ICONS = { aesthetic: ScanFace, derm: Microscope } as const;
const SEGMENTS: { id: PricingSegment; icon: typeof User }[] = [
  { id: "individual", icon: User },
  { id: "business", icon: Building2 },
];

/** Tarjetas «Tipo de análisis» con «Planes individuales / empresariales».
 * Solo la selección es de cliente: las cuatro tablas llegan pintadas desde el
 * servidor (los textos de precios son funciones y no cruzan). */
export function PricingSelector({
  typeLabel,
  types,
  segments,
  panels,
}: {
  typeLabel: string;
  types: Record<PricingType, string>;
  segments: Record<PricingSegment, string>;
  panels: Record<PricingPanelKey, ReactNode>;
}) {
  const [type, setType] = useState<PricingType>("aesthetic");
  const [segment, setSegment] = useState<PricingSegment>("individual");

  return (
    <>
      <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2">
        {(Object.keys(types) as PricingType[]).map((id) => {
          const Icon = TYPE_ICONS[id];
          const active = id === type;
          return (
            <div
              key={id}
              className={cn(
                "rounded-3xl border bg-white p-4 transition-shadow",
                active
                  ? "border-(--landing-turquoise-ink) shadow-[0_16px_40px_-24px_rgba(13,148,136,0.7)]"
                  : "border-(--landing-line)",
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full",
                    active ? "bg-(--landing-turquoise-ink) text-white" : "bg-(--landing-mist) text-(--landing-muted)",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-(--landing-muted) uppercase">{typeLabel}</p>
                  <p className="font-bold text-(--landing-navy)">{types[id]}</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label={types[id]}>
                {SEGMENTS.map(({ id: seg, icon: SegIcon }) => {
                  const selected = active && seg === segment;
                  return (
                    <button
                      key={seg}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setType(id);
                        setSegment(seg);
                      }}
                      className={cn(
                        "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold whitespace-nowrap transition-colors lg:text-sm",
                        selected
                          ? "bg-(--landing-turquoise-ink) text-white"
                          : "bg-(--landing-mist) text-(--landing-muted) hover:text-(--landing-navy)",
                      )}
                    >
                      <SegIcon className="size-4" aria-hidden />
                      {segments[seg]}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-8">{panels[`${type}-${segment}`]}</div>
    </>
  );
}
