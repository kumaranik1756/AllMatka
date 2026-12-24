import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { RecipeCard } from '../components/RecipeCard';
import { SeoHead } from '../components/SeoHead';
import { categoriesData } from '../data/recipes';
import type { Recipe } from '../types/recipe';

interface CollectionPageProps {
  title: string;
  description: string;
  recipes: Recipe[];
  isFavorite: (slug: string) => boolean;
  onToggleFavorite: (slug: string) => void;
  showDietFilter?: boolean;
  showCategoryLinks?: boolean;
}

const PAGE_SIZE = 24;

export function CollectionPage({
  title,
  description,
  recipes,
  isFavorite,
  onToggleFavorite,
  showDietFilter = true,
  showCategoryLinks = false,
}: CollectionPageProps) {
  const navigate = useNavigate();
  const [diet, setDiet] = useState<'all' | 'vegetarian' | 'non-vegetarian'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'name' | 'time'>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setDiet('all');
    setVisibleCount(PAGE_SIZE);
  }, [title]);

  const filtered = useMemo(() => {
    const base = diet === 'all' ? recipes : recipes.filter((r) => r.diet === diet);
    if (sortBy === 'name') return [...base].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'time') return [...base].sort((a, b) => a.totalMinutes - b.totalMinutes);
    return [...base].sort(
      (a, b) =>
        Number(Boolean(b.image.isLocal)) - Number(Boolean(a.image.isLocal)) ||
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        a.name.localeCompare(b.name)
    );
  }, [recipes, diet, sortBy]);

  const shown = filtered.slice(0, visibleCount);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-3.5 pb-6 w-full max-w-full overflow-x-clip">
      <SeoHead title={title} description={description} />

      {/* Explicit Back / Return button */}
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F5E3B] hover:text-[#16462B] mb-3 py-1.5 pr-3 min-h-[36px] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
        Back
      </button>

      <div className="mb-4">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1E211E]">
          {title}
        </h1>
        <p className="text-sm text-[#5C615C] mt-1 max-w-2xl">
          {description} ·{' '}
          <span className="tabular-nums font-medium">{filtered.length.toLocaleString()} recipes</span>
        </p>
      </div>

      {showCategoryLinks && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {categoriesData.mealCategories.map((c) => (
            <Link
              key={c.slug}
              to={`/categories/${c.slug}`}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#E8F1EB] hover:text-[#1F5E3B] text-xs font-semibold text-[#1E211E] whitespace-nowrap shadow-[0_1px_6px_-2px_rgba(30,33,30,0.08)] transition-colors"
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        {showDietFilter ? (
          <div className="inline-flex items-center p-1 bg-[#EFEAE0] rounded-xl">
            {(
              [
                ['all', 'All'],
                ['vegetarian', 'Veg'],
                ['non-vegetarian', 'Non-Veg'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setDiet(val);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  diet === val ? 'bg-white text-[#1F5E3B] shadow-xs' : 'text-[#5C615C] hover:text-[#1E211E]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : (
          <div />
        )}

        <select
          value={sortBy}
          aria-label="Sort recipes"
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="h-9 px-3 rounded-[10px] bg-white border border-[#1E211E]/10 text-xs font-semibold text-[#1E211E] shadow-[0_1px_4px_-2px_rgba(30,33,30,0.08)] focus:outline-none focus:ring-2 focus:ring-[#1F5E3B]"
        >
          <option value="featured">Featured first</option>
          <option value="name">Name (A–Z)</option>
          <option value="time">Quickest first</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {shown.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            isFavorite={isFavorite(recipe.slug)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>

      {visibleCount < filtered.length && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="h-11 px-6 rounded-xl bg-[#1F5E3B] hover:bg-[#16462B] text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer tabular-nums"
          >
            Load more ({(filtered.length - visibleCount).toLocaleString()} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
