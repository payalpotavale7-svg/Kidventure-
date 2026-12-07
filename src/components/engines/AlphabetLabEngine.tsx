import React, { useEffect, useState } from 'react';
import { CheckCircle2, Palette, PenLine, Sparkles, Volume2 } from 'lucide-react';
import { speakText } from '../../utils/speech';
import { DrawingStudioEngine } from './DrawingStudioEngine';
import { MarkingWritingEngine } from './MarkingWritingEngine';

interface AlphabetEntry {
  upper: string;
  lower: string;
  phonetic: string;
  words: { word: string; emoji: string }[];
}

const ALPHABET_DATA: AlphabetEntry[] = [
  { upper: 'A', lower: 'a', phonetic: 'ah', words: [{ word: 'Apple', emoji: '🍎' }, { word: 'Ant', emoji: '🐜' }, { word: 'Airplane', emoji: '✈️' }] },
  { upper: 'B', lower: 'b', phonetic: 'buh', words: [{ word: 'Butterfly', emoji: '🦋' }, { word: 'Ball', emoji: '⚽' }, { word: 'Banana', emoji: '🍌' }] },
  { upper: 'C', lower: 'c', phonetic: 'kuh', words: [{ word: 'Cat', emoji: '🐱' }, { word: 'Cake', emoji: '🎂' }, { word: 'Car', emoji: '🚗' }] },
  { upper: 'D', lower: 'd', phonetic: 'duh', words: [{ word: 'Dog', emoji: '🐶' }, { word: 'Duck', emoji: '🦆' }, { word: 'Drum', emoji: '🥁' }] },
  { upper: 'E', lower: 'e', phonetic: 'eh', words: [{ word: 'Elephant', emoji: '🐘' }, { word: 'Egg', emoji: '🥚' }, { word: 'Earth', emoji: '🌍' }] },
  { upper: 'F', lower: 'f', phonetic: 'fff', words: [{ word: 'Fish', emoji: '🐠' }, { word: 'Flower', emoji: '🌸' }, { word: 'Frog', emoji: '🐸' }] },
  { upper: 'G', lower: 'g', phonetic: 'guh', words: [{ word: 'Giraffe', emoji: '🦒' }, { word: 'Grapes', emoji: '🍇' }, { word: 'Guitar', emoji: '🎸' }] },
  { upper: 'H', lower: 'h', phonetic: 'huh', words: [{ word: 'House', emoji: '🏠' }, { word: 'Hat', emoji: '👒' }, { word: 'Honeybee', emoji: '🐝' }] },
  { upper: 'I', lower: 'i', phonetic: 'ih', words: [{ word: 'Igloo', emoji: '🧊' }, { word: 'Ice Cream', emoji: '🍦' }, { word: 'Island', emoji: '🏝️' }] },
  { upper: 'J', lower: 'j', phonetic: 'juh', words: [{ word: 'Jellyfish', emoji: '🪼' }, { word: 'Juice', emoji: '🧃' }, { word: 'Jet', emoji: '🛩️' }] },
  { upper: 'K', lower: 'k', phonetic: 'kuh', words: [{ word: 'Kite', emoji: '🪁' }, { word: 'Koala', emoji: '🐨' }, { word: 'Key', emoji: '🔑' }] },
  { upper: 'L', lower: 'l', phonetic: 'lll', words: [{ word: 'Lion', emoji: '🦁' }, { word: 'Leaf', emoji: '🍃' }, { word: 'Lamp', emoji: '💡' }] },
  { upper: 'M', lower: 'm', phonetic: 'mmm', words: [{ word: 'Mango', emoji: '🥭' }, { word: 'Moon', emoji: '🌙' }, { word: 'Monkey', emoji: '🐒' }] },
  { upper: 'N', lower: 'n', phonetic: 'nnn', words: [{ word: 'Nest', emoji: '🪺' }, { word: 'Notebook', emoji: '📓' }, { word: 'Nut', emoji: '🥜' }] },
  { upper: 'O', lower: 'o', phonetic: 'oh', words: [{ word: 'Owl', emoji: '🦉' }, { word: 'Orange', emoji: '🍊' }, { word: 'Octopus', emoji: '🐙' }] },
  { upper: 'P', lower: 'p', phonetic: 'puh', words: [{ word: 'Penguin', emoji: '🐧' }, { word: 'Pencil', emoji: '✏️' }, { word: 'Pizza', emoji: '🍕' }] },
  { upper: 'Q', lower: 'q', phonetic: 'kwuh', words: [{ word: 'Queen', emoji: '👑' }, { word: 'Quilt', emoji: '🧵' }, { word: 'Question', emoji: '❓' }] },
  { upper: 'R', lower: 'r', phonetic: 'rrr', words: [{ word: 'Rainbow', emoji: '🌈' }, { word: 'Rocket', emoji: '🚀' }, { word: 'Rabbit', emoji: '🐰' }] },
  { upper: 'S', lower: 's', phonetic: 'sss', words: [{ word: 'Sun', emoji: '☀️' }, { word: 'Star', emoji: '⭐' }, { word: 'Sunflower', emoji: '🌻' }] },
  { upper: 'T', lower: 't', phonetic: 'tuh', words: [{ word: 'Tiger', emoji: '🐯' }, { word: 'Tree', emoji: '🌳' }, { word: 'Train', emoji: '🚂' }] },
  { upper: 'U', lower: 'u', phonetic: 'uh', words: [{ word: 'Umbrella', emoji: '☂️' }, { word: 'Unicorn', emoji: '🦄' }, { word: 'Up', emoji: '⬆️' }] },
  { upper: 'V', lower: 'v', phonetic: 'vvv', words: [{ word: 'Violin', emoji: '🎻' }, { word: 'Volcano', emoji: '🌋' }, { word: 'Van', emoji: '🚐' }] },
  { upper: 'W', lower: 'w', phonetic: 'wuh', words: [{ word: 'Whale', emoji: '🐋' }, { word: 'Watermelon', emoji: '🍉' }, { word: 'Watch', emoji: '⌚' }] },
  { upper: 'X', lower: 'x', phonetic: 'ks', words: [{ word: 'Xylophone', emoji: '🎼' }, { word: 'X-Ray', emoji: '🩻' }, { word: 'Box', emoji: '📦' }] },
  { upper: 'Y', lower: 'y', phonetic: 'yuh', words: [{ word: 'Yacht', emoji: '⛵' }, { word: 'Yarn', emoji: '🧶' }, { word: 'Yellow', emoji: '💛' }] },
  { upper: 'Z', lower: 'z', phonetic: 'zzz', words: [{ word: 'Zebra', emoji: '🦓' }, { word: 'Zipper', emoji: '🤐' }, { word: 'Zero', emoji: '0️⃣' }] },
];

interface AlphabetLabEngineProps {
  initialLetter?: string;
  language: string;
  voiceVolume: number;
  onSaveDrawing: (dataUrl: string, title: string) => void;
  onComplete: () => void;
}

export const AlphabetLabEngine: React.FC<AlphabetLabEngineProps> = ({
  initialLetter = 'A',
  language,
  voiceVolume,
  onSaveDrawing,
  onComplete,
}) => {
  const [selectedUpper, setSelectedUpper] = useState(initialLetter.toUpperCase());
  const [tab, setTab] = useState<'explore' | 'trace' | 'quiz' | 'colour'>('explore');
  const [quizChoice, setQuizChoice] = useState<string | null>(null);

  useEffect(() => {
    const clean = initialLetter.toUpperCase();
    if (ALPHABET_DATA.some((a) => a.upper === clean)) {
      setSelectedUpper(clean);
      setQuizChoice(null);
    }
  }, [initialLetter]);

  const currentIndex = Math.max(
    0,
    ALPHABET_DATA.findIndex((item) => item.upper === selectedUpper)
  );
  const entry = ALPHABET_DATA[currentIndex];

  // Build deterministic 3-choice letter quiz for current letter
  const distractors = [
    ALPHABET_DATA[(currentIndex + 5) % 26].words[0],
    ALPHABET_DATA[(currentIndex + 12) % 26].words[0],
  ];
  const quizOptions =
    currentIndex % 3 === 0
      ? [entry.words[0], distractors[0], distractors[1]]
      : currentIndex % 3 === 1
        ? [distractors[0], entry.words[0], distractors[1]]
        : [distractors[0], distractors[1], entry.words[0]];

  const handleHearLetter = () => {
    speakText(
      `Letter ${entry.upper}. ${entry.upper} is for ${entry.words[0].word}, ${entry.words[1].word}, and ${entry.words[2].word}.`,
      language,
      voiceVolume
    );
  };

  return (
    <div className="space-y-4">
      {/* A–Z Letter Ribbon */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose a letter from A to Z">
        {ALPHABET_DATA.map((item) => (
          <button
            key={item.upper}
            type="button"
            onClick={() => {
              setSelectedUpper(item.upper);
              setQuizChoice(null);
              speakText(`${item.upper} is for ${item.words[0].word}`, language, voiceVolume);
            }}
            className={`h-9 w-9 rounded-xl font-display text-sm font-extrabold transition-colors ${
              item.upper === entry.upper
                ? 'bg-blue-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-400'
            }`}
          >
            {item.upper}
          </button>
        ))}
      </div>

      {/* Sub-mode tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'explore', label: '3D Letter & Words', icon: Volume2 },
            { id: 'trace', label: `Trace ${entry.upper} ${entry.lower}`, icon: PenLine },
            { id: 'quiz', label: 'Sound Quiz', icon: Sparkles },
            { id: 'colour', label: `Colour Letter ${entry.upper}`, icon: Palette },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'explore' && (
        <div className="grid md:grid-cols-[240px_minmax(0,1fr)] gap-4 items-stretch">
          <button
            type="button"
            onClick={handleHearLetter}
            className="rounded-3xl border-2 border-blue-200 bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 p-6 text-white flex flex-col items-center justify-center gap-2 shadow-sm hover:brightness-105 transition-all"
          >
            <span
              className="font-display text-7xl font-extrabold tracking-tight"
              style={{ textShadow: '0 6px 0 rgba(15, 23, 42, 0.25)' }}
            >
              {entry.upper}
              <span className="ml-2 text-amber-300">{entry.lower}</span>
            </span>
            <span className="text-xs font-bold text-blue-100">
              Sound: &ldquo;{entry.phonetic}&rdquo; · Tap to Hear
            </span>
          </button>

          <div className="grid sm:grid-cols-3 gap-3">
            {entry.words.map((w) => (
              <button
                key={w.word}
                type="button"
                onClick={() =>
                  speakText(`${entry.upper} is for ${w.word}`, language, voiceVolume)
                }
                className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col items-center justify-center gap-2 text-center hover:border-blue-400 hover:shadow-xs transition-all"
              >
                <span className="text-4xl" aria-hidden="true">
                  {w.emoji}
                </span>
                <span className="font-display text-base font-extrabold text-slate-900">
                  <span className="text-blue-600">{w.word[0]}</span>
                  {w.word.slice(1)}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                  <Volume2 className="h-3.5 w-3.5" />
                  Listen
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'trace' && (
        <MarkingWritingEngine
          guideText={`${entry.upper} ${entry.lower}`}
          sampleSentence={`${entry.upper} is for ${entry.words[0].word}, ${entry.words[1].word}, and ${entry.words[2].word}!`}
          onComplete={onComplete}
        />
      )}

      {tab === 'quiz' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <p className="font-display text-base font-extrabold text-slate-900">
            Which picture starts with the letter {entry.upper}?
          </p>
          <div className="grid sm:grid-cols-3 gap-3">
            {quizOptions.map((opt) => {
              const isPicked = quizChoice === opt.word;
              const isRight = opt.word === entry.words[0].word;
              return (
                <button
                  key={opt.word}
                  type="button"
                  onClick={() => {
                    setQuizChoice(opt.word);
                    if (isRight) {
                      speakText(`Yes! ${entry.upper} is for ${opt.word}!`, language, voiceVolume);
                      onComplete();
                    } else {
                      speakText(`Try again! ${opt.word} starts with ${opt.word[0]}.`, language, voiceVolume);
                    }
                  }}
                  className={`rounded-2xl border-2 p-4 flex flex-col items-center gap-2 transition-all ${
                    isPicked
                      ? isRight
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-amber-500 bg-amber-50'
                      : 'border-slate-200 bg-white hover:border-blue-500'
                  }`}
                >
                  <span className="text-4xl">{opt.emoji}</span>
                  <span className="font-display text-base font-bold text-slate-900">
                    {opt.word}
                  </span>
                </button>
              );
            })}
          </div>
          {quizChoice && (
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
              {quizChoice === entry.words[0].word ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Awesome! {entry.upper} is for {entry.words[0].word} (+3 Stars earned!)
                </>
              ) : (
                <span className="text-amber-800">
                  Good try! Look for the word that starts with the letter {entry.upper}.
                </span>
              )}
            </p>
          )}
        </div>
      )}

      {tab === 'colour' && (
        <DrawingStudioEngine
          initialTemplate="letter"
          customChar={entry.upper}
          activityTitle={`Alphabet Colouring — Letter ${entry.upper}`}
          onSaveDrawing={onSaveDrawing}
          onComplete={onComplete}
        />
      )}
    </div>
  );
};
