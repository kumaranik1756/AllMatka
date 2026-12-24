import indianRaw from './recipes/indian.json';
import vegetarianRaw from './recipes/vegetarian.json';
import nonVegetarianRaw from './recipes/non-vegetarian.json';
import internationalRaw from './recipes/international.json';
import categoriesRaw from './recipes/categories.json';
import type { CategoriesData, Recipe } from '../types/recipe';

export const APP_LOGO_PATH = '/logo.png';

export const indianFileRecipes = indianRaw as Recipe[];
export const vegetarianFileRecipes = vegetarianRaw as Recipe[];
export const nonVegetarianFileRecipes = nonVegetarianRaw as Recipe[];
export const internationalFileRecipes = internationalRaw as Recipe[];
export const categoriesData = categoriesRaw as CategoriesData;

// Combined unique master catalog (strictly zero duplicates across the 4 JSON files)
export const allRecipes: Recipe[] = [
  ...indianFileRecipes,
  ...internationalFileRecipes,
  ...vegetarianFileRecipes,
  ...nonVegetarianFileRecipes,
];

const recipeBySlugMap = new Map<string, Recipe>();
for (const r of allRecipes) {
  recipeBySlugMap.set(r.slug, r);
}

export function getRecipeBySlug(slug: string): Recipe | undefined {
  return recipeBySlugMap.get(slug);
}

export function getFeaturedRecipes(): Recipe[] {
  return allRecipes.filter((r) => r.featured);
}

export function getPopularRecipes(): Recipe[] {
  return allRecipes.filter((r) => r.popular);
}

export function getLatestRecipes(): Recipe[] {
  return allRecipes.filter((r) => r.recentlyAdded);
}

export function getVegetarianRecipes(): Recipe[] {
  return allRecipes.filter((r) => r.diet === 'vegetarian');
}

export function getNonVegetarianRecipes(): Recipe[] {
  return allRecipes.filter((r) => r.diet === 'non-vegetarian');
}

export function getIndianRecipes(): Recipe[] {
  return allRecipes.filter((r) => r.isIndian);
}

export function getInternationalRecipes(): Recipe[] {
  return allRecipes.filter((r) => !r.isIndian);
}

export function getRecipesByCategorySlug(slug: string): Recipe[] {
  const normalized = slug.toLowerCase();
  return allRecipes.filter((r) => r.category.toLowerCase() === normalized);
}

export function getRelatedRecipes(recipe: Recipe, limit = 6): Recipe[] {
  const scored: { recipe: Recipe; score: number }[] = [];
  for (const r of allRecipes) {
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
