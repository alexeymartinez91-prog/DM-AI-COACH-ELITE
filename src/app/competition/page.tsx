"use client";
import { useState } from "react";
import { useStore, uid, today, OWNER_ATHLETE_ID } from "@/lib/store";
import { Card, Field, inputCls, btnCls, btnGhost, EmptyState, ConfirmButton, Stat, Toast, useToast, LineChart } from "@/components/ui";
import { weightTrend, adherence, fmt } from "@/lib/analytics";
import Link from "next/link";

const CLASSIC_POSES = ["Doble bíceps frontal", "Expansión dorsal frontal", "Perfil de pecho (lateral)", "Doble bíceps de espaldas", "Expansión dorsal de espaldas", "Tríceps de perfil", "Abdominales y muslos", "Pose clásica favorita"];

export default function CompetitionPage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [form, setForm] = useState({ name: "", date: today(), division: "Classic Physique", federation: "", notes: "" });
  const [milestone, setMilestone] = useState({ date: today(), title: "" });

  if (!data) return <p className="text-muted">Cargando…</p>;
  const wt = weightTrend(data);
  const adh = adherence(data, 14);

  const create = () => {
    if (!form.name) { show("Pon nombre a la competición."); return; }
    update((d) => {
      d.competitions.push({
        id: uid(), athlete_id: OWNER_ATHLETE_ID, ...form,
        milestones: [
          { id: uid(), date: form.date, title: "Día de competición", done: false },
        ],
        poses: CLASSIC_POSES.map((name) => ({ name, practiced: false, notes: "" })),
      });
      return d;
    }, `Competición creada: ${form.name}`);
    show("Plan de competición creado con poses Classic Physique.");
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">Competition Prep</h1>
      <p className="text-sm text-muted">Preparación Classic Physique natural: calendario, hitos, poses, peso, fotos y revisión semanal. Esta app no ofrece protocolos farmacológicos ni manipulaciones de agua o sales.</p>

      <Card title="Nueva competición">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Nombre"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej.: Campeonato regional" /></Field>
          <Field label="Fecha"><input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label="División"><input className={inputCls} value={form.division} onChange={(e) => setForm({ ...form, division: e.target.value })} /></Field>
          <Field label="Federación"><input className={inputCls} value={form.federation} onChange={(e) => setForm({ ...form, federation: e.target.value })} placeholder="Opcional" /></Field>
          <div className="flex items-end"><button className={btnCls} onClick={create}>Crear plan</button></div>
        </div>
      </Card>

      {data.competitions.length ? data.competitions.map((c) => {
        const daysLeft = Math.ceil((new Date(c.date).getTime() - Date.now()) / 86400000);
        const weeksLeft = Math.max(0, Math.floor(daysLeft / 7));
        const phaseLabel = daysLeft > 112 ? "Fase de construcción / volumen controlado" : daysLeft > 56 ? "Fase de definición progresiva" : daysLeft > 14 ? "Fase de afinado (ritmo moderado)" : daysLeft >= 0 ? "Semana final: consolidar, posar, descansar" : "Competición pasada";
        const posesDone = c.poses.filter((p) => p.practiced).length;
        return (
          <Card key={c.id} title={`${c.name} — ${c.division}`}>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat label="Fecha" value={c.date} sub={daysLeft >= 0 ? `Faltan ${daysLeft} días (${weeksLeft} semanas)` : "Fecha pasada"} />
              <Stat label="Fase sugerida" value={phaseLabel} sub="Orientación general según semanas restantes" />
              <Stat label="Peso actual" value={wt.points.length ? `${fmt(wt.points[wt.points.length - 1].value)} kg` : "Sin registrar"} sub={wt.delta30 !== null ? `${wt.delta30 >= 0 ? "+" : ""}${fmt(wt.delta30)} kg / 30 días` : "Registra peso en Physique Analysis"} />
              <Stat label="Adherencia (14 días)" value={adh !== null ? `${adh}%` : "Sin datos"} sub={`Poses practicadas: ${posesDone}/${c.poses.length}`} />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div>
                <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-widest">Hitos de preparación</h3>
                <ul className="space-y-2 text-sm">
                  {[...c.milestones].sort((a, b) => a.date.localeCompare(b.date)).map((ms) => (
                    <li key={ms.id} className="flex items-center justify-between gap-2 border-b border-line/50 pb-1">
                      <label className="flex items-center gap-2"><input type="checkbox" checked={ms.done} onChange={() => update((d) => { const t = d.competitions.find((x) => x.id === c.id)?.milestones.find((x) => x.id === ms.id); if (t) t.done = !t.done; return d; })} /><span className={ms.done ? "line-through text-muted" : ""}>{ms.title}</span></label>
                      <span className="text-muted">{ms.date}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <Field label="Fecha"><input type="date" className={inputCls} value={milestone.date} onChange={(e) => setMilestone({ ...milestone, date: e.target.value })} /></Field>
                  <Field label="Hito"><input className={inputCls} value={milestone.title} onChange={(e) => setMilestone({ ...milestone, title: e.target.value })} placeholder="Ej.: fotos de control" /></Field>
                  <button className={btnGhost} onClick={() => { if (!milestone.title) return; update((d) => { d.competitions.find((x) => x.id === c.id)?.milestones.push({ id: uid(), ...milestone, done: false }); return d; }, "Hito añadido"); setMilestone({ ...milestone, title: "" }); }}>Añadir hito</button>
                </div>
                <h3 className="mb-2 mt-5 font-display text-sm font-bold uppercase tracking-widest">Evolución de peso</h3>
                <LineChart points={wt.points} unit=" kg" />
              </div>
              <div>
                <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-widest">Poses Classic Physique</h3>
                <ul className="space-y-2 text-sm">
                  {c.poses.map((p, i) => (
                    <li key={p.name} className="rounded-md border border-line bg-panel2 p-2">
                      <label className="flex items-center gap-2"><input type="checkbox" checked={p.practiced} onChange={() => update((d) => { const t = d.competitions.find((x) => x.id === c.id); if (t) t.poses[i].practiced = !t.poses[i].practiced; return d; })} /><span className="font-semibold">{p.name}</span></label>
                      <input className={`${inputCls} mt-1`} placeholder="Notas de la pose (transiciones, respiración…)" value={p.notes} onChange={(e) => update((d) => { const t = d.competitions.find((x) => x.id === c.id); if (t) t.poses[i].notes = e.target.value; return d; })} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/physique" className={btnGhost}>Fotos y medidas</Link>
              <Link href="/checkin" className={btnGhost}>Revisión semanal</Link>
              <ConfirmButton label="Eliminar plan" confirmLabel="Confirmar eliminación" onConfirm={() => update((d) => { d.competitions = d.competitions.filter((x) => x.id !== c.id); return d; }, "Plan de competición eliminado")} />
            </div>
          </Card>
        );
      }) : <EmptyState text="Sin competiciones programadas. Crea tu primer plan: se generarán las poses Classic Physique y el hito del día de competición." />}
      <Toast msg={msg} />
    </div>
  );
}
