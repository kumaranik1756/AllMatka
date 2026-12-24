import { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryDropdown, type CategoryOption } from '../components/CategoryDropdown';
import { RecipeCarousel } from '../components/RecipeCarousel';
import { SeoHead } from '../components/SeoHead';
import { useRecipeData } from '../context/RecipeDataContext';
import { categoriesData } from '../data/recipes';

interface HomePageProps {
  isFavorite: (slug: string) => boolean;
  onToggleFavorite: (slug: string) => void;
}

export function HomePage({ isFavorite, onToggleFavorite }: HomePageProps) {
  const {
    ready,
    featured,
    quickUnder30,
    indian,
    international,
    vegetarian,
    nonVegetarian,
    getByCategorySlug,
  } = useRecipeData();

  const categoryOptions: CategoryOption[] = useMemo(
    () => [
      { key: 'all', label: 'All', count: categoriesData.totalRecipes, to: '/categories/all' },
      { key: 'quick', label: 'Under 30 min', count: quickUnder30.length, to: '/categories/quick' },
      { key: 'breakfast', label: 'Breakfast', count: getByCategorySlug('breakfast').length, to: '/categories/breakfast' },
      { key: 'lunch', label: 'Lunch', count: getByCategorySlug('lunch').length, to: '/categories/lunch' },
      { key: 'dinner', label: 'Dinner', count: getByCategorySlug('dinner').length, to: '/categories/dinner' },
      { key: 'snacks', label: 'Snacks', count: getByCategorySlug('snacks').length, to: '/categories/snacks' },
      { key: 'desserts', label: 'Desserts', count: getByCategorySlug('desserts').length, to: '/categories/desserts' },
      { key: 'vegetarian', label: 'Vegetarian', count: vegetarian.length, to: '/categories/vegetarian' },
      { key: 'non-veg', label: 'Non-Veg', count: nonVegetarian.length, to: '/categories/non-veg' },
      { key: 'indian', label: 'Indian', count: indian.length, to: '/categories/indian' },
      { key: 'global', label: 'Global', count: international.length, to: '/categories/global' },
    ],
    [getByCategorySlug, quickUnder30.length, vegetarian.length, nonVegetarian.length, indian.length, international.length]
  );

  return (
    <div className="pb-6 w-full max-w-full overflow-x-clip">
      <SeoHead
        title="ALL MATKA – Authentic Indian & Global Recipe Discovery"
        description={`Browse ${categoriesData.totalRecipes.toLocaleString()}+ complete vegetarian, non-vegetarian, Indian, and international recipes with Cook Mode, shopping list, and timers.`}
        image="/logo.png"
      />

      {/* Compact Categories navigation dropdown */}
      <section aria-label="Browse categories" className="relative z-20 pt-2.5 px-4 sm:px-6 mb-2.5">
        <div className="max-w-6xl mx-auto">
          <CategoryDropdown options={categoryOptions} />
        </div>
      </section>

      {!ready ? (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="h-72 rounded-2xl bg-[#EFEAE0] animate-pulse" />
        </div>
      ) : (
        <>
          {/* 1. Featured Recipes — single-recipe snap carousel */}
          <RecipeCarousel
            title="Featured Recipes"
            subtitle="Swipe to explore curated matka favorites"
            recipes={featured}
            seeAllTo="/popular"
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
            headingAs="h1"
            priorityFirst
            alwaysSingle
            compactTop
          />

          {/* Visual Indian Heritage Banner */}
          <section className="px-4 sm:px-6 py-2">
            <div className="max-w-6xl mx-auto">
              <Link
                to="/categories/indian"
                className="group relative block rounded-2xl overflow-hidden shadow-[0_6px_24px_-10px_rgba(30,33,30,0.2)] aspect-[16/7] sm:aspect-[21/6] bg-[#1E211E]"
              >
                <img
                  src={categoriesData.heroBanner}
                  alt="Traditional Indian earthen clay matka cooking pots surrounded by whole spices"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white/85 tracking-wide">
                      Indian Cuisine · {categoriesData.files.indian} recipes
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-white mt-0.5 leading-tight">
                      From the Clay Matka Kitchen
                    </h2>
                  </div>
                  <span className="h-9 px-4 rounded-xl bg-white/95 text-[#1E211E] text-xs font-semibold inline-flex items-center gap-1 shrink-0 group-hover:bg-white transition-colors whitespace-nowrap">
                    Explore
                    <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.2} />
                  </span>
                </div>
              </Link>
            </div>
          </section>

          {/* 2. Under 30 Minutes */}
          <RecipeCarousel
            title="Under 30 Minutes"
            subtitle="Fast everyday meals ready in half an hour or less"
            recipes={quickUnder30.slice(0, 8)}
            seeAllTo="/categories/quick"
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
            compact
          />

          {/* 3. Indian Cuisine */}
          <RecipeCarousel
            title="Indian Cuisine"
            subtitle="Regional curries, biryanis, breads, and sweets"
            recipes={indian.slice(0, 8)}
            seeAllTo="/categories/indian"
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
          />

          {/* 4. Vegetarian Favorites */}
          <RecipeCarousel
            title="Vegetarian Favorites"
            subtitle={`${vegetarian.length} plant-forward & meatless dishes`}
            recipes={vegetarian.slice(0, 8)}
            seeAllTo="/categories/vegetarian"
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
            compact
          />

          {/* 5. Non-Vegetarian Picks */}
          <RecipeCarousel
            title="Non-Vegetarian Picks"
            subtitle={`${nonVegetarian.length} poultry, meat, and seafood dishes`}
            recipes={nonVegetarian.slice(0, 8)}
            seeAllTo="/categories/non-veg"
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
            compact
          />

          {/* 6. Global Classics */}
          <RecipeCarousel
            title="Global Classics"
            subtitle="Flavors across Italian, Thai, Mexican, Japanese, French & more"
            recipes={international.slice(0, 8)}
            seeAllTo="/categories/global"
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
          />
        </>
      )}
    </div>
  );
}
