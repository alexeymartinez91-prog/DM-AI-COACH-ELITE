// Cliente Supabase opcional. Sin variables de entorno la app funciona en modo
// local (localStorage). Nunca se exponen claves secretas: solo la anon key pública,
// protegida por políticas RLS (ver supabase/migrations/).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  if (!client) client = createClient(url as string, anonKey as string);
  return client;
}

export function integrationStatus() {
  return {
    supabase: supabaseConfigured ? "configurado (requiere migración ejecutada y sesión)" : "no configurado — modo local activo",
    aiProvider: "se comprueba en el servidor vía /api/ai",
  };
}
