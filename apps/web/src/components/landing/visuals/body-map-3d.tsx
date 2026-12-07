"use client";

import { CircleCheck, PersonStanding } from "lucide-react";
import { RISK_COLORS } from "@/components/analyses/derma-risk";
import type { Gender } from "@/lib/body-model";
import type { LandingContent } from "../content/types";
import { AnalysisWatermark } from "./analysis-watermark";
import { BodyFigure3D } from "./body-figure-3d";
import { SAMPLE_POINTS, riskCounts, type RiskLevel } from "./body-map-points";

/** El texto del conteo llega armado: una función no cruza de servidor a cliente. */
type Copy = Omit<LandingContent["derm"]["bodyMap"], "completed"> & { completed: string };

const RISKS: RiskLevel[] = ["low", "medium", "high"];

/** «Body Mapping»: las dos figuras 3D del CRM con lesiones de muestra. */
export function BodyMap3D({ copy }: { copy: Copy }) {
  const counts = riskCounts();
  const figures: { gender: Gender; label: string }[] = [
    { gender: "male", label: copy.male },
    { gender: "female", label: copy.female },
  ];

  return (
    <div className="rounded-3xl border border-white/10 bg-[#0b1f3a] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-white">
          <span className="flex size-7 items-center justify-center rounded-lg bg-[#1d6bff]/25 text-[#7dd3fc]">
            <PersonStanding className="size-4" aria-hidden />
          </span>
          {copy.title}
        </p>
        <p className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          <CircleCheck className="size-3.5" aria-hidden />
          {copy.completed}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {figures.map(({ gender, label }) => (
          <figure key={gender} className="overflow-hidden rounded-2xl bg-white">
            <div
              className="relative aspect-[3/4] bg-gradient-to-b from-slate-50 to-slate-200"
              role="img"
              aria-label={`${label}: ${SAMPLE_POINTS[gender].length} lesiones de muestra`}
            >
              <BodyFigure3D gender={gender} />
              <AnalysisWatermark tone="light" className="absolute bottom-3 left-3 w-[60%]" />
            </div>
            <figcaption className="px-3 py-2 text-xs">
              <span className="font-semibold text-(--landing-navy)">{label}</span>
              <span className="text-(--landing-muted)"> · {copy.frontView}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-slate-300">
        {RISKS.map((risk) => (
          <li key={risk} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: RISK_COLORS[risk] }} aria-hidden />
            {copy.risk[risk]} · {counts[risk]}
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="text-sm font-semibold text-white">{copy.noteTitle}</p>
        <p className="mt-1 text-sm text-slate-300">{copy.note}</p>
      </div>
    </div>
  );
}
