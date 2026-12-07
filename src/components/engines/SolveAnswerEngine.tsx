import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { EbookActivity } from '../../types/app';
import { playSoundEffect } from '../../utils/audioEngine';

interface SolveAnswerEngineProps {
  activity: EbookActivity;
  soundEffects?: boolean;
  voiceVolume?: number;
  onComplete: (correct: boolean) => void;
}

export const SolveAnswerEngine: React.FC<SolveAnswerEngineProps> = ({
  activity,
  soundEffects = true,
  voiceVolume = 85,
  onComplete,
}) => {
  const [mode, setMode] = useState<'mcq' | 'true-false' | 'fill-blank'>('mcq');

  // MCQ state
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  // True/False state
  const [tfChoice, setTfChoice] = useState<boolean | null>(null);

  // Fill in the blank / Tap-to-place word completion state
  const targetWord =
    activity.keywords.find((k) => k.length >= 3 && /^[a-zA-Z]+$/.test(k))?.toUpperCase() ??
    activity.monthName.toUpperCase();
  const maskedWord =
    targetWord.length >= 3
      ? `${targetWord[0]}${'_'.repeat(targetWord.length - 2)}${targetWord[targetWord.length - 1]}`
      : targetWord;
  const wordBank = [targetWord, 'RAINBOW', 'EXPLORE'].filter(
    (v, idx, arr) => arr.indexOf(v) === idx
  );
  const [blankValue, setBlankValue] = useState('');
  const [blankChecked, setBlankChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');

  useEffect(() => {
    setSelectedIndex(null);
    setShowHint(false);
    setTfChoice(null);
    setBlankValue('');
    setBlankChecked('idle');
  }, [activity.id]);

  const isMcqCorrect = selectedIndex === activity.checkIn.correctIndex;

  const handleSelectMcq = (idx: number) => {
    setSelectedIndex(idx);
    if (idx === activity.checkIn.correctIndex) {
      playSoundEffect('correct', soundEffects, voiceVolume);
      onComplete(true);
    } else {
      playSoundEffect('wrong', soundEffects, voiceVolume);
    }
  };

  const handleBlankSubmit = (candidate?: string) => {
    const val = (candidate ?? blankValue).trim().toUpperCase();
    setBlankValue(val);
    if (val === targetWord) {
      setBlankChecked('correct');
      playSoundEffect('correct', soundEffects, voiceVolume);
      onComplete(true);
    } else {
      setBlankChecked('wrong');
      playSoundEffect('wrong', soundEffects, voiceVolume);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-slate-100 p-1" role="tablist">
          {(
            [
              { id: 'mcq', label: 'Multiple Choice' },
              { id: 'true-false', label: 'True or False' },
              { id: 'fill-blank', label: 'Fill in the Blank' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => setMode(tab.id)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                mode === tab.id ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 text-xs font-bold text-amber-800 hover:bg-amber-100"
        >
          <Lightbulb className="h-3.5 w-3.5" />
          {showHint ? 'Hide Hint' : 'Show Hint'}
        </button>
      </div>

      {showHint && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          Hint: {activity.checkIn.hint}
        </div>
      )}

      {/* 1. MULTIPLE CHOICE */}
      {mode === 'mcq' && (
        <div className="space-y-3">
          <p className="font-display text-base sm:text-lg font-extrabold text-slate-900">
            {activity.checkIn.prompt}
          </p>
          <div className="grid sm:grid-cols-3 gap-2.5">
            {activity.checkIn.options.map((opt, idx) => {
              const isSelected = selectedIndex === idx;
              const isRight = idx === activity.checkIn.correctIndex;
              const style =
                selectedIndex === null
                  ? 'border-slate-200 bg-white text-slate-800 hover:border-blue-500'
                  : isSelected && isRight
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : isSelected && !isRight
                      ? 'border-amber-500 bg-amber-50 text-amber-900'
                      : 'border-slate-200 bg-slate-50 text-slate-500';
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectMcq(idx)}
                  className={`min-h-[54px] rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedIndex !== null && (
            <div
              className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                isMcqCorrect
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <div className="space-y-1 text-sm">
                <p className="font-bold inline-flex items-center gap-1.5">
                  {isMcqCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Great job! You solved it (+3 Stars earned!)
                    </>
                  ) : (
                    <>
                      <HelpCircle className="h-4 w-4 text-amber-600" />
                      Not quite yet — try another answer!
                    </>
                  )}
                </p>
                {isMcqCorrect && <p className="text-emerald-800">{activity.checkIn.explanation}</p>}
              </div>

              {!isMcqCorrect && (
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold text-slate-800 border border-slate-200 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Try Again
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. TRUE OR FALSE */}
      {mode === 'true-false' && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-blue-700">True or False Explorer Check</p>
          <p className="font-display text-base font-extrabold text-slate-900">
            &ldquo;Today&apos;s activity ({activity.title}) helps build:{' '}
            {activity.learningObjectives[0]}&rdquo;
          </p>
          <div className="flex gap-3">
            {[
              { val: true, label: 'True ✓' },
              { val: false, label: 'False ✗' },
            ].map((btn) => (
              <button
                key={String(btn.val)}
                type="button"
                onClick={() => {
                  setTfChoice(btn.val);
                  if (btn.val) onComplete(true);
                }}
                className={`min-h-[48px] flex-1 rounded-2xl border-2 font-display text-base font-extrabold transition-all ${
                  tfChoice === btn.val
                    ? btn.val
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-amber-500 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-blue-500'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          {tfChoice !== null && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
              <span className={tfChoice ? 'text-emerald-700' : 'text-amber-800'}>
                {tfChoice
                  ? `That's TRUE! ${activity.checkIn.explanation}`
                  : 'Actually, that statement is True! Tap Try Again to lock in your answer.'}
              </span>
              {!tfChoice && (
                <button
                  type="button"
                  onClick={() => setTfChoice(null)}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Try Again
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. FILL IN THE BLANK + TAP-TO-PLACE BANK */}
      {mode === 'fill-blank' && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-purple-700 inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Word Completion &amp; Tap-to-Place
          </p>
          <p className="text-sm text-slate-700">
            Complete today&apos;s magic topic word:{' '}
            <span className="font-mono text-lg font-extrabold tracking-widest text-blue-700">
              {maskedWord}
            </span>
          </p>

          <div className="flex flex-wrap gap-2">
            {wordBank.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => handleBlankSubmit(word)}
                className="min-h-[40px] rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 text-xs font-extrabold text-blue-800 hover:bg-blue-100"
              >
                {word}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleBlankSubmit();
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              value={blankValue}
              onChange={(e) => {
                setBlankValue(e.target.value);
                setBlankChecked('idle');
              }}
              placeholder="Type or tap a word above..."
              aria-label="Fill in the blank word"
              className="min-h-[44px] flex-1 min-w-[180px] rounded-xl border border-slate-300 px-3.5 text-sm font-bold uppercase text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700"
            >
              Check Word
            </button>
          </form>

          {blankChecked === 'correct' && (
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Fantastic! The completed word is {targetWord} (+3 Stars!)
            </p>
          )}
          {blankChecked === 'wrong' && (
            <div className="flex items-center justify-between gap-2 text-sm font-semibold text-amber-800">
              <span>Almost! Check the first and last letters ({maskedWord}) and try again.</span>
              <button
                type="button"
                onClick={() => {
                  setBlankValue('');
                  setBlankChecked('idle');
                }}
                className="text-xs font-bold text-blue-700 underline"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
