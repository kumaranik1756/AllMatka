import { useEffect, useState } from 'react';
import { APP_LOGO_PATH } from '../data/recipes';

/**
 * Splash screen hold duration in milliseconds.
 * Strictly clamped between 5000 (5s) and 10000 (10s). Default: 8000 (8s).
 */
export const SPLASH_DURATION_MS = 8000;

interface SplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

export function SplashScreen({ onComplete, durationMs = SPLASH_DURATION_MS }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const holdMs = Math.min(10000, Math.max(5000, durationMs));
    const fadeMs = 420;

    const fadeTimer = window.setTimeout(() => setExiting(true), holdMs);
    const doneTimer = window.setTimeout(onComplete, holdMs + fadeMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete, durationMs]);

  return (
    <div
      className={`fixed inset-0 z-[9999] w-screen h-[100dvh] flex items-center justify-center bg-[#F7F4EE] select-none transition-opacity duration-[420ms] ease-out overflow-hidden ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-label="Loading ALL MATKA"
    >
      <div className="flex items-center justify-center animate-splash-rise px-8">
        <img
          src={APP_LOGO_PATH}
          alt="ALL MATKA"
          className="w-44 h-44 sm:w-52 sm:h-52 object-contain bg-transparent mix-blend-multiply"
        />
      </div>

      <p className="absolute bottom-8 sm:bottom-10 inset-x-0 text-center text-xs sm:text-[13px] font-medium tracking-wide text-[#5C615C] pb-[env(safe-area-inset-bottom)]">
        Powered by ALL MATKA
      </p>
    </div>
  );
}
