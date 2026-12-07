import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Star, Volume2 } from 'lucide-react';
import { speakText } from '../../utils/speech';

export type MatchDeckId =
  | 'animals-names'
  | 'pictures-words'
  | 'alphabets-objects'
  | 'numbers-quantities'
  | 'shapes'
  | 'colours'
  | 'animal-sounds'
  | 'opposites';

interface MatchPairItem {
  id: string;
  leftLabel: string;
  leftVisual: string;
  rightLabel: string;
  spokenText?: string;
}

interface MatchDeck {
  id: MatchDeckId;
  title: string;
  instruction: string;
  pairs: MatchPairItem[];
}

const MATCH_DECKS: MatchDeck[] = [
  {
    id: 'animals-names',
    title: 'Animals & Names',
    instruction: 'Tap or drag each animal on the left to its matching name on the right.',
    pairs: [
      { id: 'a1', leftLabel: 'Animal 1', leftVisual: '🐯', rightLabel: 'Tiger', spokenText: 'Tiger' },
      { id: 'a2', leftLabel: 'Animal 2', leftVisual: '🐘', rightLabel: 'Elephant', spokenText: 'Elephant' },
      { id: 'a3', leftLabel: 'Animal 3', leftVisual: '🦒', rightLabel: 'Giraffe', spokenText: 'Giraffe' },
      { id: 'a4', leftLabel: 'Animal 4', leftVisual: '🐧', rightLabel: 'Penguin', spokenText: 'Penguin' },
    ],
  },
  {
    id: 'pictures-words',
    title: 'Pictures & Words',
    instruction: 'Match each sunny picture with the word that names it.',
    pairs: [
      { id: 'p1', leftLabel: 'Picture 1', leftVisual: '🌈', rightLabel: 'Rainbow', spokenText: 'Rainbow' },
      { id: 'p2', leftLabel: 'Picture 2', leftVisual: '🚀', rightLabel: 'Rocket', spokenText: 'Rocket' },
      { id: 'p3', leftLabel: 'Picture 3', leftVisual: '🌻', rightLabel: 'Sunflower', spokenText: 'Sunflower' },
      { id: 'p4', leftLabel: 'Picture 4', leftVisual: '📚', rightLabel: 'Books', spokenText: 'Books' },
    ],
  },
  {
    id: 'alphabets-objects',
    title: 'Alphabets & Objects',
    instruction: 'Connect each letter with the object that starts with its sound.',
    pairs: [
      { id: 'l1', leftLabel: 'Letter A', leftVisual: 'A', rightLabel: '🍎 Apple', spokenText: 'A is for Apple' },
      { id: 'l2', leftLabel: 'Letter B', leftVisual: 'B', rightLabel: '🦋 Butterfly', spokenText: 'B is for Butterfly' },
      { id: 'l3', leftLabel: 'Letter M', leftVisual: 'M', rightLabel: '🥭 Mango', spokenText: 'M is for Mango' },
      { id: 'l4', leftLabel: 'Letter T', leftVisual: 'T', rightLabel: '🐯 Tiger', spokenText: 'T is for Tiger' },
    ],
  },
  {
    id: 'numbers-quantities',
    title: 'Numbers & Quantities',
    instruction: 'Count the bright stars and match each group to its number.',
    pairs: [
      { id: 'n1', leftLabel: '2', leftVisual: '2', rightLabel: '⭐⭐', spokenText: 'Two stars' },
      { id: 'n2', leftLabel: '4', leftVisual: '4', rightLabel: '⭐⭐⭐⭐', spokenText: 'Four stars' },
      { id: 'n3', leftLabel: '5', leftVisual: '5', rightLabel: '⭐⭐⭐⭐⭐', spokenText: 'Five stars' },
      { id: 'n4', leftLabel: '3', leftVisual: '3', rightLabel: '⭐⭐⭐', spokenText: 'Three stars' },
    ],
  },
  {
    id: 'shapes',
    title: 'Match Shapes',
    instruction: 'Connect each geometric shape with its correct name.',
    pairs: [
      { id: 's1', leftLabel: 'Circle', leftVisual: '⚪', rightLabel: 'Circle (0 corners)', spokenText: 'Circle' },
      { id: 's2', leftLabel: 'Triangle', leftVisual: '🔺', rightLabel: 'Triangle (3 sides)', spokenText: 'Triangle' },
      { id: 's3', leftLabel: 'Square', leftVisual: '🟦', rightLabel: 'Square (4 equal sides)', spokenText: 'Square' },
      { id: 's4', leftLabel: 'Star', leftVisual: '⭐', rightLabel: 'Star (5 points)', spokenText: 'Star' },
    ],
  },
  {
    id: 'colours',
    title: 'Match Colours',
    instruction: 'Match each bright colour with something natural in that shade.',
    pairs: [
      { id: 'c1', leftLabel: 'Red', leftVisual: '🔴', rightLabel: 'Red Strawberry', spokenText: 'Red strawberry' },
      { id: 'c2', leftLabel: 'Yellow', leftVisual: '🟡', rightLabel: 'Yellow Sunflower', spokenText: 'Yellow sunflower' },
      { id: 'c3', leftLabel: 'Green', leftVisual: '🟢', rightLabel: 'Green Leaf', spokenText: 'Green leaf' },
      { id: 'c4', leftLabel: 'Blue', leftVisual: '🔵', rightLabel: 'Blue Ocean', spokenText: 'Blue ocean' },
    ],
  },
  {
    id: 'animal-sounds',
    title: 'Animals & Sounds',
    instruction: 'Match every friendly animal with the sound it makes!',
    pairs: [
      { id: 'as1', leftLabel: 'Cow', leftVisual: '🐮 Cow', rightLabel: 'Moo!', spokenText: 'A cow says moo' },
      { id: 'as2', leftLabel: 'Duck', leftVisual: '🦆 Duck', rightLabel: 'Quack!', spokenText: 'A duck says quack' },
      { id: 'as3', leftLabel: 'Owl', leftVisual: '🦉 Owl', rightLabel: 'Hoot!', spokenText: 'An owl says hoot' },
      { id: 'as4', leftLabel: 'Lion', leftVisual: '🦁 Lion', rightLabel: 'Roar!', spokenText: 'A lion says roar' },
    ],
  },
  {
    id: 'opposites',
    title: 'Opposite Words',
    instruction: 'Pair each word with its exact opposite meaning.',
    pairs: [
      { id: 'o1', leftLabel: 'Day', leftVisual: '☀️ Day', rightLabel: '🌙 Night', spokenText: 'Day and Night' },
      { id: 'o2', leftLabel: 'Hot', leftVisual: '🔥 Hot', rightLabel: '🧊 Cold', spokenText: 'Hot and Cold' },
      { id: 'o3', leftLabel: 'Big', leftVisual: '🐘 Big', rightLabel: '🐜 Small', spokenText: 'Big and Small' },
      { id: 'o4', leftLabel: 'Up', leftVisual: '⬆️ Up', rightLabel: '⬇️ Down', spokenText: 'Up and Down' },
    ],
  },
];

interface MatchPairsEngineProps {
  initialDeck?: MatchDeckId;
  language: string;
  voiceVolume: number;
  onComplete: () => void;
}

export const MatchPairsEngine: React.FC<MatchPairsEngineProps> = ({
  initialDeck = 'animals-names',
  language,
  voiceVolume,
  onComplete,
}) => {
  const [deckId, setDeckId] = useState<MatchDeckId>(initialDeck);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string>('');
  const [draggingLeftId, setDraggingLeftId] = useState<string | null>(null);

  const deck = MATCH_DECKS.find((d) => d.id === deckId) ?? MATCH_DECKS[0];

  // Deterministic shuffled right column order per deck
  const rightColumn = useMemo(() => {
    const order = [2, 0, 3, 1];
    return order.map((idx) => deck.pairs[idx]).filter(Boolean);
  }, [deck]);

  const handleSelectDeck = (next: MatchDeckId) => {
    setDeckId(next);
    setSelectedLeftId(null);
    setMatchedIds([]);
    setFeedback('');
  };

  const attemptMatch = (leftId: string, rightId: string) => {
    if (matchedIds.includes(leftId)) return;
    if (leftId === rightId) {
      const pair = deck.pairs.find((p) => p.id === leftId);
      const nextMatched = [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setFeedback(`Great match! ${pair?.spokenText ?? pair?.rightLabel}`);
      if (pair?.spokenText) {
        speakText(pair.spokenText, language, voiceVolume);
      }
      if (nextMatched.length === deck.pairs.length) {
        onComplete();
      }
    } else {
      setFeedback('Almost there! Try matching another pair.');
    }
  };

  const allMatched = matchedIds.length === deck.pairs.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="match-deck-select" className="text-xs font-bold text-slate-600 whitespace-nowrap">
            Matching Topic:
          </label>
          <select
            id="match-deck-select"
            value={deckId}
            onChange={(e) => handleSelectDeck(e.target.value as MatchDeckId)}
            className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            {MATCH_DECKS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-600 tabular-nums">
            Matched: {matchedIds.length} / {deck.pairs.length}
          </span>
          <button
            type="button"
            onClick={() => handleSelectDeck(deckId)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <p className="text-sm text-slate-600">{deck.instruction}</p>

      {/* Dual Matching Columns (Supports Tap-Tap AND Drag-and-Drop!) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-slate-500">1. Tap or Drag</p>
          {deck.pairs.map((item) => {
            const matched = matchedIds.includes(item.id);
            const active = selectedLeftId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                draggable={!matched}
                onDragStart={() => {
                  setDraggingLeftId(item.id);
                  setSelectedLeftId(item.id);
                }}
                onDragEnd={() => setDraggingLeftId(null)}
                onClick={() => {
                  if (matched) return;
                  setSelectedLeftId(item.id);
                  if (item.spokenText) {
                    speakText(item.leftLabel, language, voiceVolume);
                  }
                }}
                className={`flex w-full min-h-[60px] items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left font-display text-base sm:text-lg font-bold transition-all ${
                  matched
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : active
                      ? 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-200'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-blue-400 cursor-grab'
                }`}
              >
                <span className="truncate">{item.leftVisual}</span>
                {matched ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <Volume2 className="h-4 w-4 shrink-0 text-slate-400" />
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-bold text-slate-500">2. Match Here</p>
          {rightColumn.map((item) => {
            const matched = matchedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onDragOver={(e) => {
                  if (!matched) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggingLeftId) {
                    attemptMatch(draggingLeftId, item.id);
                    setDraggingLeftId(null);
                  }
                }}
                onClick={() => {
                  if (matched) return;
                  if (selectedLeftId) {
                    attemptMatch(selectedLeftId, item.id);
                  } else {
                    setFeedback('First tap an item on the left column, then tap its match here!');
                  }
                }}
                className={`flex w-full min-h-[60px] items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm sm:text-base font-bold transition-all ${
                  matched
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : selectedLeftId
                      ? 'border-blue-200 bg-white text-slate-900 hover:border-blue-500 hover:bg-blue-50/40'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                }`}
              >
                <span className="truncate">{item.rightLabel}</span>
                {matched && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
              </button>
            );
          })}
        </div>
      </div>

      {allMatched ? (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3 text-sm font-semibold text-emerald-900"
        >
          <Star className="h-5 w-5 shrink-0 fill-amber-400 text-amber-500" />
          <span>Every single pair matched! Awesome observation skills (+3 Stars earned!)</span>
        </div>
      ) : (
        feedback && (
          <p role="status" className="text-sm font-semibold text-blue-800">
            {feedback}
          </p>
        )
      )}
    </div>
  );
};
