import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { loadAllRecipes } from '../data/recipes';
import type { Recipe } from '../types/recipe';

interface RecipeDataContextValue {
  allRecipes: Recipe[];
  ready: boolean;
  error: boolean;
  bySlug: Map<string, Recipe>;
  getRecipeBySlug: (slug: string) => Recipe | undefined;
  featured: Recipe[];
  quickUnder30: Recipe[];
  popular: Recipe[];
  latest: Recipe[];
  indian: Recipe[];
  international: Recipe[];
  vegetarian: Recipe[];
  nonVegetarian: Recipe[];
  getByCategorySlug: (slug: string) => Recipe[];
}

const RecipeDataContext = createContext<RecipeDataContextValue | null>(null);

export function RecipeDataProvider({ children }: { children: ReactNode }) {
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    loadAllRecipes()
      .then((list) => {
        if (!active) return;
        setAllRecipes(list);
        setReady(true);
      })
      .catch(() => {
        if (!active) return;
        setError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<RecipeDataContextValue>(() => {
    const bySlug = new Map<string, Recipe>();
    for (const r of allRecipes) bySlug.set(r.slug, r);

    const featured = allRecipes.filter((r) => r.featured);
    const quickUnder30 = allRecipes
      .filter((r) => r.totalMinutes > 0 && r.totalMinutes <= 30)
      .sort(
        (a, b) =>
          Number(Boolean(b.image.isLocal)) - Number(Boolean(a.image.isLocal)) ||
          a.totalMinutes - b.totalMinutes ||
          a.name.localeCompare(b.name)
      );
    const popular = allRecipes.filter((r) => r.popular);
    const latest = allRecipes.filter((r) => r.recentlyAdded);
    const indian = allRecipes.filter((r) => r.isIndian);
    const international = allRecipes.filter((r) => !r.isIndian);
    const vegetarian = allRecipes.filter((r) => r.diet === 'vegetarian');
    const nonVegetarian = allRecipes.filter((r) => r.diet === 'non-vegetarian');

    return {
      allRecipes,
      ready,
      error,
      bySlug,
      getRecipeBySlug: (slug: string) => bySlug.get(slug),
      featured,
      quickUnder30,
      popular,
      latest,
      indian,
      international,
      vegetarian,
      nonVegetarian,
      getByCategorySlug: (slug: string) => {
        const key = slug.toLowerCase();
        if (key === 'quick') return quickUnder30;
        return allRecipes.filter((r) => r.category.toLowerCase() === key);
      },
    };
  }, [allRecipes, ready, error]);

  return <RecipeDataContext.Provider value={value}>{children}</RecipeDataContext.Provider>;
}

export function useRecipeData(): RecipeDataContextValue {
  const ctx = useContext(RecipeDataContext);
  if (!ctx) throw new Error('useRecipeData must be used within RecipeDataProvider');
  return ctx;
}
