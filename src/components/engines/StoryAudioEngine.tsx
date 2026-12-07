import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Music,
  Play,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { INTERACTIVE_STORIES, KIDS_RHYMES } from '../../data/rhymesAndStories';
import type { AppSettings } from '../../types/app';
import { NOTE_FREQ, playMusicalNote, playSoundEffect } from '../../utils/audioEngine';
import { speakText, stopSpeech, type NarrationSpeed } from '../../utils/speech';

const XYLOPHONE_KEYS = [
  { note: 'C4', label: 'C', solfege: 'Do', color: 'bg-red-500 hover:bg-red-600' },
  { note: 'D4', label: 'D', solfege: 'Re', color: 'bg-orange-500 hover:bg-orange-600' },
  { note: 'E4', label: 'E', solfege: 'Mi', color: 'bg-amber-400 hover:bg-amber-500 text-slate-900' },
  { note: 'F4', label: 'F', solfege: 'Fa', color: 'bg-emerald-500 hover:bg-emerald-600' },
  { note: 'G4', label: 'G', solfege: 'Sol', color: 'bg-sky-500 hover:bg-sky-600' },
  { note: 'A4', label: 'A', solfege: 'La', color: 'bg-blue-600 hover:bg-blue-700' },
  { note: 'B4', label: 'B', solfege: 'Ti', color: 'bg-purple-600 hover:bg-purple-700' },
  { note: 'C5', label: 'C5', solfege: 'Do', color: 'bg-pink-500 hover:bg-pink-600' },
];

interface StoryAudioEngineProps {
  initialMode?: 'story' | 'rhymes';
  seedIndex?: number;
  settings: AppSettings;
  onComplete: () => void;
}

export const StoryAudioEngine: React.FC<StoryAudioEngineProps> = ({
  initialMode = 'story',
  seedIndex = 0,
  settings,
  onComplete,
}) => {
  const [mode, setMode] = useState<'story' | 'rhymes'>(initialMode);
  const [speed, setSpeed] = useState<NarrationSpeed>(settings.narrationSpeed ?? 'normal');

  // Story state
  const [storyIdx, setStoryIdx] = useState(seedIndex % INTERACTIVE_STORIES.length);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [isReadingStory, setIsReadingStory] = useState(false);
  const [storyAnswer, setStoryAnswer] = useState<number | null>(null);

  // Rhymes & Xylophone state
  const [rhymeIdx, setRhymeIdx] = useState(seedIndex % KIDS_RHYMES.length);
  const [isPlayingMelody, setIsPlayingMelody] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(-1);
  const [playedNotesCount, setPlayedNotesCount] = useState(0);
  const melodyTimersRef = useRef<number[]>([]);

  const clearMelodyTimers = () => {
    melodyTimersRef.current.forEach((id) => window.clearTimeout(id));
    melodyTimersRef.current = [];
  };

  useEffect(() => {
    setMode(initialMode);
    setStoryIdx(seedIndex % INTERACTIVE_STORIES.length);
    setRhymeIdx(seedIndex % KIDS_RHYMES.length);
    setChapterIdx(0);
    setStoryAnswer(null);
    stopSpeech();
    clearMelodyTimers();
    setIsReadingStory(false);
    setIsPlayingMelody(false);
    setActiveLineIdx(-1);
  }, [initialMode, seedIndex]);

  useEffect(() => {
    return () => {
      stopSpeech();
      clearMelodyTimers();
    };
  }, []);

  const story = INTERACTIVE_STORIES[storyIdx];
  const scene = story.scenes[chapterIdx];
  const rhyme = KIDS_RHYMES[rhymeIdx];

  const handleReadChapter = () => {
    if (isReadingStory) {
      stopSpeech();
      setIsReadingStory(false);
      return;
    }
    setIsReadingStory(true);
    speakText(
      `${scene.heading}. ${scene.text} ${scene.dialogue}`,
      settings.language,
      settings.voiceVolume,
      () => setIsReadingStory(false),
      speed
    );
  };

  const handleStoryQuizPick = (idx: number) => {
    setStoryAnswer(idx);
    if (idx === story.question.correctIndex) {
      playSoundEffect('correct', settings.soundEffects, settings.voiceVolume);
      onComplete();
    } else {
      playSoundEffect('wrong', settings.soundEffects, settings.voiceVolume);
    }
  };

  const handlePlayRhymeMelody = () => {
    if (isPlayingMelody) {
      clearMelodyTimers();
      setIsPlayingMelody(false);
      setActiveLineIdx(-1);
      return;
    }

    stopSpeech();
    clearMelodyTimers();
    setIsPlayingMelody(true);

    let elapsed = 0;
    rhyme.lines.forEach((line, lIdx) => {
      const lineStartTimer = window.setTimeout(() => {
        setActiveLineIdx(lIdx);
      }, elapsed);
      melodyTimersRef.current.push(lineStartTimer);

      line.notes.forEach((freq) => {
        const noteTimer = window.setTimeout(() => {
          playMusicalNote(freq, Math.max(40, settings.musicVolume), (rhyme.tempoMs / 1000) * 0.9, 'triangle');
        }, elapsed);
        melodyTimersRef.current.push(noteTimer);
        elapsed += rhyme.tempoMs;
      });

      elapsed += 280; // brief breath between lines
    });

    const endTimer = window.setTimeout(() => {
      setIsPlayingMelody(false);
      setActiveLineIdx(-1);
      playSoundEffect('star', settings.soundEffects, settings.voiceVolume);
      onComplete();
    }, elapsed + 100);
    melodyTimersRef.current.push(endTimer);
  };

  const handleReadRhymeAloud = () => {
    clearMelodyTimers();
    setIsPlayingMelody(false);
    const fullLyrics = `${rhyme.title}. ${rhyme.lines.map((l) => l.text).join(' ')}`;
    speakText(fullLyrics, settings.language, settings.voiceVolume, undefined, speed);
  };

  const handleXylophoneTap = (noteKey: string) => {
    const freq = NOTE_FREQ[noteKey];
    if (freq) {
      playMusicalNote(freq, Math.max(50, settings.musicVolume), 0.45, 'triangle');
      const nextCount = playedNotesCount + 1;
      setPlayedNotesCount(nextCount);
      if (nextCount === 5) {
        onComplete();
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode Switcher + Voice Speed */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'story'}
            onClick={() => {
              clearMelodyTimers();
              setIsPlayingMelody(false);
              setMode('story');
            }}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
              mode === 'story' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Storytelling Theater
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'rhymes'}
            onClick={() => {
              stopSpeech();
              setIsReadingStory(false);
              setMode('rhymes');
            }}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
              mode === 'rhymes' ? 'bg-white text-purple-700 shadow-2xs' : 'text-slate-600'
            }`}
          >
            <Music className="h-4 w-4" />
            Music, Rhymes &amp; Xylophone
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-slate-500">Voice Speed:</span>
          {(['slow', 'normal', 'fast'] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setSpeed(sp)}
              className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold capitalize transition-colors ${
                speed === sp
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {sp}
            </button>
          ))}
        </div>
      </div>

      {/* STORYTELLING AUDIO THEATER */}
      {mode === 'story' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {INTERACTIVE_STORIES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  stopSpeech();
                  setIsReadingStory(false);
                  setStoryIdx(idx);
                  setChapterIdx(0);
                  setStoryAnswer(null);
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  storyIdx === idx
                    ? 'border-blue-600 bg-blue-50 text-blue-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{item.emoji}</span>
                <span>{item.title}</span>
              </button>
            ))}
          </div>

          <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-sky-50/80 via-white to-amber-50/40 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-blue-700 tabular-nums">
                  {scene.heading} · Scene {chapterIdx + 1} of {story.scenes.length}
                </p>
                <h3 className="font-display text-xl font-extrabold text-slate-900 mt-0.5">
                  {story.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={handleReadChapter}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold transition-colors ${
                  isReadingStory
                    ? 'bg-slate-900 text-white'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isReadingStory ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {isReadingStory ? 'Stop Narration' : 'Read Scene Aloud'}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-start gap-4 rounded-2xl bg-white border border-blue-100 p-4 sm:p-5">
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-4xl"
              >
                {scene.emoji}
              </div>
              <div className="space-y-2.5">
                <p className="text-sm sm:text-base text-slate-800 leading-relaxed">{scene.text}</p>
                <p className="rounded-xl bg-blue-50/70 px-3.5 py-2 text-sm font-semibold text-blue-900 italic">
                  {scene.dialogue}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={chapterIdx === 0}
                onClick={() => {
                  stopSpeech();
                  setIsReadingStory(false);
                  setChapterIdx((c) => Math.max(0, c - 1));
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous Scene
              </button>

              <span className="text-xs font-semibold text-slate-500">
                Moral: {story.moral}
              </span>

              <button
                type="button"
                disabled={chapterIdx >= story.scenes.length - 1}
                onClick={() => {
                  stopSpeech();
                  setIsReadingStory(false);
                  setChapterIdx((c) => Math.min(story.scenes.length - 1, c + 1));
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-40"
              >
                Next Scene
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Final Scene Story Reflection Check */}
            {chapterIdx === story.scenes.length - 1 && (
              <div className="rounded-2xl border border-emerald-200 bg-white p-4 space-y-3">
                <p className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" />
                  Story Check-In
                </p>
                <p className="font-display text-base font-extrabold text-slate-900">
                  {story.question.prompt}
                </p>
                <div className="grid sm:grid-cols-3 gap-2">
                  {story.question.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleStoryQuizPick(idx)}
                      className={`min-h-[46px] rounded-xl border-2 px-3 py-2 text-left text-xs sm:text-sm font-bold transition-colors ${
                        storyAnswer === idx
                          ? idx === story.question.correctIndex
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                            : 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-blue-500'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {storyAnswer !== null && (
                  <p
                    className={`text-xs sm:text-sm font-semibold ${
                      storyAnswer === story.question.correctIndex
                        ? 'text-emerald-700'
                        : 'text-amber-800'
                    }`}
                  >
                    {storyAnswer === story.question.correctIndex
                      ? `✓ ${story.question.explanation} (+3 Stars!)`
                      : 'Good try! Think back to how the characters solved the problem.'}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MUSIC, RHYMES & RAINBOW XYLOPHONE */}
      {mode === 'rhymes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {KIDS_RHYMES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  clearMelodyTimers();
                  stopSpeech();
                  setIsPlayingMelody(false);
                  setActiveLineIdx(-1);
                  setRhymeIdx(idx);
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  rhymeIdx === idx
                    ? 'border-purple-600 bg-purple-50 text-purple-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{item.emoji}</span>
                <span>{item.title}</span>
              </button>
            ))}
          </div>

          <div className="rounded-3xl border border-purple-100 bg-gradient-to-br from-purple-50/70 via-white to-sky-50/40 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-purple-700">
                  {rhyme.category} · {rhyme.ageGroup}
                </p>
                <h3 className="font-display text-xl font-extrabold text-slate-900 mt-0.5">
                  {rhyme.emoji} {rhyme.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayRhymeMelody}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold transition-colors ${
                    isPlayingMelody
                      ? 'bg-slate-900 text-white'
                      : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  {isPlayingMelody ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {isPlayingMelody ? 'Stop Melody' : 'Play Sing-Along Melody'}
                </button>
                <button
                  type="button"
                  onClick={handleReadRhymeAloud}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 text-xs sm:text-sm font-bold text-purple-800 hover:bg-purple-50"
                >
                  <Volume2 className="h-4 w-4" />
                  Speak Lyrics
                </button>
              </div>
            </div>

            {/* Synchronized Sing-Along Lyrics */}
            <div className="space-y-2 rounded-2xl border border-purple-100 bg-white p-4">
              {rhyme.lines.map((line, idx) => {
                const isActive = activeLineIdx === idx;
                return (
                  <p
                    key={line.text}
                    className={`rounded-xl px-3.5 py-2 font-display text-base sm:text-lg font-bold transition-all ${
                      isActive
                        ? 'bg-amber-100 text-slate-950 scale-[1.01]'
                        : 'text-slate-700'
                    }`}
                  >
                    {isActive ? '🎵 ' : ''}
                    {line.text}
                  </p>
                );
              })}
            </div>

            {/* Interactive 8-Key Rainbow Xylophone */}
            <div className="space-y-2.5 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-700">
                  Interactive Rainbow Xylophone — Tap keys to play your own song!
                </p>
                {playedNotesCount >= 5 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Music Star unlocked (+3 Stars!)
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {XYLOPHONE_KEYS.map((key) => (
                  <button
                    key={key.note}
                    type="button"
                    onClick={() => handleXylophoneTap(key.note)}
                    className={`h-20 rounded-2xl font-display font-extrabold text-white shadow-xs transition-transform active:scale-95 flex flex-col items-center justify-center ${key.color}`}
                  >
                    <span className="text-lg">{key.label}</span>
                    <span className="text-[11px] opacity-90">{key.solfege}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
