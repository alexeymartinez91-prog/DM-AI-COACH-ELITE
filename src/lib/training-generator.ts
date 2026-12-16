import type { MuscleGroup, ProgramDay, ProgramExercise, TrainingProgram } from "./types";
import { EXERCISES, exerciseById } from "./exercises";
import { uid, OWNER_ATHLETE_ID } from "./store";

// Generador determinista y explicable de rutinas. No es una caja negra: cada
// ejercicio lleva justificación y el volumen por músculo se calcula y se muestra.
// Las técnicas avanzadas se aplican con criterio (solo aislamiento, última serie,
// nunca en básicos pesados ni en todos los ejercicios).

export interface GeneratorOptions {
  daysPerWeek: 3 | 4 | 5 | 6;
  split: "ppl" | "upper-lower" | "torso-pierna" | "classic" | "especializacion";
  experience: "principiante" | "intermedio" | "avanzado";
  priorities: MuscleGroup[];
  weakMuscles: MuscleGroup[];
  recoveryScore: number | null; // 1-10 si hay datos; null = sin datos
}

const SPLITS: Record<GeneratorOptions["split"], { label: string; days: { name: string; focus: string; muscles: MuscleGroup[] }[] }> = {
  ppl: {
    label: "Push / Pull / Legs",
    days: [
      { name: "Push", focus: "Empuje: pecho, deltoides, tríceps", muscles: ["Pecho", "Deltoides", "Tríceps"] },
      { name: "Pull", focus: "Tirón: espalda, dorsales, bíceps", muscles: ["Dorsales", "Espalda", "Bíceps"] },
      { name: "Legs", focus: "Pierna completa", muscles: ["Cuádriceps", "Isquiotibiales", "Glúteos", "Gemelos"] },
    ],
  },
  "upper-lower": {
    label: "Upper / Lower",
    days: [
      { name: "Upper A", focus: "Torso con énfasis en empuje", muscles: ["Pecho", "Espalda", "Deltoides", "Tríceps"] },
      { name: "Lower A", focus: "Pierna énfasis cuádriceps", muscles: ["Cuádriceps", "Glúteos", "Gemelos"] },
      { name: "Upper B", focus: "Torso con énfasis en tirón", muscles: ["Dorsales", "Pecho", "Bíceps", "Deltoides"] },
      { name: "Lower B", focus: "Pierna énfasis cadena posterior", muscles: ["Isquiotibiales", "Glúteos", "Cuádriceps", "Gemelos"] },
    ],
  },
  "torso-pierna": {
    label: "Torso / Pierna",
    days: [
      { name: "Torso", focus: "Torso completo", muscles: ["Pecho", "Espalda", "Deltoides", "Bíceps", "Tríceps"] },
      { name: "Pierna", focus: "Pierna completa", muscles: ["Cuádriceps", "Isquiotibiales", "Glúteos", "Gemelos", "Abdominales"] },
    ],
  },
  classic: {
    label: "Classic Physique",
    days: [
      { name: "Espalda y bíceps", focus: "Amplitud y densidad de espalda (clave en Classic)", muscles: ["Dorsales", "Espalda", "Bíceps"] },
      { name: "Pecho y deltoides", focus: "Pecho superior y hombros redondos", muscles: ["Pecho", "Deltoides", "Tríceps"] },
      { name: "Pierna", focus: "Cuádriceps, femoral y gemelos equilibrados", muscles: ["Cuádriceps", "Isquiotibiales", "Glúteos", "Gemelos"] },
      { name: "Brazos y deltoides", focus: "Detalle de brazos y deltoides posterior", muscles: ["Bíceps", "Tríceps", "Deltoides", "Antebrazos"] },
    ],
  },
  especializacion: {
    label: "Especialización",
    days: [
      { name: "Especialización A", focus: "Músculos prioritarios con mayor volumen", muscles: [] },
      { name: "Torso", focus: "Torso de mantenimiento", muscles: ["Pecho", "Espalda", "Deltoides"] },
      { name: "Pierna", focus: "Pierna de mantenimiento", muscles: ["Cuádriceps", "Isquiotibiales", "Glúteos"] },
      { name: "Especialización B", focus: "Segunda sesión de prioritarios", muscles: [] },
    ],
  },
};

function setsFor(experience: GeneratorOptions["experience"], compound: boolean, priority: boolean, recoveryLow: boolean) {
  let sets = compound ? 4 : 3;
  if (experience === "principiante") sets = compound ? 3 : 2;
  if (priority) sets += 1;
  if (recoveryLow && sets > 2) sets -= 1;
  return sets;
}

function pickExercises(muscle: MuscleGroup, count: number) {
  const pool = EXERCISES.filter((e) => e.primary === muscle);
  const compounds = pool.filter((e) => e.compound);
  const isolation = pool.filter((e) => !e.compound);
  const ordered = [...compounds, ...isolation];
  return ordered.slice(0, count);
}

export function generateProgram(opts: GeneratorOptions): TrainingProgram {
  const splitDef = SPLITS[opts.split];
  const recoveryLow = opts.recoveryScore !== null && opts.recoveryScore <= 4;
  const prioritySet = new Set<MuscleGroup>([...opts.priorities, ...opts.weakMuscles]);

  // Repetir el patrón de días hasta cubrir los días por semana solicitados.
  const dayTemplates: { name: string; focus: string; muscles: MuscleGroup[] }[] = [];
  for (let i = 0; i < opts.daysPerWeek; i++) {
    const t = splitDef.days[i % splitDef.days.length];
    const muscles = opts.split === "especializacion" && t.muscles.length === 0
      ? (prioritySet.size ? [...prioritySet] : (["Espalda", "Deltoides"] as MuscleGroup[]))
      : t.muscles;
    dayTemplates.push({ name: `${t.name}${opts.daysPerWeek > splitDef.days.length ? ` ${Math.floor(i / splitDef.days.length) + 1}` : ""}`, focus: t.focus, muscles });
  }

  const volume: Record<string, number> = {};
  let advancedUsed = 0;

  const days: ProgramDay[] = dayTemplates.map((t) => {
    const exercises: ProgramExercise[] = [];
    t.muscles.forEach((muscle, mi) => {
      const isPriority = prioritySet.has(muscle);
      const count = isPriority ? 2 : 1;
      pickExercises(muscle, count).forEach((ex, ei) => {
        const sets = setsFor(opts.experience, ex.compound, isPriority, recoveryLow);
        volume[muscle] = (volume[muscle] ?? 0) + sets;
        // Técnicas avanzadas con criterio: solo aislamiento, última posición del
        // músculo, máximo 2 por sesión y nunca si la recuperación es baja.
        let technique: string | null = null;
        if (!ex.compound && ei === count - 1 && advancedUsed < 2 && !recoveryLow && opts.experience !== "principiante") {
          technique = mi % 2 === 0 ? "Rest-pause en la última serie" : "Drop set en la última serie";
          advancedUsed++;
        }
        exercises.push({
          exerciseId: ex.id,
          sets,
          reps: ex.compound ? "6-10" : "10-15",
          rir: ex.compound ? 2 : 1,
          restSec: ex.compound ? 150 : 75,
          tempo: ex.compound ? "2-1-1-0" : "3-1-1-0",
          advancedTechnique: technique,
          justification: `${ex.name}: ${ex.biomechanics}${isPriority ? " Volumen extra por ser músculo prioritario/debilidad declarada." : ""}${technique ? " Técnica avanzada solo en la última serie de un aislamiento para elevar el estímulo sin comprometer la técnica en básicos." : ""}`,
        });
      });
    });
    advancedUsed = 0;
    return { name: t.name, focus: t.focus, exercises };
  });

  const rationale = [
    `División ${splitDef.label} de ${opts.daysPerWeek} días para nivel ${opts.experience}.`,
    prioritySet.size ? `Prioridades con volumen adicional: ${[...prioritySet].join(", ")}.` : "Sin prioridades declaradas: volumen equilibrado.",
    recoveryLow ? "Recuperación reciente baja: se reduce 1 serie por ejercicio y se retiran técnicas avanzadas hasta que la tendencia mejore." : "Recuperación sin señales de alarma en los datos disponibles (o sin datos suficientes).",
    "Básicos a RIR 2 con descansos largos para rendir; aislamientos a RIR 1 con tempo controlado. Técnicas intensivas limitadas a la última serie de aislamientos.",
  ].join(" ");

  return {
    id: uid(),
    athlete_id: OWNER_ATHLETE_ID,
    coach_id: null,
    name: `${splitDef.label} · ${opts.daysPerWeek} días`,
    split: splitDef.label,
    daysPerWeek: opts.daysPerWeek,
    createdAt: new Date().toISOString(),
    active: true,
    rationale,
    volumeByMuscle: volume,
    days,
  };
}

export function exerciseName(id: string) {
  return exerciseById(id)?.name ?? id;
}
