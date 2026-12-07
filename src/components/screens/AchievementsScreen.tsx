import React from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  Download,
  Flame,
  Lock,
  Palette,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  ALL_365_ACTIVITIES,
  getActivitiesByMonth,
  getAllEffectiveActivities,
} from '../../data/ebook/ebookCatalog';
import {
  computeStreakInfo,
  getExplorerLevel,
  STICKER_CATALOG,
} from '../../data/gamification';
import { MONTHS_STRUCTURE } from '../../data/phase1Structure';
import { getTranslations } from '../../data/translations';
import type { ChildProfile, ChildProgressData } from '../../types/app';
import { CertificateGenerator } from '../common/CertificateGenerator';

interface AchievementsScreenProps {
  activeChild: ChildProfile | null;
  progress: ChildProgressData;
  language: string;
  onStartActivity: (activityId: string, monthId: number) => void;
  onDeleteDrawing: (drawingId: string) => void;
  onClaimSticker: (stickerId: string) => void;
}

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({
  activeChild,
  progress,
  language,
  onStartActivity,
  onDeleteDrawing,
  onClaimSticker,
}) => {
  const t = getTranslations(language);
  const completedCount = progress.completedActivityIds.length;
  const totalActivities = ALL_365_ACTIVITIES.length;
  const savedDrawings = progress.savedDrawings ?? [];
  const claimedStickers = progress.claimedStickerIds ?? [];
  const levelInfo = getExplorerLevel(progress.starsEarned);
  const streak = computeStreakInfo(progress.activityDates ?? []);

  const completedMonthsCount = MONTHS_STRUCTURE.filter((month) => {
    const items = getActivitiesByMonth(month.id);
    return items.every((item) => progress.completedActivityIds.includes(item.id));
  }).length;

  const milestones = [
    {
      id: 'first-star',
      title: 'First Day Explorer',
      requirement: 'Complete your first daily activity in the 365-day book',
      unlocked: completedCount >= 1,
    },
    {
      id: 'creative-artist',
      title: 'Creative Artist',
      requirement: 'Save your first artwork in the Drawing & Colouring Studio',
      unlocked: savedDrawings.length >= 1,
    },
    {
      id: 'week-streak',
      title: '7-Day Adventurer',
      requirement: 'Complete 7 unique daily activities',
      unlocked: completedCount >= 7,
    },
    {
      id: 'bookworm',
      title: 'Favourite Collector',
      requirement: 'Bookmark at least 1 activity page to revisit later',
      unlocked: progress.bookmarkedActivityIds.length >= 1,
    },
    {
      id: 'month-champ',
      title: 'Monthly Champion',
      requirement: 'Complete every daily activity in any full month',
      unlocked: completedMonthsCount >= 1,
    },
    {
      id: 'full-year',
      title: '365 Days of Fun Master',
      requirement: 'Complete all 365 daily activities from Day 1 to Day 365',
      unlocked: completedCount >= totalActivities,
    },
  ];

  const effectiveActivities = getAllEffectiveActivities();
  const nextUnfinished =
    effectiveActivities.find(
      (a) => !progress.completedActivityIds.includes(a.id)
    ) ?? effectiveActivities[0];

  const handleDownloadSaved = (dataUrl: string, title: string) => {
    const link = document.createElement('a');
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            Real Progress · {activeChild?.nickname ?? 'Explorer'}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            {t.achievements.heading}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            Track your Explorer Rank, daily learning streak, collectible Sticker Book, printable certificates, and Drawing Gallery.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartActivity(nextUnfinished.id, nextUnfinished.monthId)}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          {t.home.continueLearning}: Day {nextUnfinished.dayNumber}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Explorer Rank & 7-Day Learning Streak Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-600 p-6 text-white flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <span
                aria-hidden="true"
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-3xl"
              >
                {levelInfo.emoji}
              </span>
              <div>
                <p className="text-xs font-semibold text-blue-100">
                  Explorer Rank · Level {levelInfo.level}
                </p>
                <h2 className="font-display text-2xl font-extrabold">{levelInfo.title}</h2>
              </div>
            </div>
            <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
              {progress.starsEarned} ★
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-blue-100 tabular-nums">
              <span>Level Progress</span>
              <span>
                {levelInfo.nextThreshold
                  ? `${levelInfo.nextThreshold - progress.starsEarned} stars to Level ${levelInfo.level + 1}`
                  : 'Maximum Rank Achieved!'}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-300 transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-3xl border border-orange-200 bg-white p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                <Flame className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Daily Learning Streak
                </h2>
                <p className="text-xs text-slate-500 tabular-nums">
                  Current: <strong className="text-slate-800">{streak.currentStreak} day{streak.currentStreak === 1 ? '' : 's'}</strong> · Best: <strong className="text-slate-800">{streak.longestStreak} day{streak.longestStreak === 1 ? '' : 's'}</strong>
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-700">
              {streak.activeToday ? '✓ Active Today' : 'Play 1 activity today'}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {streak.last7Days.map((day) => (
              <div
                key={day.dateKey}
                className={`rounded-2xl border p-2 text-center ${
                  day.completed
                    ? 'border-orange-300 bg-orange-50 text-orange-800'
                    : 'border-slate-200 bg-slate-50/70 text-slate-400'
                }`}
              >
                <span className="block text-[11px] font-bold">{day.dayLabel}</span>
                <span className="mt-1 block text-base">
                  {day.completed ? '🔥' : '·'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Real Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl border border-amber-100 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">{t.achievements.starsEarned}</span>
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
          </div>
          <p className="mt-3 font-display text-4xl font-extrabold text-slate-900 tabular-nums">
            {progress.starsEarned}
          </p>
          <p className="mt-1 text-xs text-slate-500">Earned by solving daily activities</p>
        </div>

        <div className="rounded-3xl border border-blue-100 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">{t.achievements.daysCompleted}</span>
            <CheckCircle2 className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-3 font-display text-4xl font-extrabold text-slate-900 tabular-nums">
            {completedCount}{' '}
            <span className="text-lg font-semibold text-slate-400">/ {totalActivities}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {totalActivities - completedCount} days remaining
          </p>
        </div>

        <div className="rounded-3xl border border-purple-100 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">{t.achievements.savedBookmarks}</span>
            <Bookmark className="h-5 w-5 text-purple-600" />
          </div>
          <p className="mt-3 font-display text-4xl font-extrabold text-slate-900 tabular-nums">
            {progress.bookmarkedActivityIds.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Favourite pages saved</p>
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">{t.achievements.savedDrawings}</span>
            <Palette className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 font-display text-4xl font-extrabold text-slate-900 tabular-nums">
            {savedDrawings.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Artwork in Drawing Gallery</p>
        </div>
      </div>

      {/* Interactive Collectible Sticker Book */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900 inline-flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              My Sticker Book Album
            </h2>
            <p className="text-sm text-slate-600">
              Complete activities to unlock collectible stickers and tap Claim to place them in your album!
            </p>
          </div>
          <span className="text-xs font-bold text-blue-700 tabular-nums">
            {claimedStickers.length} / {STICKER_CATALOG.length} Collected
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {STICKER_CATALOG.map((sticker) => {
            const unlocked = sticker.isUnlocked(progress, streak);
            const claimed = claimedStickers.includes(sticker.id);

            return (
              <div
                key={sticker.id}
                className={`rounded-3xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                  claimed
                    ? 'border-amber-300 bg-amber-50/60'
                    : unlocked
                      ? 'border-blue-300 bg-blue-50/40'
                      : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${
                      claimed || unlocked ? 'bg-white shadow-2xs' : 'bg-slate-100 grayscale opacity-45'
                    }`}
                  >
                    {sticker.emoji}
                  </span>
                  {!unlocked && <Lock className="h-4 w-4 text-slate-300 shrink-0" />}
                </div>

                <div>
                  <h3 className="font-display text-sm font-extrabold text-slate-900">
                    {sticker.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">{sticker.requirementLabel}</p>
                </div>

                {claimed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    In My Album
                  </span>
                ) : unlocked ? (
                  <button
                    type="button"
                    onClick={() => onClaimSticker(sticker.id)}
                    className="min-h-[38px] w-full rounded-xl bg-amber-500 px-3 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition-colors"
                  >
                    Claim Sticker!
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-400">Locked</span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Printable Achievement Certificate Studio */}
      <CertificateGenerator
        activeChild={activeChild}
        progress={progress}
        streak={streak}
      />

      {/* My Drawing Gallery */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              {t.achievements.drawingGallery}
            </h2>
            <p className="text-sm text-slate-600">
              Drawings saved from the Drawing &amp; Colouring Studio appear right here.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartActivity('day-060', 3)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 text-xs font-bold text-blue-800 hover:bg-blue-100 transition-colors"
          >
            <Palette className="h-4 w-4" />
            {t.achievements.openDrawingStudio}
          </button>
        </div>

        {savedDrawings.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-3">
            <p className="font-display text-lg font-bold text-slate-800">
              No saved drawings yet
            </p>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Visit any Drawing &amp; Colouring activity (such as March Day 1) and tap Save Drawing to display your artwork here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedDrawings.map((drawing) => (
              <div
                key={drawing.id}
                className="rounded-3xl border border-slate-200 bg-white overflow-hidden flex flex-col"
              >
                <div className="aspect-[320/210] bg-slate-50 border-b border-slate-100 overflow-hidden">
                  <img
                    src={drawing.dataUrl}
                    alt={drawing.title}
                    className="h-full w-full object-contain bg-white"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                      {drawing.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {new Date(drawing.savedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownloadSaved(drawing.dataUrl, drawing.title)}
                      aria-label={`Download ${drawing.title}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDrawing(drawing.id)}
                      aria-label={`Delete ${drawing.title}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Milestone Badges */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-extrabold text-slate-900">
          {t.achievements.explorerBadges}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {milestones.map((badge) => (
            <div
              key={badge.id}
              className={`flex items-start gap-4 rounded-3xl border p-5 ${
                badge.unlocked
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  badge.unlocked
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                <Award className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500">
                  {badge.unlocked ? 'Unlocked' : 'In Progress'}
                </p>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">{badge.requirement}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
