"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Card, Field, inputCls, btnCls, Toast, useToast } from "@/components/ui";
import type { Phase, Experience } from "@/lib/types";

export default function ProfilePage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [form, setForm] = useState<Record<string, string>>({});
  useEffect(() => {
    if (data) {
      const p = data.profile;
      setForm({
        name: p.name, age: String(p.age), heightCm: String(p.heightCm), referenceWeightKg: String(p.referenceWeightKg),
        referenceWaistCm: String(p.referenceWaistCm), goal: p.goal, division: p.division, orientation: p.orientation,
        experience: p.experience, trainingYears: String(p.trainingYears), availabilityDays: String(p.availabilityDays),
        workSchedule: p.workSchedule, equipment: p.equipment, preferences: p.preferences,
        declaredLimitations: p.declaredLimitations, history: p.history, phase: p.phase,
      });
    }
  }, [data?.profile.updatedAt]);

  if (!data) return <p className="text-muted">Cargando…</p>;
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = (confirm: boolean) => {
    update((d) => {
      d.profile = {
        ...d.profile,
        name: form.name, age: Number(form.age) || d.profile.age, heightCm: Number(form.heightCm) || d.profile.heightCm,
        referenceWeightKg: Number(form.referenceWeightKg) || d.profile.referenceWeightKg,
        referenceWaistCm: Number(form.referenceWaistCm) || d.profile.referenceWaistCm,
        goal: form.goal, division: form.division, orientation: form.orientation,
        experience: form.experience as Experience, trainingYears: Number(form.trainingYears) || 0,
        availabilityDays: Number(form.availabilityDays) || 3, workSchedule: form.workSchedule,
        equipment: form.equipment, preferences: form.preferences, declaredLimitations: form.declaredLimitations,
        history: form.history, phase: form.phase as Phase,
        dataPendingConfirmation: confirm ? false : d.profile.dataPendingConfirmation,
        updatedAt: new Date().toISOString(),
      };
      return d;
    }, confirm ? "Perfil confirmado y actualizado" : "Perfil actualizado");
    show(confirm ? "Datos confirmados y guardados." : "Perfil guardado.");
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">Athlete Profile</h1>
      <p className="text-sm text-muted">Expediente deportivo completo. Los datos iniciales son históricos y están marcados como pendientes de confirmación: no se asume que sigan siendo actuales.</p>
      {data.profile.dataPendingConfirmation && (
        <p className="rounded-sm border border-blood bg-blood/15 px-3 py-2 text-sm text-red-200">Datos de referencia pendientes de confirmación: 21 años, 184 cm, 81,4 kg, cintura 92 cm, recomposición, Classic Physique, culturismo natural. Revisa y pulsa «Confirmar datos» cuando sean correctos.</p>
      )}
      <Card title="Datos personales y deportivos">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Nombre"><input className={inputCls} value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} /></Field>
          <Field label="Edad"><input type="number" className={inputCls} value={form.age ?? ""} onChange={(e) => set("age", e.target.value)} /></Field>
          <Field label="Altura (cm)"><input type="number" className={inputCls} value={form.heightCm ?? ""} onChange={(e) => set("heightCm", e.target.value)} /></Field>
          <Field label="Peso de referencia (kg)"><input type="number" step="0.1" className={inputCls} value={form.referenceWeightKg ?? ""} onChange={(e) => set("referenceWeightKg", e.target.value)} /></Field>
          <Field label="Cintura de referencia (cm)"><input type="number" step="0.1" className={inputCls} value={form.referenceWaistCm ?? ""} onChange={(e) => set("referenceWaistCm", e.target.value)} /></Field>
          <Field label="Fase actual">
            <select className={inputCls} value={form.phase ?? "recomposicion"} onChange={(e) => set("phase", e.target.value)}>
              <option value="volumen">Volumen</option><option value="recomposicion">Recomposición</option><option value="mantenimiento">Mantenimiento</option><option value="definicion">Definición</option><option value="competicion">Preparación competitiva</option>
            </select>
          </Field>
          <Field label="Objetivo"><input className={inputCls} value={form.goal ?? ""} onChange={(e) => set("goal", e.target.value)} /></Field>
          <Field label="División competitiva"><input className={inputCls} value={form.division ?? ""} onChange={(e) => set("division", e.target.value)} /></Field>
          <Field label="Orientación"><input className={inputCls} value={form.orientation ?? ""} onChange={(e) => set("orientation", e.target.value)} /></Field>
          <Field label="Experiencia">
            <select className={inputCls} value={form.experience ?? "intermedio"} onChange={(e) => set("experience", e.target.value)}>
              <option value="principiante">Principiante</option><option value="intermedio">Intermedio</option><option value="avanzado">Avanzado</option>
            </select>
          </Field>
          <Field label="Años entrenando"><input type="number" className={inputCls} value={form.trainingYears ?? ""} onChange={(e) => set("trainingYears", e.target.value)} /></Field>
          <Field label="Días disponibles / semana"><input type="number" min="1" max="7" className={inputCls} value={form.availabilityDays ?? ""} onChange={(e) => set("availabilityDays", e.target.value)} /></Field>
          <Field label="Horarios de trabajo/estudio"><input className={inputCls} value={form.workSchedule ?? ""} onChange={(e) => set("workSchedule", e.target.value)} placeholder="Ej.: clases por la mañana, entreno 17:00" /></Field>
          <Field label="Equipamiento disponible"><input className={inputCls} value={form.equipment ?? ""} onChange={(e) => set("equipment", e.target.value)} /></Field>
          <Field label="Preferencias"><input className={inputCls} value={form.preferences ?? ""} onChange={(e) => set("preferences", e.target.value)} placeholder="Ej.: prefiero poleas para brazo" /></Field>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Limitaciones declaradas (autoinformadas, no diagnósticos)"><textarea className={inputCls} rows={3} value={form.declaredLimitations ?? ""} onChange={(e) => set("declaredLimitations", e.target.value)} placeholder="Molestias o limitaciones que quieras tener en cuenta" /></Field>
          <Field label="Historial de entrenamiento y preparación"><textarea className={inputCls} rows={3} value={form.history ?? ""} onChange={(e) => set("history", e.target.value)} placeholder="Rutinas previas, competiciones, hitos…" /></Field>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button className={btnCls} onClick={() => save(false)}>Guardar cambios</button>
          {data.profile.dataPendingConfirmation && <button className="rounded-sm border border-crimson px-4 py-2 text-sm font-semibold text-bone" onClick={() => save(true)}>Confirmar datos como actuales</button>}
        </div>
        <p className="mt-3 text-xs text-muted">Última actualización: {new Date(data.profile.updatedAt).toLocaleString("es-ES")} · athlete_id: {data.profile.athlete_id}</p>
      </Card>
      <Toast msg={msg} />
    </div>
  );
}
