"use client";
import { useEffect, useRef, useState } from "react";
import { useStore, uid } from "@/lib/store";
import { Card, inputCls, btnCls, btnGhost, Toast, useToast } from "@/components/ui";
import { answerCoach } from "@/lib/analytics";
import Link from "next/link";

const SUGGESTIONS = [
  "¿Cómo está evolucionando mi espalda?",
  "¿Estoy progresando?",
  "¿Qué músculos tienen menor volumen?",
  "¿Estoy acumulando fatiga?",
  "¿Qué debería cambiar en mi siguiente mesociclo?",
  "¿Qué ha cambiado desde la semana anterior?",
  "¿Qué ejercicios debería priorizar?",
  "¿Estoy cumpliendo el plan?",
];

const KIND_LABEL = { hecho: "Hechos de tus datos", estimacion: "Estimación", insuficiente: "Datos insuficientes", mixto: "Hechos + estimación" };

export default function AiCoachPage() {
  const { data, update } = useStore();
  const { msg, show } = useToast();
  const [input, setInput] = useState("");
  const [aiStatus, setAiStatus] = useState<string>("comprobando…");
  const [pendingProposal, setPendingProposal] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/ai").then((r) => r.json()).then((j) => setAiStatus(j.configured ? `Proveedor externo configurado (${j.provider})` : "Proveedor externo no configurado — motor analítico local activo")).catch(() => setAiStatus("No se pudo comprobar el proveedor externo; motor local activo"));
  }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [data?.aiMessages.length]);

  if (!data) return <p className="text-muted">Cargando…</p>;

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q) return;
    setInput("");
    const answer = answerCoach(data, q);
    update((d) => {
      d.aiMessages.push({ id: uid(), role: "user", text: q, createdAt: new Date().toISOString() });
      d.aiMessages.push({ id: uid(), role: "assistant", text: answer.text, kind: answer.kind, createdAt: new Date().toISOString() });
      return d;
    });
    if (answer.proposal) setPendingProposal(answer.proposal);
    // Si hay proveedor externo configurado, se enriquece la respuesta vía /api/ai.
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, context: answer.text }) });
      const j = await res.json();
      if (j.configured && j.reply) {
        update((d) => { d.aiMessages.push({ id: uid(), role: "assistant", text: j.reply, kind: "mixto", createdAt: new Date().toISOString() }); return d; });
      }
    } catch { /* el motor local ya respondió */ }
  };

  const approveProposal = () => {
    update((d) => {
      d.aiMessages.push({ id: uid(), role: "assistant", text: "Propuesta aprobada por ti. Para aplicarla: genera el programa actualizado en AI Training Coach (usa tus prioridades y recuperación reales) o crea el bloque correspondiente en Periodization. Nada se modifica sin que tú lo confirmes en cada módulo.", kind: "hecho", createdAt: new Date().toISOString() });
      return d;
    }, "Propuesta del AI Coach aprobada");
    setPendingProposal(null);
    show("Aprobación registrada. Aplica el cambio en el módulo correspondiente.");
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">AI Coach Central</h1>
      <p className="text-sm text-muted">Consulta tus datos reales de perfil, entrenamiento, nutrición, peso, medidas, recuperación, periodización y suplementación. Distingue hechos de estimaciones, reconoce cuando faltan datos y pide tu aprobación antes de proponer cambios en tus planes.</p>
      <p className="rounded-sm border border-line bg-panel2 px-3 py-2 text-xs text-muted">Estado de IA: {aiStatus}. El motor analítico local responde siempre desde tus datos guardados; el proveedor externo (OpenAI/Anthropic vía variables de entorno en el servidor) solo se usa si está configurado, nunca se simula.</p>

      <Card title="Conversación">
        <div className="max-h-[480px] space-y-3 overflow-y-auto pr-1">
          {data.aiMessages.length === 0 && (
            <div className="rounded-md border border-dashed border-graphite bg-panel2 p-4 text-sm text-muted">
              Haz tu primera pregunta. Si aún no tienes datos registrados, el Coach te dirá exactamente qué registrar en lugar de inventar una respuesta.
            </div>
          )}
          {data.aiMessages.map((m) => (
            <div key={m.id} className={`rounded-md p-3 text-sm ${m.role === "user" ? "ml-8 border border-graphite bg-panel2" : "mr-8 border border-blood/50 bg-blood/10"}`}>
              <p className="mb-1 text-[11px] uppercase tracking-widest text-muted">{m.role === "user" ? "Tú" : `AI Coach${m.kind ? ` · ${KIND_LABEL[m.kind]}` : ""}`}</p>
              <p>{m.text}</p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {pendingProposal && (
          <div className="mt-4 rounded-md border border-crimson bg-panel2 p-3 text-sm">
            <p className="font-semibold">Cambio propuesto (requiere tu aprobación)</p>
            <p className="mt-1 text-muted">{pendingProposal}</p>
            <div className="mt-3 flex gap-2">
              <button className={btnCls} onClick={approveProposal}>Aprobar propuesta</button>
              <button className={btnGhost} onClick={() => setPendingProposal(null)}>Rechazar</button>
              <Link href="/training" className={btnGhost}>Ir a AI Training Coach</Link>
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => <button key={s} className={btnGhost} onClick={() => ask(s)}>{s}</button>)}
        </div>
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
          <input className={inputCls} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Pregunta sobre tu progreso, volumen, fatiga, plan…" aria-label="Pregunta al AI Coach" />
          <button className={btnCls} type="submit">Preguntar</button>
        </form>
        {data.aiMessages.length > 0 && (
          <button className={`${btnGhost} mt-3`} onClick={() => update((d) => { d.aiMessages = []; return d; }, "Conversación con AI Coach borrada")}>Borrar conversación</button>
        )}
      </Card>
      <Toast msg={msg} />
    </div>
  );
}
