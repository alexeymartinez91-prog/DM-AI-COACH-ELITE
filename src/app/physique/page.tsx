"use client";
import { useState } from "react";
import { useStore, uid, today, OWNER_ATHLETE_ID } from "@/lib/store";
import { Card, Field, inputCls, btnCls, btnGhost, EmptyState, ConfirmButton, LineChart, Toast, useToast } from "@/components/ui";
import { MUSCLE_GROUPS, type MuscleGroup } from "@/lib/types";
import { physiqueRatios, sortedByDate, fmt } from "@/lib/analytics";

const POSES = ["Frontal relajado", "Doble bíceps frontal", "Expansión dorsal frontal", "Perfil de pecho", "Doble bíceps de espaldas", "Expansión dorsal de espaldas", "Tríceps de perfil", "Abdominales y muslos", "Classic: pose clásica"];

export default function PhysiquePage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [m, setM] = useState({ date: today(), weightKg: "", waistCm: "", chestCm: "", armCm: "", thighCm: "", calfCm: "", shouldersCm: "", neckCm: "", notes: "" });
  const [pose, setPose] = useState(POSES[0]);
  const [photoDate, setPhotoDate] = useState(today());
  const [compare, setCompare] = useState<string[]>([]);
  const [assessment, setAssessment] = useState({ strengths: "", weaknesses: "", priorities: [] as MuscleGroup[], notes: "" });

  if (!data) return <p className="text-muted">Cargando…</p>;
  const ratios = physiqueRatios(data);
  const weightPts = sortedByDate(data.measurements.filter((x) => x.weightKg !== null)).map((x) => ({ date: x.date, value: x.weightKg as number }));
  const waistPts = sortedByDate(data.measurements.filter((x) => x.waistCm !== null)).map((x) => ({ date: x.date, value: x.waistCm as number }));

  const num = (v: string) => (v === "" ? null : Number(v));

  const addMeasurement = () => {
    update((d) => {
      d.measurements.push({ id: uid(), athlete_id: OWNER_ATHLETE_ID, date: m.date, weightKg: num(m.weightKg), waistCm: num(m.waistCm), chestCm: num(m.chestCm), armCm: num(m.armCm), thighCm: num(m.thighCm), calfCm: num(m.calfCm), shouldersCm: num(m.shouldersCm), neckCm: num(m.neckCm), notes: m.notes });
      return d;
    }, "Medición corporal registrada");
    show("Medición guardada.");
  };

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      update((d) => {
        d.photos.push({ id: uid(), athlete_id: OWNER_ATHLETE_ID, date: photoDate, pose, dataUrl: String(reader.result), notes: "" });
        return d;
      }, `Foto de progreso añadida (${pose})`);
      show("Foto guardada en este dispositivo (modo local). Con Supabase iría al bucket privado.");
    };
    reader.readAsDataURL(file);
  };

  const toggleCompare = (id: string) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c.slice(-1), id]));

  const saveAssessment = () => {
    update((d) => {
      d.assessments.push({ id: uid(), athlete_id: OWNER_ATHLETE_ID, date: today(), ...assessment });
      return d;
    }, "Evaluación física registrada");
    show("Evaluación guardada. Las prioridades alimentan el generador de rutinas.");
  };

  const togglePriority = (g: MuscleGroup) => setAssessment((a) => ({ ...a, priorities: a.priorities.includes(g) ? a.priorities.filter((x) => x !== g) : [...a.priorities, g] }));

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">Physique Analysis</h1>
      <p className="text-sm text-muted">Fotos, medidas y proporciones. La simetría se calcula solo desde medidas que tú introduces: esta app nunca estima porcentaje de grasa ni medidas desde fotografías.</p>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Registrar medidas">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="Fecha"><input type="date" className={inputCls} value={m.date} onChange={(e) => setM({ ...m, date: e.target.value })} /></Field>
            <Field label="Peso (kg)"><input type="number" step="0.1" className={inputCls} value={m.weightKg} onChange={(e) => setM({ ...m, weightKg: e.target.value })} /></Field>
            <Field label="Cintura (cm)"><input type="number" step="0.1" className={inputCls} value={m.waistCm} onChange={(e) => setM({ ...m, waistCm: e.target.value })} /></Field>
            <Field label="Pecho (cm)"><input type="number" step="0.1" className={inputCls} value={m.chestCm} onChange={(e) => setM({ ...m, chestCm: e.target.value })} /></Field>
            <Field label="Brazo (cm)"><input type="number" step="0.1" className={inputCls} value={m.armCm} onChange={(e) => setM({ ...m, armCm: e.target.value })} /></Field>
            <Field label="Muslo (cm)"><input type="number" step="0.1" className={inputCls} value={m.thighCm} onChange={(e) => setM({ ...m, thighCm: e.target.value })} /></Field>
            <Field label="Gemelo (cm)"><input type="number" step="0.1" className={inputCls} value={m.calfCm} onChange={(e) => setM({ ...m, calfCm: e.target.value })} /></Field>
            <Field label="Hombros (cm)"><input type="number" step="0.1" className={inputCls} value={m.shouldersCm} onChange={(e) => setM({ ...m, shouldersCm: e.target.value })} /></Field>
            <Field label="Cuello (cm)"><input type="number" step="0.1" className={inputCls} value={m.neckCm} onChange={(e) => setM({ ...m, neckCm: e.target.value })} /></Field>
          </div>
          <div className="mt-3"><Field label="Notas"><input className={inputCls} value={m.notes} onChange={(e) => setM({ ...m, notes: e.target.value })} placeholder="En ayunas, misma hora…" /></Field></div>
          <button className={`${btnCls} mt-4`} onClick={addMeasurement}>Guardar medición</button>
        </Card>

        <Card title="Simetría y proporciones (desde medidas)">
          {ratios ? (
            <div className="space-y-2 text-sm">
              <p className="text-muted">Basado en la medición del {ratios.measurement.date}.</p>
              {ratios.ratios.map((r) => (
                <div key={r.label} className="flex items-center justify-between border-b border-line pb-2">
                  <span>{r.label}<span className="block text-xs text-muted">{r.note}</span></span>
                  <span className="font-display text-lg font-bold">{r.value !== null ? fmt(r.value, 2) : "—"}</span>
                </div>
              ))}
              <p className="text-xs text-muted">Las referencias estéticas son orientativas, no normas de salud ni de competición.</p>
            </div>
          ) : (
            <EmptyState text="Sin medidas de perímetros todavía. Registra cintura, hombros, pecho y brazo para calcular tus proporciones reales." />
          )}
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Evolución de peso"><LineChart points={weightPts} unit=" kg" /></Card>
        <Card title="Evolución de cintura"><LineChart points={waistPts} unit=" cm" /></Card>
      </div>

      <Card title="Fotografías de progreso">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Fecha"><input type="date" className={inputCls} value={photoDate} onChange={(e) => setPhotoDate(e.target.value)} /></Field>
          <Field label="Pose"><select className={inputCls} value={pose} onChange={(e) => setPose(e.target.value)}>{POSES.map((p) => <option key={p}>{p}</option>)}</select></Field>
          <label className={`${btnCls} cursor-pointer`}>
            Subir foto
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
          </label>
          <p className="text-xs text-muted">Modo local: la foto se guarda en este dispositivo. Con Supabase se almacenaría en un bucket privado.</p>
        </div>
        {data.photos.length ? (
          <>
            <p className="mt-4 text-sm text-muted">Selecciona 2 fotos para comparar poses entre fechas.</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {sortedByDate(data.photos).map((ph) => (
                <div key={ph.id} className={`overflow-hidden rounded-md border ${compare.includes(ph.id) ? "border-crimson" : "border-line"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ph.dataUrl} alt={`${ph.pose} ${ph.date}`} className="aspect-[3/4] w-full object-cover" />
                  <div className="p-2 text-xs">
                    <p className="font-semibold">{ph.pose}</p>
                    <p className="text-muted">{ph.date}</p>
                    <div className="mt-2 flex gap-2">
                      <button className={btnGhost} onClick={() => toggleCompare(ph.id)}>{compare.includes(ph.id) ? "Quitar" : "Comparar"}</button>
                      <ConfirmButton label="Eliminar" confirmLabel="Confirmar" onConfirm={() => update((d) => { d.photos = d.photos.filter((x) => x.id !== ph.id); return d; }, "Foto eliminada")} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {compare.length === 2 && (
              <div className="mt-5">
                <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-widest">Comparación</h3>
                <div className="grid grid-cols-2 gap-3">
                  {compare.map((id) => {
                    const ph = data.photos.find((x) => x.id === id);
                    if (!ph) return null;
                    return (
                      <figure key={id}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={ph.dataUrl} alt={`${ph.pose} ${ph.date}`} className="w-full rounded-md border border-line object-cover" />
                        <figcaption className="mt-1 text-center text-xs text-muted">{ph.pose} · {ph.date}</figcaption>
                      </figure>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="mt-4"><EmptyState text="Sin fotografías todavía. Sube tu primera foto de progreso con fecha y pose para empezar el informe visual de evolución." /></div>
        )}
      </Card>

      <Card title="Evaluación: puntos fuertes, débiles y prioridades">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Puntos fuertes"><textarea className={inputCls} rows={2} value={assessment.strengths} onChange={(e) => setAssessment({ ...assessment, strengths: e.target.value })} placeholder="Ej.: espalda ancha, buenos gemelos" /></Field>
          <Field label="Puntos débiles"><textarea className={inputCls} rows={2} value={assessment.weaknesses} onChange={(e) => setAssessment({ ...assessment, weaknesses: e.target.value })} placeholder="Ej.: pecho superior, deltoides posterior" /></Field>
        </div>
        <p className="mt-4 text-xs uppercase tracking-wider text-muted">Prioridades musculares (alimentan el AI Training Coach)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {MUSCLE_GROUPS.map((g) => (
            <button key={g} onClick={() => togglePriority(g)} className={`rounded-sm border px-3 py-1.5 text-sm ${assessment.priorities.includes(g) ? "border-crimson bg-blood/25 text-white" : "border-graphite text-muted"}`}>{g}</button>
          ))}
        </div>
        <div className="mt-3"><Field label="Notas de la evaluación"><input className={inputCls} value={assessment.notes} onChange={(e) => setAssessment({ ...assessment, notes: e.target.value })} /></Field></div>
        <button className={`${btnCls} mt-4`} onClick={saveAssessment}>Guardar evaluación</button>
        {data.assessments.length > 0 && (
          <div className="mt-5 space-y-3">
            {[...data.assessments].reverse().map((a) => (
              <div key={a.id} className="rounded-md border border-line bg-panel2 p-3 text-sm">
                <p className="font-semibold">{a.date}</p>
                <p className="text-muted">Fuertes: {a.strengths || "—"} · Débiles: {a.weaknesses || "—"}</p>
                <p className="text-muted">Prioridades: {a.priorities.join(", ") || "ninguna"}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Historial de medidas">
        {data.measurements.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-line text-muted"><th className="py-2 pr-3">Fecha</th><th className="pr-3">Peso</th><th className="pr-3">Cintura</th><th className="pr-3">Pecho</th><th className="pr-3">Brazo</th><th className="pr-3">Muslo</th><th></th></tr></thead>
              <tbody>
                {sortedByDate(data.measurements).reverse().map((x) => (
                  <tr key={x.id} className="border-b border-line/50">
                    <td className="py-2 pr-3">{x.date}</td><td className="pr-3">{fmt(x.weightKg)}</td><td className="pr-3">{fmt(x.waistCm)}</td><td className="pr-3">{fmt(x.chestCm)}</td><td className="pr-3">{fmt(x.armCm)}</td><td className="pr-3">{fmt(x.thighCm)}</td>
                    <td><ConfirmButton label="Eliminar" confirmLabel="Confirmar" onConfirm={() => update((d) => { d.measurements = d.measurements.filter((y) => y.id !== x.id); return d; }, "Medición eliminada")} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState text="Sin mediciones registradas." />}
      </Card>
      <Toast msg={msg} />
    </div>
  );
}
