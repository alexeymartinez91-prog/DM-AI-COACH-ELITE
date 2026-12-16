"use client";
import { useState } from "react";
import { useStore, uid, today, OWNER_ATHLETE_ID } from "@/lib/store";
import { Card, Field, inputCls, btnCls, EmptyState, ConfirmButton, LineChart, Toast, useToast } from "@/components/ui";
import { recoveryAlerts, sortedByDate, fmt } from "@/lib/analytics";

function Slider({ label, value, onChange, hint }: { label: string; value: number; onChange: (v: number) => void; hint: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs uppercase tracking-wider text-muted"><span>{label}</span><span className="text-bone">{value}/10</span></div>
      <input type="range" min="1" max="10" value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-red-700" />
      <p className="text-[11px] text-muted">{hint}</p>
    </div>
  );
}

export default function RecoveryPage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [f, setF] = useState({ date: today(), sleepHours: "", sleepQuality: 7, fatigue: 5, stress: 5, motivation: 7, musclePain: 4, perceivedRecovery: 7, performance: 7, discomfort: "", notes: "" });

  if (!data) return <p className="text-muted">Cargando…</p>;
  const alerts = recoveryAlerts(data);
  const pts = (key: "fatigue" | "perceivedRecovery" | "sleepHours") =>
    sortedByDate(data.recovery).map((r) => ({ date: r.date, value: (r[key] as number) ?? 0 })).filter((p) => p.value > 0);

  const save = () => {
    update((d) => {
      d.recovery.push({ id: uid(), athlete_id: OWNER_ATHLETE_ID, date: f.date, sleepHours: f.sleepHours === "" ? null : Number(f.sleepHours), sleepQuality: f.sleepQuality, fatigue: f.fatigue, stress: f.stress, motivation: f.motivation, musclePain: f.musclePain, perceivedRecovery: f.perceivedRecovery, performance: f.performance, discomfort: f.discomfort, notes: f.notes });
      return d;
    }, "Registro de recuperación guardado");
    show("Recuperación registrada.");
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">Recovery Monitor</h1>
      <p className="text-sm text-muted">Registro diario de sueño, fatiga, estrés y recuperación percibida, con alertas por tendencia. No emite diagnósticos médicos: ante dolor persistente o síntomas, consulta con un profesional sanitario.</p>

      {alerts.length > 0 && (
        <Card title="Alertas de tendencia (14 días)">
          <ul className="space-y-2 text-sm text-red-200">{alerts.map((a, i) => <li key={i} className="rounded-sm border border-blood bg-blood/10 px-3 py-2">{a}</li>)}</ul>
        </Card>
      )}

      <Card title="Registrar hoy">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Fecha"><input type="date" className={inputCls} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          <Field label="Horas de sueño"><input type="number" step="0.5" className={inputCls} value={f.sleepHours} onChange={(e) => setF({ ...f, sleepHours: e.target.value })} placeholder="Ej.: 7,5" /></Field>
          <Slider label="Calidad del sueño" value={f.sleepQuality} onChange={(v) => setF({ ...f, sleepQuality: v })} hint="1 = muy mala · 10 = excelente" />
          <Slider label="Fatiga" value={f.fatigue} onChange={(v) => setF({ ...f, fatigue: v })} hint="1 = fresco · 10 = agotado" />
          <Slider label="Estrés" value={f.stress} onChange={(v) => setF({ ...f, stress: v })} hint="1 = relajado · 10 = muy estresado" />
          <Slider label="Motivación" value={f.motivation} onChange={(v) => setF({ ...f, motivation: v })} hint="1 = nula · 10 = máxima" />
          <Slider label="Dolor muscular" value={f.musclePain} onChange={(v) => setF({ ...f, musclePain: v })} hint="1 = ninguno · 10 = muy alto" />
          <Slider label="Recuperación percibida" value={f.perceivedRecovery} onChange={(v) => setF({ ...f, perceivedRecovery: v })} hint="1 = sin recuperar · 10 = totalmente recuperado" />
          <Slider label="Rendimiento percibido" value={f.performance} onChange={(v) => setF({ ...f, performance: v })} hint="1 = muy bajo · 10 = máximo" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Molestias (descripción libre)"><input className={inputCls} value={f.discomfort} onChange={(e) => setF({ ...f, discomfort: e.target.value })} placeholder="Ej.: hombro derecho cargado" /></Field>
          <Field label="Notas"><input className={inputCls} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
        </div>
        <button className={`${btnCls} mt-4`} onClick={save}>Guardar registro</button>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Recuperación percibida"><LineChart points={pts("perceivedRecovery")} /></Card>
        <Card title="Fatiga"><LineChart points={pts("fatigue")} /></Card>
        <Card title="Horas de sueño"><LineChart points={pts("sleepHours")} unit=" h" /></Card>
      </div>

      <Card title="Historial">
        {data.recovery.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-line text-muted"><th className="py-2 pr-3">Fecha</th><th className="pr-3">Sueño</th><th className="pr-3">Fatiga</th><th className="pr-3">Estrés</th><th className="pr-3">Motivación</th><th className="pr-3">Dolor</th><th className="pr-3">Recuperación</th><th></th></tr></thead>
              <tbody>
                {sortedByDate(data.recovery).reverse().map((r) => (
                  <tr key={r.id} className="border-b border-line/50">
                    <td className="py-2 pr-3">{r.date}</td><td className="pr-3">{r.sleepHours !== null ? `${fmt(r.sleepHours)} h` : "—"}</td><td className="pr-3">{r.fatigue}</td><td className="pr-3">{r.stress}</td><td className="pr-3">{r.motivation}</td><td className="pr-3">{r.musclePain}</td><td className="pr-3">{r.perceivedRecovery}</td>
                    <td><ConfirmButton label="Eliminar" confirmLabel="Confirmar" onConfirm={() => update((d) => { d.recovery = d.recovery.filter((x) => x.id !== r.id); return d; }, "Registro de recuperación eliminado")} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState text="Sin registros de recuperación. Con 3+ registros en 14 días se activan las alertas de tendencia." />}
      </Card>
      <Toast msg={msg} />
    </div>
  );
}
