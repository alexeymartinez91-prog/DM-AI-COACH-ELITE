"use client";
import { useState } from "react";
import { useStore, uid, today, OWNER_ATHLETE_ID } from "@/lib/store";
import { Card, Field, inputCls, btnCls, EmptyState, ConfirmButton, Toast, useToast, Modal } from "@/components/ui";
import { SUPPLEMENTS, type SupplementInfo } from "@/lib/supplements";

export default function SupplementsPage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [selected, setSelected] = useState<SupplementInfo | null>(null);
  const [logForm, setLogForm] = useState({ supplementId: SUPPLEMENTS[0].id, dose: "", timing: "", tolerance: "" });
  const [query, setQuery] = useState("");

  if (!data) return <p className="text-muted">Cargando…</p>;
  const filtered = SUPPLEMENTS.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));

  const addLog = () => {
    const sup = SUPPLEMENTS.find((s) => s.id === logForm.supplementId);
    if (!sup) return;
    update((d) => { d.supplementLogs.push({ id: uid(), athlete_id: OWNER_ATHLETE_ID, supplementId: sup.id, dose: logForm.dose, timing: logForm.timing, tolerance: logForm.tolerance, active: true, startedAt: today() }); return d; }, `Suplemento registrado: ${sup.name}`);
    show("Suplemento registrado. Revisa siempre interacciones y tolerancia individual.");
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">Supplement Intelligence</h1>
      <p className="text-sm text-muted">Biblioteca con evidencia, limitaciones, dosis estudiadas, seguridad, contraindicaciones, interacciones y referencias verificables. Información educativa: no es una recomendación personal de consumo. Ante medicación o condiciones de salud, consulta con un profesional sanitario.</p>

      <Field label="Buscar suplemento"><input className={inputCls} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Creatina, cafeína, omega…" /></Field>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s) => (
          <button key={s.id} onClick={() => setSelected(s)} className="rounded-md border border-line bg-panel p-4 text-left transition hover:border-crimson">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold uppercase tracking-wide">{s.name}</h2>
              <span className={`rounded-sm px-2 py-0.5 text-[11px] font-semibold ${s.evidenceLevel === "Alta" ? "bg-crimson text-white" : s.evidenceLevel === "Moderada" ? "bg-graphite text-bone" : "border border-graphite text-muted"}`}>Evidencia {s.evidenceLevel}</span>
            </div>
            <p className="mt-2 line-clamp-3 text-sm text-muted">{s.benefits}</p>
            <p className="mt-2 text-xs text-muted">Dosis estudiadas: {s.studiedDoses}</p>
          </button>
        ))}
      </div>

      <Card title="Mi suplementación registrada">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Suplemento"><select className={inputCls} value={logForm.supplementId} onChange={(e) => setLogForm({ ...logForm, supplementId: e.target.value })}>{SUPPLEMENTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <Field label="Dosis que usas"><input className={inputCls} value={logForm.dose} onChange={(e) => setLogForm({ ...logForm, dose: e.target.value })} placeholder="Ej.: 5 g" /></Field>
          <Field label="Momento"><input className={inputCls} value={logForm.timing} onChange={(e) => setLogForm({ ...logForm, timing: e.target.value })} placeholder="Post-entreno" /></Field>
          <Field label="Tolerancia"><input className={inputCls} value={logForm.tolerance} onChange={(e) => setLogForm({ ...logForm, tolerance: e.target.value })} placeholder="Sin molestias / reflujo…" /></Field>
          <div className="flex items-end"><button className={btnCls} onClick={addLog}>Registrar</button></div>
        </div>
        {data.supplementLogs.length ? (
          <ul className="mt-4 space-y-2 text-sm">
            {data.supplementLogs.map((l) => {
              const sup = SUPPLEMENTS.find((s) => s.id === l.supplementId);
              return (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-panel2 p-3">
                  <span><strong>{sup?.name ?? l.supplementId}</strong> · {l.dose || "dosis no indicada"} · {l.timing || "sin momento"} · desde {l.startedAt}{l.tolerance ? ` · Tolerancia: ${l.tolerance}` : ""}</span>
                  <span className="flex gap-2">
                    <button className="rounded-sm border border-graphite px-3 py-1.5 text-sm" onClick={() => update((d) => { const t = d.supplementLogs.find((x) => x.id === l.id); if (t) t.active = !t.active; return d; })}>{l.active ? "Pausar" : "Reactivar"}</button>
                    <ConfirmButton label="Eliminar" confirmLabel="Confirmar" onConfirm={() => update((d) => { d.supplementLogs = d.supplementLogs.filter((x) => x.id !== l.id); return d; }, "Suplemento eliminado del registro")} />
                  </span>
                </li>
              );
            })}
          </ul>
        ) : <div className="mt-4"><EmptyState text="Sin suplementos registrados. Registra solo lo que realmente tomas, con dosis y tolerancia." /></div>}
      </Card>

      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <div className="space-y-3 text-sm">
            <p><span className="font-semibold text-crimson">Nivel de evidencia:</span> {selected.evidenceLevel}</p>
            <p><span className="font-semibold">Beneficios:</span> {selected.benefits}</p>
            <p><span className="font-semibold">Limitaciones:</span> {selected.limitations}</p>
            <p><span className="font-semibold">Dosis estudiadas:</span> {selected.studiedDoses}</p>
            <p><span className="font-semibold">Seguridad:</span> {selected.safety}</p>
            <p><span className="font-semibold">Contraindicaciones:</span> {selected.contraindications}</p>
            <p><span className="font-semibold">Interacciones:</span> {selected.interactions}</p>
            <div>
              <p className="font-semibold">Referencias verificables</p>
              <ul className="mt-1 space-y-1">
                {selected.references.map((r) => (
                  <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer" className="text-crimson underline">{r.citation}</a></li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-muted">Considera siempre interacciones, antecedentes y tolerancia individual. Esta ficha es educación general, no consejo médico.</p>
          </div>
        </Modal>
      )}
      <Toast msg={msg} />
    </div>
  );
}
