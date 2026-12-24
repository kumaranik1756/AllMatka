import { useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { RecipeCard } from '../components/RecipeCard';
import { SeoHead } from '../components/SeoHead';
import { useRecipeData } from '../context/RecipeDataContext';
import { categoriesData } from '../data/recipes';

interface ExplorePageProps {
  isFavorite: (slug: string) => boolean;
  onToggleFavorite: (slug: string) => void;
}

const PAGE_SIZE = 24;

export function ExplorePage({ isFavorite, onToggleFavorite }: ExplorePageProps) {
  const { allRecipes, ready } = useRecipeData();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [diet, setDiet] = useState<'all' | 'vegetarian' | 'non-vegetarian'>('all');
  const [category, setCategory] = useState<string>('all');
  const [cuisine, setCuisine] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<string>('all');
  const [maxMinutes, setMaxMinutes] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'featured' | 'name' | 'time' | 'ingredients'>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setVisibleCount(PAGE_SIZE);
    if (val.trim()) setSearchParams({ q: val }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  const resetFilters = () => {
    setQuery('');
    setDiet('all');
    setCategory('all');
    setCuisine('all');
    setDifficulty('all');
    setMaxMinutes(0);
    setSortBy('featured');
    setVisibleCount(PAGE_SIZE);
    setSearchParams({}, { replace: true });
  };

  const activeFilterCount =
    (diet !== 'all' ? 1 : 0) +
    (category !== 'all' ? 1 : 0) +
    (cuisine !== 'all' ? 1 : 0) +
    (difficulty !== 'all' ? 1 : 0) +
    (maxMinutes > 0 ? 1 : 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allRecipes.filter((r) => {
      if (diet !== 'all' && r.diet !== diet) return false;
      if (category !== 'all' && r.category !== category) return false;
      if (cuisine !== 'all' && r.cuisine !== cuisine) return false;
      if (difficulty !== 'all' && r.difficulty !== difficulty) return false;
      if (maxMinutes > 0 && r.totalMinutes > maxMinutes) return false;
      if (q) {
        const nameMatch = r.name.toLowerCase().includes(q);
        const cuisineMatch = r.cuisine.toLowerCase().includes(q);
        const catMatch = r.category.toLowerCase().includes(q);
        const ingMatch = r.ingredients.some((i) => i.name.toLowerCase().includes(q));
        if (!nameMatch && !cuisineMatch && !catMatch && !ingMatch) return false;
      }
      return true;
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'time') {
      return [...list].sort((a, b) => a.totalMinutes - b.totalMinutes);
    }
    if (sortBy === 'ingredients') {
      return [...list].sort((a, b) => a.ingredients.length - b.ingredients.length);
    }
    return [...list].sort(
      (a, b) =>
        Number(Boolean(b.image.isLocal)) - Number(Boolean(a.image.isLocal)) ||
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        a.name.localeCompare(b.name)
    );
  }, [allRecipes, query, diet, category, cuisine, difficulty, maxMinutes, sortBy]);

  const shown = filtered.slice(0, visibleCount);
  const quickSuggestions = ['Paneer', 'Chicken', 'Biryani', 'Pasta', 'Masala', 'Chocolate', 'Avocado'];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-6">
      <SeoHead
        title={query ? `Search: ${query}` : 'Explore & Search Recipes'}
        description="Search 1,000+ recipes by dish name or ingredient. Filter by Vegetarian, Non-Vegetarian, cuisine, meal category, and cooking time."
      />

      <div className="mb-4">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1E211E]">
          Explore Recipes
        </h1>
        <p className="text-sm text-[#5C615C] mt-0.5 tabular-nums">
          Search across {categoriesData.totalRecipes.toLocaleString()} recipes by name or ingredient
        </p>
      </div>

      {/* Search bar */}
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="w-[18px] h-[18px] text-[#5C615C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search dish or ingredient (e.g. paneer, garlic, pasta)"
            aria-label="Search recipes by name or ingredient"
            className="w-full h-12 pl-10 pr-10 rounded-xl bg-white text-[15px] text-[#1E211E] placeholder:text-[#5C615C]/75 shadow-[0_2px_10px_-4px_rgba(30,33,30,0.08)] focus:outline-none focus:ring-2 focus:ring-[#1F5E3B]"
          />
          {query && (
            <button
              type="button"
              onClick={() => handleQueryChange('')}
              aria-label="Clear search"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#5C615C] hover:text-[#1E211E] hover:bg-[#EFEAE0] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          className={`h-12 px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 shrink-0 transition-colors cursor-pointer ${
            filtersOpen || activeFilterCount > 0
              ? 'bg-[#1F5E3B] text-white'
              : 'bg-white text-[#1E211E] shadow-[0_2px_10px_-4px_rgba(30,33,30,0.08)] hover:bg-[#EFEAE0]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-white text-[#1F5E3B] text-xs font-bold flex items-center justify-center tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Quick Diet & Time toggles + ingredient prompts */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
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

        <button
          type="button"
          onClick={() => {
            setMaxMinutes((m) => (m === 30 ? 0 : 30));
            setVisibleCount(PAGE_SIZE);
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            maxMinutes === 30
              ? 'bg-[#1F5E3B] text-white'
              : 'bg-white text-[#1E211E] hover:bg-[#E8F1EB] hover:text-[#1F5E3B]'
          }`}
        >
          Under 30 min
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {quickSuggestions.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => handleQueryChange(term)}
              className="px-3 py-1.5 rounded-lg bg-white/80 hover:bg-white text-xs font-medium text-[#5C615C] hover:text-[#1F5E3B] transition-colors whitespace-nowrap cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {filtersOpen && (
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_6px_22px_-10px_rgba(30,33,30,0.12)] mb-5 animate-sheet-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <label className="block">
              <span className="text-xs font-semibold text-[#5C615C] block mb-1.5">Category</span>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full h-11 px-3 rounded-xl bg-[#F7F4EE] text-sm text-[#1E211E] focus:outline-none focus:ring-2 focus:ring-[#1F5E3B]"
              >
                <option value="all">All categories</option>
                {categoriesData.mealCategories.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name} ({c.count})
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5C615C] block mb-1.5">Cuisine</span>
              <select
                value={cuisine}
                onChange={(e) => {
                  setCuisine(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full h-11 px-3 rounded-xl bg-[#F7F4EE] text-sm text-[#1E211E] focus:outline-none focus:ring-2 focus:ring-[#1F5E3B]"
              >
                <option value="all">All cuisines</option>
                {categoriesData.cuisines.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name} ({c.count})
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5C615C] block mb-1.5">Difficulty</span>
              <select
                value={difficulty}
                onChange={(e) => {
                  setDifficulty(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full h-11 px-3 rounded-xl bg-[#F7F4EE] text-sm text-[#1E211E] focus:outline-none focus:ring-2 focus:ring-[#1F5E3B]"
              >
                <option value="all">Any difficulty</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5C615C] block mb-1.5">Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="w-full h-11 px-3 rounded-xl bg-[#F7F4EE] text-sm text-[#1E211E] focus:outline-none focus:ring-2 focus:ring-[#1F5E3B]"
              >
                <option value="featured">Featured first</option>
                <option value="name">Name (A–Z)</option>
                <option value="time">Quickest total time</option>
                <option value="ingredients">Fewest ingredients</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {/* Results header */}
      <div className="flex items-center justify-between gap-4 mb-4 text-xs sm:text-sm text-[#5C615C]">
        <span className="tabular-nums font-medium">
          {ready
            ? `Showing ${shown.length.toLocaleString()} of ${filtered.length.toLocaleString()} matching recipes`
            : 'Loading recipes...'}
        </span>
        {(query || activeFilterCount > 0 || sortBy !== 'featured') && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F5E3B] hover:text-[#16462B] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Results grid */}
      {!ready ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-[#EFEAE0] animate-pulse" />
          ))}
        </div>
      ) : shown.length > 0 ? (
        <>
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
        </>
      ) : (
        <div className="bg-white rounded-2xl p-8 text-center shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)]">
          <h2 className="font-display text-xl font-semibold text-[#1E211E]">No matching recipes</h2>
          <p className="text-sm text-[#5C615C] mt-1.5 max-w-md mx-auto">
            Try searching a broader dish name or common ingredient like tomato, rice, paneer, or garlic.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 h-11 px-6 rounded-xl bg-[#1F5E3B] hover:bg-[#16462B] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Clear search &amp; filters
          </button>
        </div>
      )}
    </div>
  );
}
