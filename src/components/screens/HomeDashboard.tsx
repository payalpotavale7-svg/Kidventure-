import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Compass,
  Flame,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Star,
  X,
} from 'lucide-react';
import { BRAND_INFO } from '../../data/brandAssets';
import { getDailyAdventurePlan } from '../../data/dailyMissions';
import {
  ALL_365_ACTIVITIES,
  getActivityById,
  getAllEffectiveActivities,
  searchEbookActivities,
} from '../../data/ebook/ebookCatalog';
import {
  computeStreakInfo,
  getExplorerLevel,
  getTodaysSpotlightActivity,
} from '../../data/gamification';
import {
  AVATAR_OPTIONS,
  HOME_LEARNING_HUBS,
  MONTHS_STRUCTURE,
} from '../../data/phase1Structure';
import { getTranslations } from '../../data/translations';
import type { ChildProfile, ChildProgressData, LearningCategoryId } from '../../types/app';
import { SafeImage } from '../common/BrandLogo';
import { CategoryIcon, getAccentClasses } from '../common/CategoryIcon';
import { PWAInstallButton } from '../common/PWAControls';

interface HomeDashboardProps {
  activeChild: ChildProfile | null;
  childrenList?: ChildProfile[];
  progress: ChildProgressData;
  language: string;
  hiddenCategories?: LearningCategoryId[];
  onSwitchChild?: (childId: string) => void;
  onStartLearning: () => void;
  onContinueLearning: () => void;
  onOpenJourney: () => void;
  onOpenMonth: (monthId: number) => void;
  onOpenActivity: (activityId: string, monthId?: number) => void;
  onOpenAchievements: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  activeChild,
  childrenList = [],
  progress,
  language,
  hiddenCategories = [],
  onSwitchChild,
  onStartLearning,
  onContinueLearning,
  onOpenJourney,
  onOpenMonth,
  onOpenActivity,
  onOpenAchievements,
}) => {
  const t = getTranslations(language);
  const [searchQuery, setSearchQuery] = useState('');

  const avatarInfo = AVATAR_OPTIONS.find((a) => a.id === activeChild?.avatar) ?? AVATAR_OPTIONS[0];

  const lastActivity = useMemo(() => {
    if (!progress.lastOpenedActivityId) return undefined;
    return getActivityById(progress.lastOpenedActivityId);
  }, [progress.lastOpenedActivityId]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchEbookActivities({ query: searchQuery });
  }, [searchQuery]);

  const matchedMonth = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const pageMatch = q.match(/^(?:page|day|#)?\s*(\d{1,3})$/);
    const num = pageMatch ? Number(pageMatch[1]) : null;
    return (
      MONTHS_STRUCTURE.find(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.theme.toLowerCase().includes(q) ||
          (num !== null && num >= m.startPage && num <= m.endPage)
      ) ?? null
    );
  }, [searchQuery]);

  const totalActivities = ALL_365_ACTIVITIES.length;
  const explorerLevel = getExplorerLevel(progress.starsEarned);
  const streak = computeStreakInfo(progress.activityDates ?? []);
  const todaysSpotlight = useMemo(() => getTodaysSpotlightActivity(), []);
  const dailyPlan = useMemo(
    () => getDailyAdventurePlan(activeChild?.ageGroup ?? 'all', progress, hiddenCategories),
    [activeChild?.ageGroup, progress, hiddenCategories]
  );
  const dailyDoneCount = dailyPlan.filter((m) => m.completed).length;

  const handleSurpriseMe = () => {
    const visible = getAllEffectiveActivities().filter(
      (a) => !hiddenCategories.includes(a.category)
    );
    const uncompleted = visible.filter((a) => !progress.completedActivityIds.includes(a.id));
    const ageMatched = activeChild?.ageGroup
      ? uncompleted.filter((a) => a.ageGroup === activeChild.ageGroup)
      : uncompleted;
    const pool = ageMatched.length > 0 ? ageMatched : uncompleted.length > 0 ? uncompleted : visible;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) {
      onOpenActivity(pick.id, pick.monthId);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
      {/* Section 1: Greeting + Hero Focal Anchor */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-8 border border-blue-100/90 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl text-2xl ${avatarInfo.bg}`}
                >
                  {avatarInfo.emoji}
                </span>
                <div>
                  <p className="text-xs font-semibold text-blue-700">
                    {t.home.welcomeBack} · Level {explorerLevel.level} {explorerLevel.title} · Ages {activeChild?.ageGroup ?? '3–12'}
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {t.home.hiPrefix}, {activeChild?.nickname ?? 'Explorer'}!
                  </h1>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenAchievements}
                className="inline-flex min-h-[44px] items-center gap-3 rounded-2xl bg-amber-50 px-4 py-2 text-sm font-bold text-amber-800 transition-colors hover:bg-amber-100 tabular-nums whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  {progress.starsEarned} {t.home.stars}
                </span>
                <span aria-hidden="true" className="text-amber-300">|</span>
                <span className="inline-flex items-center gap-1 text-orange-700">
                  <Flame className="h-4 w-4" />
                  {streak.currentStreak}d
                </span>
              </button>
            </div>

            <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
              Explore all <strong className="text-slate-900">{totalActivities} daily activities</strong> from{' '}
              <span className="font-semibold text-slate-800">{BRAND_INFO.ebookTitle}</span> with{' '}
              <strong className="text-slate-900">{BRAND_INFO.mascotName}</strong>.
            </p>

            {/* Today's Day-of-Year Adventure Spotlight */}
            <div className="mt-4 rounded-2xl border border-amber-200/80 bg-amber-50/50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-xl shrink-0" aria-hidden="true">
                  {todaysSpotlight.images.sceneEmoji}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-amber-800 tabular-nums">
                    Today’s Adventure Spotlight · Day {todaysSpotlight.dayNumber}
                  </p>
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {todaysSpotlight.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenActivity(todaysSpotlight.id, todaysSpotlight.monthId)}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-amber-500 px-3.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
              >
                Play Today’s Page
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            {/* Quick Sibling Switcher when family has 2+ child profiles */}
            {childrenList.length > 1 && onSwitchChild && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-500">Switch learner:</span>
                {childrenList.map((child) => {
                  const av = AVATAR_OPTIONS.find((a) => a.id === child.avatar) ?? AVATAR_OPTIONS[0];
                  const isCurrent = child.id === activeChild?.id;
                  return (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => onSwitchChild(child.id)}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-bold transition-colors ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-50 text-blue-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span aria-hidden="true">{av.emoji}</span>
                      <span>{child.nickname}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartLearning}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-sm sm:text-base font-bold text-white shadow-xs transition-all hover:bg-blue-700 active:scale-[0.98] whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" />
              {t.home.startLearning}
            </button>

            <button
              type="button"
              onClick={onContinueLearning}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50/70 px-5 py-3 text-sm sm:text-base font-semibold text-blue-800 transition-colors hover:bg-blue-100/70 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              {lastActivity
                ? `${t.home.continueLearning}: ${t.activity.page} ${lastActivity.pageNumber}`
                : t.home.continueLearning}
            </button>

            <button
              type="button"
              onClick={onOpenJourney}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm sm:text-base font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <Calendar className="h-4 w-4 text-purple-600" />
              {t.home.journeyBtn}
            </button>

            <button
              type="button"
              onClick={handleSurpriseMe}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-purple-200 bg-purple-50/70 px-4 py-3 text-sm font-bold text-purple-800 transition-colors hover:bg-purple-100 whitespace-nowrap"
            >
              <Shuffle className="h-4 w-4" />
              Surprise Me!
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-blue-100/90 bg-white flex flex-col">
          <div className="relative flex-1 min-h-[210px] bg-sky-50">
            <SafeImage
              imageKey="journeyBanner"
              alt="365 Days of Fun adventure island map with Tigo the tiger, Aarav, and Maya"
              className="h-full w-full object-cover"
              eager
            />
          </div>
          <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-white">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-slate-900 truncate">
                365 Days of Fun Digital Book
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {progress.completedActivityIds.length} of {totalActivities} days completed · 12 months
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenJourney}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              {t.home.openBook}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 2: Search Any Activity (Indexed Across All 365 Pages) */}
      <section aria-label={t.home.searchTitle} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
            {t.home.searchTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Search all 365 pages — try “Page 145”, “Alphabet A”, “Butterfly”, “Match Pairs”, or “February”
          </p>
        </div>

        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.home.searchPlaceholder}
            aria-label={t.home.searchTitle}
            className="w-full min-h-[54px] rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-sm sm:text-base text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {searchQuery.trim() !== '' && (
          <div className="rounded-3xl border border-blue-100 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
              <span className="font-semibold text-slate-700">
                Found {searchResults.length} matching activit{searchResults.length === 1 ? 'y' : 'ies'} across 365 pages
              </span>
              {searchResults.length > 8 && <span>Showing top 8 matches</span>}
            </div>

            {matchedMonth && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-blue-50/70 p-4">
                <div>
                  <p className="text-xs font-semibold text-blue-700 tabular-nums">
                    {matchedMonth.name} · {matchedMonth.dayCount} Days · Pages {matchedMonth.startPage}–{matchedMonth.endPage}
                  </p>
                  <p className="font-display text-base font-bold text-slate-900">
                    {matchedMonth.theme}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenMonth(matchedMonth.id)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
                >
                  Open {matchedMonth.name}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {searchResults.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {searchResults.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-xl"
                      >
                        {item.images.sceneEmoji}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500 tabular-nums">
                          Page {item.pageNumber} · {item.monthName} · {item.categoryLabel} · Ages {item.ageGroup}
                        </p>
                        <h3 className="font-display text-base font-bold text-slate-900 truncate">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenActivity(item.id, item.monthId)}
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                    >
                      Start Activity
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              !matchedMonth && (
                <p className="text-sm text-slate-600 py-2">
                  No activity matched “{searchQuery}”. Try searching by page number (1–365), month name (January–December), or keyword (Alphabet, Butterfly, Sudoku, Origami).
                </p>
              )
            )}
          </div>
        )}
      </section>

      {/* Section 2.5: Today's 3-Step Guided Adventure Plan */}
      <section aria-labelledby="daily-plan-heading" className="rounded-3xl border border-indigo-100 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 id="daily-plan-heading" className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                Today’s 3-Step Adventure Plan
              </h2>
              <p className="text-xs text-slate-500">
                Balanced daily mix tailored for Ages {activeChild?.ageGroup ?? '3–12'}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-extrabold text-indigo-800 tabular-nums">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {dailyDoneCount} / 3 Completed Today
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {dailyPlan.map((slot) => {
            const accentStyle =
              slot.accent === 'blue'
                ? 'border-blue-100 hover:border-blue-300 bg-blue-50/35'
                : slot.accent === 'orange'
                  ? 'border-orange-100 hover:border-orange-300 bg-orange-50/35'
                  : 'border-emerald-100 hover:border-emerald-300 bg-emerald-50/35';

            return (
              <button
                key={slot.slotNumber}
                type="button"
                onClick={() => onOpenActivity(slot.activity.id, slot.activity.monthId)}
                className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all hover:shadow-xs ${accentStyle}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                      Step {slot.slotNumber} · {slot.slotTitle}
                    </span>
                    {slot.completed ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        <CheckCircle2 className="h-3 w-3" />
                        Done
                      </span>
                    ) : (
                      <span className="text-lg" aria-hidden="true">
                        {slot.activity.images.sceneEmoji}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-1">
                    {slot.activity.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                    {slot.activity.instructions}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs font-bold text-blue-700">
                  <span className="tabular-nums text-slate-500 font-semibold">
                    Page {slot.activity.pageNumber} · {slot.activity.categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-0.5 shrink-0">
                    {slot.completed ? 'Replay' : 'Play'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Core Learning Worlds (All Required Home Categories) */}
      <section aria-labelledby="learning-worlds-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="learning-worlds-heading"
              className="font-display text-xl sm:text-2xl font-extrabold text-slate-900"
            >
              {t.home.chooseWorld}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.home.chooseWorldSub}
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            9 hubs · 365 daily activities
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HOME_LEARNING_HUBS.map((hub) => {
            const colors = getAccentClasses(hub.accent);
            const localizedTitle =
              t.home.hubTitles[hub.id as keyof typeof t.home.hubTitles] ?? hub.title;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => {
                  if (hub.id === 'achievements') {
                    onOpenAchievements();
                  } else if (hub.monthId) {
                    onOpenMonth(hub.monthId);
                  } else if (hub.firstActivityId) {
                    onOpenActivity(hub.firstActivityId);
                  }
                }}
                className={`group flex min-h-[112px] items-center gap-4 rounded-3xl border bg-white p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.99] ${colors.border}`}
              >
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${colors.iconBg} transition-transform duration-150 group-hover:scale-105`}
                >
                  <CategoryIcon category={hub.id} className="h-7 w-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {localizedTitle}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-600 line-clamp-1">{hub.subtitle}</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {hub.ageRange}
                    {hub.monthId ? ` · Month ${hub.monthId}` : ' · Real earned stars'}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 4: Featured Creative & Discovery Spotlights */}
      <section aria-labelledby="featured-studios-heading" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white flex flex-col">
          <div className="aspect-[16/10] bg-amber-50 overflow-hidden">
            <SafeImage
              imageKey="creativeStudio"
              alt="Tigo the tiger painting a rainbow butterfly with crayons and musical notes"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-6 flex flex-1 flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-orange-700">
                March, July & November · 92 Creative Days
              </p>
              <h3 id="featured-studios-heading" className="mt-1 font-display text-xl font-extrabold text-slate-900">
                Drawing, DIY Crafts & Rhymes
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Colour rainbow butterflies, fold origami boats, and sing playful rhymes across three creative months.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenMonth(3)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 transition-colors whitespace-nowrap"
              >
                March Art Book
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenMonth(7)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                July DIY Crafts
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white flex flex-col">
          <div className="aspect-[16/10] bg-emerald-50 overflow-hidden">
            <SafeImage
              imageKey="scienceBrain"
              alt="Aarav and Maya with Tigo looking through a magnifying glass at numbers, puzzle pieces, and a growing plant"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-6 flex flex-1 flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-emerald-700">
                February, April & May · 89 Discovery Days
              </p>
              <h3 className="mt-1 font-display text-xl font-extrabold text-slate-900">
                Numbers, Science & Brain Games
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Count 1 to 100, run safe kitchen-table science experiments, and crack mini Sudoku and pattern puzzles.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenMonth(4)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap"
              >
                April Science Lab
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenMonth(5)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                May Brain Games
              </button>
            </div>
          </div>
        </div>
      </section>

      <PWAInstallButton variant="card" />
    </div>
  );
};
