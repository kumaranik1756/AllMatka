import { useMemo, useState } from 'react';
import { Clock, Heart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RecipeCard } from '../components/RecipeCard';
import { SeoHead } from '../components/SeoHead';
import { getRecipeBySlug } from '../data/recipes';
import type { Recipe } from '../types/recipe';

interface SavedPageProps {
  favoriteSlugs: string[];
  recentSlugs: string[];
  isFavorite: (slug: string) => boolean;
  onToggleFavorite: (slug: string) => void;
  onClearRecent: () => void;
}

export function SavedPage({
  favoriteSlugs,
  recentSlugs,
  isFavorite,
  onToggleFavorite,
  onClearRecent,
}: SavedPageProps) {
  const [tab, setTab] = useState<'favorites' | 'recent'>('favorites');

  const favorites = useMemo(
    () => favoriteSlugs.map((s) => getRecipeBySlug(s)).filter((r): r is Recipe => Boolean(r)),
    [favoriteSlugs]
  );

  const recent = useMemo(
    () => recentSlugs.map((s) => getRecipeBySlug(s)).filter((r): r is Recipe => Boolean(r)),
    [recentSlugs]
  );

  const activeList = tab === 'favorites' ? favorites : recent;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-6">
      <SeoHead
        title="Saved Recipes & History"
        description="Access your saved favorite recipes and recently viewed dishes stored locally on your device — no login required."
      />

      <div className="mb-4">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1E211E]">
          Saved
        </h1>
        <p className="text-sm text-[#5C615C] mt-0.5">
          Stored privately on this device. No account needed.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="inline-flex items-center p-1 bg-[#EFEAE0] rounded-xl">
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
              tab === 'favorites' ? 'bg-white text-[#1F5E3B] shadow-xs' : 'text-[#5C615C] hover:text-[#1E211E]'
            }`}
          >
            Favorites ({favorites.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('recent')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
              tab === 'recent' ? 'bg-white text-[#1F5E3B] shadow-xs' : 'text-[#5C615C] hover:text-[#1E211E]'
            }`}
          >
            Recently Viewed ({recent.length})
          </button>
        </div>

        {tab === 'recent' && recent.length > 0 && (
          <button
            type="button"
            onClick={onClearRecent}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C615C] hover:text-[#A9411A] px-3 py-2 rounded-lg hover:bg-white transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear history
          </button>
        )}
      </div>

      {activeList.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {activeList.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={isFavorite(recipe.slug)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-8 sm:p-10 text-center shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)]">
          <div className="w-12 h-12 rounded-2xl bg-[#EFEAE0] flex items-center justify-center mx-auto mb-3.5 text-[#1F5E3B]">
            {tab === 'favorites' ? <Heart className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
          </div>
          <h2 className="font-display text-xl font-semibold text-[#1E211E]">
            {tab === 'favorites' ? 'No saved recipes yet' : 'No recently viewed recipes'}
          </h2>
          <p className="text-sm text-[#5C615C] mt-1.5 max-w-sm mx-auto">
            {tab === 'favorites'
              ? 'Tap the heart icon on any recipe card to keep it handy here for your next meal.'
              : 'Recipes you open will automatically appear here so you can jump right back in.'}
          </p>
          <Link
            to="/search"
            className="mt-5 inline-flex items-center justify-center h-11 px-6 rounded-xl bg-[#1F5E3B] hover:bg-[#16462B] text-white text-sm font-semibold transition-colors"
          >
            Explore recipes
          </Link>
        </div>
      )}
    </div>
  );
}
