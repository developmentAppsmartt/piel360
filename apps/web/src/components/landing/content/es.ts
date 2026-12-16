import { businessEs } from "./es-business";
import { faqEs } from "./es-faq";
import type { LandingContent } from "./types";

const formatCount = (n: number) => n.toLocaleString("es-CO");

/** El plan mixto cubre varios tipos: queda en «por análisis» a secas. */
const PER_ANALYSIS_KIND = {
  aesthetic: " estético",
  derm: " dermatológico",
  fototipo: " de fototipo",
  mixed: "",
} as const;

export const landingEs: LandingContent = {
  meta: {
    title: "PIEL 360 · Análisis Estético y Dermatológico con Inteligencia Artificial",
    description:
      "Analice la piel en segundos con IA: análisis estético con la cámara del celular y análisis dermatológico con mapa corporal, CRM especializado y seguimiento clínico.",
    siteName: "PIEL 360",
  },
  nav: {
    links: [
      { label: "Servicios", href: "#servicios" },
      { label: "El Reto", href: "#problema" },
      { label: "Cómo funciona", href: "#como-funciona" },
      { label: "Beneficios", href: "#beneficios" },
      { label: "Planes", href: "#planes" },
      { label: "FAQ", href: "#preguntas" },
    ],
    login: "Ingresar",
    cta: "Solicitar demo",
  },
  hero: {
    eyebrow: "Inteligencia Artificial aplicada a la piel",
    title:
      "Inteligencia Artificial para el Futuro del Diagnóstico Dermatológico, la Medicina Estética y Cosmetología",
    subtitle:
      "Transforme su clínica, spa médico o consultorio con una plataforma inteligente capaz de analizar la piel en segundos, detectar alteraciones cutáneas y recomendar tratamientos personalizados.",
    tagline: "Explora tu piel, entiende tu salud.",
    ctaDemo: "Solicitar Demo",
    ctaVideo: "Ver Video",
    ctaPlans: "Conocer Planes",
    stats: [
      { value: "<10s", label: "por análisis" },
      { value: "15+", label: "parámetros de piel" },
      { value: "360°", label: "seguimiento clínico" },
    ],
    videoPending: "El video de presentación estará disponible muy pronto.",
  },
  dual: {
    aesthetic: {
      kicker: "Servicio 1",
      title: "Análisis Estético con IA",
      text: "Mapa de calor del rostro con edad de la piel, arrugas, poros, manchas y más, solo con la cámara de un celular o tablet.",
      cta: "Probar análisis estético",
    },
    derm: {
      kicker: "Servicio 2",
      title: "Análisis Dermatológico con IA",
      text: "Fotografías clínicas, detección de lesiones sospechosas y mapa corporal para priorizar y hacer seguimiento.",
      cta: "Probar análisis dermatológico",
    },
  },
  whatIs: {
    kicker: "¿Qué es PIEL 360?",
    title: "Una plataforma. Todo el ciclo de la piel.",
    text: "Visión por computador, inteligencia artificial y un CRM especializado para diagnósticos rápidos, seguimiento clínico y recomendaciones personalizadas.",
    pillars: [
      { title: "Visión por computador", text: "Lee la piel en cada fotografía, píxel a píxel." },
      { title: "Inteligencia Artificial", text: "Modelos entrenados para el análisis estético y dermatológico." },
      { title: "CRM especializado", text: "Pacientes, historia clínica, citas y reportes en un solo lugar." },
      { title: "Apps móviles", text: "App para el profesional y app para el paciente." },
    ],
  },
  aesthetic: {
    kicker: "Módulo 1",
    title: "Análisis Estético con IA",
    text: "Solo con la cámara de un smartphone o tablet. Sin equipos costosos.",
    parameters: [
      "Edad de la piel",
      "Arrugas",
      "Poros",
      "Textura",
      "Hidratación",
      "Oleosidad",
      "Eritema",
      "Pigmentación",
      "Brillo",
      "Elasticidad",
      "Acné",
      "Ojeras",
      "Manchas",
      "Sensibilidad",
      "Producción de sebo",
    ],
    note: "Cada parámetro con su puntaje, su mapa sobre el rostro y una recomendación.",
  },
  derm: {
    kicker: "Módulo 2",
    title: "Análisis Dermatológico con IA",
    text: "Del registro fotográfico a la priorización del paciente, con el historial completo a la mano.",
    capabilities: [
      "Fotografías clínicas",
      "Análisis de lesiones cutáneas",
      "Detección de lesiones sospechosas",
      "Priorización de pacientes",
      "Mapa corporal",
      "Comparación de la evolución",
      "Seguimiento clínico",
      "Múltiples fotografías",
      "Historial completo",
    ],
    disclaimer: "La IA apoya al médico: nunca lo reemplaza. La decisión clínica es siempre del profesional.",
    bodyMap: {
      title: "Body Mapping · Mapa corporal",
      completed: (points) => `Escaneo completado · ${points} puntos`,
      male: "Paciente masculino",
      female: "Paciente femenina",
      frontView: "vista frontal",
      risk: { low: "Riesgo bajo", medium: "Riesgo medio", high: "Riesgo alto" },
      noteTitle: "Vista corporal",
      note: "Cada punto es una lesión registrada. La IA prioriza las de riesgo alto para revisión médica y compara su evolución entre consultas.",
    },
  },
  business: businessEs,
  steps: {
    kicker: "¿Cómo funciona?",
    title: "De la foto a la recomendación en 5 pasos",
    items: [
      { title: "Capturar fotografías", text: "Con el celular, la tablet o la cámara de la consulta." },
      { title: "Procesamiento IA", text: "Los modelos analizan cada imagen." },
      { title: "Resultados en segundos", text: "Puntajes, mapas y hallazgos listos para revisar." },
      { title: "CRM", text: "Todo queda en la historia del paciente." },
      { title: "Recomendaciones", text: "Tratamientos y rutinas personalizadas." },
    ],
  },
  benefits: {
    kicker: "Beneficios",
    title: "Más pacientes. Diagnósticos más rápidos. Diferenciación real.",
    items: [
      { title: "Diagnóstico rápido", text: "Resultados en segundos, en la misma consulta." },
      { title: "IA avanzada", text: "Modelos especializados en piel." },
      { title: "Historial clínico", text: "Cada análisis queda en la ficha del paciente." },
      { title: "CRM especializado", text: "Pensado para dermatología y estética." },
      { title: "Comparación evolutiva", text: "Antes y después con fechas y puntajes." },
      { title: "Teledermatología", text: "Atienda y haga seguimiento a distancia." },
      { title: "Seguimiento automático", text: "Recordatorios y controles sin esfuerzo." },
      { title: "Mapa corporal", text: "Ubique cada lesión en el cuerpo." },
      { title: "Alertas inteligentes", text: "Las lesiones de riesgo, primero." },
      { title: "Recomendaciones personalizadas", text: "Rutinas y tratamientos a la medida." },
    ],
  },
  useCases: {
    kicker: "Casos de uso",
    title: "Para quién es PIEL 360",
    items: [
      "Dermatólogos",
      "Hospitales",
      "EPS / IPS",
      "Spas médicos",
      "Cosmetólogos",
      "Centros estéticos",
      "Medicina funcional",
      "Telemedicina",
    ],
  },
  pricing: {
    kicker: "Planes y precios",
    title: "Elija el plan de su consulta",
    text: "Precios vigentes del catálogo de PIEL 360. ¿Necesita más volumen o varias sedes? Armamos un plan a la medida.",
    tabs: { aesthetic: "Análisis estético", derm: "Análisis dermatológico" },
    perPeriod: (days) => (days === 30 ? "/ mes" : days === 365 ? "/ año" : `/ ${days} días`),
    users: (n) => (n === 1 ? "1" : `Hasta ${formatCount(n)}`),
    popular: "Recomendado",
    custom: {
      title: "A la medida",
      text: "¿Volumen alto, varias sedes o integración con su sistema?",
      cta: "Cotizar",
    },
    empty: "Por ahora no hay planes de este tipo publicados. Solicite su cotización y le enviamos los vigentes.",
    taxNote: "Precios en pesos colombianos. El IVA se incluye cuando aplica.",
    typeLabel: "Tipo de análisis",
    segments: { individual: "Planes individuales", business: "Planes empresariales" },
    showing: (count, segment, type) => {
      const one = count === 1;
      const kind =
        segment === "individual" ? (one ? "individual" : "individuales") : one ? "empresarial" : "empresariales";
      return `Mostrando ${count} ${one ? "plan" : "planes"} ${kind} de ${type}`;
    },
    choosePlan: "Elegir plan",
    groups: { volume: "Volumen", features: "Qué incluye" },
    rows: { analyses: "Análisis incluidos", users: "Usuarios", perAnalysis: "Costo por análisis" },
    featureColumn: "Características",
    families: { aesthetic: "Análisis estético", fototipo: "Fototipo" },
    perAnalysis: (price, saleType) => `≈ ${price} por análisis${PER_ANALYSIS_KIND[saleType]}`,
    ivaIncluded: "IVA incluido",
    analysesLabel: "análisis incluidos",
    usersLabel: (n) => (n === 1 ? "1 usuario" : `Hasta ${formatCount(n)} usuarios`),
    moreFeatures: (n) => `+${n} ${n === 1 ? "característica más" : "características más"} en la comparación`,
    compare: "Comparar todas las características",
  },
  testimonials: {
    kicker: "Casos de éxito",
    title: "Resultados que se ven",
    sampleBadge: "Ejemplo · pendiente de testimonio real",
    items: [
      {
        quote: "Texto de ejemplo: aquí irá la experiencia de una clínica con el análisis estético.",
        name: "Nombre del profesional",
        role: "Clínica estética · Ciudad",
        result: "+00 % de consultas",
      },
      {
        quote: "Texto de ejemplo: aquí irá la experiencia de un dermatólogo con el mapa corporal.",
        name: "Nombre del profesional",
        role: "Dermatología · Ciudad",
        result: "00 s por análisis",
      },
      {
        quote: "Texto de ejemplo: aquí irá el antes y después de un paciente en seguimiento.",
        name: "Nombre del profesional",
        role: "Spa médico · Ciudad",
        result: "Antes / después",
      },
    ],
  },
  faq: faqEs,
  form: {
    kicker: "Hablemos",
    title: "Explore su piel.",
    titleAccent: "Entienda su salud.",
    text: "Agende una demo de 30 minutos y vea PIEL 360 funcionando en su clínica.",
    responseTime: "Respondemos en menos de 24 h",
    email: "contacto@piel360.com",
    noSpam: "Sin spam. Sus datos están seguros.",
    fields: {
      name: "Nombre",
      business: "Clínica / negocio",
      email: "Email",
      phone: "Teléfono",
      interest: "Servicio de interés",
    },
    interests: { aesthetic: "Estético", derm: "Dermatológico", both: "Ambos" },
    ctaDemo: "Solicitar Demo",
    ctaMeeting: "Agendar Reunión",
    sending: "Enviando…",
    success: "¡Listo! Recibimos sus datos y un asesor le contactará muy pronto.",
    error: "No pudimos enviar sus datos. Revise los campos e inténtelo de nuevo.",
    privacy: "Al enviar acepta que PIEL 360 le contacte sobre este servicio.",
  },
  footer: {
    tagline: "Explora tu piel, entiende tu salud.",
    contactTitle: "Contacto",
    contact: [
      { label: "contacto@piel360.com", href: "mailto:contacto@piel360.com" },
      { label: "WhatsApp", href: "#", pending: true },
    ],
    socialTitle: "Redes",
    social: [
      { label: "LinkedIn", href: "#", pending: true },
      { label: "Instagram", href: "#", pending: true },
      { label: "Facebook", href: "#", pending: true },
      { label: "YouTube", href: "#", pending: true },
    ],
    legal: [
      { label: "Política de privacidad", href: "/privacidad" },
      { label: "Términos y condiciones", href: "/terminos" },
    ],
    pending: "Próximamente",
    rights: (year) => `© ${year} PIEL 360. Todos los derechos reservados.`,
  },
};
