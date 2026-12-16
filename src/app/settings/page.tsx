"use client";
import { useEffect, useState } from "react";
import { useStore, seedData } from "@/lib/store";
import { Card, Field, inputCls, btnCls, btnGhost, ConfirmButton, Toast, useToast } from "@/components/ui";
import { integrationStatus } from "@/lib/supabase";
import type { AppData } from "@/lib/types";
import Link from "next/link";

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export default function SettingsPage() {
  const { data, update, replace } = useStore();
  const { msg, show } = useToast();
  const [aiStatus, setAiStatus] = useState("comprobando…");

  useEffect(() => {
    fetch("/api/ai").then((r) => r.json()).then((j) => setAiStatus(j.configured ? `configurado (${j.provider})` : "no configurado — motor analítico local activo")).catch(() => setAiStatus("no comprobable"));
  }, []);

  if (!data) return <p className="text-muted">Cargando…</p>;
  const status = integrationStatus();

  const exportJson = () => {
    download(`dark-muscle-ai-coach-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), "application/json");
    show("Copia de seguridad JSON descargada.");
  };

  const exportCsv = () => {
    const rows: string[] = ["tipo,fecha,detalle"];
    data.measurements.forEach((m) => rows.push(`medicion,${m.date},"peso=${m.weightKg ?? ""};cintura=${m.waistCm ?? ""}"`));
    data.sessions.forEach((s) => rows.push(`sesion,${s.date},"${s.title};series=${s.sets.length}"`));
    data.recovery.forEach((r) => rows.push(`recuperacion,${r.date},"sueno=${r.sleepHours ?? ""};fatiga=${r.fatigue};recuperacion=${r.perceivedRecovery}"`));
    data.foodLogs.forEach((f) => rows.push(`comida,${f.date},"${f.foodName};${f.grams}g;${f.meal}"`));
    download(`dark-muscle-ai-coach-datos-${new Date().toISOString().slice(0, 10)}.csv`, rows.join("\n"), "text/csv");
    show("CSV descargado.");
  };

  const importJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppData;
        if (!parsed.profile || typeof parsed.version !== "number") throw new Error("formato");
        replace({ ...seedData(), ...parsed });
        show("Copia importada correctamente.");
      } catch {
        show("El archivo no es una copia válida de DARK MUSCLE AI COACH.");
      }
    };
    reader.readAsText(file);
  };

  const counts = [
    ["Sesiones", data.sessions.length], ["Mediciones", data.measurements.length], ["Fotos", data.photos.length],
    ["Programas", data.programs.length], ["Registros de comida", data.foodLogs.length], ["Recuperación", data.recovery.length],
    ["Check-ins", data.checkins.length], ["Conversación IA", data.aiMessages.length],
  ] as const;

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-black uppercase tracking-wide">Configuración</h1>

      <Card title="Perfil y preferencias">
        <p className="text-sm text-muted">Atleta: {data.profile.name} · athlete_id: {data.profile.athlete_id} · Rol: atleta (propietario). La arquitectura admite roles admin/coach/athlete/client y relaciones coach_athletes sin registro público en esta versión.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/profile" className={btnGhost}>Editar Athlete Profile</Link>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={data.preferences.showLegalNotice} onChange={(e) => update((d) => { d.preferences.showLegalNotice = e.target.checked; return d; })} /> Mostrar aviso legal en la navegación</label>
        </div>
      </Card>

      <Card title="Estado de integraciones">
        <ul className="space-y-2 text-sm">
          <li className="flex justify-between border-b border-line pb-2"><span>Base de datos</span><span className="text-muted">Local (localStorage) — Supabase: {status.supabase}</span></li>
          <li className="flex justify-between border-b border-line pb-2"><span>Proveedor de IA externo</span><span className="text-muted">{aiStatus}</span></li>
          <li className="flex justify-between border-b border-line pb-2"><span>Motor analítico local</span><span className="text-muted">Activo (responde desde tus datos reales)</span></li>
          <li className="flex justify-between"><span>Despliegue</span><span className="text-muted">Vercel-ready (ver README); el código vive en GitHub</span></li>
        </ul>
        <p className="mt-3 text-xs text-muted">Para conectar Supabase: crea el proyecto, ejecuta supabase/migrations/001_init.sql y define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY. Para IA externa: define OPENAI_API_KEY o ANTHROPIC_API_KEY en el servidor. Nada de esto está simulado: sin claves, la app funciona en modo local.</p>
      </Card>

      <Card title="Exportación y copias de seguridad">
        <div className="flex flex-wrap gap-2">
          <button className={btnCls} onClick={exportJson}>Exportar copia JSON</button>
          <button className={btnGhost} onClick={exportCsv}>Exportar datos CSV</button>
          <label className={`${btnGhost} cursor-pointer`}>Importar copia JSON<input type="file" accept="application/json" className="hidden" onChange={(e) => importJson(e.target.files?.[0])} /></label>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          {counts.map(([label, n]) => <div key={label} className="rounded-md border border-line bg-panel2 p-2"><span className="text-muted">{label}:</span> {n}</div>)}
        </div>
        <div className="mt-5 border-t border-line pt-4">
          <p className="mb-2 text-sm text-muted">Restablecer todos los datos locales al perfil inicial (acción destructiva, haz antes una copia JSON):</p>
          <ConfirmButton label="Restablecer datos" confirmLabel="Sí, restablecer todo" onConfirm={() => { replace(seedData()); show("Datos restablecidos al perfil inicial."); }} />
        </div>
      </Card>

      <Card title="Historial de actividad">
        {data.activity.length ? (
          <ul className="max-h-64 space-y-1 overflow-y-auto text-sm">
            {data.activity.map((a) => <li key={a.id} className="flex justify-between gap-2 border-b border-line/50 pb-1"><span>{a.action}</span><span className="shrink-0 text-muted">{new Date(a.at).toLocaleString("es-ES")}</span></li>)}
          </ul>
        ) : <p className="text-sm text-muted">Sin actividad registrada.</p>}
      </Card>

      <Card title="Información de la aplicación">
        <div className="space-y-2 text-sm text-muted">
          <p><span className="text-bone">DARK MUSCLE AI COACH</span> v1.0.0 — sistema inteligente de preparación física y culturismo natural (Classic Physique, hipertrofia avanzada, periodización, nutrición deportiva y seguimiento de atletas).</p>
          <p>Aviso legal: herramienta de registro y educación general creada por un estudiante de TSAF («culturista en proceso», sin titulación de entrenador todavía). No ofrece asesorías personales ni dietas personalizadas como servicio, no sustituye el consejo de profesionales sanitarios o entrenadores titulados y no emite diagnósticos. Las estimaciones (calorías, 1RM, proporciones) se muestran con sus supuestos.</p>
          <p>Privacidad: en modo local tus datos y fotos viven en este dispositivo. Con Supabase, las políticas RLS separan los datos por usuario y las fotos van a un bucket privado.</p>
        </div>
      </Card>
      <Toast msg={msg} />
    </div>
  );
}
