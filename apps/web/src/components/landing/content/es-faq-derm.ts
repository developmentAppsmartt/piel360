import type { FaqItem } from "./types";

/** Preguntas frecuentes del Análisis Dermatológico, con el texto del cliente
 * (docs/preguntasFrecuentes/preguntas2.md). */
export const faqDermItems: FaqItem[] = [
  {
    q: "¿Qué es Piel360 y qué ofrece su servicio de Análisis Dermatológico?",
    a: [
      {
        p: "Piel360 es una plataforma de dermotecnología que integra inteligencia artificial para el análisis de imágenes de la piel, diseñada como herramienta de apoyo para profesionales de la dermatología y la medicina.",
      },
      {
        p: "Su servicio de Análisis Dermatológico permite procesar imágenes cutáneas e identificar patrones asociados a diferentes categorías de condiciones dermatológicas, generando resultados con indicadores de probabilidad y niveles de riesgo que facilitan la valoración y el análisis profesional.",
      },
      {
        p: "La plataforma busca complementar el conocimiento y la experiencia del especialista, aportando información digital que puede contribuir a orientar la evaluación de las lesiones cutáneas, priorizar la atención y realizar seguimiento de los pacientes.",
      },
    ],
  },
  {
    q: "¿Qué condiciones dermatológicas puede analizar Piel360?",
    a: [
      {
        p: "Piel360 utiliza modelos de inteligencia artificial entrenados para reconocer patrones visuales asociados a diferentes categorías de condiciones cutáneas.",
      },
      { p: "Entre las categorías contempladas se encuentran:" },
      {
        list: [
          "Acné y rosácea: patrones visuales relacionados con estas condiciones.",
          "Enfermedades papuloescamosas: patrones asociados a psoriasis, dermatitis y otras alteraciones de esta clasificación.",
          "Micosis: alteraciones cutáneas asociadas a infecciones por hongos.",
          "Enfermedades virales: patrones asociados a determinadas manifestaciones virales, incluido el herpes.",
          "Lesiones benignas: características visuales de determinadas lesiones cutáneas benignas.",
          "Lesiones premalignas y malignas: patrones que pueden estar asociados a alteraciones que requieren valoración dermatológica especializada.",
        ],
      },
      {
        p: "El alcance del análisis depende de las categorías habilitadas en el modelo de inteligencia artificial de Piel360.",
      },
      {
        p: "Importante: los resultados representan estimaciones del modelo y no constituyen por sí solos una confirmación diagnóstica.",
      },
    ],
  },
  {
    q: "¿Cómo funciona el Análisis Dermatológico con inteligencia artificial de Piel360?",
    a: [
      {
        p: "El proceso está diseñado para facilitar la evaluación digital de imágenes cutáneas mediante una secuencia sencilla:",
      },
      {
        list: [
          "Captura de imagen: el profesional obtiene una fotografía de la lesión o zona de piel que desea evaluar.",
          "Carga de imagen: la fotografía se incorpora a la plataforma Piel360.",
          "Procesamiento con IA: el modelo de inteligencia artificial analiza los patrones visuales identificados en la imagen.",
          "Generación de resultados: la plataforma presenta las categorías evaluadas, sus probabilidades y los indicadores de riesgo correspondientes.",
          "Interpretación profesional: el especialista analiza los resultados y los integra con la historia clínica, los antecedentes y la evaluación del paciente.",
        ],
      },
      {
        p: "En pocos segundos, el profesional puede disponer de información estructurada que complementa su proceso de valoración dermatológica.",
      },
    ],
  },
  {
    q: "¿Piel360 reemplaza el diagnóstico de un dermatólogo?",
    a: [
      {
        p: "No. Piel360 es una herramienta tecnológica de apoyo al análisis dermatológico y no reemplaza el criterio, la experiencia ni la responsabilidad del profesional médico.",
      },
      {
        p: "La inteligencia artificial permite identificar patrones visuales y generar estimaciones que pueden orientar la evaluación de una lesión cutánea. Sin embargo, el diagnóstico definitivo corresponde al profesional competente, quien debe considerar la exploración clínica, los antecedentes del paciente y, cuando sea necesario, los estudios complementarios.",
      },
      {
        p: "Piel360 busca fortalecer la práctica médica mediante la integración de inteligencia artificial, no sustituirla.",
      },
    ],
  },
  {
    q: "¿Qué significan los porcentajes de probabilidad y los niveles de riesgo que genera Piel360?",
    a: [
      {
        p: "Los porcentajes representan las estimaciones de probabilidad generadas por el modelo de inteligencia artificial frente a las categorías que analiza.",
      },
      {
        p: "Los niveles de riesgo permiten organizar visualmente los resultados para facilitar su interpretación y orientar la atención profesional.",
      },
      {
        p: "Esta información ayuda al especialista a identificar patrones que merecen una evaluación más detallada y a establecer prioridades de revisión.",
      },
      {
        p: "Es importante comprender que un porcentaje elevado no equivale automáticamente a un diagnóstico confirmado, ni un porcentaje bajo descarta por completo una enfermedad.",
      },
      { p: "Los resultados deben interpretarse siempre dentro del contexto clínico de cada paciente." },
    ],
  },
  {
    q: "¿Qué debo hacer si Piel360 identifica un nivel de riesgo alto?",
    a: [
      {
        p: "Cuando el análisis genera un indicador de riesgo alto, se recomienda que el profesional realice una valoración clínica prioritaria de la lesión.",
      },
      {
        p: "El especialista podrá determinar si es necesario complementar la evaluación con dermatoscopia, biopsia, estudios histopatológicos u otros procedimientos diagnósticos según su criterio médico.",
      },
      {
        p: "La finalidad de los indicadores de riesgo es aportar información que ayude a orientar la atención y no generar conclusiones automáticas sobre la presencia de una enfermedad.",
      },
    ],
  },
  {
    q: "¿Qué características debe tener una fotografía para obtener un análisis adecuado?",
    a: [
      { p: "La calidad de la imagen es un factor importante para el procesamiento mediante inteligencia artificial." },
      { p: "Para favorecer un análisis adecuado, recomendamos:" },
      {
        list: [
          "Capturar imágenes nítidas y enfocadas.",
          "Utilizar iluminación uniforme y suficiente.",
          "Evitar sombras, reflejos y sobreexposición.",
          "Procurar que la lesión sea claramente visible.",
          "Evitar fotografías desenfocadas o con movimiento.",
          "Mantener una distancia que permita visualizar correctamente la zona evaluada.",
          "Evitar elementos que oculten parcial o totalmente la lesión.",
        ],
      },
      {
        p: "Una imagen de baja calidad puede afectar la interpretación de los patrones visuales y la confiabilidad del resultado generado por el modelo.",
      },
    ],
  },
  {
    q: "¿Qué tan preciso es el análisis dermatológico de Piel360?",
    a: [
      {
        p: "Piel360 incorpora modelos de inteligencia artificial entrenados para reconocer patrones visuales asociados a diferentes condiciones dermatológicas.",
      },
      {
        p: "El desempeño del modelo puede variar dependiendo de la categoría evaluada, la calidad de la imagen y las características de la lesión.",
      },
      {
        p: "Por esta razón, es importante diferenciar entre la precisión del modelo en sus procesos de validación y el resultado de un análisis individual.",
      },
      {
        p: "Piel360 presenta indicadores de probabilidad como información de apoyo para el profesional, quien conserva la responsabilidad de realizar la interpretación clínica y determinar los pasos a seguir.",
      },
    ],
  },
  {
    q: "¿Puedo utilizar Piel360 para hacer seguimiento a la evolución de mis pacientes?",
    a: [
      {
        p: "Piel360 integra herramientas digitales para facilitar la gestión de información y el seguimiento de pacientes mediante su entorno de gestión web CRM.",
      },
      {
        p: "El registro de las valoraciones permite apoyar los procesos de seguimiento y comparación de resultados, de acuerdo con las funcionalidades habilitadas en la plataforma.",
      },
      {
        p: "Esto facilita disponer de información organizada para acompañar la evolución clínica del paciente y complementar las decisiones del profesional.",
      },
    ],
  },
  {
    q: "¿Quiénes pueden utilizar el servicio de Análisis Dermatológico de Piel360?",
    a: [
      { p: "El servicio está orientado principalmente a profesionales y organizaciones del sector salud, entre ellos:" },
      {
        list: [
          "Médicos dermatólogos.",
          "Médicos especialistas y profesionales autorizados para realizar valoraciones dermatológicas dentro de sus competencias.",
          "Clínicas dermatológicas.",
          "Centros médicos y centros especializados.",
          "Instituciones prestadoras de servicios de salud.",
        ],
      },
      {
        p: "Piel360 busca acercar la inteligencia artificial a los procesos de evaluación dermatológica y facilitar la incorporación de herramientas digitales en la práctica profesional.",
      },
    ],
  },
  {
    q: "¿En qué dispositivos puedo utilizar Piel360?",
    a: [
      {
        p: "Piel360 está concebida como una solución digital que facilita el acceso a herramientas de análisis desde dispositivos compatibles y su entorno de gestión web CRM.",
      },
      {
        p: "La disponibilidad de funcionalidades puede variar según el dispositivo, la versión de la aplicación y el servicio contratado.",
      },
      {
        p: "Esto permite integrar herramientas de análisis y gestión digital en diferentes entornos de atención profesional.",
      },
    ],
  },
  {
    q: "¿Cómo funciona la adquisición de planes de Análisis Dermatológico?",
    a: [
      {
        p: "Piel360 ofrece planes de suscripción que incluyen un número determinado de unidades de análisis, de acuerdo con la modalidad seleccionada.",
      },
      { p: "El funcionamiento es sencillo:" },
      {
        list: [
          "Selecciona el plan de Análisis Dermatológico que se adapte a las necesidades de tu práctica profesional.",
          "Realiza la compra del plan.",
          "Una vez confirmada la compra, se habilitan las unidades correspondientes.",
          "Utiliza tus unidades para realizar análisis durante la vigencia del plan.",
          "Consulta y administra el consumo de tus unidades desde las funcionalidades disponibles en la plataforma.",
        ],
      },
      {
        p: "Los planes cuentan con una vigencia de 300 días para consumir las unidades adquiridas, de acuerdo con las condiciones comerciales aplicables.",
      },
    ],
  },
  {
    q: "¿Puedo cancelar mi suscripción en cualquier momento?",
    a: [
      {
        p: "Sí. Puedes solicitar la cancelación de tu suscripción durante la vigencia de tu plan, de acuerdo con las condiciones comerciales establecidas.",
      },
      {
        p: "Ten presente que la cancelación de una suscripción no implica necesariamente la devolución del dinero ni la extensión de la vigencia de las unidades adquiridas.",
      },
    ],
  },
  {
    q: "¿Piel360 protege la información y las imágenes de mis pacientes?",
    a: [
      { p: "La información clínica y las imágenes de los pacientes requieren un manejo responsable y confidencial." },
      {
        p: "Piel360 está orientada a facilitar la gestión digital de la información dentro de los procesos de atención profesional. El tratamiento, almacenamiento, acceso y utilización de los datos deben realizarse conforme a las políticas de privacidad de la plataforma y a la normativa colombiana aplicable sobre protección de datos personales y datos sensibles.",
      },
      {
        p: "Los profesionales y las instituciones deben contar con las autorizaciones y los consentimientos correspondientes para el tratamiento de la información de sus pacientes.",
      },
    ],
  },
  {
    q: "¿Puedo utilizar Piel360 como herramienta de apoyo en teledermatología?",
    a: [
      {
        p: "Piel360 busca facilitar la integración de herramientas de inteligencia artificial y gestión digital en los procesos de atención dermatológica.",
      },
      {
        p: "La información obtenida mediante el análisis de imágenes puede servir como elemento complementario para los procesos de teleatención, seguimiento y orientación profesional, siempre que se cumplan los requisitos clínicos, tecnológicos y normativos aplicables.",
      },
      { p: "La interpretación de los resultados y las decisiones médicas corresponden al profesional tratante." },
    ],
  },
];
