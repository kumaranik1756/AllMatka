import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  List,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import type { Recipe } from '../types/recipe';
import { extractStepMinutes } from '../utils/aisleClassifier';
import { scaleQuantity } from '../utils/scaling';

interface CookModeModalProps {
  recipe: Recipe;
  servings: number;
  onClose: () => void;
}

type WakeLockSentinelLike = {
  release: () => Promise<void>;
  released?: boolean;
};

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CookModeModal({ recipe, servings, onClose }: CookModeModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const [wakeActive, setWakeActive] = useState(false);

  // Embedded step timer
  const [timerSeconds, setTimerSeconds] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const wakeRef = useRef<WakeLockSentinelLike | null>(null);

  const steps = recipe.instructions;
  const currentStep = steps[stepIdx] || '';
  const detectedMins = extractStepMinutes(currentStep);
  const factor = servings / (recipe.servings || 4);

  // Acquire Screen Wake Lock while Cook Mode is open
  useEffect(() => {
    let active = true;

    const acquire = async () => {
      try {
        const nav = navigator as unknown as {
          wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
        };
        if (!nav.wakeLock) return;
        const sentinel = await nav.wakeLock.request('screen');
        if (!active) {
          await sentinel.release();
          return;
        }
        wakeRef.current = sentinel;
        setWakeActive(true);
      } catch {
        setWakeActive(false);
      }
    };

    acquire();

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && active) {
        acquire();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisibility);
      wakeRef.current?.release().catch(() => {});
      wakeRef.current = null;
    };
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setStepIdx((i) => Math.min(steps.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setStepIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, steps.length]);

  // Step timer tick
  useEffect(() => {
    if (!timerRunning || timerSeconds === null) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev === null || prev <= 1) {
          setTimerRunning(false);
          try {
            const AudioCtx =
              window.AudioContext ||
              (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (AudioCtx) {
              const ctx = new AudioCtx();
              [523.25, 659.25, 783.99].forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.frequency.value = freq;
                gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.22);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.45);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(ctx.currentTime + i * 0.22);
                osc.stop(ctx.currentTime + i * 0.22 + 0.5);
              });
            }
          } catch {
            // Ignore audio restrictions
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSeconds]);

  const progress = steps.length > 0 ? ((stepIdx + 1) / steps.length) * 100 : 0;

  return (
    <div
      className="fixed inset-0 z-[9990] bg-[#F7F4EE] text-[#1E211E] flex flex-col h-[100dvh] w-full max-w-full overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`Cook Mode: ${recipe.name}`}
    >
      {/* Top Bar */}
      <div
        className="shrink-0 border-b border-[#1E211E]/[0.08] bg-[#F7F4EE]"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="h-14 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="min-w-0">
          <div className="text-xs font-semibold text-[#1F5E3B] truncate flex items-center gap-1.5">
            <span>Cook Mode</span>
            {wakeActive && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#5C615C]">
                  <Sun className="w-3 h-3 text-[#1F5E3B]" /> Screen on
                </span>
              </>
            )}
          </div>
          <h2 className="font-display text-base font-semibold truncate leading-tight">
            {recipe.name}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowIngredients((v) => !v)}
            className={`h-9 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              showIngredients
                ? 'bg-[#1F5E3B] text-white'
                : 'bg-white text-[#1E211E] shadow-xs hover:bg-[#EFEAE0]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Ingredients
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Exit Cook Mode"
            className="w-9 h-9 rounded-full bg-white hover:bg-[#EFEAE0] flex items-center justify-center text-[#1E211E] shadow-xs cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2.2} />
          </button>
        </div>
        </div>
      </div>

      {/* Progress Line */}
      <div className="shrink-0 h-1 bg-[#EFEAE0] w-full">
        <div
          className="h-full bg-[#1F5E3B] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Main Step Body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-8 py-6 flex flex-col justify-center max-w-2xl mx-auto w-full">
        {showIngredients ? (
          <div className="bg-white rounded-2xl p-5 shadow-[0_4px_20px_-8px_rgba(30,33,30,0.1)] my-auto">
            <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#1E211E]/[0.07]">
              <h3 className="font-display text-lg font-semibold">
                Ingredients ({servings} servings)
              </h3>
              <button
                type="button"
                onClick={() => setShowIngredients(false)}
                className="text-xs font-semibold text-[#1F5E3B] cursor-pointer"
              >
                Back to step
              </button>
            </div>
            <ul className="divide-y divide-[#1E211E]/[0.06] max-h-[60vh] overflow-y-auto">
              {recipe.ingredients.map((ing, i) => {
                const qty = scaleQuantity(ing.quantity, factor);
                const amount = [qty, ing.unit].filter(Boolean).join(' ');
                return (
                  <li key={`${ing.name}-${i}`} className="py-2.5 text-sm leading-snug">
                    {amount && <span className="font-semibold tabular-nums mr-1.5">{amount}</span>}
                    <span>{ing.name}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="my-auto">
            <p className="text-xs font-semibold text-[#5C615C] tabular-nums mb-3">
              Step {stepIdx + 1} of {steps.length}
            </p>
            <p className="font-display text-[22px] sm:text-[28px] leading-[1.4] text-[#1E211E] font-medium">
              {currentStep}
            </p>

            {/* Smart Step Timer Control */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {timerSeconds === null ? (
                detectedMins && (
                  <button
                    type="button"
                    onClick={() => {
                      setTimerSeconds(detectedMins * 60);
                      setTimerRunning(true);
                    }}
                    className="h-10 px-4 rounded-xl bg-[#E8F1EB] hover:bg-[#1F5E3B] text-[#1F5E3B] hover:text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer tabular-nums"
                  >
                    <Timer className="w-4 h-4" />
                    Start {detectedMins} min timer
                  </button>
                )
              ) : (
                <div className="inline-flex items-center gap-2 bg-white rounded-xl px-3.5 py-2 shadow-xs">
                  <Timer className="w-4 h-4 text-[#1F5E3B]" />
                  <span
                    className={`font-display text-lg font-semibold tabular-nums ${
                      timerSeconds === 0 ? 'text-[#A9411A]' : 'text-[#1E211E]'
                    }`}
                  >
                    {timerSeconds === 0 ? 'Done!' : formatClock(timerSeconds)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (timerSeconds === 0 && detectedMins) {
                        setTimerSeconds(detectedMins * 60);
                        setTimerRunning(true);
                      } else {
                        setTimerRunning((r) => !r);
                      }
                    }}
                    aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                    className="w-8 h-8 rounded-lg bg-[#1F5E3B] text-white flex items-center justify-center cursor-pointer"
                  >
                    {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerSeconds(null);
                    }}
                    aria-label="Clear timer"
                    className="w-8 h-8 rounded-lg bg-[#EFEAE0] text-[#5C615C] flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Step Navigation Controls */}
      <div className="shrink-0 px-4 sm:px-6 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] border-t border-[#1E211E]/[0.08] bg-white">
        <div className="max-w-2xl mx-auto grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => {
              setShowIngredients(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            className="h-12 rounded-xl bg-[#EFEAE0] text-[#1E211E] text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer transition-opacity"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={2.2} />
            Previous
          </button>

          {stepIdx < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setShowIngredients(false);
                setStepIdx((i) => Math.min(steps.length - 1, i + 1));
              }}
              className="h-12 rounded-xl bg-[#1F5E3B] hover:bg-[#16462B] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              Next Step
              <ChevronRight className="w-4 h-4" strokeWidth={2.2} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="h-12 rounded-xl bg-[#1F5E3B] hover:bg-[#16462B] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              Finish Cooking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
