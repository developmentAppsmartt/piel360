import type { Gender } from "@/lib/body-model";

export type RiskLevel = "low" | "medium" | "high";
export type SamplePoint = { at: [number, number, number]; risk: RiskLevel };

/**
 * Lesiones de muestra para la landing, en el espacio del modelo normalizado
 * (1,8 de alto, Y hacia arriba, Z hacia el frente: ver `normalizeModel`).
 * `placeSavedPoint` las pega a la piel, así que basta con ponerlas cerca.
 */
export const SAMPLE_POINTS: Record<Gender, SamplePoint[]> = {
  male: [
    { at: [0.03, 1.84, 0.1], risk: "low" },
    { at: [-0.05, 1.8, 0.09], risk: "medium" },
    { at: [0, 1.74, 0.06], risk: "low" },
    { at: [0.2, 1.62, 0.08], risk: "medium" },
    { at: [0.12, 1.48, 0.13], risk: "high" },
    { at: [-0.1, 1.42, 0.13], risk: "low" },
    { at: [0.08, 1.2, 0.12], risk: "low" },
    { at: [-0.06, 1.05, 0.12], risk: "medium" },
    { at: [0.45, 1.55, 0.03], risk: "low" },
    { at: [-0.6, 1.55, 0.03], risk: "low" },
    { at: [0.1, 0.6, 0.07], risk: "low" },
    { at: [-0.1, 0.35, 0.06], risk: "high" },
    { at: [0.12, 0.15, 0.05], risk: "low" },
  ],
  female: [
    { at: [0.04, 1.82, 0.1], risk: "low" },
    { at: [-0.03, 1.86, 0.09], risk: "low" },
    { at: [0.1, 1.46, 0.13], risk: "medium" },
    { at: [-0.12, 1.38, 0.12], risk: "low" },
    { at: [0, 1.15, 0.12], risk: "high" },
    { at: [0.07, 1, 0.12], risk: "low" },
    { at: [-0.4, 1.55, 0.03], risk: "medium" },
    { at: [0.55, 1.55, 0.03], risk: "low" },
    { at: [-0.09, 0.65, 0.07], risk: "medium" },
    { at: [0.1, 0.4, 0.06], risk: "low" },
  ],
};

export function riskCounts(): Record<RiskLevel, number> {
  const all = [...SAMPLE_POINTS.male, ...SAMPLE_POINTS.female];
  return {
    low: all.filter((p) => p.risk === "low").length,
    medium: all.filter((p) => p.risk === "medium").length,
    high: all.filter((p) => p.risk === "high").length,
  };
}
