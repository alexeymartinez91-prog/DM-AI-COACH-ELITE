"use client";
import { useState } from "react";
import { useStore, uid, today, OWNER_ATHLETE_ID } from "@/lib/store";
import { Card, Field, inputCls, btnCls, btnGhost, EmptyState, ConfirmButton, Toast, useToast } from "@/components/ui";
import type { PeriodBlock } from "@/lib/types";

const KIND_LABEL = { macrociclo: "Macrociclo", mesociclo: "Mesociclo", microciclo: "Microciclo" };
const TYPE_LABEL = { hipertrofia: "Hipertrofia", especializacion: "Especialización muscular", descarga: "Descarga", mantenimiento: "Mantenimiento", definicion: "Definición", pico: "Pico / competición" };
const TYPE_COLOR: Record<PeriodBlock["blockType"], string> = { hipertrofia: "#c1272d", especializacion: "#8f1d22", descarga: "#3a3a41", mantenimiento: "#6b6b73", definicion: "#7a4a21", pico: "#f2f0eb" };

export default function PeriodizationPage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [form, setForm] = useState({ kind: "mesociclo" as PeriodBlock["kind"], name: "", blockType: "hipertrofia" as PeriodBlock["blockType"], startDate: today(), endDate: today(), goal: "", notes: "" });
  const [editing, setEditing] = useState<PeriodBlock | null>(null);

  if (!data) return <p className="text-muted">Cargando…</p>;
  const blocks = [...data.blocks].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const now = new Date();

  const save = () => {
    if (!form.name || form.endDate < form.startDate) { show("Revisa el nombre y las fechas (fin ≥ inicio)."); return; }
    update((d) => {
      if (editing) {
        const t = d.blocks.find((b) => b.id === editing.id);
        if (t) Object.assign(t, form);
      } else {
        d.blocks.push({ id: uid(), athlete_id: OWNER_ATHLETE_ID, ...form });
      }
      return d;
    }, editing ? "Bloque de periodización editado" : `Bloque creado: ${form.name}`);
    setEditing(null);
    setForm({ ...form, name: "", goal: "", notes: "" });
    show("Bloque guardado.");
  };

  const startEdit = (b: PeriodBlock) => { setEditing(b); setForm({ kind: b.kind, name: b.name, blockType: b.blockType, startDate: b.startDate, endDate: b.endDate, goal: b.goal, notes: b.notes }); };

  // Calendario visual: barras proporcionales sobre el rango total
  const minT = blocks.length ? new Date(blocks[0].startDate).getTime() : 0;
  const maxT = blocks.length ? Math.max(...blocks.map((b) => new Date(b.endDate).getTime())) : 1;
  const span = Math.max(1, maxT - minT);

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">Periodization Engine</h1>
      <p className="text-sm text-muted">Macrociclos, mesociclos y microciclos con bloques de hipertrofia, especialización, descarga y mantenimiento. Todo editable, con historial.</p>

      <Card title="Calendario visual">
        {blocks.length ? (
          <div className="space-y-2">
            {blocks.map((b) => {
              const left = ((new Date(b.startDate).getTime() - minT) / span) * 100;
              const width = Math.max(3, ((new Date(b.endDate).getTime() - new Date(b.startDate).getTime()) / span) * 100);
              const active = new Date(b.startDate) <= now && new Date(b.endDate) >= now;
              return (
                <div key={b.id} className="text-xs">
                  <div className="mb-1 flex justify-between gap-2"><span className="font-semibold text-bone">{b.name} {active && <span className="text-crimson">· ACTIVO</span>}</span><span className="text-muted">{b.startDate} → {b.endDate}</span></div>
                  <div className="relative h-5 rounded-sm bg-panel2">
                    <div className="absolute top-0 h-5 rounded-sm" style={{ left: `${left}%`, width: `${width}%`, background: TYPE_COLOR[b.blockType] }} />
                  </div>
                </div>
              );
            })}
            <div className="flex flex-wrap gap-3 pt-2 text-[11px] text-muted">
              {Object.entries(TYPE_LABEL).map(([k, v]) => <span key={k} className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: TYPE_COLOR[k as PeriodBlock["blockType"]] }} />{v}</span>)}
            </div>
          </div>
        ) : <EmptyState text="Sin bloques todavía. Crea tu primer mesociclo abajo: por ejemplo, 4 semanas de hipertrofia + 1 de descarga." />}
      </Card>

      <Card title={editing ? "Editar bloque" : "Nuevo bloque"}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Tipo de ciclo"><select className={inputCls} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as PeriodBlock["kind"] })}>{Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <Field label="Nombre"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej.: Mesociclo 1 — Hipertrofia general" /></Field>
          <Field label="Tipo de bloque"><select className={inputCls} value={form.blockType} onChange={(e) => setForm({ ...form, blockType: e.target.value as PeriodBlock["blockType"] })}>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <Field label="Inicio"><input type="date" className={inputCls} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></Field>
          <Field label="Fin"><input type="date" className={inputCls} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></Field>
          <Field label="Objetivo del bloque"><input className={inputCls} value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} placeholder="Ej.: subir volumen de espalda" /></Field>
        </div>
        <div className="mt-3"><Field label="Notas"><input className={inputCls} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field></div>
        <div className="mt-4 flex gap-2">
          <button className={btnCls} onClick={save}>{editing ? "Guardar cambios" : "Crear bloque"}</button>
          {editing && <button className={btnGhost} onClick={() => setEditing(null)}>Cancelar edición</button>}
        </div>
      </Card>

      <Card title="Historial de bloques">
        {blocks.length ? (
          <ul className="space-y-3 text-sm">
            {blocks.map((b) => (
              <li key={b.id} className="rounded-md border border-line bg-panel2 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{b.name} <span className="font-normal text-muted">· {KIND_LABEL[b.kind]} · {TYPE_LABEL[b.blockType]}</span></p>
                  <span className="flex gap-2">
                    <button className={btnGhost} onClick={() => startEdit(b)}>Editar</button>
                    <ConfirmButton label="Eliminar" confirmLabel="Confirmar" onConfirm={() => update((d) => { d.blocks = d.blocks.filter((x) => x.id !== b.id); return d; }, "Bloque eliminado")} />
                  </span>
                </div>
                <p className="text-muted">{b.startDate} → {b.endDate} · Objetivo: {b.goal || "—"}{b.notes ? ` · ${b.notes}` : ""}</p>
              </li>
            ))}
          </ul>
        ) : <EmptyState text="Sin bloques en el historial." />}
      </Card>
      <Toast msg={msg} />
    </div>
  );
}
