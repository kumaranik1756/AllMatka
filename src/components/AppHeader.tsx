import { ArrowLeft, Heart, Search } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { APP_LOGO_PATH } from '../data/recipes';

interface AppHeaderProps {
  savedCount: number;
}

export function AppHeader({ savedCount }: AppHeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isTopLevel = ['/', '/search', '/saved', '/profile', '/policy'].includes(location.pathname);

  return (
    <header
      className="shrink-0 z-30 bg-[#F7F4EE]/95 backdrop-blur-md border-b border-[#1E211E]/[0.07] no-print safe-area-top"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="max-w-6xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {!isTopLevel && (
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-[#1E211E] hover:bg-[#EFEAE0] transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={1.9} />
            </button>
          )}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5E3B] rounded-lg"
            aria-label="ALL MATKA home"
          >
            <span className="w-8 h-8 shrink-0 flex items-center justify-center">
              <img
                src={APP_LOGO_PATH}
                alt="ALL MATKA logo"
                className="w-full h-full object-contain bg-transparent mix-blend-multiply"
              />
            </span>
            <span className="font-display text-[19px] font-semibold tracking-tight text-[#1E211E] whitespace-nowrap">
              ALL MATKA
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Link
            to="/search"
            aria-label="Search recipes"
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              location.pathname === '/search'
                ? 'bg-[#E8F1EB] text-[#1F5E3B]'
                : 'text-[#1E211E] hover:bg-[#EFEAE0]'
            }`}
          >
            <Search className="w-[19px] h-[19px]" strokeWidth={1.9} />
          </Link>
          <Link
            to="/saved"
            aria-label={`Saved recipes (${savedCount})`}
            className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              location.pathname === '/saved'
                ? 'bg-[#E8F1EB] text-[#1F5E3B]'
                : 'text-[#1E211E] hover:bg-[#EFEAE0]'
            }`}
          >
            <Heart
              className={`w-[19px] h-[19px] ${savedCount > 0 ? 'text-[#1F5E3B]' : ''}`}
              strokeWidth={1.9}
            />
            {savedCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#1F5E3B] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums leading-none">
                {savedCount > 99 ? '99+' : savedCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
