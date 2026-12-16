# Arquitectura — DARK MUSCLE AI COACH

## Visión

Sistema inteligente de preparación física y culturismo natural (Classic Physique,
hipertrofia avanzada, periodización, nutrición deportiva, composición corporal y
seguimiento de atletas). La v1 es privada para el propietario de DARK MUSCLE, pero
la arquitectura está preparada para evolucionar a plataforma multiusuario
(preparadores, atletas, clientes, suscripciones) sin reconstruir el proyecto.

## Stack

- **Next.js 14 (App Router) + TypeScript + Tailwind CSS**.
- **Persistencia en dos modos** mediante una capa de repositorio intercambiable:
  - *Modo local* (por defecto, sin credenciales): persistencia real en
    `localStorage` del navegador (`src/lib/store.ts`). Todas las funciones trabajan
    sobre datos reales del usuario; las fotos se guardan como data URLs locales.
  - *Modo Supabase*: con `NEXT_PUBLIC_SUPABASE_URL` y
    `NEXT_PUBLIC_SUPABASE_ANON_KEY`, el cliente (`src/lib/supabase.ts`) se conecta
    a PostgreSQL + Auth + Storage. El esquema completo está en
    `supabase/migrations/001_init.sql` (**preparado, no ejecutado** contra un
    proyecto real en esta entrega).
- **IA en dos niveles**:
  - *Motor analítico local* (`src/lib/analytics.ts`): responde preguntas del AI
    Coach consultando los datos guardados (volumen por músculo, PRs, tendencias
    de peso/recuperación, adherencia, comparaciones semanales). Distingue hechos,
    estimaciones y datos insuficientes; nunca inventa cifras.
  - *Proveedor externo opcional* (`src/app/api/ai/route.ts`): OpenAI o Anthropic
    vía variables de entorno de servidor. Sin clave, el endpoint responde
    `configured: false` y la UI lo muestra; jamás se simula una conexión.

## Módulos

| Ruta | Módulo | Función |
|---|---|---|
| `/` | Dashboard | Centro de operaciones con datos reales y estados vacíos honestos |
| `/profile` | Athlete Profile | Expediente deportivo editable (seed histórico pendiente de confirmación) |
| `/physique` | Physique Analysis | Fotos por fecha/pose, medidas, proporciones desde medidas, prioridades |
| `/training` | AI Training Coach | Generador determinista y explicable (3-6 días, 5 divisiones) |
| `/logbook` | Training Logbook | Sesiones, series, PRs, progresión, temporizador de descanso |
| `/periodization` | Periodization | Macro/meso/micro, bloques, calendario visual |
| `/nutrition` | Nutrition Coach | Mifflin-St Jeor con supuestos, macros por fase, registro y adherencia |
| `/competition` | Competition Prep | Classic Physique: hitos, poses, peso, revisión semanal |
| `/recovery` | Recovery Monitor | Sueño/fatiga/estrés, gráficas y alertas por tendencia |
| `/supplements` | Supplement Intelligence | Biblioteca con referencias verificables y registro personal |
| `/ai-coach` | AI Coach Central | Conversación sobre datos reales con aprobación de cambios |
| `/checkin` | Weekly Check-In | Informe semanal bajo demanda guardado en historial |
| `/settings` | Configuración | Exportar/importar, historial de actividad, estado de integraciones |

## Modelo de datos multiatleta

- Toda entidad de dominio lleva `athlete_id`; los planes pueden llevar `coach_id`.
- Roles: `admin | coach | athlete | client` (tabla `profiles`).
- `coach_athletes` relaciona preparadores y atletas; `invitations` prepara el
  alta por invitación (sin registro público en v1).
- RLS: el atleta accede a sus filas; un coach accede a las de sus atletas
  activos; el admin a todo (`can_access_athlete()`).
- Fotos: bucket privado `physique-photos` con rutas `{athlete_id}/...`.
- Evolución prevista: registro de clientes, panel de preparador, suscripciones y
  pagos (no implementados ni simulados en v1).

## Reglas de producto y seguridad

- Alexey es «culturista en proceso», estudiante TSAF sin titulación aún: la app es
  herramienta de registro y educación general con aviso legal visible. No vende
  asesorías personales ni dietas personalizadas como servicio.
- Sin estadísticas inventadas; sin porcentaje de grasa ni medidas desde fotos;
  sin protocolos farmacológicos ni manipulación de agua/sales; sin diagnósticos
  médicos.
- Los cálculos (calorías Mifflin-St Jeor, 1RM Epley, proporciones) muestran sus
  supuestos y se etiquetan como estimaciones.
- Claves secretas solo en servidor; la anon key pública queda protegida por RLS.
- El AI Coach pide aprobación antes de aplicar cambios; cada módulo confirma la
  acción final.
