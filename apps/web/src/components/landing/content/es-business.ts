import type { BusinessContent } from "./types";

/** Secciones de negocio, con los textos y cifras de la landing del cliente. */
export const businessEs: BusinessContent = {
  problem: {
    kicker: "El problema del sector",
    title: "Captas pacientes. Pero el negocio se pierde después de la primera cita.",
    stats: [
      { value: "6 de 10", label: "no regresan", text: "Sin contacto posterior, no hay segunda sesión." },
      { value: "Excel + chat", label: "seguimiento manual", text: "Notas dispersas y olvidos constantes." },
      { value: "1 de 3", label: "tratamientos incompletos", text: "Protocolos abandonados, resultados que no se ven." },
      { value: "Sin recompra", label: "productos olvidados", text: "El paciente compra en otro lugar." },
    ],
    solution: "La solución: medir, mostrar la evolución y dar seguimiento automático a cada paciente.",
    solutionCta: "Conocer PIEL 360",
  },
  journey: {
    kicker: "Dónde se pierde el ingreso",
    title: "El recorrido del paciente: cada etapa sin seguimiento es una venta perdida",
    stages: [
      {
        when: "Día 0",
        title: "Primera consulta",
        text: "El paciente sale con indicaciones verbales y sin evidencia visual de su estado.",
        outcome: "No hay base para comparar",
      },
      {
        when: "Semana 2",
        title: "Segunda sesión",
        text: "Nadie le recuerda ni le muestra su avance. La cita se cancela o se olvida.",
        outcome: "Tratamiento incompleto",
      },
      {
        when: "Mes 2",
        title: "Se acaba el producto",
        text: "Sin aviso ni rutina guardada, busca el producto en una farmacia o en línea.",
        outcome: "Recompra perdida",
      },
      {
        when: "Con PIEL 360",
        title: "Ciclo continuo",
        text: "Evolución medida, recordatorio automático y recomendación en el momento justo.",
        outcome: "Paciente recurrente",
      },
    ],
  },
  beforeAfter: {
    kicker: "Sin y con PIEL 360",
    title: "Así cambia su clínica en tres meses",
    without: {
      title: "Sin PIEL 360",
      items: [
        "Seguimiento en hojas de cálculo y WhatsApp personal",
        "Resultados difíciles de demostrar al paciente",
        "Pacientes inactivos que nadie reactiva",
        "Productos recomendados sin control de recompra",
        "Ingreso impredecible mes a mes",
      ],
    },
    with: {
      title: "Con PIEL 360",
      items: [
        "Seguimiento automático por paciente y tratamiento",
        "Evolución objetiva con IA, antes y después",
        "Alertas para reactivar pacientes inactivos",
        "Rutinas y recompra con recordatorio",
        "Ingreso recurrente y medible",
      ],
    },
  },
  levers: {
    kicker: "Más consumo, más recompra",
    title: "Tres palancas para que cada paciente valga más",
    items: [
      {
        title: "Más sesiones",
        text: "Planes de tratamiento con progreso visible y recordatorios para completar el protocolo.",
        value: "2.4x",
        label: "sesiones por paciente",
      },
      {
        title: "Más servicios",
        text: "El análisis detecta nuevas necesidades y sugiere el siguiente tratamiento adecuado.",
        value: "+30%",
        label: "ticket promedio",
      },
      {
        title: "Más recompra",
        text: "Rutina personalizada y aviso antes de que el producto se termine, con compra en un clic.",
        value: "+42%",
        label: "recompra de productos",
      },
    ],
    sequenceTitle: "Secuencia automática de seguimiento",
    sequence: [
      { day: "Día 1", text: "Cuidados post-consulta" },
      { day: "Día 7", text: "Control de evolución con foto" },
      { day: "Día 14", text: "Agenda la próxima sesión" },
      { day: "Día 45", text: "Aviso de recompra de producto" },
      { day: "Día 90", text: "Reactivación y nuevo plan" },
    ],
  },
  impact: {
    kicker: "Impacto en el negocio",
    title: "Recupere los pacientes que hoy no vuelven",
    text: "Con 200 pacientes activos, subir la retención 35% puede representar miles de dólares adicionales al año.",
    cta: "Calcular mi caso en una demo",
    stats: [
      { value: "+35%", label: "retención" },
      { value: "2.4x", label: "sesiones por paciente" },
      { value: "+42%", label: "recompra" },
      { value: "-60%", label: "tareas manuales" },
    ],
  },
};
