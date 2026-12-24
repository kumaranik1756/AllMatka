import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChefHat,
  Clock,
  ExternalLink,
  Heart,
  Minus,
  Plus,
  Printer,
  Share2,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CookModeModal } from '../components/CookModeModal';
import { CookingTimer } from '../components/CookingTimer';
import { DietMark } from '../components/DietMark';
import { RecipeCard } from '../components/RecipeCard';
import { RecipeImage } from '../components/RecipeImage';
import { SeoHead } from '../components/SeoHead';
import { useRecipeData } from '../context/RecipeDataContext';
import { formatDurationIso, formatMinutes, getRelatedFromList } from '../data/recipes';
import { scaleQuantity } from '../utils/scaling';

interface RecipeDetailPageProps {
  isFavorite: (slug: string) => boolean;
  onToggleFavorite: (slug: string) => void;
  onRecordRecent: (slug: string) => void;
  onAddToShoppingList: (
    entries: { name: string; amount: string; recipeName?: string; recipeSlug?: string }[]
  ) => number;
}

export function RecipeDetailPage({
  isFavorite,
  onToggleFavorite,
  onRecordRecent,
  onAddToShoppingList,
}: RecipeDetailPageProps) {
  const { slug = '' } = useParams();
  const { allRecipes, ready, getRecipeBySlug } = useRecipeData();
  const recipe = useMemo(() => getRecipeBySlug(slug), [getRecipeBySlug, slug]);
  const related = useMemo(
    () => (recipe ? getRelatedFromList(allRecipes, recipe, 4) : []),
    [allRecipes, recipe]
  );

  const [servings, setServings] = useState<number>(recipe?.servings || 4);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [cartMessage, setCartMessage] = useState<string | null>(null);
  const [cookModeOpen, setCookModeOpen] = useState(false);

  useEffect(() => {
    if (!recipe) return;
    setServings(recipe.servings || 4);
    setCheckedIngredients({});
    setCompletedSteps({});
    setCookModeOpen(false);
    setCartMessage(null);
    onRecordRecent(recipe.slug);
  }, [recipe, onRecordRecent]);

  // Allow Android hardware back button to dismiss Cook Mode cleanly
  useEffect(() => {
    if (!cookModeOpen) return;
    const onBackRequest = (e: Event) => {
      e.preventDefault();
      setCookModeOpen(false);
    };
    window.addEventListener('matka:close-modal', onBackRequest);
    return () => window.removeEventListener('matka:close-modal', onBackRequest);
  }, [cookModeOpen]);

  if (!ready) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-8">
        <div className="h-72 rounded-2xl bg-[#EFEAE0] animate-pulse" />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 pb-20 text-center">
        <SeoHead title="Recipe Not Found" description="The requested recipe could not be found." />
        <h1 className="font-display text-3xl font-semibold text-[#1E211E]">Recipe not found</h1>
        <p className="text-sm text-[#5C615C] mt-2">
          We couldn’t find a recipe matching that address. It may have moved or been mistyped.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="h-11 px-6 rounded-xl bg-[#1F5E3B] hover:bg-[#16462B] text-white text-sm font-semibold inline-flex items-center transition-colors"
          >
            Back to Home
          </Link>
          <Link
            to="/search"
            className="h-11 px-6 rounded-xl bg-white hover:bg-[#EFEAE0] text-[#1E211E] text-sm font-semibold inline-flex items-center transition-colors shadow-xs"
          >
            Explore Recipes
          </Link>
        </div>
      </div>
    );
  }

  const baseServings = recipe.servings || 4;
  const factor = servings / baseServings;
  const saved = isFavorite(recipe.slug);

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.name,
    description: recipe.description,
    image: recipe.image.url.startsWith('http')
      ? [recipe.image.url]
      : [`${window.location.origin}${recipe.image.url}`],
    prepTime: formatDurationIso(recipe.prepMinutes),
    cookTime: formatDurationIso(recipe.cookMinutes),
    totalTime: formatDurationIso(recipe.totalMinutes),
    recipeYield: `${recipe.servings} servings`,
    recipeCategory: recipe.category,
    recipeCuisine: recipe.cuisine,
    suitableForDiet:
      recipe.diet === 'vegetarian' ? 'https://schema.org/VegetarianDiet' : undefined,
    recipeIngredient: recipe.ingredients.map(
      (i) => i.raw || `${i.quantity} ${i.unit} ${i.name}`.trim()
    ),
    recipeInstructions: recipe.instructions.map((step, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      text: step,
    })),
    author: {
      '@type': 'Organization',
      name: recipe.source.name,
    },
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: `${recipe.name} – ALL MATKA`,
      text: recipe.description,
      url: shareUrl,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setShareMessage('Link copied');
    } catch {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setShareMessage('Link copied');
      } catch {
        setShareMessage('Unable to copy link');
      }
    }
    window.setTimeout(() => setShareMessage(null), 2200);
  };

  const handleAddIngredientsToCart = () => {
    const entries = recipe.ingredients
      .filter((_, idx) => !checkedIngredients[idx])
      .map((ing) => {
        const scaledQty = scaleQuantity(ing.quantity, factor);
        return {
          name: ing.name,
          amount: [scaledQty, ing.unit].filter(Boolean).join(' '),
          recipeName: recipe.name,
          recipeSlug: recipe.slug,
        };
      });
    const target = entries.length > 0 ? entries : recipe.ingredients.map((ing) => {
      const scaledQty = scaleQuantity(ing.quantity, factor);
      return {
        name: ing.name,
        amount: [scaledQty, ing.unit].filter(Boolean).join(' '),
        recipeName: recipe.name,
        recipeSlug: recipe.slug,
      };
    });
    const added = onAddToShoppingList(target);
    setCartMessage(added > 0 ? `Added ${added} items` : 'Already in list');
    window.setTimeout(() => setCartMessage(null), 2400);
  };

  const toggleIngredient = (idx: number) =>
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const toggleStep = (idx: number) =>
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-8">
      <SeoHead
        title={recipe.name}
        description={recipe.description}
        image={recipe.image.url}
        type="article"
        jsonLd={jsonLd}
      />

      {cookModeOpen && (
        <CookModeModal
          recipe={recipe}
          servings={servings}
          onClose={() => setCookModeOpen(false)}
        />
      )}

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#5C615C] mb-3 flex items-center gap-1.5 flex-wrap no-print">
        <Link to="/" className="hover:text-[#1F5E3B]">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/categories/${recipe.category.toLowerCase()}`} className="hover:text-[#1F5E3B]">
          {recipe.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#1E211E] truncate max-w-[200px] sm:max-w-none">{recipe.name}</span>
      </nav>

      {/* Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start mb-7">
        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden shadow-[0_6px_26px_-10px_rgba(30,33,30,0.16)] bg-[#EFEAE0]">
            <RecipeImage
              src={recipe.image.url}
              alt={recipe.image.alt || recipe.name}
              aspectClassName="aspect-[4/3]"
              priority
              className="w-full"
            />
          </div>
          <p className="text-[11px] text-[#5C615C] mt-2 leading-snug">
            Photo: {recipe.image.credit} · License: {recipe.image.license}
          </p>
        </div>

        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center gap-2 text-xs text-[#5C615C] mb-2">
            <DietMark diet={recipe.diet} showLabel />
            <span aria-hidden="true">·</span>
            <Link
              to={recipe.isIndian ? '/categories/indian' : '/categories/global'}
              className="hover:text-[#1F5E3B] font-medium"
            >
              {recipe.cuisine}
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              to={`/categories/${recipe.category.toLowerCase()}`}
              className="hover:text-[#1F5E3B]"
            >
              {recipe.category}
            </Link>
            <span aria-hidden="true">·</span>
            <span>{recipe.difficulty}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-[36px] font-semibold tracking-tight text-[#1E211E] leading-[1.14]">
            {recipe.name}
          </h1>

          <p className="text-[15px] text-[#5C615C] leading-relaxed mt-3">
            {recipe.description}
          </p>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 mt-5 no-print">
            <button
              type="button"
              onClick={() => setCookModeOpen(true)}
              className="h-11 px-5 rounded-xl bg-[#1F5E3B] hover:bg-[#16462B] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ChefHat className="w-4 h-4" strokeWidth={2} />
              Start Cook Mode
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(recipe.slug)}
              aria-pressed={saved}
              className={`h-11 px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                saved
                  ? 'bg-[#A9411A] text-white hover:bg-[#913615]'
                  : 'bg-white text-[#1E211E] hover:bg-[#EFEAE0] shadow-[0_1px_6px_-2px_rgba(30,33,30,0.08)]'
              }`}
            >
              <Heart className={`w-4 h-4 ${saved ? 'fill-white' : ''}`} strokeWidth={2} />
              {saved ? 'Saved' : 'Save'}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="h-11 px-4 rounded-xl bg-white hover:bg-[#EFEAE0] text-[#1E211E] text-sm font-semibold inline-flex items-center gap-2 shadow-[0_1px_6px_-2px_rgba(30,33,30,0.08)] transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" strokeWidth={2} />
              {shareMessage || 'Share'}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="h-11 px-4 rounded-xl bg-white hover:bg-[#EFEAE0] text-[#1E211E] text-sm font-semibold inline-flex items-center gap-2 shadow-[0_1px_6px_-2px_rgba(30,33,30,0.08)] transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" strokeWidth={2} />
              Print
            </button>
          </div>

          {/* Time & Yield Grid */}
          <dl className="grid grid-cols-4 gap-2 sm:gap-3 mt-6 pt-5 border-t border-[#1E211E]/[0.08]">
            <div>
              <dt className="text-[11px] text-[#5C615C] flex items-center gap-1">
                <Clock className="w-3 h-3" /> Prep
              </dt>
              <dd className="text-sm font-semibold text-[#1E211E] mt-0.5 tabular-nums">
                {formatMinutes(recipe.prepMinutes)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#5C615C]">Cook</dt>
              <dd className="text-sm font-semibold text-[#1E211E] mt-0.5 tabular-nums">
                {formatMinutes(recipe.cookMinutes)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#5C615C]">Total</dt>
              <dd className="text-sm font-semibold text-[#1E211E] mt-0.5 tabular-nums">
                {formatMinutes(recipe.totalMinutes)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#5C615C] flex items-center gap-1">
                <Users className="w-3 h-3" /> Yield
              </dt>
              <dd className="text-sm font-semibold text-[#1E211E] mt-0.5 tabular-nums">
                {servings} srv
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Main Content Split: Ingredients + Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Left: Ingredients + Shopping List button + Timer */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-white rounded-2xl p-5 shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)] print-break-avoid">
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#1E211E]/[0.07]">
              <h2 className="font-display text-xl font-semibold text-[#1E211E]">Ingredients</h2>

              {/* Adjustable Servings Stepper */}
              <div className="inline-flex items-center gap-1.5 bg-[#F7F4EE] rounded-xl p-1 no-print">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  aria-label="Decrease servings"
                  className="w-8 h-8 rounded-lg bg-white hover:bg-[#E8F1EB] flex items-center justify-center text-[#1E211E] transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[54px] text-center text-xs font-semibold text-[#1E211E] tabular-nums">
                  {servings} srv
                </span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(24, s + 1))}
                  aria-label="Increase servings"
                  className="w-8 h-8 rounded-lg bg-white hover:bg-[#E8F1EB] flex items-center justify-center text-[#1E211E] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {servings !== baseServings && (
              <div className="flex items-center justify-between text-xs text-[#1F5E3B] mt-2.5 no-print">
                <span>Scaled from base yield of {baseServings} servings</span>
                <button
                  type="button"
                  onClick={() => setServings(baseServings)}
                  className="font-semibold underline cursor-pointer"
                >
                  Reset
                </button>
              </div>
            )}

            <ul className="divide-y divide-[#1E211E]/[0.06] mt-2">
              {recipe.ingredients.map((ing, idx) => {
                const checked = Boolean(checkedIngredients[idx]);
                const scaledQty = scaleQuantity(ing.quantity, factor);
                const amount = [scaledQty, ing.unit].filter(Boolean).join(' ');
                return (
                  <li key={`${ing.name}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => toggleIngredient(idx)}
                      className="w-full py-3 flex items-start gap-3 text-left group cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors no-print ${
                          checked
                            ? 'bg-[#1F5E3B] border-[#1F5E3B] text-white'
                            : 'border-[#1E211E]/25 bg-white group-hover:border-[#1F5E3B]'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.6} />}
                      </span>
                      <span className={`text-sm leading-snug ${checked ? 'line-through text-[#5C615C]/70' : 'text-[#1E211E]'}`}>
                        {amount && (
                          <span className="font-semibold tabular-nums mr-1.5">{amount}</span>
                        )}
                        <span>{ing.name}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={handleAddIngredientsToCart}
              className="mt-4 w-full h-11 rounded-xl bg-[#E8F1EB] hover:bg-[#1F5E3B] text-[#1F5E3B] hover:text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer no-print"
            >
              <ShoppingCart className="w-4 h-4" strokeWidth={2} />
              {cartMessage || 'Add to Shopping List'}
            </button>
          </section>

          <CookingTimer defaultMinutes={recipe.cookMinutes || recipe.totalMinutes || 15} />
        </div>

        {/* Right: Instructions + Transparency Notices */}
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)]">
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#1E211E]/[0.07]">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1E211E]">
                Cooking Instructions
              </h2>
              <button
                type="button"
                onClick={() => setCookModeOpen(true)}
                className="text-xs font-semibold text-[#1F5E3B] hover:underline whitespace-nowrap cursor-pointer no-print"
              >
                Step-by-step view
              </button>
            </div>

            <ol className="divide-y divide-[#1E211E]/[0.06] mt-1">
              {recipe.instructions.map((step, idx) => {
                const done = Boolean(completedSteps[idx]);
                return (
                  <li key={idx} className="print-break-avoid">
                    <button
                      type="button"
                      onClick={() => toggleStep(idx)}
                      className="w-full py-4 flex items-start gap-3.5 text-left group cursor-pointer"
                    >
                      <span
                        className={`w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums transition-colors ${
                          done
                            ? 'bg-[#1F5E3B] text-white'
                            : 'bg-[#E8F1EB] text-[#1F5E3B] group-hover:bg-[#1F5E3B] group-hover:text-white'
                        }`}
                      >
                        {done ? <Check className="w-3.5 h-3.5" strokeWidth={2.5} /> : idx + 1}
                      </span>
                      <p
                        className={`text-[15px] leading-relaxed ${
                          done ? 'line-through text-[#5C615C]/70' : 'text-[#1E211E]'
                        }`}
                      >
                        {step}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Allergen & Verified Nutrition Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print-break-avoid">
            <div className="bg-white rounded-2xl p-4 shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)]">
              <h3 className="text-sm font-semibold text-[#1E211E] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#A9411A]" />
                Allergen Information
              </h3>
              {recipe.allergens.length > 0 ? (
                <p className="text-[13px] text-[#5C615C] mt-1.5 leading-relaxed">
                  May contain: <span className="font-medium text-[#1E211E]">{recipe.allergens.join(', ')}</span>. Detected from listed ingredients; always verify packaged items.
                </p>
              ) : (
                <p className="text-[13px] text-[#5C615C] mt-1.5 leading-relaxed">
                  No major allergens automatically detected from the ingredient list. Always check labels for cross-contact.
                </p>
              )}
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)]">
              <h3 className="text-sm font-semibold text-[#1E211E]">Nutrition</h3>
              {recipe.nutrition ? (
                <p className="text-[13px] text-[#5C615C] mt-1.5 tabular-nums">
                  {recipe.nutrition.calories} kcal per serving
                </p>
              ) : (
                <p className="text-[13px] text-[#5C615C] mt-1.5 leading-relaxed">
                  Verified laboratory nutrition values are not listed for this recipe. ALL MATKA does not display estimated or invented nutrition numbers.
                </p>
              )}
            </div>
          </div>

          {/* Source & License Attribution */}
          <div className="bg-[#EFEAE0]/70 rounded-2xl p-4 text-xs text-[#5C615C] leading-relaxed print-break-avoid">
            <p className="font-semibold text-[#1E211E]">Source &amp; License Attribution</p>
            <p className="mt-1">{recipe.source.attribution}</p>
            <p className="mt-1">
              Recipe Source: <span className="text-[#1E211E] font-medium">{recipe.source.name}</span> · License:{' '}
              <span className="text-[#1E211E] font-medium">{recipe.source.license}</span>
            </p>
            <p className="mt-1">
              Image Credit: <span className="text-[#1E211E] font-medium">{recipe.image.credit}</span> · License:{' '}
              <span className="text-[#1E211E] font-medium">{recipe.image.license}</span>
            </p>
            {recipe.source.url && /^https?:\/\//.test(recipe.source.url) && !recipe.source.url.includes('allmatka.app') && (
              <a
                href={recipe.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 font-semibold text-[#1F5E3B] hover:underline no-print"
              >
                View original source
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Related Recipes */}
      {related.length > 0 && (
        <section className="mt-10 pt-6 border-t border-[#1E211E]/[0.08] no-print">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-semibold text-[#1E211E]">Related Recipes</h2>
            <Link
              to={recipe.isIndian ? '/categories/indian' : '/categories/global'}
              className="text-[13px] font-semibold text-[#1F5E3B] hover:underline"
            >
              More {recipe.isIndian ? 'Indian' : 'global'} dishes
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((item) => (
              <RecipeCard
                key={item.id}
                recipe={item}
                isFavorite={isFavorite(item.slug)}
                onToggleFavorite={onToggleFavorite}
                compact
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
