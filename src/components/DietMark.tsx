import type { DietType } from '../types/recipe';

interface DietMarkProps {
  diet: DietType;
  showLabel?: boolean;
  className?: string;
}

export function DietMark({ diet, showLabel = false, className = '' }: DietMarkProps) {
  const isVeg = diet === 'vegetarian';
  return (
    <span
      className={`inline-flex items-center gap-1.5 shrink-0 ${className}`}
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span
        className={`w-3.5 h-3.5 rounded-[3px] border-[1.5px] flex items-center justify-center bg-white ${
          isVeg ? 'border-[#1F5E3B]' : 'border-[#A9411A]'
        }`}
      >
        {isVeg ? (
          <span className="w-1.5 h-1.5 rounded-full bg-[#1F5E3B]" />
        ) : (
          <span
            className="w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[6px] border-b-[#A9411A]"
          />
        )}
      </span>
      {showLabel && (
        <span className={`text-xs font-medium ${isVeg ? 'text-[#1F5E3B]' : 'text-[#A9411A]'}`}>
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  );
}
