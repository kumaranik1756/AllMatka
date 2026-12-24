import { useEffect, useRef, useState } from 'react';
import { Bell, Pause, Play, Plus, RotateCcw, Timer } from 'lucide-react';

interface CookingTimerProps {
  defaultMinutes: number;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.22);
      osc.stop(ctx.currentTime + i * 0.22 + 0.55);
    });
  } catch {
    // Ignore audio errors if blocked
  }
}

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CookingTimer({ defaultMinutes }: CookingTimerProps) {
  const initialMins = Math.max(1, Math.min(180, defaultMinutes || 15));
  const [secondsLeft, setSecondsLeft] = useState(initialMins * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [selectedMins, setSelectedMins] = useState(initialMins);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    setSelectedMins(initialMins);
    setSecondsLeft(initialMins * 60);
    setRunning(false);
    setDone(false);
  }, [initialMins]);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setDone(true);
          playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [running]);

  const setPreset = (mins: number) => {
    setSelectedMins(mins);
    setSecondsLeft(mins * 60);
    setRunning(false);
    setDone(false);
  };

  const presets = Array.from(new Set([5, 10, 15, initialMins, 30])).sort((a, b) => a - b).slice(0, 5);
  const progress = selectedMins > 0 ? 1 - secondsLeft / (selectedMins * 60) : 0;

  return (
    <div className="bg-[#EFEAE0]/75 rounded-2xl p-4 sm:p-5 no-print">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1E211E]">
          <Timer className="w-4 h-4 text-[#1F5E3B]" strokeWidth={2} />
          <span>Cooking Timer</span>
        </div>
        {done && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#A9411A]">
            <Bell className="w-3.5 h-3.5" />
            Time is up
          </span>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-4 mb-3">
        <div className="font-display text-4xl font-semibold tracking-tight text-[#1E211E] tabular-nums">
          {formatClock(secondsLeft)}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(selectedMins * 60);
              setDone(false);
              setRunning((r) => !r);
            }}
            className="h-10 px-4 rounded-xl bg-[#1F5E3B] hover:bg-[#16462B] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => {
              setDone(false);
              setSecondsLeft((s) => s + 60);
            }}
            aria-label="Add 1 minute"
            className="h-10 px-2.5 rounded-xl bg-white hover:bg-[#F7F4EE] text-[#1E211E] text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            1m
          </button>
          <button
            type="button"
            onClick={() => setPreset(selectedMins)}
            aria-label="Reset timer"
            className="w-10 h-10 rounded-xl bg-white hover:bg-[#F7F4EE] text-[#5C615C] hover:text-[#1E211E] flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="h-1.5 bg-white/80 rounded-full overflow-hidden mb-3.5">
        <div
          className={`h-full transition-all duration-300 ${done ? 'bg-[#A9411A]' : 'bg-[#1F5E3B]'}`}
          style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {presets.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setPreset(m)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors tabular-nums cursor-pointer ${
              selectedMins === m && !running
                ? 'bg-[#1E211E] text-white'
                : 'bg-white text-[#5C615C] hover:text-[#1E211E]'
            }`}
          >
            {m} min
          </button>
        ))}
      </div>
    </div>
  );
}
