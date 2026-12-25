import { Compass, Heart, Home, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { isNativeApp } from '../utils/platform';

const TABS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/search', label: 'Explore', icon: Compass },
  { to: '/saved', label: 'Saved', icon: Heart },
  { to: '/profile', label: 'Profile', icon: User },
];

export function BottomNav() {
  const { pathname } = useLocation();

  if (!isNativeApp()) {
    return null;
  }

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    if (to === '/profile') {
      return [
        '/profile',
        '/policy',
        '/about',
        '/contact',
        '/privacy-policy',
        '/terms',
        '/disclaimer',
      ].includes(pathname);
    }
    if (to === '/search') {
      return (
        pathname === '/search' ||
        pathname === '/recipes' ||
        pathname.startsWith('/categories') ||
        ['/vegetarian', '/non-vegetarian', '/indian', '/international', '/popular', '/latest'].includes(
          pathname
        )
      );
    }
    return pathname === to;
  };

  return (
    <nav
      aria-label="Primary navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
      className="shrink-0 bg-white/95 backdrop-blur-lg border-t border-[#1E211E]/[0.08] shadow-[0_-6px_24px_-12px_rgba(30,33,30,0.12)] no-print"
    >
      <div className="max-w-lg md:max-w-xl mx-auto grid grid-cols-4 h-16">
        {TABS.map(({ to, label, icon: Icon }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                active ? 'text-[#1F5E3B]' : 'text-[#5C615C] hover:text-[#1E211E]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-0 left-1/2 -translate-x-1/2 h-[2.5px] rounded-b-full transition-all duration-200 ${
                  active ? 'w-10 bg-[#1F5E3B] opacity-100' : 'w-0 bg-transparent opacity-0'
                }`}
              />
              <Icon
                className="w-[21px] h-[21px] transition-transform duration-150"
                strokeWidth={active ? 2.2 : 1.75}
              />
              <span className={`text-[11px] leading-none tracking-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
