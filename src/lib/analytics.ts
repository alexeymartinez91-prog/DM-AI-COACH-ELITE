import type { AppData, MuscleGroup, NutritionTargets, Phase, WeeklyCheckin } from "./types";
import { MUSCLE_GROUPS } from "./types";
import { exerciseById } from "./exercises";
import { uid } from "./store";

// ---------- Utilidades ----------
export const fmt = (n: number | null | undefined, d = 1) =>
  n === null || n === undefined || Number.isNaN(n) ? "—" : n.toFixed(d).replace(".", ",");

export function lastNDays<T extends { date: string }>(items: T[], days: number): T[] {
  const cutoff = Date.now() - days * 86400000;
  return items.filter((i) => new Date(i.date).getTime() >= cutoff);
}

export function sortedByDate<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.date.localeCompare(b.date));
}

// ---------- Entrenamiento ----------
export function weeklyVolumeByMuscle(data: AppData, days = 7): Record<MuscleGroup, number> {
  const vol = Object.fromEntries(MUSCLE_GROUPS.map((m) => [m, 0])) as Record<MuscleGroup, number>;
  lastNDays(data.sessions.filter((s) => s.completed), days).forEach((s) =>
    s.sets.forEach((set) => {
      const ex = exerciseById(set.exerciseId);
      if (ex) vol[ex.primary] += 1;
    })
  );
  return vol;
}

export function sessionVolumeKg(session: AppData["sessions"][number]): number {
  return session.sets.reduce((acc, s) => acc + s.weightKg * s.reps, 0);
}

export function personalRecords(data: AppData) {
  const prs = new Map<string, { name: string; weightKg: number; reps: number; date: string; e1rm: number }>();
  data.sessions.forEach((s) =>
    s.sets.forEach((set) => {
      const e1rm = set.weightKg * (1 + set.reps / 30); // Epley, estimación
      const cur = prs.get(set.exerciseId);
      if (!cur || e1rm > cur.e1rm) prs.set(set.exerciseId, { name: set.exerciseName, weightKg: set.weightKg, reps: set.reps, date: s.date, e1rm });
    })
  );
  return [...prs.values()].sort((a, b) => b.e1rm - a.e1rm);
}

export function exerciseProgression(data: AppData, exerciseId: string) {
  return sortedByDate(data.sessions)
    .map((s) => {
      const sets = s.sets.filter((x) => x.exerciseId === exerciseId);
      if (!sets.length) return null;
      const best = Math.max(...sets.map((x) => x.weightKg * (1 + x.reps / 30)));
      return { date: s.date, value: Math.round(best * 10) / 10 };
    })
    .filter((x): x is { date: string; value: number } => x !== null);
}

// ---------- Peso y medidas ----------
export function weightTrend(data: AppData) {
  const pts = sortedByDate(data.measurements.filter((m) => m.weightKg !== null)).map((m) => ({ date: m.date, value: m.weightKg as number }));
  if (pts.length < 2) return { points: pts, delta7: null as number | null, delta30: null as number | null };
  const last = pts[pts.length - 1];
  const at = (days: number) => {
    const target = new Date(last.date).getTime() - days * 86400000;
    const before = pts.filter((p) => new Date(p.date).getTime() <= target + 86400000);
    return before.length ? before[before.length - 1].value : null;
  };
  const d7 = at(7), d30 = at(30);
  return { points: pts, delta7: d7 !== null ? last.value - d7 : null, delta30: d30 !== null ? last.value - d30 : null };
}

// Simetría y proporciones SOLO desde medidas introducidas (nunca desde fotos).
export function physiqueRatios(data: AppData) {
  const m = sortedByDate(data.measurements).filter((x) => x.waistCm || x.shouldersCm || x.chestCm || x.armCm).pop();
  if (!m) return null;
  const ratios: { label: string; value: number | null; note: string }[] = [
    { label: "Hombros / Cintura", value: m.shouldersCm && m.waistCm ? m.shouldersCm / m.waistCm : null, note: "Referencia estética clásica ~1,6 (orientativo, no una norma)" },
    { label: "Pecho / Cintura", value: m.chestCm && m.waistCm ? m.chestCm / m.waistCm : null, note: "Proporción torso-cintura" },
    { label: "Brazo / Cintura", value: m.armCm && m.waistCm ? m.armCm / m.waistCm : null, note: "Desarrollo de brazo relativo" },
    { label: "Muslo / Cintura", value: m.thighCm && m.waistCm ? m.thighCm / m.waistCm : null, note: "Equilibrio tren inferior / cintura" },
  ];
  return { measurement: m, ratios };
}

// ---------- Recuperación ----------
export function recoveryAlerts(data: AppData): string[] {
  const alerts: string[] = [];
  const recent = sortedByDate(lastNDays(data.recovery, 14));
  if (recent.length < 3) return alerts;
  const avg = (f: (r: (typeof recent)[number]) => number | null) => {
    const vals = recent.map(f).filter((v): v is number => v !== null);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };
  const fatigue = avg((r) => r.fatigue);
  const sleep = avg((r) => r.sleepHours);
  const recovery = avg((r) => r.perceivedRecovery);
  const motivation = avg((r) => r.motivation);
  const pain = avg((r) => r.musclePain);
  if (fatigue !== null && fatigue >= 7) alerts.push(`Fatiga media alta en 14 días (${fmt(fatigue)}/10). Valora una semana de descarga si también cae el rendimiento.`);
  if (sleep !== null && sleep < 6.5) alerts.push(`Sueño medio bajo (${fmt(sleep)} h). La evidencia asocia dormir poco con peor recuperación y rendimiento.`);
  if (recovery !== null && recovery <= 4) alerts.push(`Recuperación percibida baja (${fmt(recovery)}/10). Revisa volumen, sueño y estrés antes de añadir carga.`);
  if (motivation !== null && motivation <= 4) alerts.push(`Motivación media baja (${fmt(motivation)}/10). Puede ser señal de fatiga acumulada o de monotonía del bloque.`);
  if (pain !== null && pain >= 7) alerts.push(`Dolor muscular medio alto (${fmt(pain)}/10). Si hay dolor articular o persistente, consulta con un profesional sanitario; esta app no diagnostica.`);
  return alerts;
}

export function latestRecoveryScore(data: AppData): number | null {
  const recent = sortedByDate(lastNDays(data.recovery, 7));
  if (!recent.length) return null;
  const vals = recent.map((r) => r.perceivedRecovery);
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

// ---------- Nutrición ----------
// Mifflin-St Jeor con supuestos visibles. Sin protocolos extremos: los ajustes
// por fase son moderados y la proteína se mantiene alta en definición.
export function computeNutrition(data: AppData, phase: Phase, activityFactor: number): NutritionTargets {
  const p = data.profile;
  const lastWeight = sortedByDate(data.measurements.filter((m) => m.weightKg !== null)).pop()?.weightKg ?? p.referenceWeightKg;
  // Sexo no registrado en el perfil: se usa la fórmula masculina como supuesto
  // explícito y editable vía factor de actividad; queda declarado en assumptions.
  const bmr = 10 * lastWeight + 6.25 * p.heightCm - 5 * p.age + 5;
  const tdee = bmr * activityFactor;
  const phaseDelta: Record<Phase, number> = { volumen: 250, recomposicion: 0, mantenimiento: 0, definicion: -400, competicion: -500 };
  const kcal = Math.round(tdee + phaseDelta[phase]);
  const proteinPerKg = phase === "definicion" || phase === "competicion" ? 2.2 : 1.9;
  const proteinG = Math.round(proteinPerKg * lastWeight);
  const fatG = Math.round(Math.max(0.6 * lastWeight, (kcal * 0.22) / 9));
  const carbsG = Math.max(0, Math.round((kcal - proteinG * 4 - fatG * 9) / 4));
  return {
    phase,
    activityFactor,
    kcal,
    proteinG,
    carbsG,
    fatG,
    assumptions: `Mifflin-St Jeor (hombre): BMR = 10×${fmt(lastWeight)} kg + 6,25×${p.heightCm} cm − 5×${p.age} + 5 = ${Math.round(bmr)} kcal. TDEE = BMR × ${activityFactor} = ${Math.round(tdee)} kcal. Ajuste de fase: ${phaseDelta[phase] >= 0 ? "+" : ""}${phaseDelta[phase]} kcal. Proteína ${proteinPerKg} g/kg. Son estimaciones: ajusta con la evolución real del peso en 2-3 semanas.`,
    updatedAt: new Date().toISOString(),
  };
}

export function dayNutrition(data: AppData, date: string) {
  const logs = data.foodLogs.filter((l) => l.date === date);
  const totals = logs.reduce(
    (acc, l) => {
      const food = data.foods.find((f) => f.id === l.foodId);
      if (!food) return acc;
      const k = l.grams / 100;
      return { kcal: acc.kcal + food.kcal100 * k, protein: acc.protein + food.protein100 * k, carbs: acc.carbs + food.carbs100 * k, fat: acc.fat + food.fat100 * k };
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );
  return { logs, totals };
}

export function adherence(data: AppData, days = 7): number | null {
  if (!data.nutrition) return null;
  let hits = 0, counted = 0;
  for (let i = 0; i < days; i++) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const { logs, totals } = dayNutrition(data, d);
    if (!logs.length) continue;
    counted++;
    if (Math.abs(totals.kcal - data.nutrition.kcal) <= data.nutrition.kcal * 0.1) hits++;
  }
  return counted ? Math.round((hits / counted) * 100) : null;
}

// ---------- AI Coach Central: motor analítico sobre datos reales ----------
// Responde consultando los datos guardados. Distingue hechos, estimaciones y
// datos insuficientes. Nunca inventa cifras: si no hay datos, lo dice.
export interface CoachAnswer { text: string; kind: "hecho" | "estimacion" | "insuficiente" | "mixto"; proposal?: string }

export function answerCoach(data: AppData, question: string): CoachAnswer {
  const q = question.toLowerCase();
  const vol = weeklyVolumeByMuscle(data);
  const volEntries = MUSCLE_GROUPS.map((m) => ({ m, v: vol[m] })).sort((a, b) => a.v - b.v);
  const wt = weightTrend(data);
  const alerts = recoveryAlerts(data);
  const sessions7 = lastNDays(data.sessions.filter((s) => s.completed), 7).length;
  const adh = adherence(data);
  const prs = personalRecords(data);

  if (q.includes("espalda") || q.includes("dorsal")) {
    const backVol = vol["Espalda"] + vol["Dorsales"];
    const backSessions = lastNDays(data.sessions, 28).filter((s) => s.sets.some((x) => ["Espalda", "Dorsales"].includes(exerciseById(x.exerciseId)?.primary ?? ""))).length;
    if (!data.sessions.length) return { kind: "insuficiente", text: "Datos insuficientes: aún no hay sesiones registradas, así que no puedo valorar la evolución de tu espalda. Registra tus entrenamientos en el Logbook y vuelve a preguntarme: compararé volumen, cargas y frecuencia reales." };
    return { kind: "mixto", text: `Hechos (últimos 7 días): ${vol["Dorsales"]} series directas de dorsales y ${vol["Espalda"]} de espalda. En 28 días, ${backSessions} sesiones incluyeron trabajo de espalda/dorsales. Estimación: ${backVol >= 12 ? "el volumen semanal está en un rango productivo habitual (10-20 series)" : backVol >= 6 ? "el volumen es moderado; si la espalda es prioridad, hay margen para subirlo" : "el volumen es bajo para priorizar la espalda"}. Sin fotos ni medidas de espalda no puedo valorar cambios visuales: sube fotos en Physique Analysis para comparar poses entre fechas.` };
  }

  if (q.includes("progres") || q.includes("mejorando") || q.includes("avanz")) {
    if (!prs.length && wt.points.length < 2) return { kind: "insuficiente", text: "Datos insuficientes para juzgar el progreso: necesito sesiones registradas (para ver cargas) o al menos dos mediciones de peso separadas en el tiempo. En cuanto registres datos, compararé tus marcas y tu peso contra las semanas anteriores." };
    const parts: string[] = [];
    if (prs.length) parts.push(`Hechos: tienes ${prs.length} ejercicios con marca registrada. Tu mejor 1RM estimado (fórmula de Epley, es una estimación) es ${prs[0].name}: ${fmt(prs[0].e1rm)} kg (${prs[0].date}).`);
    if (wt.delta30 !== null) parts.push(`Peso: ${wt.delta30 >= 0 ? "+" : ""}${fmt(wt.delta30)} kg en ~30 días (objetivo actual: ${data.profile.goal}).`);
    parts.push(`Entrenamientos completados en 7 días: ${sessions7}.`);
    return { kind: "mixto", text: parts.join(" ") };
  }

  if (q.includes("volumen") || q.includes("menor") || q.includes("músculo") || q.includes("musculo")) {
    if (!data.sessions.length) return { kind: "insuficiente", text: "Datos insuficientes: sin sesiones registradas no hay volumen que analizar. Genera un programa en AI Training Coach y registra tus sesiones para que pueda comparar el volumen real por músculo." };
    const low = volEntries.slice(0, 4).map((e) => `${e.m} (${e.v})`).join(", ");
    const high = volEntries.slice(-3).map((e) => `${e.m} (${e.v})`).join(", ");
    return { kind: "hecho", text: `Hechos (series directas, últimos 7 días): menor volumen en ${low}. Mayor volumen en ${high}. Estimación: los grupos con 0-4 series semanales reciben estímulo mínimo; si alguno es prioridad declarada, conviene acercarlo a 10+ series semanales repartidas en 2 sesiones.`, proposal: "Propuesta: añadir 2-4 series semanales a los dos grupos con menor volumen que sean prioridad. ¿Quieres que lo aplique al generar tu próximo programa?" };
  }

  if (q.includes("fatiga") || q.includes("cansad") || q.includes("recuper")) {
    if (!data.recovery.length) return { kind: "insuficiente", text: "Datos insuficientes: no hay registros de recuperación. Registra sueño, fatiga y recuperación percibida en Recovery Monitor durante al menos una semana y podré detectar tendencias reales en lugar de adivinar." };
    if (alerts.length) return { kind: "mixto", text: `Hechos de tus registros recientes: ${alerts.join(" ")} Estimación: el patrón es compatible con fatiga acumulada, pero no es un diagnóstico. Si el rendimiento en el Logbook también baja, una semana de descarga (mitad de volumen, RIR 3-4) suele ser la respuesta prudente.`, proposal: "Propuesta: programar una descarga la próxima semana. Necesito tu aprobación antes de crear el bloque en Periodization." };
    const score = latestRecoveryScore(data);
    return { kind: "hecho", text: `Hechos: recuperación percibida media de 7 días ${score !== null ? fmt(score) + "/10" : "sin datos"} y ninguna alerta de tendencia en 14 días. Con estos datos no hay señales de fatiga acumulada preocupante.` };
  }

  if (q.includes("mesociclo") || q.includes("cambiar") || q.includes("siguiente")) {
    const low = volEntries.filter((e) => e.v <= 4).map((e) => e.m);
    return { kind: "mixto", text: `Basándome en tus datos: fase actual ${data.profile.phase}, ${sessions7} sesiones en 7 días${adh !== null ? `, adherencia nutricional del ${adh}%` : ""}. ${low.length ? `Grupos con volumen bajo: ${low.join(", ")}.` : "El volumen está repartido sin grupos abandonados."} ${alerts.length ? "Hay alertas de recuperación activas: prioriza consolidar antes de subir volumen." : "Sin alertas de recuperación: puedes progresar cargas o añadir volumen a prioridades."} Justificación: cambiar una variable cada mesociclo (volumen en prioridades, o progresión de cargas) permite atribuir el resultado a ese cambio.`, proposal: "Propuesta: generar el siguiente mesociclo con el AI Training Coach usando tus prioridades actuales. Lo crearé solo si lo apruebas." };
  }

  if (q.includes("semana anterior") || q.includes("cambiado") || q.includes("diferencia")) {
    const prev = data.sessions.filter((s) => { const t = new Date(s.date).getTime(); return t < Date.now() - 7 * 86400000 && t >= Date.now() - 14 * 86400000 && s.completed; }).length;
    if (!data.sessions.length) return { kind: "insuficiente", text: "Datos insuficientes: sin sesiones registradas no puedo comparar semanas. Registra tus entrenamientos y en 14 días la comparación será completa." };
    return { kind: "mixto", text: `Hechos: esta semana ${sessions7} sesiones completadas frente a ${prev} la semana anterior.${wt.delta7 !== null ? ` Peso: ${wt.delta7 >= 0 ? "+" : ""}${fmt(wt.delta7)} kg en 7 días.` : " Peso: sin mediciones suficientes para comparar."} Volumen total de carga (7 días): ${Math.round(lastNDays(data.sessions.filter((s) => s.completed), 7).reduce((a, s) => a + sessionVolumeKg(s), 0))} kg levantados.` };
  }

  if (q.includes("prioriz") || q.includes("ejercicio")) {
    const assessment = data.assessments[data.assessments.length - 1];
    const priorities = assessment?.priorities ?? [];
    const low = volEntries.slice(0, 3).map((e) => e.m);
    return { kind: "mixto", text: `${priorities.length ? `Hechos: tus prioridades declaradas en Physique Analysis son ${priorities.join(", ")}.` : "Hechos: aún no has declarado prioridades en Physique Analysis."} Por volumen real, los grupos menos trabajados son ${low.join(", ")}. Recomendación justificada: prioriza los ejercicios básicos del grupo prioritario al inicio de la sesión (mayor rendimiento con fatiga baja) y coloca el trabajo de detalle después; el generador de rutinas ya aplica ese orden.`, proposal: "Propuesta: regenerar tu programa con estas prioridades. Necesito tu aprobación para activarlo." };
  }

  if (q.includes("cumpliendo") || q.includes("plan") || q.includes("adherencia")) {
    if (!data.nutrition && !data.programs.length) return { kind: "insuficiente", text: "Datos insuficientes: todavía no hay plan nutricional calculado ni programa activo con los que comparar. Calcula tus objetivos en Nutrition Coach y genera un programa para poder medir el cumplimiento real." };
    const target = data.programs.find((p) => p.active)?.daysPerWeek ?? null;
    return { kind: "mixto", text: `Hechos: ${sessions7} sesiones completadas en 7 días${target ? ` frente a un objetivo de ${target} días/semana del programa activo` : ""}.${adh !== null ? ` Adherencia nutricional: ${adh}% de los días registrados dentro del ±10% de calorías objetivo.` : " Sin registros de comida suficientes para medir adherencia."} Estimación: ${target && sessions7 >= target ? "cumplimiento de entrenamiento correcto." : "hay margen de mejora en constancia antes de cambiar el plan."}` };
  }

  // Respuesta general con resumen de estado real
  return { kind: "mixto", text: `Puedo responder con tus datos reales sobre: progreso, volumen por músculo, fatiga y recuperación, cambios frente a la semana anterior, prioridades, cumplimiento del plan y el siguiente mesociclo. Estado actual según tus registros: ${data.sessions.length} sesiones totales, ${data.measurements.length} mediciones, ${data.recovery.length} registros de recuperación, ${data.foodLogs.length} comidas registradas. Pregúntame por cualquiera de esos temas y te responderé distinguiendo hechos, estimaciones y datos que falten.` };
}

// ---------- Weekly Check-In ----------
export function buildCheckin(data: AppData): WeeklyCheckin {
  const wt = weightTrend(data);
  const vol = weeklyVolumeByMuscle(data);
  const sessions7 = lastNDays(data.sessions.filter((s) => s.completed), 7);
  const alerts = recoveryAlerts(data);
  const adh = adherence(data);
  const prs = personalRecords(data);
  const recentPhotos = lastNDays(data.photos, 7).length;
  const missing: string[] = [];
  if (wt.points.length < 2) missing.push("Mediciones de peso insuficientes para valorar la tendencia.");
  if (!data.recovery.length) missing.push("Sin registros de recuperación esta semana.");
  if (!data.foodLogs.length) missing.push("Sin registro de alimentos: la adherencia no puede medirse.");
  if (!recentPhotos) missing.push("Sin fotografías nuevas esta semana para comparar poses.");
  if (data.profile.dataPendingConfirmation) missing.push("Datos históricos del perfil pendientes de confirmación (peso/cintura de referencia).");

  const progress: string[] = [];
  if (sessions7.length) progress.push(`${sessions7.length} entrenamientos completados (${Math.round(sessions7.reduce((a, s) => a + sessionVolumeKg(s), 0))} kg de volumen total).`);
  if (prs.length) progress.push(`Mejor marca estimada: ${prs[0].name} ${fmt(prs[0].e1rm)} kg (1RM estimado, Epley).`);
  if (wt.delta7 !== null) progress.push(`Peso: ${wt.delta7 >= 0 ? "+" : ""}${fmt(wt.delta7)} kg en 7 días.`);
  if (adh !== null) progress.push(`Adherencia nutricional: ${adh}% de días dentro del objetivo.`);

  const problems: string[] = [...alerts];
  const lowVol = MUSCLE_GROUPS.filter((m) => vol[m] === 0 && sessions7.length >= 3);
  if (lowVol.length) problems.push(`Grupos sin series esta semana: ${lowVol.join(", ")}.`);
  if (data.programs.some((p) => p.active) && sessions7.length < (data.programs.find((p) => p.active)?.daysPerWeek ?? 0)) problems.push("Sesiones completadas por debajo de los días del programa activo.");

  const recommendations: string[] = [];
  if (alerts.length) recommendations.push("Priorizar sueño y valorar descarga antes de subir volumen.");
  if (lowVol.length) recommendations.push("Repartir el volumen para cubrir los grupos sin trabajo directo.");
  if (wt.delta30 !== null && data.profile.phase === "definicion" && wt.delta30 > 0) recommendations.push("En definición el peso sube: revisa el registro de alimentos y el objetivo calórico con 2-3 semanas de datos antes de recortar más.");
  if (!recommendations.length) recommendations.push("Mantener el plan una semana más para acumular datos comparables antes de cambiar variables.");

  const proposedChanges = recommendations.map((r) => ({
    id: uid(),
    text: r,
    justification: "Derivado de los datos de esta semana (ver resumen). Se aplica solo con tu aprobación.",
    status: "pendiente" as const,
  }));

  const now = new Date();
  const weekLabel = `Semana del ${new Date(now.getTime() - 6 * 86400000).toLocaleDateString("es-ES")} al ${now.toLocaleDateString("es-ES")}`;
  return {
    id: uid(),
    athlete_id: data.profile.athlete_id,
    createdAt: now.toISOString(),
    weekLabel,
    summary: `Fase: ${data.profile.phase}. ${sessions7.length} sesiones, ${data.measurements.length} mediciones acumuladas, ${data.recovery.length} registros de recuperación. ${alerts.length ? "Hay alertas de recuperación activas." : "Sin alertas de recuperación."}`,
    progress: progress.length ? progress : ["Sin datos suficientes para registrar progresos esta semana."],
    problems: problems.length ? problems : ["Ningún problema detectado con los datos disponibles."],
    missingData: missing,
    recommendations,
    proposedChanges,
  };
}
