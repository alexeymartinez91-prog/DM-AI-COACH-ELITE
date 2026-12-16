"use client";
import React, { useState } from "react";

export function Card({ title, children, action }: { title?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-md border border-line bg-panel p-4 sm:p-5">
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && <h2 className="font-display text-sm font-bold uppercase tracking-widest text-bone">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-md border border-line bg-panel2 p-3">
      <p className="text-[11px] uppercase tracking-widest text-muted">{label}</p>
      <p className="mt-1 font-display text-xl font-bold text-bone">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return <div className="rounded-md border border-dashed border-graphite bg-panel2 p-4 text-sm text-muted">{text}</div>;
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-wider text-muted">{label}</span>
      {children}
    </label>
  );
}

export const inputCls = "w-full rounded-sm border border-line bg-ink px-3 py-2 text-sm text-bone outline-none focus:border-crimson";
export const btnCls = "rounded-sm bg-crimson px-4 py-2 text-sm font-semibold text-white transition hover:bg-blood disabled:opacity-50";
export const btnGhost = "rounded-sm border border-graphite px-3 py-2 text-sm text-bone transition hover:border-crimson";
export const btnDanger = "rounded-sm border border-blood px-3 py-2 text-sm text-red-300 transition hover:bg-blood hover:text-white";

export function ConfirmButton({ label, confirmLabel, onConfirm, className }: { label: string; confirmLabel: string; onConfirm: () => void; className?: string }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) return <button className={className ?? btnDanger} onClick={() => setConfirming(true)}>{label}</button>;
  return (
    <span className="inline-flex gap-2">
      <button className="rounded-sm bg-crimson px-3 py-2 text-sm font-semibold text-white" onClick={() => { onConfirm(); setConfirming(false); }}>{confirmLabel}</button>
      <button className={btnGhost} onClick={() => setConfirming(false)}>Cancelar</button>
    </span>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-lg border border-line bg-panel p-5 sm:rounded-md">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-base font-bold uppercase tracking-widest text-bone">{title}</h3>
          <button onClick={onClose} className="rounded-sm border border-graphite px-2 py-1 text-sm text-bone" aria-label="Cerrar">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toast({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-sm border border-crimson bg-panel px-4 py-2 text-sm text-bone shadow-lg lg:bottom-6">{msg}</div>;
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const show = (m: string) => { setMsg(m); setTimeout(() => setMsg(null), 2800); };
  return { msg, show };
}

// ---------- Gráficas SVG propias (sin librerías, sin datos inventados) ----------
export function LineChart({ points, unit = "", height = 140 }: { points: { date: string; value: number }[]; unit?: string; height?: number }) {
  if (points.length < 2) return <EmptyState text="Datos insuficientes para graficar: se necesitan al menos 2 puntos. Registra datos y la gráfica aparecerá." />;
  const w = 600, h = height, pad = 28;
  const values = points.map((p) => p.value);
  const min = Math.min(...values), max = Math.max(...values);
  const range = max - min || 1;
  const x = (i: number) => pad + (i / (points.length - 1)) * (w - pad * 2);
  const y = (v: number) => h - pad - ((v - min) / range) * (h - pad * 2);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Gráfica de evolución">
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#3a3a41" strokeWidth="1" />
        <path d={path} fill="none" stroke="#c1272d" strokeWidth="2.5" />
        {points.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.value)} r="3.5" fill="#f2f0eb" />)}
        <text x={pad} y={14} fill="#a8a49c" fontSize="11">{max.toFixed(1)}{unit}</text>
        <text x={pad} y={h - 8} fill="#a8a49c" fontSize="11">{min.toFixed(1)}{unit}</text>
      </svg>
      <div className="flex justify-between text-[11px] text-muted"><span>{points[0].date}</span><span>{points[points.length - 1].date}</span></div>
    </div>
  );
}

export function BarChart({ items, unit = "" }: { items: { label: string; value: number }[]; unit?: string }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="space-y-1.5">
      {items.map((i) => (
        <div key={i.label} className="flex items-center gap-2 text-xs">
          <span className="w-28 shrink-0 text-muted">{i.label}</span>
          <div className="h-4 flex-1 rounded-sm bg-panel2">
            <div className="h-4 rounded-sm bg-crimson" style={{ width: `${Math.max(2, (i.value / max) * 100)}%` }} />
          </div>
          <span className="w-12 text-right text-bone">{i.value}{unit}</span>
        </div>
      ))}
    </div>
  );
}
