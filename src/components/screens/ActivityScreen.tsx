import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  Lightbulb,
  Printer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getActivityById,
  getActivityByPage,
  getCompletionStatus,
} from '../../data/ebook/ebookCatalog';
import { getTranslations } from '../../data/translations';
import type { AppSettings, ChildProgressData } from '../../types/app';
import { playSoundEffect } from '../../utils/audioEngine';
import { speakText, stopSpeech } from '../../utils/speech';
import { downloadActivityWorksheetPng } from '../../utils/worksheetPrinter';
import { SafeImage } from '../common/BrandLogo';
import { InteractiveEngineRouter } from '../engines/InteractiveEngineRouter';

interface ActivityScreenProps {
  activityId: string;
  settings: AppSettings;
  progress: ChildProgressData;
  onBack: () => void;
  onNavigateActivity: (activityId: string, monthId: number) => void;
  onOpenPage: (pageNumber: number) => void;
  onToggleBookmark: (activityId: string) => void;
  onCompleteActivity: (activityId: string, answeredCorrectly: boolean) => void;
  onSaveDrawing: (activityId: string, title: string, dataUrl: string) => void;
}

export const ActivityScreen: React.FC<ActivityScreenProps> = ({
  activityId,
  settings,
  progress,
  onBack,
  onNavigateActivity,
  onOpenPage,
  onToggleBookmark,
  onCompleteActivity,
  onSaveDrawing,
}) => {
  const activity = getActivityById(activityId);
  const t = getTranslations(settings.language);
  const localizedMonthName = t.monthly.months[activity.monthId - 1] ?? activity.monthName;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [jumpInput, setJumpInput] = useState(String(activity.pageNumber));

  useEffect(() => {
    setJumpInput(String(activity.pageNumber));
    stopSpeech();
    setIsSpeaking(false);
  }, [activity.id, activity.pageNumber]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const isBookmarked = progress.bookmarkedActivityIds.includes(activity.id);
  const status = getCompletionStatus(activity.id, progress);

  const prevActivity =
    activity.pageNumber > 1 ? getActivityByPage(activity.pageNumber - 1) : undefined;
  const nextActivity =
    activity.pageNumber < 365 ? getActivityByPage(activity.pageNumber + 1) : undefined;

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakText(
      `${activity.audioInfo.narrationText} ${activity.instructions}`,
      settings.language || activity.audioInfo.defaultLang,
      settings.voiceVolume,
      () => setIsSpeaking(false),
      settings.narrationSpeed
    );
  };

  const handleTurnPage = (targetId: string, monthId: number) => {
    playSoundEffect('page-turn', settings.soundEffects, settings.voiceVolume);
    onNavigateActivity(targetId, monthId);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' && prevActivity) {
        playSoundEffect('page-turn', settings.soundEffects, settings.voiceVolume);
        onNavigateActivity(prevActivity.id, prevActivity.monthId);
      } else if (e.key === 'ArrowRight' && nextActivity) {
        playSoundEffect('page-turn', settings.soundEffects, settings.voiceVolume);
        onNavigateActivity(nextActivity.id, nextActivity.monthId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    prevActivity,
    nextActivity,
    onNavigateActivity,
    settings.soundEffects,
    settings.voiceVolume,
  ]);

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(jumpInput);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 365) {
      onOpenPage(parsed);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Activity Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.activity.backTo} {localizedMonthName}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSpeak}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
              isSpeaking
                ? 'bg-blue-600 text-white'
                : 'border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100'
            }`}
          >
            {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {isSpeaking ? t.activity.stopVoice : t.activity.listenAloud}
          </button>

          <button
            type="button"
            onClick={() => downloadActivityWorksheetPng(activity)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Save Worksheet
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(activity.id)}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Save bookmark'}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
              isBookmarked
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
            {isBookmarked ? t.activity.bookmarked : t.activity.bookmark}
          </button>
        </div>
      </div>

      {/* Digital eBook Page Overview Banner */}
      <section className="rounded-3xl border border-blue-100 bg-white overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 relative min-h-[210px] bg-sky-50 overflow-hidden">
            <SafeImage
              imageKey={activity.images.illustrationKey}
              alt={activity.images.caption}
              className="h-full w-full object-cover"
              eager
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/35 to-transparent px-4 py-3.5 flex items-end justify-between gap-2">
              <div className="flex items-center gap-2.5 text-white min-w-0">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/95 text-2xl shadow-xs"
                >
                  {activity.images.sceneEmoji}
                </span>
                <p className="text-xs font-semibold truncate">{activity.images.caption}</p>
              </div>
              <span className="font-mono text-xs font-semibold text-white/90 whitespace-nowrap tabular-nums">
                Page {activity.pageNumber} / 365
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 p-5 sm:p-6 space-y-4">
            {/* Clean Unboxed eBook Metadata */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-blue-700 tabular-nums">
              <span className="font-mono uppercase">{activity.id}</span>
              <span aria-hidden="true">·</span>
              <span>
                {activity.monthName} Day {activity.dayOfMonth} (Day {activity.dayNumber} of 365)
              </span>
              <span aria-hidden="true">·</span>
              <span>{activity.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>Ages {activity.ageGroup}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  status === 'completed'
                    ? 'inline-flex items-center gap-1 text-emerald-700 font-bold'
                    : 'text-slate-600'
                }
              >
                {status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                {status === 'completed'
                  ? 'Completed (+3 Stars)'
                  : status === 'in-progress'
                    ? 'In Progress'
                    : 'Not Started'}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {activity.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {activity.instructions}
            </p>

            <div className="rounded-2xl bg-blue-50/60 border border-blue-100 p-3.5 flex items-start gap-2.5">
              <Lightbulb className="h-5 w-5 shrink-0 text-amber-500 mt-0.5" />
              <div className="text-xs sm:text-sm text-slate-800">
                <span className="font-bold text-slate-900">{t.activity.example}: </span>
                {activity.example}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Centerpiece Phase 3 Interactive Activity Engine */}
      <InteractiveEngineRouter
        activity={activity}
        settings={settings}
        onSaveDrawing={(dataUrl, title) => onSaveDrawing(activity.id, title, dataUrl)}
        onCompleteActivity={(correct) => onCompleteActivity(activity.id, correct)}
      />

      {/* Full eBook Guide: Steps, Learning Objectives, Materials & Audio Info */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-xs font-bold text-slate-500">{t.activity.stepsHeading}</h2>
            <ol className="mt-2.5 space-y-1.5 text-sm text-slate-700 list-decimal pl-5">
              {activity.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-xs font-bold text-slate-500">{t.activity.objectivesHeading}</h2>
            <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700 list-disc pl-5">
              {activity.learningObjectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </div>
        </div>

        {activity.materials && activity.materials.length > 0 && (
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <ClipboardList className="h-4 w-4 text-emerald-600" />
              <span>Materials Needed</span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-slate-700 list-disc pl-5">
              {activity.materials.map((mat) => (
                <li key={mat}>{mat}</li>
              ))}
            </ul>
            {activity.safetyNote && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <span>
                  <strong>Safety Note:</strong> {activity.safetyNote}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="border-t border-slate-100 pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
          <span>Audio Guide: {activity.audioInfo.soundCue}</span>
          <span>~{activity.audioInfo.estimatedDurationSec}s narration · Tap Listen Aloud</span>
        </div>
      </section>

      {/* Page-by-Page Digital Book Navigation Bar (Pages 1 to 365) */}
      <nav
        aria-label="Digital Book Page Navigation"
        className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-slate-200/80 pt-6"
      >
        {prevActivity ? (
          <button
            type="button"
            onClick={() => handleTurnPage(prevActivity.id, prevActivity.monthId)}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap tabular-nums"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.activity.page} {prevActivity.pageNumber}
          </button>
        ) : (
          <span className="text-xs font-medium text-slate-400 self-center">Start of Book (Page 1)</span>
        )}

        <form onSubmit={handleJumpSubmit} className="flex items-center justify-center gap-2">
          <label htmlFor="page-jump-input" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
            {t.activity.jumpToPage}
          </label>
          <input
            id="page-jump-input"
            type="number"
            min={1}
            max={365}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            className="w-20 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-center text-sm font-bold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
          />
          <span className="text-xs text-slate-500 tabular-nums">/ 365</span>
          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {t.activity.go}
          </button>
        </form>

        {nextActivity ? (
          <button
            type="button"
            onClick={() => handleTurnPage(nextActivity.id, nextActivity.monthId)}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors whitespace-nowrap tabular-nums"
          >
            {t.activity.page} {nextActivity.pageNumber}
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <span className="text-xs font-semibold text-emerald-700 self-center">
            Page 365 — End of Book!
          </span>
        )}
      </nav>
    </div>
  );
};
