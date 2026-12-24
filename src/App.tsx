import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { SplashScreen } from './components/SplashScreen';
import {
  allRecipes,
  categoriesData,
  getIndianRecipes,
  getInternationalRecipes,
  getLatestRecipes,
  getNonVegetarianRecipes,
  getPopularRecipes,
  getRecipesByCategorySlug,
  getVegetarianRecipes,
} from './data/recipes';
import { useRecipeLibrary } from './hooks/useRecipeLibrary';
import { CollectionPage } from './pages/CollectionPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import {
  AboutPage,
  ContactPage,
  DisclaimerPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/PolicyDetailPages';
import { PolicyHubPage } from './pages/PolicyHubPage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { SavedPage } from './pages/SavedPage';

function ScrollToTop({ scrollContainerRef }: { scrollContainerRef: RefObject<HTMLElement | null> }) {
  const { pathname } = useLocation();
  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, scrollContainerRef]);
  return null;
}

function CategoryRoute({
  isFavorite,
  onToggleFavorite,
}: {
  isFavorite: (slug: string) => boolean;
  onToggleFavorite: (slug: string) => void;
}) {
  const { slug = 'all' } = useParams();
  const key = slug.toLowerCase();

  if (key === 'all') {
    return (
      <CollectionPage
        title="All Recipes"
        description="Browse our complete verified collection of Indian and international dishes"
        recipes={allRecipes}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        showCategoryLinks
      />
    );
  }
  if (key === 'vegetarian') {
    return (
      <CollectionPage
        title="Vegetarian Recipes"
        description="Plant-forward curries, bowls, breads, snacks, and desserts"
        recipes={getVegetarianRecipes()}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        showDietFilter={false}
        showCategoryLinks
      />
    );
  }
  if (key === 'non-veg' || key === 'non-vegetarian') {
    return (
      <CollectionPage
        title="Non-Vegetarian Recipes"
        description="Biryanis, roasts, curries, poultry, meat, and seafood dishes"
        recipes={getNonVegetarianRecipes()}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        showDietFilter={false}
        showCategoryLinks
      />
    );
  }
  if (key === 'indian') {
    return (
      <CollectionPage
        title="Indian Cuisine"
        description="Traditional curries, biryanis, dosas, dals, breads, and sweets"
        recipes={getIndianRecipes()}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        showCategoryLinks
      />
    );
  }
  if (key === 'global' || key === 'international') {
    return (
      <CollectionPage
        title="Global Cuisine"
        description="Home-cooked dishes from Italy, Thailand, Mexico, Japan, France, and beyond"
        recipes={getInternationalRecipes()}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        showCategoryLinks
      />
    );
  }

  const meta = categoriesData.mealCategories.find((c) => c.slug === key);
  const title = meta ? meta.name : slug.replace(/\b\w/g, (l) => l.toUpperCase());
  const description =
    meta?.description || `Complete ${title.toLowerCase()} recipes curated for home cooking.`;
  const recipes = getRecipesByCategorySlug(key);

  if (!meta && recipes.length === 0) {
    return <NotFoundPage />;
  }

  return (
    <CollectionPage
      title={title}
      description={description}
      recipes={recipes}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
      showCategoryLinks
    />
  );
}

function AppShell() {
  const { favoriteSlugs, recentSlugs, toggleFavorite, isFavorite, recordRecent, clearRecent } =
    useRecipeLibrary();
  const mainRef = useRef<HTMLElement | null>(null);

  const [showSplash, setShowSplash] = useState<boolean>(true);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <div className="h-[100dvh] max-h-[100dvh] w-full max-w-full overflow-hidden bg-[#F7F4EE] text-[#1E211E] flex flex-col">
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      <ScrollToTop scrollContainerRef={mainRef} />
      <AppHeader savedCount={favoriteSlugs.length} />

      <main
        ref={mainRef}
        className="flex-1 min-h-0 w-full max-w-full overflow-y-auto overflow-x-clip overscroll-contain pb-[calc(5.25rem+env(safe-area-inset-bottom))]"
      >
        <Routes>
          <Route
            path="/"
            element={<HomePage isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />}
          />
          <Route
            path="/recipes"
            element={
              <CollectionPage
                title="All Recipes"
                description="Browse our entire verified collection of Indian and international dishes"
                recipes={allRecipes}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                showCategoryLinks
              />
            }
          />
          <Route
            path="/recipes/:slug"
            element={
              <RecipeDetailPage
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                onRecordRecent={recordRecent}
              />
            }
          />
          <Route
            path="/vegetarian"
            element={
              <CollectionPage
                title="Vegetarian Recipes"
                description="Plant-forward curries, bowls, breads, snacks, and desserts"
                recipes={getVegetarianRecipes()}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                showDietFilter={false}
                showCategoryLinks
              />
            }
          />
          <Route
            path="/non-vegetarian"
            element={
              <CollectionPage
                title="Non-Vegetarian Recipes"
                description="Biryanis, roasts, curries, poultry, meat, and seafood dishes"
                recipes={getNonVegetarianRecipes()}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                showDietFilter={false}
                showCategoryLinks
              />
            }
          />
          <Route
            path="/indian"
            element={
              <CollectionPage
                title="Indian Cuisine"
                description="Traditional curries, biryanis, dosas, dals, breads, and sweets"
                recipes={getIndianRecipes()}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                showCategoryLinks
              />
            }
          />
          <Route
            path="/international"
            element={
              <CollectionPage
                title="International Cuisine"
                description="Home-cooked dishes from Italy, Thailand, Mexico, Japan, France, and beyond"
                recipes={getInternationalRecipes()}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                showCategoryLinks
              />
            }
          />
          <Route
            path="/popular"
            element={
              <CollectionPage
                title="Popular Recipes"
                description="Featured favorites and rich multi-ingredient classics"
                recipes={getPopularRecipes()}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                showCategoryLinks
              />
            }
          />
          <Route
            path="/latest"
            element={
              <CollectionPage
                title="Latest Recipes"
                description="Recently cataloged open-license dishes added to ALL MATKA"
                recipes={getLatestRecipes()}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                showCategoryLinks
              />
            }
          />
          <Route
            path="/categories/:slug"
            element={<CategoryRoute isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />}
          />
          <Route
            path="/search"
            element={<ExplorePage isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />}
          />
          <Route
            path="/saved"
            element={
              <SavedPage
                favoriteSlugs={favoriteSlugs}
                recentSlugs={recentSlugs}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                onClearRecent={clearRecent}
              />
            }
          />
          <Route path="/profile" element={<PolicyHubPage />} />
          <Route path="/policy" element={<PolicyHubPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
