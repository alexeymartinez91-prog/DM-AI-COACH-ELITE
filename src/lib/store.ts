"use client";
// Capa de repositorio intercambiable.
// - Modo local (por defecto, sin credenciales): persistencia real en localStorage.
// - Modo Supabase: si existen NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY,
//   el cliente se inicializa (ver supabase.ts) y la migración SQL define el esquema;
//   la sincronización remota requiere ejecutar la migración y autenticarse.
import { useCallback, useEffect, useState } from "react";
import type { AppData } from "./types";
import { BASE_FOODS } from "./foods";

const KEY = "dark-muscle-ai-coach-v1";
export const OWNER_ATHLETE_ID = "athlete-owner";

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export const today = () => new Date().toISOString().slice(0, 10);

export function seedData(): AppData {
  return {
    version: 1,
    profile: {
      athlete_id: OWNER_ATHLETE_ID,
      coach_id: null,
      name: "Alexey",
      age: 21,
      heightCm: 184,
      referenceWeightKg: 81.4,
      referenceWaistCm: 92,
      goal: "Recomposición y desarrollo muscular equilibrado",
      division: "Classic Physique",
      orientation: "Culturismo natural",
      experience: "intermedio",
      trainingYears: 2,
      availabilityDays: 5,
      workSchedule: "",
      equipment: "Gimnasio comercial completo",
      preferences: "",
      declaredLimitations: "",
      history: "",
      phase: "recomposicion",
      dataPendingConfirmation: true,
      updatedAt: new Date().toISOString(),
    },
    measurements: [],
    photos: [],
    assessments: [],
    programs: [],
    sessions: [],
    blocks: [],
    foods: BASE_FOODS,
    foodLogs: [],
    nutrition: null,
    recovery: [],
    competitions: [],
    supplementLogs: [],
    checkins: [],
    aiMessages: [],
    activity: [{ id: uid(), at: new Date().toISOString(), action: "Perfil inicial creado con datos históricos pendientes de confirmación" }],
    preferences: { units: "metrico", weekStartsOn: "lunes", showLegalNotice: true },
  };
}

export function loadData(): AppData {
  if (typeof window === "undefined") return seedData();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      const seed = seedData();
      window.localStorage.setItem(KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as AppData;
    return { ...seedData(), ...parsed };
  } catch {
    return seedData();
  }
}

export function saveData(data: AppData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(data));
}

export function useStore() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    setData(loadData());
  }, []);

  const update = useCallback((fn: (d: AppData) => AppData, activity?: string) => {
    setData((prev) => {
      if (!prev) return prev;
      const next = fn(structuredClone(prev));
      if (activity) {
        next.activity = [{ id: uid(), at: new Date().toISOString(), action: activity }, ...next.activity].slice(0, 200);
      }
      saveData(next);
      return next;
    });
  }, []);

  const replace = useCallback((next: AppData) => {
    saveData(next);
    setData(next);
  }, []);

  return { data, update, replace };
}
