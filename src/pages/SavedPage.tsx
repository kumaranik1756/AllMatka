import { useMemo, useState, type FormEvent } from 'react';
import { Check, Clock, Heart, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RecipeCard } from '../components/RecipeCard';
import { SeoHead } from '../components/SeoHead';
import { useRecipeData } from '../context/RecipeDataContext';
import type { ShoppingItem } from '../hooks/useShoppingList';
import type { Recipe } from '../types/recipe';
import { AISLE_ORDER, type GroceryAisle } from '../utils/aisleClassifier';

interface SavedPageProps {
  favoriteSlugs: string[];
  recentSlugs: string[];
  isFavorite: (slug: string) => boolean;
  onToggleFavorite: (slug: string) => void;
  onClearRecent: () => void;
  shoppingItems: ShoppingItem[];
  onAddCustomShoppingItem: (name: string) => void;
  onToggleShoppingItem: (id: string) => void;
  onRemoveShoppingItem: (id: string) => void;
  onClearCheckedShopping: () => void;
  onClearAllShopping: () => void;
}

export function SavedPage({
  favoriteSlugs,
  recentSlugs,
  isFavorite,
  onToggleFavorite,
  onClearRecent,
  shoppingItems,
  onAddCustomShoppingItem,
  onToggleShoppingItem,
  onRemoveShoppingItem,
  onClearCheckedShopping,
  onClearAllShopping,
}: SavedPageProps) {
  const { getRecipeBySlug } = useRecipeData();
  const [tab, setTab] = useState<'favorites' | 'recent' | 'shopping'>('favorites');
  const [newItem, setNewItem] = useState('');

  const favorites = useMemo(
    () => favoriteSlugs.map((s) => getRecipeBySlug(s)).filter((r): r is Recipe => Boolean(r)),
    [favoriteSlugs, getRecipeBySlug]
  );

  const recent = useMemo(
    () => recentSlugs.map((s) => getRecipeBySlug(s)).filter((r): r is Recipe => Boolean(r)),
    [recentSlugs, getRecipeBySlug]
  );

  const groupedByAisle = useMemo(() => {
    const map = new Map<GroceryAisle, ShoppingItem[]>();
    for (const item of shoppingItems) {
      const list = map.get(item.aisle) || [];
      list.push(item);
      map.set(item.aisle, list);
    }
    return AISLE_ORDER.filter((aisle) => (map.get(aisle)?.length || 0) > 0).map((aisle) => ({
      aisle,
      items: map.get(aisle)!,
    }));
  }, [shoppingItems]);

  const checkedCount = shoppingItems.filter((i) => i.checked).length;

  const handleAddCustom = (e: FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    onAddCustomShoppingItem(newItem);
    setNewItem('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-6">
      <SeoHead
        title="Saved Recipes, History & Shopping List"
        description="Access your saved favorite recipes, recently viewed dishes, and aisle-grouped shopping list stored locally on your device — no login required."
      />

      <div className="mb-4">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1E211E]">
          Saved
        </h1>
        <p className="text-sm text-[#5C615C] mt-0.5">
          Stored privately on this device. No account needed.
        </p>
      </div>

      {/* Tab switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="inline-flex flex-wrap items-center p-1 bg-[#EFEAE0] rounded-xl gap-0.5">
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
              tab === 'favorites' ? 'bg-white text-[#1F5E3B] shadow-xs' : 'text-[#5C615C] hover:text-[#1E211E]'
            }`}
          >
            Favorites ({favorites.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('shopping')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
              tab === 'shopping' ? 'bg-white text-[#1F5E3B] shadow-xs' : 'text-[#5C615C] hover:text-[#1E211E]'
            }`}
          >
            Shopping List ({shoppingItems.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('recent')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
              tab === 'recent' ? 'bg-white text-[#1F5E3B] shadow-xs' : 'text-[#5C615C] hover:text-[#1E211E]'
            }`}
          >
            Recent ({recent.length})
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

        {tab === 'shopping' && shoppingItems.length > 0 && (
          <div className="flex items-center gap-2">
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={onClearCheckedShopping}
                className="text-xs font-semibold text-[#1F5E3B] hover:underline px-2 py-1.5 cursor-pointer"
              >
                Clear checked ({checkedCount})
              </button>
            )}
            <button
              type="button"
              onClick={onClearAllShopping}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C615C] hover:text-[#A9411A] px-2 py-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Shopping List Tab */}
      {tab === 'shopping' ? (
        <div className="max-w-2xl">
          <form onSubmit={handleAddCustom} className="flex items-center gap-2 mb-5">
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="Add item (e.g. Fresh cilantro, paneer)"
              aria-label="Add item to shopping list"
              className="flex-1 h-11 px-3.5 rounded-xl bg-white text-sm text-[#1E211E] placeholder:text-[#5C615C]/75 shadow-[0_1px_8px_-3px_rgba(30,33,30,0.08)] focus:outline-none focus:ring-2 focus:ring-[#1F5E3B]"
            />
            <button
              type="submit"
              className="h-11 px-4 rounded-xl bg-[#1F5E3B] hover:bg-[#16462B] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </form>

          {groupedByAisle.length > 0 ? (
            <div className="space-y-4">
              {groupedByAisle.map(({ aisle, items }) => (
                <section
                  key={aisle}
                  className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)]"
                >
                  <div className="px-4 py-2.5 bg-[#F7F4EE]/70 border-b border-[#1E211E]/[0.06] flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-[#1F5E3B] tracking-wide">{aisle}</h2>
                    <span className="text-xs text-[#5C615C] tabular-nums">{items.length}</span>
                  </div>
                  <ul className="divide-y divide-[#1E211E]/[0.06]">
                    {items.map((item) => (
                      <li key={item.id} className="flex items-center gap-2 px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onToggleShoppingItem(item.id)}
                          className="flex-1 flex items-start gap-3 text-left cursor-pointer min-w-0"
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              item.checked
                                ? 'bg-[#1F5E3B] border-[#1F5E3B] text-white'
                                : 'border-[#1E211E]/25 bg-white'
                            }`}
                          >
                            {item.checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                          </span>
                          <span className="min-w-0">
                            <span
                              className={`block text-sm leading-snug ${
                                item.checked ? 'line-through text-[#5C615C]/70' : 'text-[#1E211E]'
                              }`}
                            >
                              {item.amount && (
                                <span className="font-semibold tabular-nums mr-1.5">
                                  {item.amount}
                                </span>
                              )}
                              {item.name}
                            </span>
                            {item.recipeName && (
                              <span className="block text-[11px] text-[#5C615C] mt-0.5 truncate">
                                For {item.recipeName}
                              </span>
                            )}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveShoppingItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#5C615C] hover:text-[#A9411A] hover:bg-[#F7F4EE] shrink-0 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 sm:p-10 text-center shadow-[0_2px_14px_-4px_rgba(30,33,30,0.06)]">
              <div className="w-12 h-12 rounded-2xl bg-[#EFEAE0] flex items-center justify-center mx-auto mb-3.5 text-[#1F5E3B]">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <h2 className="font-display text-xl font-semibold text-[#1E211E]">
                Your shopping list is empty
              </h2>
              <p className="text-sm text-[#5C615C] mt-1.5 max-w-sm mx-auto">
                Open any recipe and tap “Add to Shopping List” to automatically group ingredients by
                grocery aisle.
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
      ) : (tab === 'favorites' ? favorites : recent).length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {(tab === 'favorites' ? favorites : recent).map((recipe) => (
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
