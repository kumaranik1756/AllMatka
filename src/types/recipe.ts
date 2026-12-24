export type DietType = 'vegetarian' | 'non-vegetarian';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Advanced';
export type MealCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks' | 'Desserts';

export interface RecipeIngredient {
  name: string;
  quantity: string;
  unit: string;
  raw: string;
}

export interface RecipeImage {
  url: string;
  alt: string;
  credit: string;
  license: string;
  isLocal?: boolean;
}

export interface RecipeSource {
  name: string;
  url: string;
  license: string;
  attribution: string;
}

export interface RecipeNutrition {
  calories: number;
  proteinGrams?: number;
  carbsGrams?: number;
  fatGrams?: number;
  fiberGrams?: number;
  basis?: string;
}

export interface Recipe {
  id: string;
  slug: string;
  name: string;
  description: string;
  cuisine: string;
  isIndian: boolean;
  category: MealCategory;
  diet: DietType;
  prepMinutes: number;
  cookMinutes: number;
  totalMinutes: number;
  servings: number;
  difficulty: DifficultyLevel;
  featured?: boolean;
  popular?: boolean;
  recentlyAdded?: boolean;
  ingredients: RecipeIngredient[];
  instructions: string[];
  allergens: string[];
  nutrition: RecipeNutrition | null;
  image: RecipeImage;
  source: RecipeSource;
}

export interface CategoryMeta {
  slug: string;
  name: string;
  description?: string;
  count: number;
  coverImage?: string;
}

export interface CategoriesData {
  totalRecipes: number;
  verifiedWithImages: number;
  files: {
    indian: number;
    vegetarian: number;
    nonVegetarian: number;
    international: number;
  };
  mealCategories: CategoryMeta[];
  diets: CategoryMeta[];
  cuisines: CategoryMeta[];
  heroBanner: string;
  sources: {
    name: string;
    url: string;
    license: string;
  }[];
}
