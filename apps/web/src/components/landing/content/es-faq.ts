import type { LandingContent } from "./types";

/** Preguntas frecuentes del cliente (docs/preguntasFrecuentes/preguntas.md),
 * con su texto. El documento repite el número 3: aquí van en orden. */
export const faqEs: LandingContent["faq"] = {
  kicker: "Preguntas frecuentes",
  title: "Lo que más nos preguntan",
  items: [
    {
      q: "¿Qué ofrece Piel360 en su servicio de Análisis Estético y quiénes pueden utilizarlo?",
      a: [
        {
          p: "Piel360 es una plataforma de dermotecnología e inteligencia artificial diseñada para profesionales de la cosmetología, medicina estética y dermatología que buscan incorporar tecnología avanzada en sus servicios de valoración y seguimiento de la piel.",
        },
        { p: "Nuestro servicio de Análisis Estético cuenta con dos herramientas especializadas:" },
        {
          list: [
            "Análisis Estético Radar: permite evaluar diferentes condiciones y características de la piel mediante indicadores visuales, puntajes y porcentajes que facilitan la comprensión de su estado.",
            "Análisis Estético Active Match: permite relacionar las condiciones identificadas en la piel con productos dermocosméticos sugeridos, recomendaciones personalizadas y rutinas de cuidado facial.",
          ],
        },
        {
          p: "Con Piel360 podrás ofrecer a tus pacientes una experiencia tecnológica que facilita la valoración estética, la personalización de recomendaciones y el seguimiento de la evolución de su piel.",
        },
      ],
    },
    {
      q: "¿En qué dispositivos funciona?",
      a: [
        {
          list: [
            "Android 8.0 o superior.",
            "iPhone con iOS 14 o superior.",
            "iPad con iPadOS 14 o superior.",
            "Plataforma web CRM para la gestión y seguimiento de pacientes.",
          ],
        },
      ],
    },
    {
      q: "¿Cuál es la diferencia entre Piel360 y equipos de análisis de piel como VISIA y OPATRA?",
      a: [
        {
          p: "Aunque Piel360 y equipos como VISIA y OPATRA comparten el propósito de proporcionar información sobre las condiciones de la piel, utilizan tecnologías y enfoques diferentes.",
        },
        {
          p: "Los equipos tradicionales de análisis de piel suelen emplear cámaras especializadas y sistemas de iluminación como luz visible, polarizada y ultravioleta para obtener imágenes de distintas características cutáneas.",
        },
        {
          p: "Por su parte, Piel360 apuesta por un modelo de análisis digital mediante inteligencia artificial, que permite realizar valoraciones desde dispositivos móviles compatibles, sin depender de una cabina o equipo físico especializado.",
        },
        { p: "Estas son algunas de sus principales diferencias:" },
        {
          table: {
            head: ["Característica", "Piel360", "Equipos especializados"],
            rows: [
              ["Tecnología", "Inteligencia artificial y análisis de imágenes", "Cámaras y sistemas ópticos especializados"],
              ["Accesibilidad", "Android, iOS, iPadOS y CRM web", "Equipamiento físico específico"],
              ["Velocidad", "Análisis de hasta 22 condiciones en menos de 10 segundos", "Variable según equipo y protocolo"],
              [
                "Iluminación",
                "Análisis mediante imágenes capturadas en condiciones de iluminación adecuadas",
                "Luz visible, polarizada y/o UV, según equipo",
              ],
              ["Seguimiento", "Gestión digital y seguimiento mediante CRM", "Depende de las funcionalidades del equipo"],
              ["Inversión", "Modelo de suscripción por planes", "Compra de equipos y posibles costos de mantenimiento"],
            ],
          },
        },
      ],
    },
    {
      q: "¿Cuál es la ventaja de Piel360?",
      a: [
        {
          p: "Su principal diferencial es la accesibilidad tecnológica. Permite llevar herramientas de análisis de piel al consultorio, clínica, centro de estética o punto de atención, sin realizar la inversión inicial que representa adquirir equipos especializados.",
        },
        {
          p: "Además, integra herramientas digitales para la gestión de pacientes, seguimiento de resultados y servicios de telecosmetología y teledermatología, según las funcionalidades habilitadas.",
        },
        {
          p: "Piel360 no pretende sustituir los equipos de diagnóstico por imagen ni el criterio clínico del profesional. Es una alternativa tecnológica que amplía las posibilidades de valoración estética y análisis digital de la piel.",
        },
      ],
    },
    {
      q: "¿Qué condiciones de la piel puede identificar Piel360 y cuánto tarda en realizar un análisis?",
      a: [
        {
          p: "Piel360 utiliza modelos de inteligencia artificial para analizar imágenes de la piel e identificar hasta 22 condiciones cutáneas en menos de 10 segundos, mediante un proceso de captura y análisis.",
        },
        {
          p: "Los resultados permiten visualizar indicadores, puntajes y porcentajes que ayudan al profesional a comprender diferentes características de la piel y orientar sus recomendaciones.",
        },
        { p: "Esta información puede utilizarse como apoyo para:" },
        {
          list: [
            "Personalizar rutinas de cuidado facial.",
            "Recomendar productos dermocosméticos.",
            "Identificar características y necesidades de la piel.",
            "Realizar comparaciones entre diferentes valoraciones.",
            "Hacer seguimiento de la evolución estética del paciente.",
          ],
        },
        {
          p: "Los resultados generados por inteligencia artificial deben interpretarse según el alcance del servicio contratado y no constituyen por sí solos un diagnóstico médico.",
        },
      ],
    },
    {
      q: "¿Cómo funciona el servicio de suscripción de Piel360?",
      a: [
        {
          p: "Piel360 funciona mediante un modelo de suscripción por planes, diseñado para adaptarse a las necesidades de profesionales independientes, consultorios, clínicas y centros de estética.",
        },
        { p: "Puedes seleccionar el plan que mejor se ajuste al volumen de pacientes y a los servicios que deseas ofrecer." },
        { p: "¿Cómo funcionan los planes?" },
        {
          list: [
            "Seleccionas el plan de Análisis Estético o Análisis Dermatológico que deseas adquirir.",
            "Realizas la compra y activación de tu plan.",
            "Recibes las unidades de análisis incluidas en el plan contratado.",
            "Dispones de 300 días para consumir el número de análisis adquiridos, contados según las condiciones de vigencia de tu plan.",
            "Puedes gestionar tus análisis y utilizar las funcionalidades habilitadas durante la vigencia de tu suscripción.",
          ],
        },
      ],
    },
    {
      q: "¿Puedo cancelar mi suscripción?",
      a: [
        {
          p: "Sí. Puedes solicitar la cancelación de tu suscripción en cualquier momento durante la vigencia del plan, de acuerdo con las condiciones comerciales y de cancelación aplicables.",
        },
        {
          p: "La cancelación no implica necesariamente un reembolso de las unidades adquiridas ni una extensión de su vigencia.",
        },
      ],
    },
    {
      q: "¿Piel360 está diseñado para profesionales independientes o también para clínicas y centros de estética?",
      a: [
        { p: "Piel360 está diseñado para adaptarse a diferentes modelos de atención profesional." },
        { p: "Puedes utilizarlo si eres:" },
        {
          list: [
            "Dermatólogo.",
            "Médico estético.",
            "Cosmetólogo o cosmetóloga.",
            "Profesional independiente del sector de la belleza.",
            "Propietario o administrador de un centro de estética.",
            "Clínica o institución que ofrece servicios de cuidado de la piel.",
          ],
        },
        {
          p: "La plataforma permite incorporar herramientas de análisis digital en los procesos de atención, mejorar la experiencia del paciente y generar nuevas oportunidades comerciales mediante recomendaciones personalizadas de productos y rutinas dermocosméticas.",
        },
      ],
    },
    {
      q: "¿Qué beneficios obtiene mi consultorio o centro de estética al utilizar Piel360?",
      a: [
        { p: "Incorporar Piel360 significa integrar inteligencia artificial en la experiencia de atención y cuidado de la piel." },
        { p: "Entre sus principales beneficios se encuentran:" },
        {
          list: [
            "Diferenciación profesional: incorpora tecnología de inteligencia artificial a tus servicios.",
            "Experiencia visual: facilita que el paciente comprenda las condiciones de su piel mediante indicadores gráficos.",
            "Personalización: permite orientar recomendaciones de productos y rutinas según las características identificadas.",
            "Seguimiento: facilita comparar resultados de diferentes valoraciones.",
            "Optimización del tiempo: agiliza el proceso de análisis digital.",
            "Oportunidades comerciales: conecta el análisis de la piel con recomendaciones de productos dermocosméticos.",
            "Transformación digital: integra herramientas de gestión de pacientes mediante el CRM web.",
          ],
        },
        {
          p: "Piel360 convierte el análisis de la piel en una oportunidad para fortalecer la relación con tus pacientes y ofrecer servicios de mayor valor agregado.",
        },
      ],
    },
    {
      q: "¿Puedo personalizar Piel360 con el logo y los colores corporativos de mi marca?",
      a: [
        {
          p: "¡Sí! Piel360 te permite personalizar la identidad visual de la aplicación móvil mediante la configuración de elementos de branding, como tu logotipo y colores corporativos, para integrar la plataforma con la imagen de tu marca profesional o institución.",
        },
        {
          p: "Esta funcionalidad te permite ofrecer a tus pacientes una experiencia más personalizada, fortalecer el reconocimiento de tu marca y proyectar una imagen profesional y diferenciadora en cada interacción.",
        },
        { p: "Está diseñada para:" },
        {
          list: [
            "Dermatólogos.",
            "Médicos estéticos.",
            "Cosmetólogos y cosmetólogas.",
            "Profesionales independientes del sector de la belleza.",
            "Propietarios y administradores de centros de estética.",
            "Clínicas e instituciones dedicadas al cuidado de la piel.",
          ],
        },
        { p: "Con Piel360, la tecnología trabaja contigo y tu marca se convierte en parte de la experiencia de tus pacientes." },
      ],
    },
  ],
};
