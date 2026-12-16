// Biblioteca de suplementación con referencias verificables.
// Solo se incluyen referencias reales y comprobables (posicionamientos ISSN y
// revisiones conocidas). Si una referencia no puede verificarse, se omite.

export interface SupplementInfo {
  id: string;
  name: string;
  evidenceLevel: "Alta" | "Moderada" | "Limitada";
  benefits: string;
  limitations: string;
  studiedDoses: string;
  safety: string;
  contraindications: string;
  interactions: string;
  references: { citation: string; url: string }[];
}

export const SUPPLEMENTS: SupplementInfo[] = [
  {
    id: "creatina",
    name: "Creatina monohidratada",
    evidenceLevel: "Alta",
    benefits: "Aumenta las reservas de fosfocreatina; mejoras consistentes en fuerza, potencia y masa magra cuando se combina con entrenamiento de resistencia.",
    limitations: "Efecto modesto y variable entre personas; no sustituye entrenamiento ni nutrición. La retención de agua intracelular puede elevar el peso corporal.",
    studiedDoses: "3-5 g/día de forma continuada (o fase de carga de ~20 g/día durante 5-7 días, no necesaria).",
    safety: "Perfil de seguridad amplio en adultos sanos en los estudios disponibles; puede causar molestias gastrointestinales leves en algunas personas.",
    contraindications: "Precaución en enfermedad renal conocida: consultar con un profesional sanitario antes de usarla.",
    interactions: "Sin interacciones relevantes bien documentadas con alimentos; la cafeína en dosis altas podría atenuar parte del efecto según algunos estudios, con evidencia mixta.",
    references: [
      { citation: "Kreider RB et al. International Society of Sports Nutrition position stand: safety and efficacy of creatine supplementation. J Int Soc Sports Nutr. 2017;14:18.", url: "https://doi.org/10.1186/s12970-017-0173-z" },
    ],
  },
  {
    id: "proteina",
    name: "Proteína (suero y otras fuentes)",
    evidenceLevel: "Alta",
    benefits: "Facilita alcanzar la ingesta proteica diaria asociada a mayor síntesis proteica muscular y ganancias de masa magra con entrenamiento.",
    limitations: "No es superior a la proteína de los alimentos si el total diario es el mismo; es una herramienta de conveniencia.",
    studiedDoses: "Ingesta total diaria de ~1,6-2,2 g/kg para maximizar hipertrofia en la mayoría de estudios; tomas de 20-40 g por comida.",
    safety: "Segura en adultos sanos dentro de dietas equilibradas.",
    contraindications: "Alergia a la leche (suero/caseína); precaución en enfermedad renal diagnosticada.",
    interactions: "Sin interacciones farmacológicas relevantes conocidas como alimento.",
    references: [
      { citation: "Jäger R et al. International Society of Sports Nutrition Position Stand: protein and exercise. J Int Soc Sports Nutr. 2017;14:20.", url: "https://doi.org/10.1186/s12970-017-0177-8" },
      { citation: "Morton RW et al. A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains. Br J Sports Med. 2018;52(6):376-384.", url: "https://doi.org/10.1136/bjsports-2017-097608" },
    ],
  },
  {
    id: "cafeina",
    name: "Cafeína",
    evidenceLevel: "Alta",
    benefits: "Mejora el rendimiento en resistencia y, en menor medida, en fuerza y potencia; reduce la percepción de esfuerzo.",
    limitations: "Tolerancia con el uso diario; efecto menor en consumidores habituales. Puede perjudicar el sueño si se toma tarde.",
    studiedDoses: "3-6 mg/kg unos 60 minutos antes del ejercicio en la mayoría de estudios.",
    safety: "Dosis altas pueden causar nerviosismo, taquicardia y alteraciones del sueño. Evitar dosis extremas.",
    contraindications: "Precaución en hipertensión, arritmias, ansiedad, embarazo y en personas sensibles.",
    interactions: "Suma efecto estimulante con otros estimulantes; algunos fármacos alteran su metabolismo (p. ej., fluvoxamina). Consultar si se toma medicación.",
    references: [
      { citation: "Guest NS et al. International society of sports nutrition position stand: caffeine and exercise performance. J Int Soc Sports Nutr. 2021;18:1.", url: "https://doi.org/10.1186/s12970-020-00383-4" },
    ],
  },
  {
    id: "beta-alanina",
    name: "Beta-alanina",
    evidenceLevel: "Moderada",
    benefits: "Eleva la carnosina muscular; mejora el rendimiento en esfuerzos de alta intensidad de 1-4 minutos.",
    limitations: "Beneficio pequeño y específico del tipo de esfuerzo; poco relevante para series cortas de fuerza máxima.",
    studiedDoses: "3,2-6,4 g/día repartidos en tomas, durante al menos 4 semanas.",
    safety: "La parestesia (hormigueo) es frecuente y benigna; se reduce dividiendo la dosis.",
    contraindications: "Sin contraindicaciones mayores conocidas en adultos sanos.",
    interactions: "Sin interacciones relevantes documentadas.",
    references: [
      { citation: "Trexler ET et al. International society of sports nutrition position stand: Beta-Alanine. J Int Soc Sports Nutr. 2015;12:30.", url: "https://doi.org/10.1186/s12970-015-0090-y" },
    ],
  },
  {
    id: "omega3",
    name: "Omega-3 (EPA/DHA)",
    evidenceLevel: "Moderada",
    benefits: "Salud cardiovascular y posible apoyo a la recuperación y al dolor muscular tras el ejercicio; evidencia en rendimiento deportivo es mixta.",
    limitations: "Los efectos sobre hipertrofia o fuerza son inciertos; parte del beneficio puede venir de corregir ingestas bajas.",
    studiedDoses: "En estudios deportivos, rangos frecuentes de 1-3 g/día combinados de EPA+DHA.",
    safety: "Generalmente bien tolerado; puede causar reflujo o molestias digestivas.",
    contraindications: "Precaución con anticoagulantes por posible aumento del riesgo de sangrado a dosis altas.",
    interactions: "Posible interacción con anticoagulantes y antiagregantes: consultar con un profesional sanitario.",
    references: [
      { citation: "EFSA Panel on Dietetic Products, Nutrition and Allergies. Scientific Opinion on the tolerable upper intake level of eicosapentaenoic acid (EPA), docosahexaenoic acid (DHA) and docosapentaenoic acid (DPA). EFSA Journal. 2012;10(7):2815.", url: "https://doi.org/10.2903/j.efsa.2012.2815" },
    ],
  },
  {
    id: "vitamina-d",
    name: "Vitamina D",
    evidenceLevel: "Moderada",
    benefits: "Esencial para hueso y función muscular; corregir una deficiencia puede mejorar fuerza y rendimiento. Sin deficiencia, el beneficio adicional es dudoso.",
    limitations: "No es un ergogénico general: el efecto depende del estado basal. Idealmente, medir 25(OH)D antes de suplementar.",
    studiedDoses: "Dosis habituales de 1000-2000 UI/día en estudios de corrección; las necesidades varían según exposición solar y niveles basales.",
    safety: "Dosis excesivas prolongadas pueden causar hipercalcemia. No superar los límites sin supervisión.",
    contraindications: "Hipercalcemia, sarcoidosis y algunas enfermedades renales requieren supervisión médica.",
    interactions: "Algunos fármacos (p. ej., ciertos anticonvulsivantes y corticoides) alteran su metabolismo.",
    references: [
      { citation: "EFSA Panel on Dietetic Products, Nutrition and Allergies. Dietary reference values for vitamin D. EFSA Journal. 2016;14(10):e04547.", url: "https://doi.org/10.2903/j.efsa.2016.4547" },
    ],
  },
  {
    id: "citrulina",
    name: "Citrulina malato",
    evidenceLevel: "Limitada",
    benefits: "Algunos estudios muestran mejoras modestas en repeticiones hasta el fallo y menor dolor muscular posterior.",
    limitations: "Resultados inconsistentes entre estudios; efecto pequeño cuando existe.",
    studiedDoses: "6-8 g unos 60 minutos antes del entrenamiento en la mayoría de protocolos.",
    safety: "Bien tolerada en general; posibles molestias digestivas.",
    contraindications: "Precaución con medicación para la presión arterial.",
    interactions: "Posible efecto aditivo con fármacos vasodilatadores o antihipertensivos.",
    references: [
      { citation: "Pérez-Guisado J, Jakeman PM. Citrulline malate enhances athletic anaerobic performance and relieves muscle soreness. J Strength Cond Res. 2010;24(5):1215-1222.", url: "https://doi.org/10.1519/JSC.0b013e3181cb28e0" },
    ],
  },
  {
    id: "magnesio",
    name: "Magnesio",
    evidenceLevel: "Limitada",
    benefits: "Mineral esencial; suplementar solo ayuda de forma clara si la ingesta es insuficiente. Posible apoyo al sueño en personas con déficit.",
    limitations: "Sin déficit, no se esperan mejoras de rendimiento relevantes.",
    studiedDoses: "Dosis suplementarias habituales de 200-400 mg/día de magnesio elemental según la forma química.",
    safety: "Dosis altas pueden causar diarrea; el límite superior suplementario orientativo es 350 mg/día.",
    contraindications: "Enfermedad renal: riesgo de acumulación, consultar antes.",
    interactions: "Puede reducir la absorción de algunos antibióticos y bifosfonatos si se toman a la vez.",
    references: [
      { citation: "EFSA Panel on Dietetic Products, Nutrition and Allergies. Scientific Opinion on Dietary Reference Values for magnesium. EFSA Journal. 2015;13(7):4186.", url: "https://doi.org/10.2903/j.efsa.2015.4186" },
    ],
  },
];
