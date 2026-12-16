import type { FoodItem } from "./types";

// Base de alimentos inicial (valores por 100 g, orientativos de tablas nutricionales
// estándar). Es editable desde la app; el usuario puede corregir o añadir alimentos.
export const BASE_FOODS: FoodItem[] = [
  { id: "pollo", name: "Pechuga de pollo", kcal100: 165, protein100: 31, carbs100: 0, fat100: 3.6, custom: false },
  { id: "ternera", name: "Ternera magra", kcal100: 250, protein100: 26, carbs100: 0, fat100: 15, custom: false },
  { id: "salmon", name: "Salmón", kcal100: 208, protein100: 20, carbs100: 0, fat100: 13, custom: false },
  { id: "atun", name: "Atún en agua", kcal100: 116, protein100: 26, carbs100: 0, fat100: 1, custom: false },
  { id: "huevo", name: "Huevo entero", kcal100: 143, protein100: 13, carbs100: 1.1, fat100: 9.5, custom: false },
  { id: "claras", name: "Claras de huevo", kcal100: 52, protein100: 11, carbs100: 0.7, fat100: 0.2, custom: false },
  { id: "arroz", name: "Arroz blanco cocido", kcal100: 130, protein100: 2.7, carbs100: 28, fat100: 0.3, custom: false },
  { id: "avena", name: "Avena", kcal100: 389, protein100: 16.9, carbs100: 66, fat100: 6.9, custom: false },
  { id: "patata", name: "Patata cocida", kcal100: 77, protein100: 2, carbs100: 17, fat100: 0.1, custom: false },
  { id: "pasta", name: "Pasta cocida", kcal100: 131, protein100: 5, carbs100: 25, fat100: 1.1, custom: false },
  { id: "pan", name: "Pan integral", kcal100: 247, protein100: 13, carbs100: 41, fat100: 3.4, custom: false },
  { id: "yogur", name: "Yogur griego 0%", kcal100: 59, protein100: 10, carbs100: 3.6, fat100: 0.4, custom: false },
  { id: "leche", name: "Leche semidesnatada", kcal100: 47, protein100: 3.4, carbs100: 4.8, fat100: 1.5, custom: false },
  { id: "whey", name: "Proteína de suero (polvo)", kcal100: 400, protein100: 80, carbs100: 8, fat100: 4, custom: false },
  { id: "aceite", name: "Aceite de oliva", kcal100: 884, protein100: 0, carbs100: 0, fat100: 100, custom: false },
  { id: "aguacate", name: "Aguacate", kcal100: 160, protein100: 2, carbs100: 9, fat100: 15, custom: false },
  { id: "almendras", name: "Almendras", kcal100: 579, protein100: 21, carbs100: 22, fat100: 50, custom: false },
  { id: "platano", name: "Plátano", kcal100: 89, protein100: 1.1, carbs100: 23, fat100: 0.3, custom: false },
  { id: "brocoli", name: "Brócoli", kcal100: 34, protein100: 2.8, carbs100: 6.6, fat100: 0.4, custom: false },
  { id: "queso-fresco", name: "Queso fresco batido 0%", kcal100: 46, protein100: 8, carbs100: 3.5, fat100: 0.2, custom: false },
];
