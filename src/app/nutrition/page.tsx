"use client";
import { useState } from "react";
import { useStore, uid, today, OWNER_ATHLETE_ID } from "@/lib/store";
import { Card, Field, inputCls, btnCls, btnGhost, EmptyState, ConfirmButton, Stat, Toast, useToast, LineChart } from "@/components/ui";
import { computeNutrition, dayNutrition, adherence, weightTrend, fmt } from "@/lib/analytics";
import type { Phase } from "@/lib/types";

const MEALS = ["Desayuno", "Media mañana", "Comida", "Pre-entreno", "Post-entreno", "Cena", "Snack"];
const PHASE_LABEL: Record<Phase, string> = { volumen: "Volumen", recomposicion: "Recomposición", mantenimiento: "Mantenimiento", definicion: "Definición", competicion: "Preparación competitiva" };

export default function NutritionPage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [phase, setPhase] = useState<Phase>("recomposicion");
  const [activity, setActivity] = useState(1.55);
  const [log, setLog] = useState({ date: today(), foodId: "", grams: "", meal: "Comida" });
  const [newFood, setNewFood] = useState({ name: "", kcal100: "", protein100: "", carbs100: "", fat100: "" });
  const [viewDate, setViewDate] = useState(today());

  if (!data) return <p className="text-muted">Cargando…</p>;
  const preview = computeNutrition(data, phase, activity);
  const day = dayNutrition(data, viewDate);
  const adh = adherence(data);
  const wt = weightTrend(data);
  const n = data.nutrition;

  const saveTargets = () => {
    update((d) => { d.nutrition = preview; d.profile.phase = phase; return d; }, `Objetivos nutricionales calculados (${PHASE_LABEL[phase]})`);
    show("Objetivos guardados. Son estimaciones: ajústalos con tu evolución real de peso.");
  };

  const addLog = () => {
    const food = data.foods.find((f) => f.id === (log.foodId || data.foods[0]?.id));
    if (!food || !log.grams) { show("Elige alimento y gramos."); return; }
    update((d) => { d.foodLogs.push({ id: uid(), athlete_id: OWNER_ATHLETE_ID, date: log.date, foodId: food.id, foodName: food.name, grams: Number(log.grams), meal: log.meal }); return d; }, `Comida registrada: ${food.name}`);
    show("Comida registrada.");
  };

  const addFood = () => {
    if (!newFood.name) { show("Pon nombre al alimento."); return; }
    update((d) => { d.foods.push({ id: uid(), name: newFood.name, kcal100: Number(newFood.kcal100) || 0, protein100: Number(newFood.protein100) || 0, carbs100: Number(newFood.carbs100) || 0, fat100: Number(newFood.fat100) || 0, custom: true }); return d; }, `Alimento añadido: ${newFood.name}`);
    setNewFood({ name: "", kcal100: "", protein100: "", carbs100: "", fat100: "" });
    show("Alimento añadido a tu base editable.");
  };

  // Distribución orientativa por comidas desde los objetivos (educación general)
  const mealSplit = n ? [
    { meal: "Desayuno", pct: 20 }, { meal: "Comida", pct: 30 }, { meal: "Pre/Post-entreno", pct: 20 }, { meal: "Cena", pct: 25 }, { meal: "Snack", pct: 5 },
  ].map((m) => ({ ...m, kcal: Math.round((n.kcal * m.pct) / 100), protein: Math.round((n.proteinG * m.pct) / 100) })) : [];

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">Nutrition Coach</h1>
      <p className="text-sm text-muted">Estimación energética con Mifflin-St Jeor y supuestos visibles. Sin protocolos extremos: los ajustes por fase son moderados y se corrigen con la evolución real del peso. Educación general, no una dieta personalizada prescrita.</p>

      <Card title="Calcular objetivos por fase">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Fase"><select className={inputCls} value={phase} onChange={(e) => setPhase(e.target.value as Phase)}>{Object.entries(PHASE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <Field label="Factor de actividad">
            <select className={inputCls} value={activity} onChange={(e) => setActivity(Number(e.target.value))}>
              <option value={1.2}>1,2 — Sedentario</option><option value={1.375}>1,375 — Ligero (1-3 días)</option><option value={1.55}>1,55 — Moderado (3-5 días)</option><option value={1.725}>1,725 — Alto (6-7 días)</option><option value={1.9}>1,9 — Muy alto</option>
            </select>
          </Field>
          <div className="flex items-end"><button className={btnCls} onClick={saveTargets}>Guardar como objetivos</button></div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Calorías" value={`${preview.kcal} kcal`} sub={PHASE_LABEL[phase]} />
          <Stat label="Proteína" value={`${preview.proteinG} g`} />
          <Stat label="Carbohidratos" value={`${preview.carbsG} g`} />
          <Stat label="Grasas" value={`${preview.fatG} g`} />
        </div>
        <p className="mt-3 rounded-sm border border-line bg-panel2 px-3 py-2 text-xs text-muted">{preview.assumptions}</p>
      </Card>

      {n && (
        <Card title="Distribución orientativa por comidas">
          <div className="grid gap-2 sm:grid-cols-5 text-sm">
            {mealSplit.map((m) => (
              <div key={m.meal} className="rounded-md border border-line bg-panel2 p-3"><p className="font-semibold">{m.meal}</p><p className="text-muted">{m.kcal} kcal · {m.protein} g proteína</p></div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">Reparto orientativo (20/30/20/25/5). Ajusta horarios y comidas a tu vida: lo que importa es el total diario y la constancia.</p>
        </Card>
      )}

      <Card title="Registrar alimentos">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Fecha"><input type="date" className={inputCls} value={log.date} onChange={(e) => setLog({ ...log, date: e.target.value })} /></Field>
          <Field label="Alimento"><select className={inputCls} value={log.foodId || data.foods[0]?.id} onChange={(e) => setLog({ ...log, foodId: e.target.value })}>{data.foods.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></Field>
          <Field label="Gramos"><input type="number" className={inputCls} value={log.grams} onChange={(e) => setLog({ ...log, grams: e.target.value })} /></Field>
          <Field label="Comida"><select className={inputCls} value={log.meal} onChange={(e) => setLog({ ...log, meal: e.target.value })}>{MEALS.map((m) => <option key={m}>{m}</option>)}</select></Field>
          <div className="flex items-end"><button className={btnCls} onClick={addLog}>Añadir</button></div>
        </div>
        <div className="mt-4 flex items-end gap-3">
          <Field label="Ver día"><input type="date" className={inputCls} value={viewDate} onChange={(e) => setViewDate(e.target.value)} /></Field>
          <p className="text-sm">Total: <strong>{Math.round(day.totals.kcal)} kcal</strong> · P {fmt(day.totals.protein, 0)} g · C {fmt(day.totals.carbs, 0)} g · G {fmt(day.totals.fat, 0)} g{n ? ` (objetivo ${n.kcal} kcal)` : ""}</p>
        </div>
        {day.logs.length ? (
          <ul className="mt-3 space-y-1 text-sm">
            {day.logs.map((l) => {
              const f = data.foods.find((x) => x.id === l.foodId);
              return (
                <li key={l.id} className="flex items-center justify-between border-b border-line/50 pb-1">
                  <span>{l.meal} · {l.foodName} · {l.grams} g</span>
                  <span className="flex items-center gap-3 text-muted">{f ? `${Math.round((f.kcal100 * l.grams) / 100)} kcal` : ""}<ConfirmButton label="Eliminar" confirmLabel="Confirmar" onConfirm={() => update((d) => { d.foodLogs = d.foodLogs.filter((x) => x.id !== l.id); return d; }, "Registro de comida eliminado")} /></span>
                </li>
              );
            })}
          </ul>
        ) : <p className="mt-3 text-sm text-muted">Sin alimentos registrados este día.</p>}
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Adherencia y peso">
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Adherencia (7 días)" value={adh !== null ? `${adh}%` : "Sin datos"} sub="Días dentro del ±10% de calorías objetivo" />
            <Stat label="Tendencia de peso" value={wt.delta30 !== null ? `${wt.delta30 >= 0 ? "+" : ""}${fmt(wt.delta30)} kg` : "Sin datos"} sub="Últimos ~30 días" />
          </div>
          <div className="mt-4"><LineChart points={wt.points} unit=" kg" /></div>
          <p className="mt-2 text-xs text-muted">Ajuste nutricional prudente: si en 2-3 semanas el peso no se mueve hacia el objetivo de la fase, ajusta ±150-200 kcal y vuelve a observar. Sin recortes extremos.</p>
        </Card>
        <Card title="Base de alimentos editable">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Nombre"><input className={inputCls} value={newFood.name} onChange={(e) => setNewFood({ ...newFood, name: e.target.value })} /></Field>
            <Field label="kcal/100g"><input type="number" className={inputCls} value={newFood.kcal100} onChange={(e) => setNewFood({ ...newFood, kcal100: e.target.value })} /></Field>
            <Field label="Proteína/100g"><input type="number" step="0.1" className={inputCls} value={newFood.protein100} onChange={(e) => setNewFood({ ...newFood, protein100: e.target.value })} /></Field>
            <Field label="Carbos/100g"><input type="number" step="0.1" className={inputCls} value={newFood.carbs100} onChange={(e) => setNewFood({ ...newFood, carbs100: e.target.value })} /></Field>
            <Field label="Grasa/100g"><input type="number" step="0.1" className={inputCls} value={newFood.fat100} onChange={(e) => setNewFood({ ...newFood, fat100: e.target.value })} /></Field>
            <div className="flex items-end"><button className={btnGhost} onClick={addFood}>Añadir alimento</button></div>
          </div>
          <div className="mt-4 max-h-64 overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-line text-muted"><th className="py-1 pr-2">Alimento</th><th className="pr-2">kcal</th><th className="pr-2">P</th><th className="pr-2">C</th><th>G</th></tr></thead>
              <tbody>{data.foods.map((f) => <tr key={f.id} className="border-b border-line/40"><td className="py-1 pr-2">{f.name}{f.custom ? " *" : ""}</td><td className="pr-2">{f.kcal100}</td><td className="pr-2">{f.protein100}</td><td className="pr-2">{f.carbs100}</td><td>{f.fat100}</td></tr>)}</tbody>
            </table>
            <p className="mt-1 text-xs text-muted">Valores por 100 g orientativos de tablas estándar; * = añadido por ti. Verifica etiquetas de tus productos.</p>
          </div>
        </Card>
      </div>
      <Toast msg={msg} />
    </div>
  );
}
