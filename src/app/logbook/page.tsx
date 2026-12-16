"use client";
import { useEffect, useRef, useState } from "react";
import { useStore, uid, today, OWNER_ATHLETE_ID } from "@/lib/store";
import { Card, Field, inputCls, btnCls, btnGhost, EmptyState, ConfirmButton, LineChart, Toast, useToast, Stat } from "@/components/ui";
import { EXERCISES } from "@/lib/exercises";
import { personalRecords, exerciseProgression, sessionVolumeKg, weeklyVolumeByMuscle, fmt, sortedByDate } from "@/lib/analytics";
import { MUSCLE_GROUPS } from "@/lib/types";

function RestTimer() {
  const [seconds, setSeconds] = useState(90);
  const [left, setLeft] = useState<number | null>(null);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (ref.current) clearInterval(ref.current); }, []);
  const start = () => {
    if (ref.current) clearInterval(ref.current);
    setLeft(seconds);
    ref.current = setInterval(() => setLeft((v) => {
      if (v === null || v <= 1) { if (ref.current) clearInterval(ref.current); return 0; }
      return v - 1;
    }), 1000);
  };
  const stop = () => { if (ref.current) clearInterval(ref.current); setLeft(null); };
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Field label="Descanso (segundos)"><input type="number" className={inputCls} value={seconds} onChange={(e) => setSeconds(Number(e.target.value))} /></Field>
      <button className={btnCls} onClick={start}>Iniciar</button>
      <button className={btnGhost} onClick={stop}>Detener</button>
      <p className="font-display text-3xl font-black text-crimson">{left === null ? "--" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</p>
      {left === 0 && <p className="text-sm font-semibold text-bone">Descanso terminado. Siguiente serie.</p>}
    </div>
  );
}

export default function LogbookPage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [session, setSession] = useState({ date: today(), title: "", durationMin: "", sensations: "", notes: "" });
  const [setForm, setSetForm] = useState({ exerciseId: EXERCISES[0].id, weightKg: "", reps: "", rir: "" });
  const [draftSets, setDraftSets] = useState<{ exerciseId: string; exerciseName: string; weightKg: number; reps: number; rir: number | null }[]>([]);
  const [progExercise, setProgExercise] = useState(EXERCISES[0].id);
  const [editing, setEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  if (!data) return <p className="text-muted">Cargando…</p>;
  const prs = personalRecords(data);
  const vol = weeklyVolumeByMuscle(data);
  const prog = exerciseProgression(data, progExercise);

  const addSet = () => {
    const ex = EXERCISES.find((e) => e.id === setForm.exerciseId);
    if (!ex || !setForm.weightKg || !setForm.reps) { show("Completa peso y repeticiones."); return; }
    setDraftSets((s) => [...s, { exerciseId: ex.id, exerciseName: ex.name, weightKg: Number(setForm.weightKg), reps: Number(setForm.reps), rir: setForm.rir === "" ? null : Number(setForm.rir) }]);
  };

  const saveSession = () => {
    if (!draftSets.length) { show("Añade al menos una serie."); return; }
    update((d) => {
      d.sessions.push({ id: uid(), athlete_id: OWNER_ATHLETE_ID, date: session.date, title: session.title || "Sesión sin título", durationMin: session.durationMin === "" ? null : Number(session.durationMin), sensations: session.sensations, notes: session.notes, completed: true, sets: draftSets.map((s) => ({ id: uid(), ...s })) });
      return d;
    }, `Sesión registrada: ${session.title || "sin título"}`);
    setDraftSets([]);
    show("Sesión guardada en tu diario.");
  };

  const lastTwo = sortedByDate(data.sessions.filter((s) => s.completed)).slice(-2);

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">Training Logbook</h1>
      <p className="text-sm text-muted">Diario de entrenamiento: series, cargas, RIR, sensaciones, récords y progresión real por ejercicio.</p>

      <Card title="Temporizador de descanso"><RestTimer /></Card>

      <Card title="Registrar sesión">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Fecha"><input type="date" className={inputCls} value={session.date} onChange={(e) => setSession({ ...session, date: e.target.value })} /></Field>
          <Field label="Título"><input className={inputCls} value={session.title} onChange={(e) => setSession({ ...session, title: e.target.value })} placeholder="Ej.: Push A" /></Field>
          <Field label="Duración (min)"><input type="number" className={inputCls} value={session.durationMin} onChange={(e) => setSession({ ...session, durationMin: e.target.value })} /></Field>
          <Field label="Sensaciones"><input className={inputCls} value={session.sensations} onChange={(e) => setSession({ ...session, sensations: e.target.value })} placeholder="Fuerte, con sueño, gran bombeo…" /></Field>
        </div>
        <div className="mt-4 rounded-md border border-line bg-panel2 p-3">
          <p className="mb-2 text-xs uppercase tracking-wider text-muted">Añadir serie</p>
          <div className="grid gap-3 sm:grid-cols-5">
            <Field label="Ejercicio"><select className={inputCls} value={setForm.exerciseId} onChange={(e) => setSetForm({ ...setForm, exerciseId: e.target.value })}>{EXERCISES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></Field>
            <Field label="Peso (kg)"><input type="number" step="0.5" className={inputCls} value={setForm.weightKg} onChange={(e) => setSetForm({ ...setForm, weightKg: e.target.value })} /></Field>
            <Field label="Reps"><input type="number" className={inputCls} value={setForm.reps} onChange={(e) => setSetForm({ ...setForm, reps: e.target.value })} /></Field>
            <Field label="RIR"><input type="number" min="0" max="5" className={inputCls} value={setForm.rir} onChange={(e) => setSetForm({ ...setForm, rir: e.target.value })} /></Field>
            <div className="flex items-end"><button className={btnGhost} onClick={addSet}>Añadir serie</button></div>
          </div>
          {draftSets.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              {draftSets.map((s, i) => (
                <li key={i} className="flex justify-between border-b border-line/50 pb-1">
                  <span>{s.exerciseName}</span>
                  <span className="text-muted">{s.weightKg} kg × {s.reps}{s.rir !== null ? ` · RIR ${s.rir}` : ""} <button className="ml-2 text-red-300 underline" onClick={() => setDraftSets(draftSets.filter((_, j) => j !== i))}>quitar</button></span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-3"><Field label="Observaciones"><input className={inputCls} value={session.notes} onChange={(e) => setSession({ ...session, notes: e.target.value })} /></Field></div>
        <button className={`${btnCls} mt-4`} onClick={saveSession}>Guardar sesión completada</button>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Récords personales (1RM estimado, Epley)">
          {prs.length ? (
            <ul className="space-y-2 text-sm">
              {prs.slice(0, 8).map((p) => (
                <li key={p.name} className="flex justify-between border-b border-line pb-2"><span>{p.name}</span><span className="text-muted">{p.weightKg} kg × {p.reps} → <span className="text-bone">{fmt(p.e1rm)} kg</span> · {p.date}</span></li>
              ))}
            </ul>
          ) : <EmptyState text="Sin récords todavía: se calculan automáticamente desde tus series registradas." />}
          <p className="mt-2 text-xs text-muted">El 1RM de Epley es una estimación a partir de series submáximas, no una marca real probada.</p>
        </Card>
        <Card title="Progresión por ejercicio">
          <Field label="Ejercicio"><select className={inputCls} value={progExercise} onChange={(e) => setProgExercise(e.target.value)}>{EXERCISES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></Field>
          <div className="mt-3"><LineChart points={prog} unit=" kg" /></div>
        </Card>
      </div>

      <Card title="Comparación entre sesiones recientes">
        {lastTwo.length === 2 ? (
          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            {lastTwo.map((s) => (
              <div key={s.id} className="rounded-md border border-line bg-panel2 p-3">
                <p className="font-semibold">{s.title} · {s.date}</p>
                <p className="text-muted">{s.sets.length} series · {Math.round(sessionVolumeKg(s))} kg de volumen{s.durationMin ? ` · ${s.durationMin} min` : ""}</p>
              </div>
            ))}
            <p className="text-muted sm:col-span-2">Diferencia de volumen: {Math.round(sessionVolumeKg(lastTwo[1]) - sessionVolumeKg(lastTwo[0]))} kg entre la última sesión y la anterior.</p>
          </div>
        ) : <EmptyState text="Registra al menos 2 sesiones para compararlas." />}
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Series esta semana" value={String(MUSCLE_GROUPS.reduce((a, m) => a + vol[m], 0))} sub="Suma de series directas (7 días)" />
        <Stat label="Sesiones totales" value={String(data.sessions.length)} />
        <Stat label="Ejercicios con marca" value={String(prs.length)} />
        <Stat label="Última sesión" value={lastTwo.length ? lastTwo[lastTwo.length - 1].date : "—"} />
      </div>

      <Card title="Historial de sesiones">
        {data.sessions.length ? (
          <div className="space-y-3">
            {sortedByDate(data.sessions).reverse().map((s) => (
              <div key={s.id} className="rounded-md border border-line bg-panel2 p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {editing === s.id ? (
                    <span className="flex gap-2"><input className={inputCls} value={editTitle} onChange={(e) => setEditTitle(e.target.value)} /><button className={btnCls} onClick={() => { update((d) => { const t = d.sessions.find((x) => x.id === s.id); if (t) t.title = editTitle; return d; }, "Sesión editada"); setEditing(null); }}>Guardar</button></span>
                  ) : (
                    <p className="font-semibold">{s.title} <span className="font-normal text-muted">· {s.date} · {s.sets.length} series · {Math.round(sessionVolumeKg(s))} kg</span></p>
                  )}
                  <span className="flex gap-2">
                    <button className={btnGhost} onClick={() => { setEditing(s.id); setEditTitle(s.title); }}>Editar</button>
                    <ConfirmButton label="Eliminar" confirmLabel="Confirmar eliminación" onConfirm={() => update((d) => { d.sessions = d.sessions.filter((x) => x.id !== s.id); return d; }, "Sesión eliminada")} />
                  </span>
                </div>
                {s.sensations && <p className="mt-1 text-muted">Sensaciones: {s.sensations}</p>}
                <ul className="mt-2 space-y-0.5 text-muted">
                  {s.sets.map((x) => <li key={x.id}>{x.exerciseName}: {x.weightKg} kg × {x.reps}{x.rir !== null ? ` (RIR ${x.rir})` : ""}</li>)}
                </ul>
              </div>
            ))}
          </div>
        ) : <EmptyState text="Sin sesiones registradas todavía." />}
      </Card>
      <Toast msg={msg} />
    </div>
  );
}
