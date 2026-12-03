/**
 * Rangos de puntuación del análisis estético (Configuración → Personalización).
 *
 * El profesional o la empresa puede, por métrica, mover los límites de
 * Regular / Promedio / Buena y reemplazar el texto de cada nivel.
 * Lo que no se configura usa los valores de este archivo.
 */
import {
  sanitizeDescriptiveTexts,
  type AnalisisPiel360DescriptiveTexts,
} from "./analisis-piel360-descriptive-texts.js";
import { reportableCategoryKey } from "./skin-report.js";
import {
  ANALISIS_PIEL360_MAIN_METRIC_TYPES,
  type AnalisisPiel360ScoreBand,
} from "./youcam-report.js";

export const ANALISIS_PIEL360_SCORE_BANDS: readonly AnalisisPiel360ScoreBand[] = [
  "regular",
  "promedio",
  "buena",
];

/** Clave de la puntuación general (el `type` que trae la IA para ella). */
export const ANALISIS_PIEL360_OVERALL_TYPE = "all";

/** Métricas que se configuran: la puntuación general (la barra del reporte la
 * usa) y una por tipo de análisis estético. */
export const ANALISIS_PIEL360_SCORE_CONFIG_METRICS: readonly string[] = [
  ANALISIS_PIEL360_OVERALL_TYPE,
  ...ANALISIS_PIEL360_MAIN_METRIC_TYPES,
];

/**
 * Subcategorías (regiones) que se configuran aparte de su métrica. Son las
 * que trae el proveedor bajo el mismo `type` (verificadas en producción);
 * `whole` es la métrica general. Lo que una subcategoría no defina lo hereda
 * de su métrica.
 */
export const ANALISIS_PIEL360_SCORE_SUBCATEGORIES: Readonly<Record<string, readonly string[]>> = {
  hd_wrinkle: ["forehead", "glabellar", "crowfeet", "periocular", "nasolabial", "marionette"],
  hd_pore: ["forehead", "nose", "cheek"],
};

/** Clave en `metrics`: `hd_wrinkle:forehead` para una subcategoría
 * configurable; la métrica sola para cualquier otra región. */
export function scoreConfigKey(type: string, region?: string | null): string {
  const normalized = region?.trim().toLowerCase() || null;
  return normalized &&
    ANALISIS_PIEL360_SCORE_SUBCATEGORIES[type]?.includes(normalized)
    ? reportableCategoryKey(type, normalized)
    : type;
}

/** `hd_wrinkle:forehead` → { type: "hd_wrinkle", region: "forehead" }. */
export function parseScoreConfigKey(key: string): { type: string; region: string | null } {
  const [type = key, region] = key.split(":");
  return { type, region: region ?? null };
}

/** Todas las claves configurables: primero las métricas y después sus
 * subcategorías (al validar, la subcategoría necesita a su métrica ya lista). */
export const ANALISIS_PIEL360_SCORE_CONFIG_KEYS: readonly string[] = [
  ...ANALISIS_PIEL360_SCORE_CONFIG_METRICS,
  ...Object.entries(ANALISIS_PIEL360_SCORE_SUBCATEGORIES).flatMap(([type, regions]) =>
    regions.map((region) => reportableCategoryKey(type, region)),
  ),
];

/** Puntaje < regularMax → Regular; < promedioMax → Promedio; resto → Buena. */
export const DEFAULT_SCORE_RANGES = { regularMax: 70, promedioMax: 90 } as const;

export type AnalisisPiel360BandTexts = Partial<Record<AnalisisPiel360ScoreBand, string | null>>;

/** Lo que guarda la cuenta por métrica; todo opcional (= valor por defecto). */
export type AnalisisPiel360MetricScoreConfig = {
  /** Puntaje desde el que empieza Promedio (Regular = 0 … regularMax − 1). */
  regularMax?: number | null;
  /** Puntaje desde el que empieza Buena (Promedio = regularMax … promedioMax − 1). */
  promedioMax?: number | null;
  texts?: AnalisisPiel360BandTexts;
};

/** Rangos y textos por métrica, más los textos de biotipo y fototipo. */
export type AnalisisPiel360ScoreConfig = AnalisisPiel360DescriptiveTexts & {
  metrics: Record<string, AnalisisPiel360MetricScoreConfig>;
};

export const DEFAULT_ANALISIS_PIEL360_SCORE_CONFIG: AnalisisPiel360ScoreConfig = { metrics: {} };

/** Consejos accionables por nivel (estilo reporte Perfect). */
export const ANALISIS_PIEL360_DEFAULT_ADVICE: Record<string, Record<AnalisisPiel360ScoreBand, string>> = {
  hd_wrinkle: {
    regular:
      "La exposición solar acelera las arrugas. Usa protector solar SPF 30 o superior a diario y reaplícalo. Un retinoide nocturno puede ayudar bajo supervisión profesional.",
    promedio:
      "Vas por buen camino. Refuerza SPF a diario y considera un sérum con péptidos o retinol suave para mejorar la apariencia de las líneas.",
    buena:
      "¡Se ve muy bien! Mantén el SPF para proteger esa piel suave y evita hábitos que sequen o irradien el rostro.",
  },
  hd_age_spot: {
    regular:
      "Las manchas suelen relacionarse con el sol. Prioriza SPF diario y consulta opciones de despigmentación (vitamina C, niacinamida) con tu dermatólogo.",
    promedio:
      "Hay algo de pigmentación. Un antioxidante por la mañana y SPF constante ayudan a uniformar el tono con el tiempo.",
    buena:
      "Tu tono se ve uniforme. Sigue con protección solar para evitar nuevas manchas.",
  },
  hd_texture: {
    regular:
      "La textura irregular mejora con hidratación constante y exfoliación suave (AHA/BHA) 1–2 veces por semana, según tolerancia.",
    promedio:
      "Un poco de cuidado extra puede alisar zonas ásperas: hidratante rico y exfoliación suave ocasional.",
    buena:
      "La superficie se ve pareja. Mantén hidratación y SPF para conservar ese acabado.",
  },
  hd_dark_circle: {
    regular:
      "Las ojeras mejoran con sueño, menos sal y un contorno con cafeína o vitamina K. Si persisten, valora valoración clínica.",
    promedio:
      "Un contorno de ojos hidratante y descanso regular pueden suavizar la zona periocular.",
    buena:
      "La zona bajo los ojos se ve descansada. Mantén la rutina de contorno y descanso.",
  },
  hd_firmness: {
    regular:
      "La firmeza responde a SPF, hábitos saludables y activos como péptidos o retinoides. Evita el tabaco y la deshidratación.",
    promedio:
      "Un sérum reafirmante y masajes faciales suaves pueden apoyar el contorno con el tiempo.",
    buena: "Buen tono y soporte cutáneo. Mantén hidratación y protección solar.",
  },
  hd_pore: {
    regular:
      "Limpieza suave dos veces al día y niacinamida ayudan a que los poros se vean menos. Evita productos comedogénicos.",
    promedio:
      "Equilibra grasa e hidratación: limpia sin resecar y usa un tónico con BHA si tu piel lo tolera.",
    buena:
      "Los poros se ven controlados. Mantén una limpieza consistente y no abuses de la exfoliación.",
  },
  hd_acne: {
    regular:
      "Mantén una rutina suave (limpiador + hidratante no graso). Evita exprimir lesiones y consulta si el acné es inflamatorio.",
    promedio:
      "Controla el exceso de grasa sin resecar. Un tratamiento local con ácido salicílico puede ayudar en brotes leves.",
    buena:
      "Pocos signos de acné. Sigue una rutina limpia y no abrasiva para prevenir brotes.",
  },
  hd_moisture: {
    regular:
      "Tu piel parece necesitar más agua. Usa un hidratante con humectantes (glicerina, ácido hialurónico) mañana y noche.",
    promedio:
      "Un poco más de hidratación podría mejorar la suavidad. No olvides beber agua y usar crema tras limpiar.",
    buena:
      "Buen nivel de hidratación aparente. Mantén tu crema habitual y ajusta en climas secos.",
  },
  hd_oiliness: {
    regular:
      "Exceso de brillo: limpia con gel suave, evita cremas muy oclusivas y prueba niacinamida para equilibrar sebo.",
    promedio: "Brillo moderado. Usa hidratante en gel y un protector oil-free.",
    buena: "Sebo bien controlado. Mantén la rutina equilibrada sin resecar.",
  },
  hd_radiance: {
    regular:
      "Para más luminosidad: exfoliación suave, vitamina C por la mañana y buena hidratación.",
    promedio: "Un boost de antioxidantes y SPF puede potenciar el brillo saludable.",
    buena: "La piel se ve luminosa. Mantén antioxidantes y protección solar.",
  },
  hd_redness: {
    regular:
      "Prioriza productos calmantes (centella, ceramidas) y evita alcohol/fragancias. Usa SPF mineral si hay sensibilidad.",
    promedio:
      "Calma la piel con hidratantes barrera y reduce exfoliantes fuertes unos días.",
    buena: "Poco eritema. Sigue con productos suaves y protección solar.",
  },
  hd_eye_bag: {
    regular:
      "Reduce sal y eleva la cabecera al dormir. Contornos fríos y cafeína pueden aliviar temporalmente.",
    promedio:
      "Descanso y drenaje suave ayudan. Mantén el contorno de ojos hidratante.",
    buena: "Poca evidencia de bolsas. Mantén hábitos de sueño y cuidado periocular.",
  },
  hd_tear_trough: {
    regular:
      "Hidrata el contorno y evita frotar. Si el surco es profundo, un especialista puede orientar opciones.",
    promedio: "Un contorno nutritivo y SPF ayudan a que la zona se vea más uniforme.",
    buena: "El contorno se ve suave. Mantén la rutina periocular.",
  },
  hd_droopy_upper_eyelid: {
    regular:
      "La flacidez del párpado superior suele ser multifactorial. SPF y hábitos saludables ayudan; valora valoración clínica si molesta.",
    promedio: "Mantén el contorno hidratado y protección solar en la zona ocular.",
    buena: "Buen soporte del párpado superior. Continúa con cuidado suave.",
  },
  hd_droopy_lower_eyelid: {
    regular:
      "Cuida la zona con contorno hidratante y evita tirones. Consulta si hay cambios notables.",
    promedio: "Hidratación y descanso apoyan el contorno inferior.",
    buena: "El párpado inferior se ve firme. Mantén tu rutina actual.",
  },
  hd_skin_type: {
    regular:
      "Adapta limpiador e hidratante a tu tipo de piel y evita productos que la desequilibren.",
    promedio:
      "Elige productos acordes a tu tipo (grasa, seca o mixta) para mantener el equilibrio.",
    buena:
      "Tu tipo de piel está bien caracterizado. Mantén una rutina coherente con él.",
  },
};

export const ANALISIS_PIEL360_FALLBACK_ADVICE: Record<AnalisisPiel360ScoreBand, string> = {
  regular:
    "Con un poco más de cuidado enfocado puedes mejorar esta área. Revisa la rutina y la protección solar diaria.",
  promedio:
    "Vas en buen camino. Pequeños ajustes en hidratación y SPF pueden llevarte al siguiente nivel.",
  buena: "¡Excelente resultado en esta métrica! Mantén tu rutina y la protección solar.",
};

export function defaultAnalisisPiel360Advice(
  type: string | null | undefined,
  band: AnalisisPiel360ScoreBand,
): string {
  return (type && ANALISIS_PIEL360_DEFAULT_ADVICE[type]?.[band]) || ANALISIS_PIEL360_FALLBACK_ADVICE[band];
}

export type ResolvedScoreRanges = { regularMax: number; promedioMax: number };

/** Lo configurado que aplica, del más específico al más general: la
 * subcategoría (si `region` es una configurable) y luego su métrica. */
function configEntries(
  config: AnalisisPiel360ScoreConfig | null | undefined,
  type: string | null | undefined,
  region?: string | null,
): AnalisisPiel360MetricScoreConfig[] {
  if (!type) return [];
  const key = scoreConfigKey(type, region);
  return [key !== type ? config?.metrics?.[key] : undefined, config?.metrics?.[type]].filter(
    (entry): entry is AnalisisPiel360MetricScoreConfig => !!entry,
  );
}

export function resolveScoreRanges(
  config: AnalisisPiel360ScoreConfig | null | undefined,
  type: string | null | undefined,
  region?: string | null,
): ResolvedScoreRanges {
  const entries = configEntries(config, type, region);
  return {
    regularMax:
      entries.find((e) => e.regularMax != null)?.regularMax ?? DEFAULT_SCORE_RANGES.regularMax,
    promedioMax:
      entries.find((e) => e.promedioMax != null)?.promedioMax ?? DEFAULT_SCORE_RANGES.promedioMax,
  };
}

export function configuredAnalisisPiel360ScoreBand(
  score: number,
  type: string | null | undefined,
  config: AnalisisPiel360ScoreConfig | null | undefined,
  region?: string | null,
): AnalisisPiel360ScoreBand {
  const { regularMax, promedioMax } = resolveScoreRanges(config, type, region);
  if (score < regularMax) return "regular";
  if (score < promedioMax) return "promedio";
  return "buena";
}

/** Texto del nivel: el de la subcategoría, el de la métrica o el de PIEL 360. */
export function configuredAnalisisPiel360Advice(
  type: string | null | undefined,
  band: AnalisisPiel360ScoreBand,
  config: AnalisisPiel360ScoreConfig | null | undefined,
  region?: string | null,
): string {
  const custom = configEntries(config, type, region)
    .map((entry) => entry.texts?.[band])
    .find((text) => text?.trim());
  return custom ?? defaultAnalisisPiel360Advice(type, band);
}

/**
 * Valida y limpia lo que envía el CRM; lanza un mensaje legible si algo no
 * cuadra. Solo guarda lo que difiere de lo heredado (el valor por defecto en
 * una métrica, su métrica en una subcategoría): así lo que no se tocó sigue a
 * su base si esta cambia después.
 */
export function sanitizeAnalisisPiel360ScoreConfig(input: unknown): AnalisisPiel360ScoreConfig {
  const raw = (input ?? {}) as Partial<AnalisisPiel360ScoreConfig>;
  const int = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v) ? Math.round(v) : null;
  const metrics: Record<string, AnalisisPiel360MetricScoreConfig> = {};
  for (const key of ANALISIS_PIEL360_SCORE_CONFIG_KEYS) {
    const m = raw.metrics?.[key];
    if (!m) continue;
    const { type, region } = parseScoreConfigKey(key);
    // Las métricas van primero en la lista: aquí ya están limpias.
    const base = region ? { metrics } : null;
    const inherited = resolveScoreRanges(base, type);
    const reg = int(m.regularMax) ?? inherited.regularMax;
    const prom = int(m.promedioMax) ?? inherited.promedioMax;
    if (reg < 1 || prom > 100 || reg >= prom) {
      throw new Error(
        "Regular, Promedio y Buena deben ir en orden y cada uno tener al menos un punto.",
      );
    }
    const entry: AnalisisPiel360MetricScoreConfig = {};
    if (reg !== inherited.regularMax) entry.regularMax = reg;
    if (prom !== inherited.promedioMax) entry.promedioMax = prom;
    const texts: AnalisisPiel360BandTexts = {};
    for (const band of ANALISIS_PIEL360_SCORE_BANDS) {
      const value = m.texts?.[band];
      const text = typeof value === "string" ? value.trim().slice(0, 1000) : "";
      if (text && text !== configuredAnalisisPiel360Advice(type, band, base)) {
        texts[band] = text;
      }
    }
    if (Object.keys(texts).length) entry.texts = texts;
    if (Object.keys(entry).length) metrics[key] = entry;
  }
  return { metrics, ...sanitizeDescriptiveTexts(raw) };
}
