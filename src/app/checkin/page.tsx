"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, btnCls, btnGhost, EmptyState, Toast, useToast } from "@/components/ui";
import { buildCheckin } from "@/lib/analytics";

export default function CheckinPage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [openId, setOpenId] = useState<string | null>(null);

  if (!data) return <p className="text-muted">Cargando…</p>;

  const generate = () => {
    const checkin = buildCheckin(data);
    update((d) => { d.checkins.push(checkin); return d; }, "Weekly Check-In generado");
    setOpenId(checkin.id);
    show("Informe semanal generado desde tus datos reales y guardado en el historial.");
  };

  const setProposalStatus = (checkinId: string, proposalId: string, status: "aprobado" | "rechazado") => {
    update((d) => {
      const c = d.checkins.find((x) => x.id === checkinId);
      const p = c?.proposedChanges.find((x) => x.id === proposalId);
      if (p) p.status = status;
      return d;
    }, `Cambio propuesto ${status}`);
    show(status === "aprobado" ? "Cambio aprobado: aplícalo en el módulo correspondiente." : "Cambio rechazado.");
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">Weekly Check-In</h1>
      <p className="text-sm text-muted">Revisión semanal bajo demanda: analiza peso, entrenamientos, volumen, progresión, nutrición, adherencia, sueño, fatiga, fotografías y objetivos. Los cambios propuestos solo se aplican con tu aprobación.</p>
      <button className={btnCls} onClick={generate}>Generar revisión de esta semana</button>

      {data.checkins.length ? [...data.checkins].reverse().map((c) => (
        <Card key={c.id} title={c.weekLabel}>
          <p className="text-sm text-muted">{c.summary} · Generado el {new Date(c.createdAt).toLocaleString("es-ES")}</p>
          <button className={`${btnGhost} mt-3`} onClick={() => setOpenId(openId === c.id ? null : c.id)}>{openId === c.id ? "Ocultar informe" : "Ver informe completo"}</button>
          {openId === c.id && (
            <div className="mt-4 grid gap-4 text-sm lg:grid-cols-2">
              <div>
                <h3 className="mb-1 font-display font-bold uppercase tracking-widest text-bone">Progresos</h3>
                <ul className="list-inside list-disc space-y-1 text-muted">{c.progress.map((x, i) => <li key={i}>{x}</li>)}</ul>
                <h3 className="mb-1 mt-4 font-display font-bold uppercase tracking-widest text-bone">Problemas detectados</h3>
                <ul className="list-inside list-disc space-y-1 text-muted">{c.problems.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
              <div>
                <h3 className="mb-1 font-display font-bold uppercase tracking-widest text-bone">Datos pendientes</h3>
                {c.missingData.length ? <ul className="list-inside list-disc space-y-1 text-muted">{c.missingData.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="text-muted">Ninguno: la semana tiene datos completos.</p>}
                <h3 className="mb-1 mt-4 font-display font-bold uppercase tracking-widest text-bone">Recomendaciones</h3>
                <ul className="list-inside list-disc space-y-1 text-muted">{c.recommendations.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
              <div className="lg:col-span-2">
                <h3 className="mb-2 font-display font-bold uppercase tracking-widest text-bone">Cambios propuestos (con justificación)</h3>
                <ul className="space-y-2">
                  {c.proposedChanges.map((p) => (
                    <li key={p.id} className="rounded-md border border-line bg-panel2 p-3">
                      <p>{p.text}</p>
                      <p className="mt-1 text-xs text-muted">Justificación: {p.justification}</p>
                      <p className="mt-1 text-xs">Estado: <span className={p.status === "aprobado" ? "text-green-300" : p.status === "rechazado" ? "text-red-300" : "text-muted"}>{p.status}</span></p>
                      {p.status === "pendiente" && (
                        <span className="mt-2 flex gap-2">
                          <button className={btnCls} onClick={() => setProposalStatus(c.id, p.id, "aprobado")}>Aprobar</button>
                          <button className={btnGhost} onClick={() => setProposalStatus(c.id, p.id, "rechazado")}>Rechazar</button>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </Card>
      )) : <EmptyState text="Sin revisiones todavía. Genera la primera cuando tengas algunos días de datos: el informe dirá con honestidad qué datos faltan." />}
      <Toast msg={msg} />
    </div>
  );
}
