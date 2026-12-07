import React, { useMemo, useState } from 'react';
import { Clock, Lock, Moon, Sparkles } from 'lucide-react';
import { BRAND_IMAGES } from '../../data/brandAssets';
import { formatDurationCompact, generateParentGateChallenge } from '../../utils/parentAnalytics';

interface ScreenTimeOverlayProps {
  mode: 'time-limit' | 'bedtime';
  childName: string;
  todaySecondsSpent: number;
  dailyLimitMinutes: number;
  parentPin?: string;
  onGrantExtraTime: (minutes: number) => void;
  onDismissBedtime: () => void;
  onOpenParentDashboard: () => void;
}

export const ScreenTimeOverlay: React.FC<ScreenTimeOverlayProps> = ({
  mode,
  childName,
  todaySecondsSpent,
  dailyLimitMinutes,
  parentPin,
  onGrantExtraTime,
  onDismissBedtime,
  onOpenParentDashboard,
}) => {
  const [showParentUnlock, setShowParentUnlock] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const challenge = useMemo(() => generateParentGateChallenge(), []);

  const hasCustomPin = Boolean(parentPin && parentPin.length === 4);

  const handleParentOverride = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = hasCustomPin ? parentPin! : challenge.answer;
    if (inputValue.trim() !== expected) {
      setErrorMsg(
        hasCustomPin
          ? 'Incorrect 4-digit Parent PIN. Please try again.'
          : 'Please check your answer and try again.'
      );
      return;
    }
    setErrorMsg('');
    setInputValue('');
    if (mode === 'time-limit') {
      onGrantExtraTime(15);
    } else {
      onDismissBedtime();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="break-overlay-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl text-center">
        <div className="mx-auto h-24 w-24 overflow-hidden rounded-3xl border-2 border-amber-200 bg-amber-50 shadow-sm">
          <img
            src={BRAND_IMAGES.appIcon}
            alt="Tigo the Tiger mascot"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700">
          {mode === 'bedtime' ? (
            <>
              <Moon className="h-3.5 w-3.5" />
              Bedtime Quiet Hours
            </>
          ) : (
            <>
              <Clock className="h-3.5 w-3.5" />
              Daily Learning Goal Complete
            </>
          )}
        </div>

        <h2
          id="break-overlay-title"
          className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-slate-900"
        >
          {mode === 'bedtime'
            ? `Good Night, ${childName}!`
            : `Awesome Job Today, ${childName}!`}
        </h2>

        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          {mode === 'bedtime'
            ? 'Tigo the Tiger is resting for the night so tomorrow’s adventures feel bright and fresh. Time for a bedtime story or sweet dreams!'
            : `You learned for ${formatDurationCompact(todaySecondsSpent)} today (daily goal: ${dailyLimitMinutes}m). Take a happy break—stretch your arms, sip some water, and rest your eyes!`}
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2.5 text-xs font-semibold text-slate-700">
          <div className="rounded-2xl bg-sky-50 border border-sky-100 p-3">
            <span className="block text-lg" aria-hidden="true">💧</span>
            <span className="mt-1 block">Drink Water</span>
          </div>
          <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-3">
            <span className="block text-lg" aria-hidden="true">🤸</span>
            <span className="mt-1 block">Big Stretch</span>
          </div>
          <div className="rounded-2xl bg-amber-50 border border-amber-100 p-3">
            <span className="block text-lg" aria-hidden="true">👀</span>
            <span className="mt-1 block">Rest Eyes</span>
          </div>
        </div>

        {!showParentUnlock ? (
          <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() => setShowParentUnlock(true)}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors"
            >
              <Lock className="h-4 w-4" />
              {mode === 'time-limit' ? 'Parent: Add +15 Min' : 'Parent: Allow Tonight'}
            </button>
            <button
              type="button"
              onClick={onOpenParentDashboard}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Parent Dashboard
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleParentOverride}
            className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left space-y-3"
          >
            <div className="flex items-center justify-between">
              <label
                htmlFor="overlay-parent-check"
                className="text-xs font-bold text-slate-800"
              >
                {hasCustomPin
                  ? 'Enter 4-Digit Parent PIN'
                  : `Grown-Up Check: ${challenge.question}`}
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowParentUnlock(false);
                  setErrorMsg('');
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-700"
              >
                Cancel
              </button>
            </div>

            <div className="flex gap-2">
              <input
                id="overlay-parent-check"
                type={hasCustomPin ? 'password' : 'number'}
                inputMode="numeric"
                maxLength={hasCustomPin ? 4 : 6}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={hasCustomPin ? '••••' : 'Answer'}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {mode === 'time-limit' ? '+15 Min' : 'Unlock'}
              </button>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-semibold text-red-600">
                {errorMsg}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
