"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Dentro de una pestaña, las familias de planes (análisis estético y
 * fototipo). Las tarjetas de cada una llegan pintadas desde el servidor. */
export function PricingFamilies({ families }: { families: { key: string; label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(families[0]?.key);
  if (families.length === 1) return <>{families[0].content}</>;

  return (
    <>
      <div className="mb-8 flex justify-center">
        <div className="inline-flex rounded-full border border-(--landing-line) bg-white p-1" role="group">
          {families.map((family) => (
            <button
              key={family.key}
              type="button"
              aria-pressed={family.key === active}
              onClick={() => setActive(family.key)}
              className={cn(
                "min-h-10 rounded-full px-5 text-sm font-semibold transition-colors",
                family.key === active
                  ? "bg-(--landing-navy) text-white"
                  : "text-(--landing-muted) hover:text-(--landing-navy)",
              )}
            >
              {family.label}
            </button>
          ))}
        </div>
      </div>
      {families.find((family) => family.key === active)?.content}
    </>
  );
}
