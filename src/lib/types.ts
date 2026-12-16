// Tipos centrales de DARK MUSCLE AI COACH.
// Arquitectura multiatleta: toda entidad de dominio lleva athlete_id; los planes
// pueden llevar coach_id. Roles: admin | coach | athlete | client.

export type Role = "admin" | "coach" | "athlete" | "client";
export type Phase = "volumen" | "recomposicion" | "mantenimiento" | "definicion" | "competicion";
export type Experience = "principiante" | "intermedio" | "avanzado";
export type MuscleGroup =
  | "Pecho" | "Espalda" | "Dorsales" | "Trapecios" | "Deltoides" | "Bíceps" | "Tríceps"
  | "Antebrazos" | "Cuádriceps" | "Isquiotibiales" | "Glúteos" | "Gemelos" | "Abdominales";

export const MUSCLE_GROUPS: MuscleGroup[] = [
  "Pecho", "Espalda", "Dorsales", "Trapecios", "Deltoides", "Bíceps", "Tríceps",
  "Antebrazos", "Cuádriceps", "Isquiotibiales", "Glúteos", "Gemelos", "Abdominales",
];

export interface AthleteProfile {
  athlete_id: string;
  coach_id: string | null;
  name: string;
  age: number;
  heightCm: number;
  referenceWeightKg: number;
  referenceWaistCm: number;
  goal: string;
  division: string;
  orientation: string;
  experience: Experience;
  trainingYears: number;
  availabilityDays: number;
  workSchedule: string;
  equipment: string;
  preferences: string;
  declaredLimitations: string;
  history: string;
  phase: Phase;
  dataPendingConfirmation: boolean;
  updatedAt: string;
}

export interface BodyMeasurement {
  id: string;
  athlete_id: string;
  date: string;
  weightKg: number | null;
  waistCm: number | null;
  chestCm: number | null;
  armCm: number | null;
  thighCm: number | null;
  calfCm: number | null;
  shouldersCm: number | null;
  neckCm: number | null;
  notes: string;
}

export interface PhysiquePhoto {
  id: string;
  athlete_id: string;
  date: string;
  pose: string;
  dataUrl: string; // modo local; en Supabase sería la ruta del bucket privado
  notes: string;
}

export interface PhysiqueAssessment {
  id: string;
  athlete_id: string;
  date: string;
  strengths: string;
  weaknesses: string;
  priorities: MuscleGroup[];
  notes: string;
}

export interface ExerciseDef {
  id: string;
  name: string;
  primary: MuscleGroup;
  secondary: MuscleGroup[];
  equipment: string;
  technique: string;
  biomechanics: string;
  compound: boolean;
}

export interface ProgramExercise {
  exerciseId: string;
  sets: number;
  reps: string;
  rir: number;
  restSec: number;
  tempo: string;
  advancedTechnique: string | null;
  justification: string;
}

export interface ProgramDay {
  name: string;
  focus: string;
  exercises: ProgramExercise[];
}

export interface TrainingProgram {
  id: string;
  athlete_id: string;
  coach_id: string | null;
  name: string;
  split: string;
  daysPerWeek: number;
  createdAt: string;
  active: boolean;
  rationale: string;
  volumeByMuscle: Record<string, number>;
  days: ProgramDay[];
}

export interface WorkoutSet {
  id: string;
  exerciseId: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  rir: number | null;
}

export interface WorkoutSession {
  id: string;
  athlete_id: string;
  date: string;
  title: string;
  durationMin: number | null;
  sensations: string;
  notes: string;
  completed: boolean;
  sets: WorkoutSet[];
}

export interface PeriodBlock {
  id: string;
  athlete_id: string;
  kind: "macrociclo" | "mesociclo" | "microciclo";
  name: string;
  blockType: "hipertrofia" | "especializacion" | "descarga" | "mantenimiento" | "definicion" | "pico";
  startDate: string;
  endDate: string;
  goal: string;
  notes: string;
}

export interface FoodItem {
  id: string;
  name: string;
  kcal100: number;
  protein100: number;
  carbs100: number;
  fat100: number;
  custom: boolean;
}

export interface FoodLog {
  id: string;
  athlete_id: string;
  date: string;
  foodId: string;
  foodName: string;
  grams: number;
  meal: string;
}

export interface NutritionTargets {
  phase: Phase;
  activityFactor: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  assumptions: string;
  updatedAt: string;
}

export interface RecoveryLog {
  id: string;
  athlete_id: string;
  date: string;
  sleepHours: number | null;
  sleepQuality: number; // 1-10
  fatigue: number; // 1-10
  stress: number; // 1-10
  motivation: number; // 1-10
  musclePain: number; // 1-10
  discomfort: string;
  perceivedRecovery: number; // 1-10
  performance: number; // 1-10
  notes: string;
}

export interface CompetitionPlan {
  id: string;
  athlete_id: string;
  name: string;
  date: string;
  division: string;
  federation: string;
  notes: string;
  milestones: { id: string; date: string; title: string; done: boolean }[];
  poses: { name: string; practiced: boolean; notes: string }[];
}

export interface SupplementLog {
  id: string;
  athlete_id: string;
  supplementId: string;
  dose: string;
  timing: string;
  tolerance: string;
  active: boolean;
  startedAt: string;
}

export interface WeeklyCheckin {
  id: string;
  athlete_id: string;
  createdAt: string;
  weekLabel: string;
  summary: string;
  progress: string[];
  problems: string[];
  missingData: string[];
  recommendations: string[];
  proposedChanges: { id: string; text: string; justification: string; status: "pendiente" | "aprobado" | "rechazado" }[];
}

export interface AiMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  kind?: "hecho" | "estimacion" | "insuficiente" | "mixto";
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  at: string;
  action: string;
}

export interface AppData {
  version: number;
  profile: AthleteProfile;
  measurements: BodyMeasurement[];
  photos: PhysiquePhoto[];
  assessments: PhysiqueAssessment[];
  programs: TrainingProgram[];
  sessions: WorkoutSession[];
  blocks: PeriodBlock[];
  foods: FoodItem[];
  foodLogs: FoodLog[];
  nutrition: NutritionTargets | null;
  recovery: RecoveryLog[];
  competitions: CompetitionPlan[];
  supplementLogs: SupplementLog[];
  checkins: WeeklyCheckin[];
  aiMessages: AiMessage[];
  activity: ActivityEntry[];
  preferences: { units: "metrico"; weekStartsOn: "lunes"; showLegalNotice: boolean };
}
