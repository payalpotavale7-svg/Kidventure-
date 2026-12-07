import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Music,
  Palette,
  PenLine,
  Puzzle,
  Sparkles,
} from 'lucide-react';
import type { AppSettings, EbookActivity } from '../../types/app';
import { AlphabetLabEngine } from './AlphabetLabEngine';
import { DrawingStudioEngine, type ColoringTemplateId } from './DrawingStudioEngine';
import { MarkingWritingEngine } from './MarkingWritingEngine';
import { MatchPairsEngine, type MatchDeckId } from './MatchPairsEngine';
import { NumbersLabEngine } from './NumbersLabEngine';
import { PuzzleBrainEngine, type PuzzleGameId } from './PuzzleBrainEngine';
import { ScienceLabEngine } from './ScienceLabEngine';
import { SolveAnswerEngine } from './SolveAnswerEngine';
import { StoryAudioEngine } from './StoryAudioEngine';

interface InteractiveEngineRouterProps {
  activity: EbookActivity;
  settings: AppSettings;
  onSaveDrawing: (dataUrl: string, title: string) => void;
  onCompleteActivity: (correctAnswer: boolean) => void;
}

function inferAlphabetLetter(activity: EbookActivity): string {
  // January Days 1–26 map cleanly to A–Z, or detect single letter in title
  if (activity.monthId === 1 && activity.dayOfMonth >= 1 && activity.dayOfMonth <= 26) {
    return String.fromCharCode(64 + activity.dayOfMonth);
  }
  const match = activity.title.match(/\b([A-Z])\b/);
  return match ? match[1] : 'A';
}

function inferInitialNumber(activity: EbookActivity): number {
  const numMatch = activity.title.match(/\b(\d{1,3})\b/);
  if (numMatch) {
    const parsed = Number(numMatch[1]);
    if (parsed >= 1 && parsed <= 100) return parsed;
  }
  return Math.max(1, Math.min(100, activity.dayOfMonth));
}

function inferColoringTemplate(activity: EbookActivity): ColoringTemplateId {
  const hay = `${activity.title} ${activity.keywords.join(' ')}`.toLowerCase();
  if (/butterfly|insect/.test(hay)) return 'butterfly';
  if (/tiger|animal|lion|zoo|cat|pet/.test(hay)) return 'tiger';
  if (/bird|owl|peacock|wing|feather/.test(hay)) return 'peacock';
  if (/flower|sunflower|rose|garden|petal/.test(hay)) return 'sunflower';
  if (/apple|fruit|mango|berry/.test(hay)) return 'apple';
  if (/carrot|vegetable|farm/.test(hay)) return 'carrot';
  if (/rocket|space|planet|star/.test(hay)) return 'rocket';
  if (/boat|ship|ocean|sea|water|vehicle|car|train/.test(hay)) return 'sailboat';
  if (/castle|palace|house|home|king|queen/.test(hay)) return 'castle';
  if (/diya|festival|diwali|lamp|light|celebrat/.test(hay)) return 'diya';
  if (/mountain|nature|tree|forest|rainbow|sky/.test(hay)) return 'mountain';
  if (/alphabet|letter/.test(hay)) return 'letter';
  if (/number|count|math/.test(hay)) return 'number';
  if (/free|blank|doodle|sketch|create/.test(hay)) return 'blank';
  return 'sun';
}

function inferMatchDeck(activity: EbookActivity): MatchDeckId {
  const hay = `${activity.title} ${activity.keywords.join(' ')}`.toLowerCase();
  if (/sound|roar|moo|quack/.test(hay)) return 'animal-sounds';
  if (/animal|wildlife|zoo|pet/.test(hay)) return 'animals-names';
  if (/opposite|antonym|day|night/.test(hay)) return 'opposites';
  if (/shape|circle|triangle|square/.test(hay)) return 'shapes';
  if (/colour|color|rainbow/.test(hay)) return 'colours';
  if (/number|count|math|quantity/.test(hay)) return 'numbers-quantities';
  if (/alphabet|letter|phonics/.test(hay)) return 'alphabets-objects';
  return 'pictures-words';
}

function inferPuzzleGame(activity: EbookActivity): PuzzleGameId {
  const hay = `${activity.title} ${activity.keywords.join(' ')}`.toLowerCase();
  if (/sudoku/.test(hay)) return 'sudoku';
  if (/maze|path|labyrinth/.test(hay)) return 'maze';
  if (/word|search|hidden|spell/.test(hay)) return 'wordsearch';
  if (/jigsaw|picture|tile/.test(hay)) return 'jigsaw';
  if (/difference|spot|detail|observe/.test(hay)) return 'difference';
  if (/pattern|sequence|order|logic|series/.test(hay)) return 'pattern';
  return 'memory';
}

type WorkspaceTab = 'primary' | 'quiz' | 'draw' | 'trace';

export const InteractiveEngineRouter: React.FC<InteractiveEngineRouterProps> = ({
  activity,
  settings,
  onSaveDrawing,
  onCompleteActivity,
}) => {
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('primary');

  useEffect(() => {
    setWorkspaceTab('primary');
  }, [activity.id]);

  const primaryLabel = (() => {
    switch (activity.interactiveType) {
      case 'alphabet-lab':
        return 'Alphabet A–Z Lab';
      case 'numbers-lab':
        return 'Numbers 1–100 & Math Lab';
      case 'drawing-colouring':
        return 'Drawing & Colouring Studio';
      case 'science-lab':
        return 'Science Discovery Lab';
      case 'puzzle-brain':
        return 'Puzzles & Brain Games';
      case 'match-pairs':
        return 'Match the Pairs';
      case 'marking-writing':
        return 'Tracing & Marking Pad';
      case 'story-audio':
        return activity.category === 'music-rhymes' || activity.monthId === 11
          ? 'Music, Rhymes & Xylophone'
          : 'Storytelling Audio Theater';
      case 'craft-guide':
        return 'Craft Design Canvas';
      case 'solve-answer':
      default:
        return 'Solve & Answer Studio';
    }
  })();

  const renderPrimaryEngine = () => {
    switch (activity.interactiveType) {
      case 'alphabet-lab':
        return (
          <AlphabetLabEngine
            initialLetter={inferAlphabetLetter(activity)}
            language={settings.language}
            voiceVolume={settings.voiceVolume}
            onSaveDrawing={onSaveDrawing}
            onComplete={() => onCompleteActivity(true)}
          />
        );
      case 'numbers-lab':
        return (
          <NumbersLabEngine
            initialNumber={inferInitialNumber(activity)}
            language={settings.language}
            voiceVolume={settings.voiceVolume}
            onComplete={() => onCompleteActivity(true)}
          />
        );
      case 'drawing-colouring':
      case 'craft-guide':
        return (
          <DrawingStudioEngine
            initialTemplate={inferColoringTemplate(activity)}
            customChar={inferAlphabetLetter(activity)}
            activityTitle={activity.title}
            onSaveDrawing={onSaveDrawing}
            onComplete={() => onCompleteActivity(true)}
          />
        );
      case 'science-lab':
        return (
          <ScienceLabEngine
            activity={activity}
            onComplete={() => onCompleteActivity(true)}
          />
        );
      case 'puzzle-brain':
        return (
          <PuzzleBrainEngine
            initialGame={inferPuzzleGame(activity)}
            onComplete={() => onCompleteActivity(true)}
          />
        );
      case 'match-pairs':
        return (
          <MatchPairsEngine
            initialDeck={inferMatchDeck(activity)}
            language={settings.language}
            voiceVolume={settings.voiceVolume}
            onComplete={() => onCompleteActivity(true)}
          />
        );
      case 'marking-writing':
        return (
          <MarkingWritingEngine
            guideText={
              activity.monthId === 1
                ? `${inferAlphabetLetter(activity)} ${inferAlphabetLetter(activity).toLowerCase()}`
                : activity.title.slice(0, 6)
            }
            sampleSentence={`${activity.title}. ${activity.instructions}`}
            onComplete={() => onCompleteActivity(true)}
          />
        );
      case 'story-audio':
        return (
          <StoryAudioEngine
            initialMode={
              activity.category === 'music-rhymes' || activity.monthId === 11
                ? 'rhymes'
                : 'story'
            }
            seedIndex={activity.dayOfMonth - 1}
            settings={settings}
            onComplete={() => onCompleteActivity(true)}
          />
        );
      case 'solve-answer':
      default:
        return (
          <SolveAnswerEngine
            activity={activity}
            soundEffects={settings.soundEffects}
            voiceVolume={settings.voiceVolume}
            onComplete={(correct) => onCompleteActivity(correct)}
          />
        );
    }
  };

  const isPrimarySolve = activity.interactiveType === 'solve-answer';
  const isPrimaryDraw =
    activity.interactiveType === 'drawing-colouring' || activity.interactiveType === 'craft-guide';
  const isPrimaryTrace = activity.interactiveType === 'marking-writing';

  return (
    <section
      aria-label="Interactive activity workspace"
      className="rounded-3xl border border-blue-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            {activity.interactiveType === 'science-lab' ? (
              <FlaskConical className="h-5 w-5" />
            ) : activity.interactiveType === 'puzzle-brain' ? (
              <Puzzle className="h-5 w-5" />
            ) : activity.interactiveType === 'story-audio' ? (
              <Music className="h-5 w-5" />
            ) : isPrimaryDraw ? (
              <Palette className="h-5 w-5" />
            ) : (
              <Sparkles className="h-5 w-5" />
            )}
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Interactive Activity Workspace
            </h2>
            <p className="text-xs font-medium text-slate-500">
              {primaryLabel} · Page {activity.pageNumber}
            </p>
          </div>
        </div>

        {/* Clean Workspace Switcher */}
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={workspaceTab === 'primary'}
            onClick={() => setWorkspaceTab('primary')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
              workspaceTab === 'primary'
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {primaryLabel}
          </button>

          {!isPrimarySolve && (
            <button
              type="button"
              role="tab"
              aria-selected={workspaceTab === 'quiz'}
              onClick={() => setWorkspaceTab('quiz')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
                workspaceTab === 'quiz'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Solve &amp; Answer
            </button>
          )}

          {!isPrimaryDraw && (
            <button
              type="button"
              role="tab"
              aria-selected={workspaceTab === 'draw'}
              onClick={() => setWorkspaceTab('draw')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
                workspaceTab === 'draw'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              Draw / Colour
            </button>
          )}

          {!isPrimaryTrace && (
            <button
              type="button"
              role="tab"
              aria-selected={workspaceTab === 'trace'}
              onClick={() => setWorkspaceTab('trace')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
                workspaceTab === 'trace'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Trace &amp; Mark
            </button>
          )}
        </div>
      </div>

      <div>
        {workspaceTab === 'primary' && renderPrimaryEngine()}
        {workspaceTab === 'quiz' && (
          <SolveAnswerEngine
            activity={activity}
            onComplete={(correct) => onCompleteActivity(correct)}
          />
        )}
        {workspaceTab === 'draw' && (
          <DrawingStudioEngine
            initialTemplate={inferColoringTemplate(activity)}
            customChar={inferAlphabetLetter(activity)}
            activityTitle={activity.title}
            onSaveDrawing={onSaveDrawing}
            onComplete={() => onCompleteActivity(true)}
          />
        )}
        {workspaceTab === 'trace' && (
          <MarkingWritingEngine
            guideText={
              activity.monthId === 2
                ? String(inferInitialNumber(activity))
                : `${inferAlphabetLetter(activity)} ${inferAlphabetLetter(activity).toLowerCase()}`
            }
            sampleSentence={`${activity.title}. ${activity.instructions}`}
            onComplete={() => onCompleteActivity(true)}
          />
        )}
      </div>
    </section>
  );
};
