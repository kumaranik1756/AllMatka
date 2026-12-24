import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatMinutes } from '../data/recipes';
import type { Recipe } from '../types/recipe';
import { DietMark } from './DietMark';
import { RecipeImage } from './RecipeImage';

interface RecipeCardProps {
  recipe: Recipe;
  isFavorite: boolean;
  onToggleFavorite: (slug: string) => void;
  compact?: boolean;
  priority?: boolean;
}

export function RecipeCard({
  recipe,
  isFavorite,
  onToggleFavorite,
  compact = false,
  priority = false,
}: RecipeCardProps) {
  return (
    <article className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-[0_2px_14px_-4px_rgba(30,33,30,0.07)] hover:shadow-[0_14px_34px_-10px_rgba(30,33,30,0.18)] transform-gpu transition-[transform,box-shadow] duration-250 ease-out hover:-translate-y-0.5 hover:scale-[1.015] h-full motion-reduce:transform-none motion-reduce:transition-shadow">
      <div className="relative overflow-hidden">
        <Link
          to={`/recipes/${recipe.slug}`}
          className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5E3B] focus-visible:ring-inset"
          aria-label={`View recipe for ${recipe.name}`}
        >
          <div className="transform-gpu transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transform-none">
            <RecipeImage
              src={recipe.image.url}
              alt={recipe.image.alt || recipe.name}
              aspectClassName={compact ? 'aspect-[4/3]' : 'aspect-[4/3]'}
              priority={priority}
              className="w-full"
            />
          </div>
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-200 pointer-events-none" />
        </Link>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite(recipe.slug);
          }}
          aria-label={isFavorite ? `Remove ${recipe.name} from saved` : `Save ${recipe.name}`}
          aria-pressed={isFavorite}
          className="absolute top-2.5 right-2.5 w-10 h-10 rounded-full bg-white/92 backdrop-blur-sm shadow-sm flex items-center justify-center text-[#1E211E] hover:bg-white active:scale-95 transition-all cursor-pointer"
        >
          <Heart
            className={`w-[18px] h-[18px] transition-colors ${
              isFavorite ? 'fill-[#A9411A] text-[#A9411A]' : 'text-[#1E211E]'
            }`}
            strokeWidth={1.8}
          />
        </button>
      </div>

      <Link
        to={`/recipes/${recipe.slug}`}
        className="flex flex-col flex-1 p-3.5 sm:p-4 focus:outline-none"
      >
        <div className="flex items-center gap-2 text-xs text-[#5C615C] mb-1.5 min-w-0">
          <DietMark diet={recipe.diet} />
          <span className="truncate">{recipe.cuisine}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0 tabular-nums">{formatMinutes(recipe.totalMinutes)}</span>
        </div>

        <h3
          className={`font-display font-semibold text-[#1E211E] leading-snug group-hover:text-[#1F5E3B] transition-colors ${
            compact ? 'text-[15px] line-clamp-2' : 'text-[17px] line-clamp-2'
          }`}
        >
          {recipe.name}
        </h3>

        {!compact && (
          <p className="text-[13px] text-[#5C615C] leading-relaxed mt-1.5 line-clamp-2">
            {recipe.description}
          </p>
        )}

        <div className="mt-auto pt-2.5 flex items-center gap-2 text-xs text-[#5C615C]">
          <span>{recipe.category}</span>
          <span aria-hidden="true">·</span>
          <span>{recipe.difficulty}</span>
        </div>
      </Link>
    </article>
  );
}
