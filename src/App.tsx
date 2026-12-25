import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { App as CapApp } from '@capacitor/app';
import { BrowserRouter, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { SplashScreen } from './components/SplashScreen';
import { RecipeDataProvider, useRecipeData } from './context/RecipeDataContext';
import { categoriesData } from './data/recipes';
import { useRecipeLibrary } from './hooks/useRecipeLibrary';
import { useShoppingList } from './hooks/useShoppingList';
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
import { isNativeApp } from './utils/platform';

function ScrollToTop({ scrollContainerRef }: { scrollContainerRef: RefObject<HTMLElement | null> }) {
  const { pathname } = useLocation();
  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, scrollContainerRef]);
  return null;
}

function AndroidBackButtonHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const pathRef = useRef(location.pathname);

  useEffect(() => {
    pathRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    if (!isNativeApp()) return;

    let removed = false;
    const listenerPromise = CapApp.addListener('backButton', () => {
      // Let any open full-screen modal (e.g. Cook Mode) handle back press first
      const closeEvent = new CustomEvent('matka:close-modal', { cancelable: true });
      const notCancelled = window.dispatchEvent(closeEvent);
      if (!notCancelled) return;

      if (pathRef.current === '/') {
        CapApp.exitApp();
      } else {
        navigate(-1);
      }
    });

    return () => {
      removed = true;
      listenerPromise.then((handle) => {
        if (removed) handle.remove();
      });
    };
  }, [navigate]);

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
  const {
    allRecipes,
    quickUnder30,
    vegetarian,
    nonVegetarian,
    indian,
    international,
    getByCategorySlug,
  } = useRecipeData();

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
  if (key === 'quick') {
    return (
      <CollectionPage
        title="Under 30 Minutes"
        description="Fast, everyday meals ready in half an hour or less"
        recipes={quickUnder30}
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
        recipes={vegetarian}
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
        recipes={nonVegetarian}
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
        recipes={indian}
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
        recipes={international}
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
  const recipes = getByCategorySlug(key);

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
  const { allRecipes, quickUnder30, popular, latest, indian, international, vegetarian, nonVegetarian } =
    useRecipeData();
  const { favoriteSlugs, recentSlugs, toggleFavorite, isFavorite, recordRecent, clearRecent } =
    useRecipeLibrary();
  const shopping = useShoppingList();
  const mainRef = useRef<HTMLElement | null>(null);

  const [showSplash, setShowSplash] = useState<boolean>(true);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  const showBottomNav = isNativeApp();

  return (
    <div className="h-[100dvh] max-h-[100dvh] w-full max-w-full overflow-hidden bg-[#F7F4EE] text-[#1E211E] flex flex-col animate-fade-in">
      <ScrollToTop scrollContainerRef={mainRef} />
      <AndroidBackButtonHandler />
      <AppHeader savedCount={favoriteSlugs.length} />

      <main
        ref={mainRef}
        className={`flex-1 min-h-0 w-full max-w-full overflow-y-auto overflow-x-clip overscroll-contain ${
          showBottomNav ? 'pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))]' : 'pb-6'
        }`}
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
                onAddToShoppingList={shopping.addItems}
              />
            }
          />
          <Route
            path="/quick"
            element={
              <CollectionPage
                title="Under 30 Minutes"
                description="Fast, everyday meals ready in half an hour or less"
                recipes={quickUnder30}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                showCategoryLinks
              />
            }
          />
          <Route
            path="/vegetarian"
            element={
              <CollectionPage
                title="Vegetarian Recipes"
                description="Plant-forward curries, bowls, breads, snacks, and desserts"
                recipes={vegetarian}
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
                recipes={nonVegetarian}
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
                recipes={indian}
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
                recipes={international}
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
                recipes={popular}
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
                recipes={latest}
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
                shoppingItems={shopping.items}
                onAddCustomShoppingItem={shopping.addCustomItem}
                onToggleShoppingItem={shopping.toggleItem}
                onRemoveShoppingItem={shopping.removeItem}
                onClearCheckedShopping={shopping.clearChecked}
                onClearAllShopping={shopping.clearAll}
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

      {showBottomNav && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <RecipeDataProvider>
        <AppShell />
      </RecipeDataProvider>
    </BrowserRouter>
  );
}
