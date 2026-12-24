import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Recipe } from '../types/recipe';
import { RecipeCard } from './RecipeCard';

interface RecipeCarouselProps {
  title: string;
  subtitle?: string;
  recipes: Recipe[];
  seeAllTo: string;
  isFavorite: (slug: string) => boolean;
  onToggleFavorite: (slug: string) => void;
  compact?: boolean;
  priorityFirst?: boolean;
  headingAs?: 'h1' | 'h2';
  /** When true, keeps single-card snap carousel on all screen sizes (e.g. Featured showcase) */
  alwaysSingle?: boolean;
  /** Tighten top spacing when placed directly beneath the Categories dropdown */
  compactTop?: boolean;
}

export function RecipeCarousel({
  title,
  subtitle,
  recipes,
  seeAllTo,
  isFavorite,
  onToggleFavorite,
  compact = false,
  priorityFirst = false,
  headingAs = 'h2',
  alwaysSingle = false,
  compactTop = false,
}: RecipeCarouselProps) {
  const slides = recipes.slice(0, alwaysSingle ? 6 : 8);
  const railRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = useCallback(() => {
    const el = railRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    setActiveIndex(Math.max(0, Math.min(slides.length - 1, nextIdx)));
  }, [slides.length]);

  useEffect(() => {
    setActiveIndex(0);
    if (railRef.current) railRef.current.scrollLeft = 0;
  }, [title]);

  const scrollToSlide = (idx: number) => {
    const el = railRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    setActiveIndex(clamped);
  };

  if (!slides.length) return null;

  const HeadingTag = headingAs;

  return (
    <section
      className={`w-full max-w-full overflow-x-clip ${
        compactTop ? 'pt-0 pb-4 sm:pb-6' : 'py-4 sm:py-6'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-end justify-between gap-4 mb-3">
        <div className="min-w-0">
          <HeadingTag
            className={`font-display font-semibold tracking-tight text-[#1E211E] leading-tight ${
              headingAs === 'h1' ? 'text-2xl sm:text-[28px]' : 'text-[21px] sm:text-2xl'
            }`}
          >
            {title}
          </HeadingTag>
          {subtitle && (
            <p className="text-xs sm:text-[13px] text-[#5C615C] mt-0.5 truncate">{subtitle}</p>
          )}
        </div>

        <Link
          to={seeAllTo}
          className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#1F5E3B] hover:text-[#16462B] shrink-0 py-1.5 min-h-[36px] whitespace-nowrap transition-colors"
        >
          See all
          <ChevronRight className="w-4 h-4" strokeWidth={2.2} />
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Single-recipe-at-a-time horizontal snap carousel (zero peeking next card) */}
        <div className={alwaysSingle ? 'relative' : 'relative lg:hidden'}>
          <div
            ref={railRef}
            onScroll={handleScroll}
            style={{ scrollSnapType: 'x mandatory' }}
            className="flex w-full overflow-x-auto no-scrollbar rounded-2xl scroll-smooth"
          >
            {slides.map((recipe, idx) => (
              <div
                key={recipe.id}
                style={{ scrollSnapAlign: 'start', scrollSnapStop: 'always' }}
                className="w-full shrink-0 snap-start"
              >
                <RecipeCard
                  recipe={recipe}
                  isFavorite={isFavorite(recipe.slug)}
                  onToggleFavorite={onToggleFavorite}
                  compact={compact && !alwaysSingle}
                  priority={priorityFirst && idx === 0}
                />
              </div>
            ))}
          </div>

          {/* Subtle Prev / Next arrows + dot indicators */}
          {slides.length > 1 && (
            <div className="flex items-center justify-between mt-3">
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label={`Previous ${title} recipe`}
                className="w-9 h-9 rounded-full bg-white shadow-[0_1px_6px_-2px_rgba(30,33,30,0.12)] flex items-center justify-center text-[#1E211E] hover:bg-[#E8F1EB] hover:text-[#1F5E3B] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2.2} />
              </button>

              <div className="flex items-center gap-1.5" aria-label="Slide indicators">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`Go to ${s.name}`}
                    aria-current={idx === activeIndex ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      idx === activeIndex ? 'w-5 bg-[#1F5E3B]' : 'w-1.5 bg-[#1E211E]/20 hover:bg-[#1E211E]/40'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                disabled={activeIndex === slides.length - 1}
                aria-label={`Next ${title} recipe`}
                className="w-9 h-9 rounded-full bg-white shadow-[0_1px_6px_-2px_rgba(30,33,30,0.12)] flex items-center justify-center text-[#1E211E] hover:bg-[#E8F1EB] hover:text-[#1F5E3B] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={2.2} />
              </button>
            </div>
          )}
        </div>

        {/* Clean 4-column grid on desktop for secondary sections */}
        {!alwaysSingle && (
          <div className="hidden lg:grid lg:grid-cols-4 gap-4">
            {slides.slice(0, 4).map((recipe, idx) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={isFavorite(recipe.slug)}
                onToggleFavorite={onToggleFavorite}
                compact={compact}
                priority={priorityFirst && idx < 4}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
