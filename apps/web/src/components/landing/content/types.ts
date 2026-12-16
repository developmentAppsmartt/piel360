/** Todo el texto de la landing pasa por aquí: para el inglés basta con un
 * `en.ts` del mismo tipo, sin tocar las secciones. */

import type { PublicPlan } from "@/lib/public-plans";

export type LandingLink = { label: string; href: string };

/** Un dato que el cliente todavía no ha entregado se marca `pending`: la
 * landing lo pinta con la etiqueta «Próximamente» en vez de inventarlo. */
export type PendingLink = LandingLink & { pending?: boolean };

export type LandingCard = { title: string; text: string };

/** Respuesta de una pregunta frecuente: párrafos, viñetas o una tabla. */
export type FaqBlock =
  | { p: string }
  | { list: string[] }
  | { table: { head: string[]; rows: string[][] } };

export type FaqItem = { q: string; a: FaqBlock[] };

export type LandingStat = { value: string; label: string };

/** Las secciones de negocio de la landing del cliente (problema, recorrido,
 * antes y después, palancas e impacto). */
export type BusinessContent = {
  problem: {
    kicker: string;
    title: string;
    stats: (LandingStat & { text: string })[];
    solution: string;
    solutionCta: string;
  };
  journey: {
    kicker: string;
    title: string;
    stages: { when: string; title: string; text: string; outcome: string }[];
  };
  beforeAfter: {
    kicker: string;
    title: string;
    without: { title: string; items: string[] };
    with: { title: string; items: string[] };
  };
  levers: {
    kicker: string;
    title: string;
    items: (LandingCard & LandingStat)[];
    sequenceTitle: string;
    sequence: { day: string; text: string }[];
  };
  impact: { kicker: string; title: string; text: string; cta: string; stats: LandingStat[] };
};

export type LandingContent = {
  meta: { title: string; description: string; siteName: string };
  nav: { links: LandingLink[]; login: string; cta: string };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    tagline: string;
    ctaDemo: string;
    ctaVideo: string;
    ctaPlans: string;
    stats: { value: string; label: string }[];
    videoPending: string;
  };
  dual: {
    aesthetic: { kicker: string; title: string; text: string; cta: string };
    derm: { kicker: string; title: string; text: string; cta: string };
  };
  whatIs: { kicker: string; title: string; text: string; pillars: LandingCard[] };
  aesthetic: {
    kicker: string;
    title: string;
    text: string;
    parameters: string[];
    note: string;
  };
  derm: {
    kicker: string;
    title: string;
    text: string;
    capabilities: string[];
    disclaimer: string;
    bodyMap: {
      title: string;
      completed: (points: number) => string;
      male: string;
      female: string;
      frontView: string;
      risk: { low: string; medium: string; high: string };
      noteTitle: string;
      note: string;
    };
  };
  business: BusinessContent;
  steps: { kicker: string; title: string; items: LandingCard[] };
  benefits: { kicker: string; title: string; items: LandingCard[] };
  useCases: { kicker: string; title: string; items: string[] };
  pricing: {
    kicker: string;
    title: string;
    text: string;
    tabs: { aesthetic: string; derm: string };
    perPeriod: (days: number) => string;
    users: (n: number) => string;
    popular: string;
    custom: { title: string; text: string; cta: string };
    empty: string;
    taxNote: string;
    /** Selector y tabla comparativa (una columna por plan). */
    typeLabel: string;
    segments: { individual: string; business: string };
    showing: (count: number, segment: "individual" | "business", type: string) => string;
    choosePlan: string;
    groups: { volume: string; features: string };
    rows: { analyses: string; users: string; perAnalysis: string };
    featureColumn: string;
    /** Dentro de la pestaña estética: el análisis estético y el fototipo. */
    families: { aesthetic: string; fototipo: string };
    /** «por análisis estético»: el tipo sale de `PublicPlan.saleType`. */
    perAnalysis: (price: string, saleType: PublicPlan["saleType"]) => string;
    ivaIncluded: string;
    analysesLabel: string;
    usersLabel: (n: number) => string;
    moreFeatures: (n: number) => string;
    compare: string;
  };
  testimonials: {
    kicker: string;
    title: string;
    sampleBadge: string;
    items: { quote: string; name: string; role: string; result: string }[];
  };
  /** Un bloque por tipo de análisis, cada uno con su título. */
  faq: { kicker: string; title: string; groups: { title: string; items: FaqItem[] }[] };
  form: {
    kicker: string;
    /** El título va en dos partes: la segunda en color. */
    title: string;
    titleAccent: string;
    text: string;
    responseTime: string;
    email: string;
    noSpam: string;
    fields: {
      name: string;
      business: string;
      email: string;
      phone: string;
      interest: string;
    };
    interests: { aesthetic: string; derm: string; both: string };
    ctaDemo: string;
    ctaMeeting: string;
    sending: string;
    success: string;
    error: string;
    privacy: string;
  };
  footer: {
    tagline: string;
    contactTitle: string;
    contact: PendingLink[];
    socialTitle: string;
    social: PendingLink[];
    legal: PendingLink[];
    pending: string;
    rights: (year: number) => string;
  };
};
