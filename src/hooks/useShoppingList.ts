import { useCallback, useEffect, useState } from 'react';
import { classifyAisle, type GroceryAisle } from '../utils/aisleClassifier';

export interface ShoppingItem {
  id: string;
  name: string;
  amount: string;
  aisle: GroceryAisle;
  recipeName?: string;
  recipeSlug?: string;
  checked: boolean;
}

const SHOPPING_KEY = 'all_matka_shopping_list_v1';

function readItems(): ShoppingItem[] {
  try {
    const raw = window.localStorage.getItem(SHOPPING_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeItems(items: ShoppingItem[]) {
  try {
    window.localStorage.setItem(SHOPPING_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function useShoppingList() {
  const [items, setItems] = useState<ShoppingItem[]>(() =>
    typeof window === 'undefined' ? [] : readItems()
  );

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SHOPPING_KEY) setItems(readItems());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addItems = useCallback(
    (
      entries: { name: string; amount: string; recipeName?: string; recipeSlug?: string }[]
    ): number => {
      let addedCount = 0;
      setItems((prev) => {
        const next = [...prev];
        for (const entry of entries) {
          const cleanName = entry.name.trim();
          if (!cleanName) continue;
          const key = `${cleanName.toLowerCase()}::${(entry.recipeSlug || '').toLowerCase()}`;
          const exists = next.some(
            (x) => `${x.name.toLowerCase()}::${(x.recipeSlug || '').toLowerCase()}` === key
          );
          if (exists) continue;
          addedCount++;
          next.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: cleanName,
            amount: entry.amount.trim(),
            aisle: classifyAisle(cleanName),
            recipeName: entry.recipeName,
            recipeSlug: entry.recipeSlug,
            checked: false,
          });
        }
        writeItems(next);
        return next;
      });
      return addedCount;
    },
    []
  );

  const addCustomItem = useCallback((name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setItems((prev) => {
      const next: ShoppingItem[] = [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: clean,
          amount: '',
          aisle: classifyAisle(clean),
          checked: false,
        },
        ...prev,
      ];
      writeItems(next);
      return next;
    });
  }, []);

  const toggleItem = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item));
      writeItems(next);
      return next;
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      writeItems(next);
      return next;
    });
  }, []);

  const clearChecked = useCallback(() => {
    setItems((prev) => {
      const next = prev.filter((item) => !item.checked);
      writeItems(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
    writeItems([]);
  }, []);

  return {
    items,
    addItems,
    addCustomItem,
    toggleItem,
    removeItem,
    clearChecked,
    clearAll,
  };
}
