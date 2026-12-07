import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { BRAND_IMAGES } from '../../data/brandAssets';

export type PuzzleGameId =
  | 'memory'
  | 'sudoku'
  | 'maze'
  | 'pattern'
  | 'wordsearch'
  | 'jigsaw'
  | 'difference';

interface PuzzleBrainEngineProps {
  initialGame?: PuzzleGameId;
  onComplete: () => void;
}

const GAME_OPTIONS: { id: PuzzleGameId; label: string }[] = [
  { id: 'memory', label: 'Memory Cards' },
  { id: 'maze', label: 'Tiger Maze' },
  { id: 'sudoku', label: '4×4 Mini Sudoku' },
  { id: 'pattern', label: 'Pattern & Sequence' },
  { id: 'wordsearch', label: 'Word Search' },
  { id: 'jigsaw', label: 'Picture Jigsaw' },
  { id: 'difference', label: 'Find the Difference' },
];

// --- 1. MEMORY CARDS ---
const MEMORY_DECK = [
  { id: 'c1', pair: 'tiger', emoji: '🐯', label: 'Tiger' },
  { id: 'c2', pair: 'rocket', emoji: '🚀', label: 'Rocket' },
  { id: 'c3', pair: 'rainbow', emoji: '🌈', label: 'Rainbow' },
  { id: 'c4', pair: 'sunflower', emoji: '🌻', label: 'Sunflower' },
  { id: 'c5', pair: 'rocket', emoji: '🚀', label: 'Rocket' },
  { id: 'c6', pair: 'sunflower', emoji: '🌻', label: 'Sunflower' },
  { id: 'c7', pair: 'tiger', emoji: '🐯', label: 'Tiger' },
  { id: 'c8', pair: 'rainbow', emoji: '🌈', label: 'Rainbow' },
];

const MemoryCardsGame: React.FC<{ onWin: () => void }> = ({ onWin }) => {
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const handleCardTap = (cardId: string, pair: string) => {
    if (locked || flipped.includes(cardId) || matchedPairs.includes(pair)) return;
    const nextFlipped = [...flipped, cardId];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstId, secondId] = nextFlipped;
      const first = MEMORY_DECK.find((c) => c.id === firstId);
      const second = MEMORY_DECK.find((c) => c.id === secondId);
      if (first && second && first.pair === second.pair) {
        const nextMatched = [...matchedPairs, first.pair];
        setMatchedPairs(nextMatched);
        setFlipped([]);
        if (nextMatched.length === 4) {
          onWin();
        }
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  const reset = () => {
    setFlipped([]);
    setMatchedPairs([]);
    setMoves(0);
    setLocked(false);
  };

  const won = matchedPairs.length === 4;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Flip two cards at a time to match all 4 picture pairs!
        </p>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-600 tabular-nums">Moves: {moves}</span>
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
        {MEMORY_DECK.map((card) => {
          const isOpen = flipped.includes(card.id) || matchedPairs.includes(card.pair);
          const isMatched = matchedPairs.includes(card.pair);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardTap(card.id, card.pair)}
              aria-label={isOpen ? card.label : 'Hidden memory card'}
              className={`aspect-square rounded-2xl border-2 text-3xl sm:text-4xl font-bold flex items-center justify-center transition-all ${
                isMatched
                  ? 'border-emerald-300 bg-emerald-50 scale-[0.98]'
                  : isOpen
                    ? 'border-blue-500 bg-white shadow-sm'
                    : 'border-blue-200 bg-gradient-to-br from-blue-600 to-indigo-600 text-white hover:brightness-110'
              }`}
            >
              {isOpen ? card.emoji : '?'}
            </button>
          );
        })}
      </div>

      {won && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 flex items-center gap-2.5 text-sm font-semibold text-emerald-900">
          <Star className="h-5 w-5 shrink-0 fill-amber-400 text-amber-500" />
          All 4 memory pairs matched in {moves} moves! (+3 Stars earned!)
        </div>
      )}
    </div>
  );
};

// --- 2. MINI 4x4 KIDS SUDOKU ---
const SUDOKU_INITIAL: (number | null)[][] = [
  [1, null, 3, null],
  [null, 3, null, 2],
  [2, null, 4, null],
  [null, 4, null, 3],
];

const SUDOKU_SOLUTION: number[][] = [
  [1, 2, 3, 4],
  [4, 3, 1, 2],
  [2, 1, 4, 3],
  [3, 4, 2, 1],
];

const MiniSudokuGame: React.FC<{ onWin: () => void }> = ({ onWin }) => {
  const [grid, setGrid] = useState<(number | null)[][]>(() =>
    SUDOKU_INITIAL.map((row) => [...row])
  );
  const [selected, setSelected] = useState<[number, number] | null>([0, 1]);
  const [won, setWon] = useState(false);

  const hasConflict = (r: number, c: number, val: number | null) => {
    if (!val) return false;
    for (let i = 0; i < 4; i++) {
      if (i !== c && grid[r][i] === val) return true;
      if (i !== r && grid[i][c] === val) return true;
    }
    const br = Math.floor(r / 2) * 2;
    const bc = Math.floor(c / 2) * 2;
    for (let rr = br; rr < br + 2; rr++) {
      for (let cc = bc; cc < bc + 2; cc++) {
        if ((rr !== r || cc !== c) && grid[rr][cc] === val) return true;
      }
    }
    return false;
  };

  const setCellValue = (val: number | null) => {
    if (!selected) return;
    const [r, c] = selected;
    if (SUDOKU_INITIAL[r][c] !== null) return;
    const next = grid.map((row, ri) =>
      row.map((cell, ci) => (ri === r && ci === c ? val : cell))
    );
    setGrid(next);

    const isSolved = next.every((row, ri) =>
      row.every((cell, ci) => cell === SUDOKU_SOLUTION[ri][ci])
    );
    if (isSolved && !won) {
      setWon(true);
      onWin();
    }
  };

  const reset = () => {
    setGrid(SUDOKU_INITIAL.map((row) => [...row]));
    setSelected([0, 1]);
    setWon(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Place numbers 1, 2, 3, and 4 so every row, column, and 2×2 box has each number once!
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1.5 max-w-[270px] mx-auto rounded-2xl bg-slate-200 p-2">
        {grid.map((row, r) =>
          row.map((val, c) => {
            const fixed = SUDOKU_INITIAL[r][c] !== null;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const bad = hasConflict(r, c, val);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => !fixed && setSelected([r, c])}
                className={`h-14 rounded-xl font-display text-xl font-extrabold transition-all tabular-nums ${
                  fixed
                    ? 'bg-slate-100 text-slate-900 cursor-default'
                    : bad
                      ? 'bg-red-100 text-red-700 ring-2 ring-red-400'
                      : isSel
                        ? 'bg-blue-50 text-blue-700 ring-2 ring-blue-600'
                        : 'bg-white text-blue-700 hover:bg-blue-50/50'
                }`}
              >
                {val ?? ''}
              </button>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-center gap-2">
        {[1, 2, 3, 4].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => setCellValue(num)}
            className="h-12 w-12 rounded-xl bg-blue-600 font-display text-lg font-extrabold text-white hover:bg-blue-700 transition-colors tabular-nums"
          >
            {num}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setCellValue(null)}
          className="h-12 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          Clear
        </button>
      </div>

      {won && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 flex items-center gap-2.5 text-sm font-semibold text-emerald-900">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          Brilliant Sudoku logic! Every row, column, and box has 1–4 (+3 Stars earned!)
        </div>
      )}
    </div>
  );
};

// --- 3. TIGER MAZE ---
// 0 = open path, 1 = hedge wall
const MAZE_GRID = [
  [0, 0, 1, 0, 0, 0],
  [1, 0, 1, 0, 1, 0],
  [0, 0, 0, 0, 1, 0],
  [0, 1, 1, 1, 1, 0],
  [0, 0, 0, 0, 0, 0],
  [1, 1, 0, 1, 1, 0],
];
const GOAL_POS = { r: 5, c: 5 };

const TigerMazeGame: React.FC<{ onWin: () => void }> = ({ onWin }) => {
  const [pos, setPos] = useState({ r: 0, c: 0 });
  const [steps, setSteps] = useState(0);
  const [won, setWon] = useState(false);

  const move = (dr: number, dc: number) => {
    if (won) return;
    setPos((prev) => {
      const nr = prev.r + dr;
      const nc = prev.c + dc;
      if (
        nr < 0 ||
        nr >= MAZE_GRID.length ||
        nc < 0 ||
        nc >= MAZE_GRID[0].length ||
        MAZE_GRID[nr][nc] === 1
      ) {
        return prev;
      }
      setSteps((s) => s + 1);
      if (nr === GOAL_POS.r && nc === GOAL_POS.c) {
        setWon(true);
        onWin();
      }
      return { r: nr, c: nc };
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        move(-1, 0);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        move(1, 0);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        move(0, -1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        move(0, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const reset = () => {
    setPos({ r: 0, c: 0 });
    setSteps(0);
    setWon(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Guide Tigo the Tiger (🐯) through the garden maze to reach the golden star (⭐)!
        </p>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-600 tabular-nums">Steps: {steps}</span>
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
        <div className="grid grid-cols-6 gap-1 rounded-2xl border-2 border-emerald-200 bg-emerald-100 p-2">
          {MAZE_GRID.map((row, r) =>
            row.map((cell, c) => {
              const isPlayer = pos.r === r && pos.c === c;
              const isGoal = GOAL_POS.r === r && GOAL_POS.c === c;
              return (
                <div
                  key={`${r}-${c}`}
                  className={`h-11 w-11 sm:h-12 sm:w-12 rounded-lg flex items-center justify-center text-xl ${
                    cell === 1
                      ? 'bg-emerald-700'
                      : isPlayer
                        ? 'bg-amber-100 ring-2 ring-amber-400'
                        : isGoal
                          ? 'bg-blue-50 ring-2 ring-blue-300'
                          : 'bg-white'
                  }`}
                >
                  {isPlayer ? '🐯' : isGoal ? '⭐' : cell === 1 ? '🌿' : ''}
                </div>
              );
            })
          )}
        </div>

        {/* Touch-friendly D-Pad */}
        <div className="grid grid-cols-3 gap-2 w-40">
          <div />
          <button
            type="button"
            aria-label="Move Up"
            onClick={() => move(-1, 0)}
            className="h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
          <div />
          <button
            type="button"
            aria-label="Move Left"
            onClick={() => move(0, -1)}
            className="h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Move Down"
            onClick={() => move(1, 0)}
            className="h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Move Right"
            onClick={() => move(0, 1)}
            className="h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {won && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 flex items-center gap-2.5 text-sm font-semibold text-emerald-900">
          <Star className="h-5 w-5 shrink-0 fill-amber-400 text-amber-500" />
          Tigo reached the golden star in {steps} steps! (+3 Stars earned!)
        </div>
      )}
    </div>
  );
};

// --- 4. PATTERN & SEQUENCE BUILDER ---
const PATTERN_ROUNDS = [
  {
    prompt: 'What comes next in this bright shape pattern?',
    sequence: ['🔵', '🟡', '🔵', '🟡', '🔵', '?'],
    options: ['🟡', '🟢', '🔴'],
    correct: '🟡',
    explanation: 'Blue and Yellow alternate one after another: Blue, Yellow, Blue, Yellow, Blue, Yellow!',
  },
  {
    prompt: 'Spot the growing number pattern!',
    sequence: ['2', '4', '6', '8', '?'],
    options: ['9', '10', '12'],
    correct: '10',
    explanation: 'Each step adds +2 (skip-counting by twos): 2, 4, 6, 8, 10!',
  },
  {
    prompt: 'Which nature friend completes the 3-part cycle?',
    sequence: ['🌱', '🌸', '🍎', '🌱', '🌸', '?'],
    options: ['🌱', '🍎', '⭐'],
    correct: '🍎',
    explanation: 'The repeating cycle is Sprout → Flower → Apple!',
  },
];

const PatternSequenceGame: React.FC<{ onWin: () => void }> = ({ onWin }) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [solvedCount, setSolvedCount] = useState(0);

  const round = PATTERN_ROUNDS[roundIdx];
  const isCorrect = picked === round.correct;

  const handlePick = (opt: string) => {
    setPicked(opt);
    if (opt === round.correct) {
      const nextSolved = Math.max(solvedCount, roundIdx + 1);
      setSolvedCount(nextSolved);
      if (nextSolved >= PATTERN_ROUNDS.length) {
        onWin();
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-800">{round.prompt}</p>
        <span className="text-xs font-bold text-slate-500 tabular-nums">
          Round {roundIdx + 1} / {PATTERN_ROUNDS.length}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-blue-100 bg-blue-50/40 p-5">
        {round.sequence.map((item, idx) => (
          <div
            key={idx}
            className={`h-14 min-w-[56px] px-3 rounded-2xl flex items-center justify-center font-display text-2xl font-extrabold ${
              item === '?'
                ? 'border-2 border-dashed border-blue-500 bg-white text-blue-600'
                : 'border border-slate-200 bg-white text-slate-900'
            }`}
          >
            {item === '?' && isCorrect ? round.correct : item}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {round.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handlePick(opt)}
            className={`min-h-[54px] min-w-[78px] rounded-2xl border-2 px-5 font-display text-2xl font-extrabold transition-all ${
              picked === opt
                ? opt === round.correct
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-amber-500 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-900 hover:border-blue-500'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {picked && (
        <div
          className={`rounded-2xl border p-4 text-sm font-medium ${
            isCorrect
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {isCorrect ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>{round.explanation}</span>
              {roundIdx < PATTERN_ROUNDS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setRoundIdx((i) => i + 1);
                    setPicked(null);
                  }}
                  className="min-h-[40px] rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Next Pattern
                </button>
              ) : (
                <span className="font-bold text-emerald-700">All 3 patterns solved (+3 Stars!)</span>
              )}
            </div>
          ) : (
            <span>Good try! Look closely at how the items repeat and pick again.</span>
          )}
        </div>
      )}
    </div>
  );
};

// --- 5. WORD SEARCH ---
const WORD_GRID = [
  ['S', 'T', 'A', 'R', 'M', 'P'],
  ['U', 'C', 'A', 'T', 'L', 'O'],
  ['N', 'F', 'U', 'N', 'B', 'K'],
  ['T', 'I', 'G', 'E', 'R', 'S'],
];

const TARGET_WORDS: { word: string; cells: string[] }[] = [
  { word: 'STAR', cells: ['0-0', '0-1', '0-2', '0-3'] },
  { word: 'CAT', cells: ['1-1', '1-2', '1-3'] },
  { word: 'SUN', cells: ['0-0', '1-0', '2-0'] },
  { word: 'TIGER', cells: ['3-0', '3-1', '3-2', '3-3', '3-4'] },
];

const WordSearchGame: React.FC<{ onWin: () => void }> = ({ onWin }) => {
  const [selectedCells, setSelectedCells] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);

  const toggleCell = (key: string) => {
    const next = selectedCells.includes(key)
      ? selectedCells.filter((k) => k !== key)
      : [...selectedCells, key];
    setSelectedCells(next);

    // Check if any unfound target word is now completely covered
    const newlyFound: string[] = [];
    TARGET_WORDS.forEach((tw) => {
      if (!foundWords.includes(tw.word) && tw.cells.every((c) => next.includes(c))) {
        newlyFound.push(tw.word);
      }
    });

    if (newlyFound.length > 0) {
      const updated = [...foundWords, ...newlyFound];
      setFoundWords(updated);
      if (updated.length === TARGET_WORDS.length) {
        onWin();
      }
    }
  };

  const reset = () => {
    setSelectedCells([]);
    setFoundWords([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Tap the letters in the grid to find all 4 hidden words:
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
        {TARGET_WORDS.map((tw) => {
          const found = foundWords.includes(tw.word);
          return (
            <span
              key={tw.word}
              className={found ? 'text-emerald-700 line-through' : 'text-blue-700'}
            >
              {found ? '✓ ' : ''}
              {tw.word}
            </span>
          );
        })}
      </div>

      <div className="grid grid-cols-6 gap-2 max-w-sm mx-auto">
        {WORD_GRID.map((row, r) =>
          row.map((letter, c) => {
            const key = `${r}-${c}`;
            const isFoundCell = TARGET_WORDS.some(
              (tw) => foundWords.includes(tw.word) && tw.cells.includes(key)
            );
            const isSelected = selectedCells.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleCell(key)}
                className={`h-12 rounded-xl font-display text-lg font-extrabold border-2 transition-all ${
                  isFoundCell
                    ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                    : isSelected
                      ? 'border-blue-600 bg-blue-100 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400'
                }`}
              >
                {letter}
              </button>
            );
          })
        )}
      </div>

      {foundWords.length === TARGET_WORDS.length && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 flex items-center gap-2.5 text-sm font-semibold text-emerald-900">
          <Sparkles className="h-5 w-5 shrink-0 text-emerald-600" />
          Word Detective! You found STAR, CAT, SUN, and TIGER (+3 Stars earned!)
        </div>
      )}
    </div>
  );
};

// --- 6. 3x3 PICTURE JIGSAW PUZZLE ---
const INITIAL_JIGSAW = [0, 2, 1, 3, 5, 4, 6, 8, 7];

const PictureJigsawGame: React.FC<{ onWin: () => void }> = ({ onWin }) => {
  const [tiles, setTiles] = useState<number[]>(INITIAL_JIGSAW);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [won, setWon] = useState(false);

  const handleTileTap = (idx: number) => {
    if (won) return;
    if (pickedIndex === null) {
      setPickedIndex(idx);
      return;
    }
    if (pickedIndex === idx) {
      setPickedIndex(null);
      return;
    }
    const next = [...tiles];
    const tmp = next[pickedIndex];
    next[pickedIndex] = next[idx];
    next[idx] = tmp;
    setTiles(next);
    setPickedIndex(null);

    if (next.every((val, i) => val === i)) {
      setWon(true);
      onWin();
    }
  };

  const reset = () => {
    setTiles(INITIAL_JIGSAW);
    setPickedIndex(null);
    setWon(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Tap any two puzzle tiles to swap them until Tigo&apos;s picture is complete!
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Shuffle
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5 max-w-[300px] mx-auto rounded-2xl border-2 border-blue-200 bg-blue-50 p-1.5">
        {tiles.map((pieceId, idx) => {
          const row = Math.floor(pieceId / 3);
          const col = pieceId % 3;
          const isPicked = pickedIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleTileTap(idx)}
              aria-label={`Puzzle tile ${idx + 1}`}
              className={`aspect-square rounded-lg bg-cover transition-transform ${
                isPicked ? 'ring-4 ring-amber-400 scale-95' : 'hover:brightness-105'
              }`}
              style={{
                backgroundImage: `url(${BRAND_IMAGES.logoHero})`,
                backgroundSize: '300% 300%',
                backgroundPosition: `${col * 50}% ${row * 50}%`,
              }}
            />
          );
        })}
      </div>

      {won && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 flex items-center gap-2.5 text-sm font-semibold text-emerald-900">
          <Star className="h-5 w-5 shrink-0 fill-amber-400 text-amber-500" />
          Picture Jigsaw complete! Every tile is in its exact spot (+3 Stars earned!)
        </div>
      )}
    </div>
  );
};

// --- 7. FIND THE DIFFERENCE ---
const DIFFERENCES = [
  { id: 'cloud', label: 'Extra Cloud in the Sky', cx: 215, cy: 48 },
  { id: 'fruit', label: 'Golden Star on the Tree', cx: 88, cy: 112 },
  { id: 'flower', label: 'Purple Flower in the Grass', cx: 162, cy: 192 },
  { id: 'roof', label: 'Blue Roof on the House', cx: 230, cy: 122 },
];

const FindDifferenceGame: React.FC<{ onWin: () => void }> = ({ onWin }) => {
  const [foundIds, setFoundIds] = useState<string[]>([]);

  const handleSpot = (id: string) => {
    if (foundIds.includes(id)) return;
    const next = [...foundIds, id];
    setFoundIds(next);
    if (next.length === DIFFERENCES.length) {
      onWin();
    }
  };

  const renderScene = (variant: 'A' | 'B') => (
    <svg
      viewBox="0 0 300 220"
      className="w-full rounded-2xl border border-slate-200 bg-sky-100"
      role="img"
      aria-label={variant === 'A' ? 'Original Park Scene A' : 'Spot the Difference Scene B'}
    >
      {/* Sky & Sun */}
      <rect width="300" height="160" fill="#DBEAFE" />
      <circle cx="48" cy="44" r="24" fill="#FACC15" />
      {/* Cloud 1 */}
      <ellipse cx="122" cy="45" rx="28" ry="14" fill="#FFFFFF" />
      {/* Difference 1: Extra cloud in B */}
      {variant === 'B' && (
        <g
          onClick={() => handleSpot('cloud')}
          className="cursor-pointer"
        >
          <ellipse cx="215" cy="48" rx="30" ry="15" fill="#FFFFFF" />
          <circle cx="204" cy="42" r="12" fill="#FFFFFF" />
        </g>
      )}
      {/* Grass */}
      <rect y="155" width="300" height="65" fill="#86EFAC" />
      {/* Tree */}
      <rect x="78" y="122" width="20" height="48" fill="#92400E" />
      <circle cx="88" cy="108" r="34" fill="#22C55E" />
      {/* Difference 2: Apple vs Star on tree */}
      {variant === 'A' ? (
        <circle cx="88" cy="112" r="9" fill="#EF4444" />
      ) : (
        <g onClick={() => handleSpot('fruit')} className="cursor-pointer">
          <circle cx="88" cy="112" r="14" fill="transparent" />
          <polygon
            points="88,100 92,108 100,109 94,114 96,122 88,118 80,122 82,114 76,109 84,108"
            fill="#FACC15"
          />
        </g>
      )}
      {/* House */}
      <rect x="195" y="128" width="70" height="52" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
      <rect x="220" y="150" width="20" height="30" fill="#92400E" />
      {/* Difference 4: Roof colour Red vs Blue */}
      <polygon
        points="188,128 230,96 272,128"
        fill={variant === 'A' ? '#EF4444' : '#2563EB'}
        onClick={variant === 'B' ? () => handleSpot('roof') : undefined}
        className={variant === 'B' ? 'cursor-pointer' : undefined}
      />
      {/* Difference 3: Extra purple flower in B */}
      {variant === 'B' && (
        <g onClick={() => handleSpot('flower')} className="cursor-pointer">
          <circle cx="162" cy="192" r="16" fill="transparent" />
          <rect x="160" y="194" width="4" height="14" fill="#15803D" />
          <circle cx="162" cy="190" r="9" fill="#A855F7" />
          <circle cx="162" cy="190" r="4" fill="#FACC15" />
        </g>
      )}
      {/* Found Rings on Scene B */}
      {variant === 'B' &&
        DIFFERENCES.filter((d) => foundIds.includes(d.id)).map((d) => (
          <circle
            key={d.id}
            cx={d.cx}
            cy={d.cy}
            r="22"
            fill="none"
            stroke="#16A34A"
            strokeWidth="4"
          />
        ))}
    </svg>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Compare Picture A and Picture B, then tap all 4 differences directly on Picture B!
        </p>
        <span className="text-xs font-bold text-blue-700 tabular-nums">
          Found: {foundIds.length} / {DIFFERENCES.length}
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-slate-500">Picture A (Original)</p>
          {renderScene('A')}
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-blue-700">Picture B (Tap the 4 Differences)</p>
          {renderScene('B')}
        </div>
      </div>

      {foundIds.length > 0 && (
        <div className="flex flex-wrap gap-3 text-xs font-semibold text-emerald-700">
          {DIFFERENCES.filter((d) => foundIds.includes(d.id)).map((d) => (
            <span key={d.id}>✓ {d.label}</span>
          ))}
        </div>
      )}

      {foundIds.length === DIFFERENCES.length && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 flex items-center gap-2.5 text-sm font-semibold text-emerald-900">
          <Star className="h-5 w-5 shrink-0 fill-amber-400 text-amber-500" />
          Eagle eyes! You spotted all 4 differences (+3 Stars earned!)
        </div>
      )}
    </div>
  );
};

export const PuzzleBrainEngine: React.FC<PuzzleBrainEngineProps> = ({
  initialGame = 'memory',
  onComplete,
}) => {
  const [game, setGame] = useState<PuzzleGameId>(initialGame);

  useEffect(() => {
    setGame(initialGame);
  }, [initialGame]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Brain game selector">
        {GAME_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={game === opt.id}
            onClick={() => setGame(opt.id)}
            className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
              game === opt.id
                ? 'bg-purple-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        {game === 'memory' && <MemoryCardsGame onWin={onComplete} />}
        {game === 'sudoku' && <MiniSudokuGame onWin={onComplete} />}
        {game === 'maze' && <TigerMazeGame onWin={onComplete} />}
        {game === 'pattern' && <PatternSequenceGame onWin={onComplete} />}
        {game === 'wordsearch' && <WordSearchGame onWin={onComplete} />}
        {game === 'jigsaw' && <PictureJigsawGame onWin={onComplete} />}
        {game === 'difference' && <FindDifferenceGame onWin={onComplete} />}
      </div>
    </div>
  );
};
