import React, { useState } from 'react';
import { Calculator, CheckCircle2, Grid3x3, PenLine, Sparkles, Volume2 } from 'lucide-react';
import { speakText } from '../../utils/speech';
import { MarkingWritingEngine } from './MarkingWritingEngine';

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function numberToWords(n: number): string {
  if (n === 100) return 'One Hundred';
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o === 0 ? TENS[t] : `${TENS[t]}-${ONES[o]}`;
}

type MathOp = 'add' | 'sub' | 'mul' | 'div';

interface MathProblem {
  op: MathOp;
  a: number;
  b: number;
  answer: number;
  symbol: string;
  story: string;
}

const MATH_PROBLEMS: Record<MathOp, MathProblem[]> = {
  add: [
    { op: 'add', a: 4, b: 3, answer: 7, symbol: '+', story: '4 apples + 3 apples' },
    { op: 'add', a: 6, b: 5, answer: 11, symbol: '+', story: '6 stars + 5 stars' },
    { op: 'add', a: 8, b: 4, answer: 12, symbol: '+', story: '8 balloons + 4 balloons' },
  ],
  sub: [
    { op: 'sub', a: 7, b: 2, answer: 5, symbol: '−', story: '7 berries, take away 2' },
    { op: 'sub', a: 9, b: 4, answer: 5, symbol: '−', story: '9 butterflies, 4 fly away' },
    { op: 'sub', a: 10, b: 3, answer: 7, symbol: '−', story: '10 cookies, share 3' },
  ],
  mul: [
    { op: 'mul', a: 3, b: 2, answer: 6, symbol: '×', story: '3 groups of 2 stars' },
    { op: 'mul', a: 4, b: 3, answer: 12, symbol: '×', story: '4 groups of 3 stars' },
    { op: 'mul', a: 2, b: 5, answer: 10, symbol: '×', story: '2 groups of 5 stars' },
  ],
  div: [
    { op: 'div', a: 8, b: 2, answer: 4, symbol: '÷', story: 'Share 8 apples equally among 2 baskets' },
    { op: 'div', a: 12, b: 3, answer: 4, symbol: '÷', story: 'Share 12 stars equally among 3 friends' },
    { op: 'div', a: 10, b: 5, answer: 2, symbol: '÷', story: 'Share 10 blocks equally into 5 trays' },
  ],
};

const COUNTING_ROUNDS = [
  { emoji: '🍎', count: 6, options: [5, 6, 8] },
  { emoji: '🦋', count: 9, options: [7, 9, 10] },
  { emoji: '⭐', count: 12, options: [11, 12, 14] },
];

interface NumbersLabEngineProps {
  initialNumber?: number;
  language: string;
  voiceVolume: number;
  onComplete: () => void;
}

export const NumbersLabEngine: React.FC<NumbersLabEngineProps> = ({
  initialNumber = 1,
  language,
  voiceVolume,
  onComplete,
}) => {
  const safeInit = Math.max(1, Math.min(100, initialNumber));
  const [tab, setTab] = useState<'board' | 'counting' | 'trace' | 'math'>('board');
  const [selectedNum, setSelectedNum] = useState(safeInit);
  const [decadePage, setDecadePage] = useState(Math.floor((safeInit - 1) / 10));

  // Counting game state
  const [countRoundIdx, setCountRoundIdx] = useState(0);
  const [countPick, setCountPick] = useState<number | null>(null);

  // Visual math state
  const [mathOp, setMathOp] = useState<MathOp>('add');
  const [problemIdx, setProblemIdx] = useState(0);
  const [mathInput, setMathInput] = useState('');
  const [mathFeedback, setMathFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const pageStart = decadePage * 10 + 1;
  const pageNumbers = Array.from({ length: 10 }, (_, idx) => pageStart + idx);

  const countRound = COUNTING_ROUNDS[countRoundIdx];
  const problem = MATH_PROBLEMS[mathOp][problemIdx];

  const handleNumberTap = (n: number) => {
    setSelectedNum(n);
    speakText(`${n}. ${numberToWords(n)}`, language, voiceVolume);
  };

  const handleMathCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(mathInput.trim());
    if (numeric === problem.answer) {
      setMathFeedback('correct');
      speakText(`Correct! ${problem.a} ${mathOp === 'add' ? 'plus' : mathOp === 'sub' ? 'minus' : mathOp === 'mul' ? 'times' : 'divided by'} ${problem.b} equals ${problem.answer}!`, language, voiceVolume);
      onComplete();
    } else {
      setMathFeedback('wrong');
    }
  };

  const tensBundles = Math.floor(selectedNum / 10);
  const onesRemainder = selectedNum % 10;

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2" role="tablist">
        {(
          [
            { id: 'board', label: '1–100 Board', icon: Grid3x3 },
            { id: 'counting', label: 'Counting Game', icon: Sparkles },
            { id: 'trace', label: `Trace ${selectedNum}`, icon: PenLine },
            { id: 'math', label: 'Visual Math (+ − × ÷)', icon: Calculator },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 1. 1-100 INTERACTIVE BOARD */}
      {tab === 'board' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: 10 }, (_, d) => {
              const s = d * 10 + 1;
              const e = s + 9;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDecadePage(d)}
                  className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold tabular-nums transition-colors ${
                    decadePage === d
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {s}–{e}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {pageNumbers.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleNumberTap(num)}
                className={`h-12 rounded-xl font-display text-lg font-extrabold tabular-nums transition-all ${
                  selectedNum === num
                    ? 'bg-blue-600 text-white shadow-sm scale-105'
                    : 'border border-slate-200 bg-white text-slate-800 hover:border-blue-400'
                }`}
              >
                {num}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-blue-700">Selected Number</p>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="font-display text-5xl font-extrabold text-slate-900 tabular-nums">
                  {selectedNum}
                </span>
                <span className="font-display text-xl font-bold text-slate-700">
                  {numberToWords(selectedNum)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleNumberTap(selectedNum)}
                className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                <Volume2 className="h-4 w-4" />
                Hear Number
              </button>
            </div>

            <div className="rounded-2xl border border-white bg-white p-4 max-w-sm">
              <p className="text-xs font-bold text-slate-500 mb-2">
                {selectedNum <= 20
                  ? `Count ${selectedNum} stars:`
                  : `${tensBundles} Tens Bundles + ${onesRemainder} Ones:`}
              </p>
              {selectedNum <= 20 ? (
                <div className="flex flex-wrap gap-1 text-xl leading-none">
                  {Array.from({ length: selectedNum }, (_, i) => (
                    <span key={i}>⭐</span>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from({ length: tensBundles }, (_, i) => (
                      <span
                        key={i}
                        className="rounded-md bg-blue-100 px-2 py-1 font-mono text-xs font-bold text-blue-800"
                      >
                        10
                      </span>
                    ))}
                  </div>
                  {onesRemainder > 0 && (
                    <div className="flex flex-wrap gap-1 text-lg">
                      {Array.from({ length: onesRemainder }, (_, i) => (
                        <span key={i}>⭐</span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. COUNTING GAME */}
      {tab === 'counting' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-display text-base font-extrabold text-slate-900">
              Count the pictures carefully! How many do you see?
            </p>
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              Round {countRoundIdx + 1} / {COUNTING_ROUNDS.length}
            </span>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 flex flex-wrap justify-center gap-3 text-4xl">
            {Array.from({ length: countRound.count }, (_, idx) => (
              <span key={idx}>{countRound.emoji}</span>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {countRound.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setCountPick(opt);
                  if (opt === countRound.count) {
                    speakText(`Yes! There are ${opt}!`, language, voiceVolume);
                    onComplete();
                  }
                }}
                className={`h-14 min-w-[78px] rounded-2xl border-2 font-display text-2xl font-extrabold tabular-nums transition-all ${
                  countPick === opt
                    ? opt === countRound.count
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-amber-500 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-blue-500'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {countPick !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p
                className={`text-sm font-semibold ${
                  countPick === countRound.count ? 'text-emerald-700' : 'text-amber-800'
                }`}
              >
                {countPick === countRound.count
                  ? `Spot on! There are ${countRound.count} items (+3 Stars earned!)`
                  : 'Try counting one by one from left to right!'}
              </p>
              {countPick === countRound.count && countRoundIdx < COUNTING_ROUNDS.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setCountRoundIdx((i) => i + 1);
                    setCountPick(null);
                  }}
                  className="min-h-[40px] rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Next Counting Round
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. NUMBER TRACING */}
      {tab === 'trace' && (
        <MarkingWritingEngine
          guideText={String(selectedNum)}
          sampleSentence={`Count aloud to ${selectedNum}: ${numberToWords(selectedNum)}!`}
          onComplete={onComplete}
        />
      )}

      {/* 4. VISUAL MATH PLAYGROUND (+ - x ÷) */}
      {tab === 'math' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'add', label: 'Addition (+)' },
                  { id: 'sub', label: 'Subtraction (−)' },
                  { id: 'mul', label: 'Multiplication (×)' },
                  { id: 'div', label: 'Division (÷)' },
                ] as const
              ).map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => {
                    setMathOp(op.id);
                    setProblemIdx(0);
                    setMathInput('');
                    setMathFeedback('idle');
                  }}
                  className={`min-h-[38px] rounded-xl px-3 text-xs font-bold transition-colors ${
                    mathOp === op.id
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setProblemIdx((i) => (i + 1) % MATH_PROBLEMS[mathOp].length);
                setMathInput('');
                setMathFeedback('idle');
              }}
              className="text-xs font-bold text-blue-700 hover:underline"
            >
              Next Problem →
            </button>
          </div>

          <p className="text-sm font-medium text-slate-600">{problem.story}</p>

          {/* Visual Manipulatives */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 space-y-2">
            {mathOp === 'add' && (
              <div className="flex flex-wrap items-center justify-center gap-4 text-2xl">
                <div className="rounded-xl bg-white px-3 py-2 border border-blue-100">
                  {'🍎'.repeat(problem.a)}
                </div>
                <span className="font-display font-extrabold text-blue-700">+</span>
                <div className="rounded-xl bg-white px-3 py-2 border border-blue-100">
                  {'🍎'.repeat(problem.b)}
                </div>
              </div>
            )}
            {mathOp === 'sub' && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-2xl">
                {Array.from({ length: problem.a }, (_, i) => (
                  <span
                    key={i}
                    className={i >= problem.a - problem.b ? 'opacity-30 line-through' : ''}
                  >
                    🍓
                  </span>
                ))}
              </div>
            )}
            {mathOp === 'mul' && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                {Array.from({ length: problem.a }, (_, g) => (
                  <div
                    key={g}
                    className="rounded-xl bg-white border border-blue-200 px-3 py-2 text-xl"
                  >
                    {'⭐'.repeat(problem.b)}
                  </div>
                ))}
              </div>
            )}
            {mathOp === 'div' && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                {Array.from({ length: problem.b }, (_, g) => (
                  <div
                    key={g}
                    className="rounded-xl bg-white border border-emerald-200 px-3 py-2 text-center"
                  >
                    <p className="text-[11px] font-bold text-slate-500">Group {g + 1}</p>
                    <p className="text-xl">{'⭐'.repeat(problem.answer)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleMathCheck} className="flex flex-wrap items-center justify-center gap-3">
            <span className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
              {problem.a} {problem.symbol} {problem.b} =
            </span>
            <input
              type="number"
              inputMode="numeric"
              value={mathInput}
              onChange={(e) => {
                setMathInput(e.target.value);
                setMathFeedback('idle');
              }}
              placeholder="?"
              aria-label="Type your math answer"
              className="h-12 w-24 rounded-xl border-2 border-slate-300 bg-white text-center font-display text-2xl font-extrabold text-slate-900 focus:border-blue-600 focus:outline-none tabular-nums"
            />
            <button
              type="submit"
              className="min-h-[48px] rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700"
            >
              Check Answer
            </button>
          </form>

          {mathFeedback === 'correct' && (
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Exact match! {problem.a} {problem.symbol} {problem.b} = {problem.answer} (+3 Stars!)
            </p>
          )}
          {mathFeedback === 'wrong' && (
            <p className="text-sm font-semibold text-amber-800">
              Almost there! Count the pictures above and try again.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
