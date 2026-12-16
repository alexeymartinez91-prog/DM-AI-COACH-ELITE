"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, Field, inputCls, btnCls, btnGhost, EmptyState, BarChart, Toast, useToast, ConfirmButton } from "@/components/ui";
import { generateProgram, type GeneratorOptions } from "@/lib/training-generator";
import { exerciseById } from "@/lib/exercises";
import { latestRecoveryScore } from "@/lib/analytics";
import { MUSCLE_GROUPS, type MuscleGroup } from "@/lib/types";

export default function TrainingPage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [days, setDays] = useState<3 | 4 | 5 | 6>(5);
  const [split, setSplit] = useState<GeneratorOptions["split"]>("classic");
  const [extraPriorities, setExtraPriorities] = useState<MuscleGroup[]>([]);

  if (!data) return <p className="text-muted">Cargando…</p>;
  const lastAssessment = data.assessments[data.assessments.length - 1];
  const declaredPriorities = lastAssessment?.priorities ?? [];
  const active = data.programs.find((p) => p.active);

  const generate = () => {
    const program = generateProgram({
      daysPerWeek: days,
      split,
      experience: data.profile.experience,
      priorities: [...new Set([...declaredPriorities, ...extraPriorities])],
      weakMuscles: [],
      recoveryScore: latestRecoveryScore(data),
    });
    update((d) => {
      d.programs.forEach((p) => (p.active = false));
      d.programs.push(program);
      return d;
    }, `Programa generado: ${program.name}`);
    show("Programa generado y activado. Revisa la justificación de cada ejercicio.");
  };

  const toggle = (g: MuscleGroup) => setExtraPriorities((p) => (p.includes(g) ? p.filter((x) => x !== g) : [...p, g]));

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">AI Training Coach</h1>
      <p className="text-sm text-muted">Generador determinista y explicable: tiene en cuenta tu nivel ({data.profile.experience}), prioridades declaradas y recuperación reciente. Cada ejercicio justifica su selección y el volumen por músculo se muestra antes de entrenar.</p>

      <Card title="Generar programa">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Días por semana">
            <select className={inputCls} value={days} onChange={(e) => setDays(Number(e.target.value) as 3 | 4 | 5 | 6)}>
              <option value={3}>3 días</option><option value={4}>4 días</option><option value={5}>5 días</option><option value={6}>6 días</option>
            </select>
          </Field>
          <Field label="División">
            <select className={inputCls} value={split} onChange={(e) => setSplit(e.target.value as GeneratorOptions["split"])}>
              <option value="ppl">Push / Pull / Legs</option>
              <option value="upper-lower">Upper / Lower</option>
              <option value="torso-pierna">Torso / Pierna</option>
              <option value="classic">Classic Physique</option>
              <option value="especializacion">Especialización (prioridades)</option>
            </select>
          </Field>
          <Field label="Disponibilidad del perfil"><input className={inputCls} value={`${data.profile.availabilityDays} días/semana`} readOnly /></Field>
        </div>
        <p className="mt-4 text-xs uppercase tracking-wider text-muted">Prioridades adicionales (se suman a las de Physique Analysis{declaredPriorities.length ? `: ${declaredPriorities.join(", ")}` : ""})</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {MUSCLE_GROUPS.map((g) => (
            <button key={g} onClick={() => toggle(g)} className={`rounded-sm border px-3 py-1.5 text-sm ${extraPriorities.includes(g) || declaredPriorities.includes(g) ? "border-crimson bg-blood/25 text-white" : "border-graphite text-muted"}`}>{g}</button>
          ))}
        </div>
        <button className={`${btnCls} mt-5`} onClick={generate}>Generar programa personalizado</button>
        <p className="mt-2 text-xs text-muted">Criterio de técnicas avanzadas: solo en la última serie de ejercicios de aislamiento, máximo 2 por sesión, nunca en básicos pesados ni con recuperación baja.</p>
      </Card>

      {active ? (
        <>
          <Card title={`Programa activo: ${active.name}`}>
            <p className="text-sm text-muted">{active.rationale}</p>
            <p className="mt-2 text-xs text-muted">Generado el {new Date(active.createdAt).toLocaleString("es-ES")}. Registra cada sesión en el Logbook para que el AI Coach compare lo planificado con lo ejecutado.</p>
          </Card>
          <Card title="Volumen planificado por músculo (series/semana)">
            <BarChart items={MUSCLE_GROUPS.map((m) => ({ label: m, value: active.volumeByMuscle[m] ?? 0 }))} />
          </Card>
          {active.days.map((day, di) => (
            <Card key={di} title={`${day.name} — ${day.focus}`}>
              <div className="space-y-3">
                {day.exercises.map((pe, ei) => {
                  const ex = exerciseById(pe.exerciseId);
                  if (!ex) return null;
                  return (
                    <div key={ei} className="rounded-md border border-line bg-panel2 p-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-semibold">{ex.name}</p>
                        <p className="text-sm text-bone">{pe.sets} × {pe.reps} · RIR {pe.rir} · Descanso {pe.restSec}s · Tempo {pe.tempo}</p>
                      </div>
                      <p className="mt-1 text-xs text-muted">Principal: {ex.primary}{ex.secondary.length ? ` · Secundarios: ${ex.secondary.join(", ")}` : ""} · {ex.equipment}</p>
                      <p className="mt-1 text-sm"><span className="text-muted">Técnica:</span> {ex.technique}</p>
                      <p className="mt-1 text-sm"><span className="text-muted">Biomecánica:</span> {ex.biomechanics}</p>
                      {pe.advancedTechnique && <p className="mt-1 text-sm text-red-200">Técnica avanzada: {pe.advancedTechnique}</p>}
                      <p className="mt-1 text-xs text-muted">Justificación: {pe.justification}</p>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </>
      ) : (
        <EmptyState text="Sin programa activo. Genera tu primer programa con el formulario superior: quedará guardado y alimentará el análisis de cumplimiento del AI Coach." />
      )}

      {data.programs.length > 1 && (
        <Card title="Historial de programas">
          <ul className="space-y-2 text-sm">
            {[...data.programs].reverse().map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                <span>{p.name} <span className="text-muted">· {new Date(p.createdAt).toLocaleDateString("es-ES")}{p.active ? " · ACTIVO" : ""}</span></span>
                <span className="flex gap-2">
                  {!p.active && <button className={btnGhost} onClick={() => update((d) => { d.programs.forEach((x) => (x.active = x.id === p.id)); return d; }, `Programa activado: ${p.name}`)}>Activar</button>}
                  <ConfirmButton label="Eliminar" confirmLabel="Confirmar" onConfirm={() => update((d) => { d.programs = d.programs.filter((x) => x.id !== p.id); return d; }, "Programa eliminado")} />
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Toast msg={msg} />
    </div>
  );
}
