import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export interface CategoryOption {
  key: string;
  label: string;
  count: number;
  to: string;
}

interface CategoryDropdownProps {
  options: CategoryOption[];
}

export function CategoryDropdown({ options }: CategoryDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block w-fit max-w-[240px]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Categories"
        className="matka-cat-trigger bg-white border border-[#1E211E]/12 shadow-[0_1px_4px_-2px_rgba(30,33,30,0.08)] hover:border-[#1F5E3B]/40 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5E3B]"
      >
        <span className="text-[13px] font-semibold leading-[1.2] text-[#1E211E] whitespace-nowrap">
          Categories
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#1F5E3B] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          strokeWidth={2.2}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Navigate to category screen"
          className="absolute left-0 top-[calc(100%+4px)] z-30 min-w-[210px] max-w-[240px] bg-white rounded-[10px] py-1 shadow-[0_12px_28px_-8px_rgba(30,33,30,0.2)] border border-[#1E211E]/[0.08] max-h-[55vh] overflow-y-auto animate-sheet-up"
        >
          {options.map((option) => {
            const active = pathname === option.to;
            return (
              <li key={option.key} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate(option.to);
                  }}
                  className={`w-full px-3 py-1.5 flex items-center justify-between gap-2 text-[13px] leading-[1.3] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E8F1EB] text-[#1F5E3B] font-semibold'
                      : 'text-[#1E211E] hover:bg-[#F7F4EE] font-medium'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {active && <Check className="w-3.5 h-3.5 text-[#1F5E3B] shrink-0" strokeWidth={2.4} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
