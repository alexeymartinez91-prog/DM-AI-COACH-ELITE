# DARK MUSCLE AI COACH

Sistema inteligente de preparación física y culturismo natural: dashboard de
operaciones, perfil de atleta, análisis físico, generador de entrenamientos
explicable, diario de entrenamiento, periodización, nutrición deportiva,
preparación Classic Physique, monitor de recuperación, biblioteca científica de
suplementación, AI Coach sobre datos reales y revisión semanal.

Aplicación web real (Next.js + TypeScript + Tailwind), responsive, en español,
con persistencia local inmediata y arquitectura multiatleta preparada para
Supabase y despliegue en Vercel.

## Arranque rápido

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Sin ninguna configuración adicional la app funciona
en **modo local**: tus datos se guardan en el navegador (localStorage) y todas
las funciones operan sobre ellos.

Comandos:

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servir el build |
| `npm run typecheck` | Comprobación de tipos TypeScript |

## Variables de entorno

Copia `.env.example` a `.env.local` y rellena solo lo que necesites. Nunca subas
`.env.local` ni claves reales al repositorio.

| Variable | Para qué | Obligatoria |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase | No (modo local sin ella) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública anon (protegida por RLS) | No |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo servidor; no se usa en el frontend | No |
| `OPENAI_API_KEY` | Proveedor de IA externo (OpenAI) | No |
| `ANTHROPIC_API_KEY` | Proveedor de IA externo (Anthropic) | No |
| `AI_MODEL` | Modelo a usar (por defecto `gpt-4o-mini` / `claude-3-5-haiku-latest`) | No |

## Supabase (opcional)

1. Crea un proyecto en supabase.com.
2. En el SQL Editor, ejecuta `supabase/migrations/001_init.sql`. Crea las tablas
   del dominio (`profiles`, `athlete_profiles`, `coach_athletes`,
   `body_measurements`, `physique_assessments`, `physique_photos`, `exercises`,
   `training_programs`, `workout_sessions`, `workout_sets`, `period_blocks`,
   `nutrition_plans`, `foods`, `food_logs`, `recovery_logs`,
   `competition_plans`, `supplement_logs`, `weekly_checkins`,
   `ai_conversations`, `ai_recommendations`, `activity_log`, `invitations`),
   las políticas RLS por usuario/coach y el bucket privado `physique-photos`.
3. Define las variables de entorno anteriores.

> Estado en esta entrega: la migración está **preparada pero no ejecutada**
> contra un Supabase real. La app funciona en modo local hasta que la ejecutes.

## IA

- El **motor analítico local** responde siempre desde tus datos guardados
  (volumen, PRs, tendencias, adherencia, comparaciones), distinguiendo hechos,
  estimaciones y datos insuficientes.
- El **proveedor externo** (OpenAI/Anthropic) se activa solo si defines su clave
  en el servidor; el endpoint `/api/ai` informa del estado real y nunca simula
  una conexión.

## Despliegue en Vercel

1. Importa el repositorio en Vercel (framework Next.js detectado; `vercel.json`
   incluido).
2. Añade las variables de entorno que quieras activar (Supabase / IA).
3. Deploy. El build es `npm run build`.

> Subir el código a GitHub no equivale a estar desplegado: la URL de producción
> existe solo tras completar el deploy en Vercel.

## Estado de integraciones

| Integración | Estado |
|---|---|
| Persistencia local | Activa por defecto (localStorage) |
| Supabase (Auth/PostgreSQL/Storage) | Preparado: cliente + migración RLS; requiere proyecto y ejecución SQL |
| IA externa (OpenAI/Anthropic) | Preparado: endpoint servidor; requiere API key |
| Vercel | Preparado: build verificado; requiere importar el repo |
| Pagos/suscripciones | No implementados (arquitectura lista, sin pagos ficticios) |

## Limitaciones honestas

- En modo local los datos viven en un solo navegador/dispositivo; usa
  Exportar/Importar en Configuración para copias de seguridad.
- Las estimaciones (calorías, 1RM, proporciones) son orientativas y muestran
  sus supuestos; ajústalas con tu evolución real.
- La biblioteca de suplementación incluye referencias verificables
  (posicionamientos ISSN y opiniones EFSA); es educación general, no consejo
  médico.
- Arquitectura multiatleta preparada (roles, `coach_athletes`, invitaciones),
  sin registro público ni panel de preparador en esta v1.

## Aviso legal

Herramienta de registro y educación general creada por un estudiante de TSAF
(«culturista en proceso», sin titulación de entrenador todavía). No ofrece
asesorías personales ni dietas personalizadas como servicio, no sustituye el
consejo de profesionales sanitarios o entrenadores titulados y no emite
diagnósticos. Sin protocolos farmacológicos ni manipulación de agua o sales.

Documentación de arquitectura: `docs/ARCHITECTURE.md`.
