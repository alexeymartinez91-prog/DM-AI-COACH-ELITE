"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Card, Stat, EmptyState, LineChart, BarChart } from "@/components/ui";
import { weightTrend, weeklyVolumeByMuscle, personalRecords, recoveryAlerts, latestRecoveryScore, adherence, dayNutrition, fmt, lastNDays, sessionVolumeKg } from "@/lib/analytics";
import { MUSCLE_GROUPS } from "@/lib/types";
import { today } from "@/lib/store";

export default function Dashboard() {
  const { data } = useStore();
  if (!data) return <p className="text-muted">Cargando…</p>;
  const p = data.profile;
  const wt = weightTrend(data);
  const currentWeight = wt.points.length ? wt.points[wt.points.length - 1].value : null;
  const vol = weeklyVolumeByMuscle(data);
  const sessions7 = lastNDays(data.sessions.filter((s) => s.completed), 7);
  const prs = personalRecords(data);
  const alerts = recoveryAlerts(data);
  const recScore = latestRecoveryScore(data);
  const adh = adherence(data);
  const todayNut = dayNutrition(data, today());
  const lastCheckin = data.checkins[data.checkins.length - 1];
  const nextComp = data.competitions.filter((c) => new Date(c.date) >= new Date()).sort((a, b) => a.date.localeCompare(b.date))[0];
  const activeBlock = data.blocks.find((b) => new Date(b.startDate) <= new Date() && new Date(b.endDate) >= new Date());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-black uppercase tracking-wide">Centro de operaciones</h1>
        <p className="mt-1 text-sm text-muted">Bienvenido, {p.name}. Culturista en proceso · {p.division} · {p.orientation}. Todo lo que ves sale de tus datos registrados.</p>
        {p.dataPendingConfirmation && (
          <p className="mt-2 rounded-sm border border-blood bg-blood/15 px-3 py-2 text-sm text-red-200">
            Tu perfil contiene datos históricos pendientes de confirmación (81,4 kg, cintura 92 cm). Confírmalos o actualízalos en <Link className="underline" href="/profile">Athlete Profile</Link>.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Peso actual" value={currentWeight !== null ? `${fmt(currentWeight)} kg` : "Sin registrar"} sub={wt.delta30 !== null ? `${wt.delta30 >= 0 ? "+" : ""}${fmt(wt.delta30)} kg en 30 días` : "Registra mediciones para ver la tendencia"} />
        <Stat label="Fase actual" value={p.phase} sub={activeBlock ? `Bloque: ${activeBlock.name}` : "Sin bloque activo en Periodization"} />
        <Stat label="Entrenamientos (7 días)" value={String(sessions7.length)} sub={`${Math.round(sessions7.reduce((a, s) => a + sessionVolumeKg(s), 0))} kg de volumen total`} />
        <Stat label="Recuperación (7 días)" value={recScore !== null ? `${fmt(recScore)}/10` : "Sin datos"} sub={alerts.length ? `${alerts.length} alerta(s) de tendencia` : "Sin alertas"} />
        <Stat label="Objetivo" value={p.division} sub={p.goal} />
        <Stat label="Nutrición hoy" value={data.nutrition ? `${Math.round(todayNut.totals.kcal)} / ${data.nutrition.kcal} kcal` : "Sin objetivos"} sub={adh !== null ? `Adherencia 7 días: ${adh}%` : "Calcula tus objetivos en Nutrition Coach"} />
        <Stat label="Mejor marca estimada" value={prs.length ? `${prs[0].name}` : "Sin marcas"} sub={prs.length ? `1RM estimado ${fmt(prs[0].e1rm)} kg (Epley)` : "Registra sesiones en el Logbook"} />
        <Stat label="Próxima competición" value={nextComp ? nextComp.date : "Sin fecha"} sub={nextComp ? `${nextComp.name} · ${nextComp.division}` : "Añádela en Competition Prep"} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Evolución de peso">
          <LineChart points={wt.points} unit=" kg" />
        </Card>
        <Card title="Volumen semanal por músculo (series directas, 7 días)">
          {sessions7.length ? <BarChart items={MUSCLE_GROUPS.map((m) => ({ label: m, value: vol[m] }))} /> : <EmptyState text="Aún no hay sesiones completadas esta semana. Registra tu entrenamiento en el Logbook y el volumen por músculo aparecerá aquí." />}
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Estado y alertas">
          {alerts.length ? (
            <ul className="space-y-2 text-sm text-red-200">{alerts.map((a, i) => <li key={i} className="rounded-sm border border-blood bg-blood/10 px-3 py-2">{a}</li>)}</ul>
          ) : (
            <p className="text-sm text-muted">{data.recovery.length ? "Sin alertas de tendencia con los registros actuales." : "Registra tu recuperación diaria para activar las alertas de tendencia."}</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/logbook" className="rounded-sm bg-crimson px-3 py-2 text-sm font-semibold text-white">Registrar entrenamiento</Link>
            <Link href="/recovery" className="rounded-sm border border-graphite px-3 py-2 text-sm">Registrar recuperación</Link>
            <Link href="/ai-coach" className="rounded-sm border border-graphite px-3 py-2 text-sm">Preguntar al AI Coach</Link>
          </div>
        </Card>
        <Card title="Último análisis semanal">
          {lastCheckin ? (
            <div className="text-sm">
              <p className="font-semibold text-bone">{lastCheckin.weekLabel}</p>
              <p className="mt-1 text-muted">{lastCheckin.summary}</p>
              <Link href="/checkin" className="mt-3 inline-block text-crimson underline">Ver informe completo</Link>
            </div>
          ) : (
            <EmptyState text="Todavía no has generado ningún Weekly Check-In. Genera el primero cuando tengas algunos días de datos registrados." />
          )}
        </Card>
      </div>

      <Card title="Próximos objetivos">
        {data.blocks.length || nextComp ? (
          <ul className="space-y-2 text-sm">
            {data.blocks.filter((b) => new Date(b.endDate) >= new Date()).slice(0, 4).map((b) => (
              <li key={b.id} className="flex justify-between gap-2 border-b border-line pb-2"><span>{b.name} · {b.goal}</span><span className="text-muted">{b.startDate} → {b.endDate}</span></li>
            ))}
            {nextComp && <li className="flex justify-between gap-2"><span>{nextComp.name} ({nextComp.division})</span><span className="text-muted">{nextComp.date}</span></li>}
          </ul>
        ) : (
          <EmptyState text="Sin bloques de periodización ni competiciones programadas. Planifica tu macrociclo en Periodization." />
        )}
      </Card>
    </div>
  );
}
