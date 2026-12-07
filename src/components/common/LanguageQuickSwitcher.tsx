import React, { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../data/phase1Structure';

interface LanguageQuickSwitcherProps {
  currentLanguage: string;
  onSelectLanguage: (code: string) => void;
}

export const LanguageQuickSwitcher: React.FC<LanguageQuickSwitcherProps> = ({
  currentLanguage,
  onSelectLanguage,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) ?? SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Change app language (current: ${activeLang.label})`}
        className="inline-flex h-10 md:h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 md:px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
      >
        <Globe className="h-4 w-4 text-blue-600 shrink-0" />
        <span className="hidden sm:inline">{activeLang.nativeLabel}</span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choose Language"
          className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-50 grid grid-cols-1 gap-0.5 max-h-80 overflow-y-auto"
        >
          {SUPPORTED_LANGUAGES.map((lang) => {
            const selected = lang.code === currentLanguage;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onSelectLanguage(lang.code);
                  setOpen(false);
                }}
                className={`flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 py-1.5 text-left transition-colors ${
                  selected
                    ? 'bg-blue-50 text-blue-800 font-bold'
                    : 'text-slate-700 hover:bg-slate-50 font-medium'
                }`}
              >
                <span className="text-xs">
                  <strong className="font-bold">{lang.nativeLabel}</strong>{' '}
                  <span className="text-slate-500">· {lang.label}</span>
                </span>
                {selected && <Check className="h-4 w-4 text-blue-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
