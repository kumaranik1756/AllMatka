import categoriesRaw from './recipes/categories.json';
import type { CategoriesData, Recipe } from '../types/recipe';

export const APP_LOGO_PATH = '/logo.png';
export const categoriesData = categoriesRaw as CategoriesData;

let cachedRecipes: Recipe[] | null = null;
let cachedBySlug: Map<string, Recipe> | null = null;
let loadPromise: Promise<Recipe[]> | null = null;

export async function loadAllRecipes(): Promise<Recipe[]> {
  if (cachedRecipes) return cachedRecipes;
  if (!loadPromise) {
    loadPromise = Promise.all([
      import('./recipes/indian.json'),
      import('./recipes/international.json'),
      import('./recipes/vegetarian.json'),
      import('./recipes/non-vegetarian.json'),
    ]).then(([ind, intl, veg, nonVeg]) => {
      const combined: Recipe[] = [
        ...(ind.default as Recipe[]),
        ...(intl.default as Recipe[]),
        ...(veg.default as Recipe[]),
        ...(nonVeg.default as Recipe[]),
      ];
      cachedRecipes = combined;
      cachedBySlug = new Map(combined.map((r) => [r.slug, r]));
      return combined;
    });
  }
  return loadPromise;
}

export function getCachedRecipes(): Recipe[] {
  return cachedRecipes || [];
}

export function getCachedRecipeBySlug(slug: string): Recipe | undefined {
  return cachedBySlug?.get(slug);
}

export function getRelatedFromList(recipes: Recipe[], recipe: Recipe, limit = 4): Recipe[] {
  const scored: { recipe: Recipe; score: number }[] = [];
  for (const r of recipes) {
    if (r.id === recipe.id) continue;
    let score = 0;
    if (r.cuisine === recipe.cuisine) score += 3;
    if (r.category === recipe.category) score += 2;
    if (r.diet === recipe.diet) score += 1;
    if (r.image.isLocal) score += 1;
    if (score > 0) scored.push({ recipe: r, score });
  }
  scored.sort((a, b) => b.score - a.score || a.recipe.name.localeCompare(b.recipe.name));
  return scored.slice(0, limit).map((item) => item.recipe);
}

export function formatMinutes(minutes: number): string {
  if (!minutes || minutes <= 0) return '—';
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hrs} hr` : `${hrs} hr ${rem} min`;
}

export function formatDurationIso(minutes: number): string {
  if (!minutes || minutes <= 0) return 'PT30M';
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return `PT${hrs > 0 ? `${hrs}H` : ''}${rem > 0 ? `${rem}M` : ''}`;
}
