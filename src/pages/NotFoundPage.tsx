import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 pt-16 pb-28 text-center">
      <SeoHead
        title="Page Not Found"
        description="This page could not be found on ALL MATKA. Browse our recipes from the home or explore screens."
      />
      <p className="text-sm font-semibold text-[#1F5E3B] tabular-nums">404</p>
      <h1 className="font-display text-3xl font-semibold text-[#1E211E] mt-1">
        Page not found
      </h1>
      <p className="text-sm text-[#5C615C] mt-2 leading-relaxed">
        The link you followed doesn’t lead to a recipe or category. Jump back to the kitchen to keep
        exploring.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link
          to="/"
          className="h-11 px-6 rounded-xl bg-[#1F5E3B] hover:bg-[#16462B] text-white text-sm font-semibold inline-flex items-center transition-colors"
        >
          Go Home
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
