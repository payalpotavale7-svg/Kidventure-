import React, { useEffect } from 'react';
import { Sparkles, Star, X } from 'lucide-react';

export interface CelebrationPayload {
  id: number;
  starsAdded: number;
  leveledUp: boolean;
  levelTitle: string;
}

interface CelebrationBannerProps {
  celebration: CelebrationPayload | null;
  onDismiss: () => void;
}

export const CelebrationBanner: React.FC<CelebrationBannerProps> = ({
  celebration,
  onDismiss,
}) => {
  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(onDismiss, 4500);
    return () => window.clearTimeout(timer);
  }, [celebration, onDismiss]);

  if (!celebration) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 z-50 max-w-sm rounded-2xl border-2 border-amber-300 bg-white p-4 shadow-xl flex items-center gap-3"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
        {celebration.leveledUp ? (
          <Sparkles className="h-6 w-6" />
        ) : (
          <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-sm font-extrabold text-slate-900">
          {celebration.leveledUp
            ? `Level Up! ${celebration.levelTitle}`
            : `Yay! +${celebration.starsAdded} Stars Earned!`}
        </p>
        <p className="text-xs text-slate-600">
          {celebration.leveledUp
            ? `+${celebration.starsAdded} Stars · Check your Sticker Book & Certificates!`
            : 'Activity recorded in your 365-day learning journey.'}
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss celebration"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
