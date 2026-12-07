import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
} from 'lucide-react';
import {
  getActivitiesByMonth,
  getCompletionStatus,
} from '../../data/ebook/ebookCatalog';
import { MONTHS_STRUCTURE } from '../../data/phase1Structure';
import { getTranslations } from '../../data/translations';
import type { AgeGroup, ChildProgressData } from '../../types/app';
import { CategoryIcon, getAccentClasses } from '../common/CategoryIcon';

interface MonthlyDashboardProps {
  selectedMonthId: number;
  progress: ChildProgressData;
  language: string;
  defaultAgeFilter?: AgeGroup;
  onSelectMonth: (monthId: number) => void;
  onOpenActivity: (activityId: string, monthId: number) => void;
  onOpenPage: (pageNumber: number) => void;
  onToggleBookmark: (activityId: string) => void;
}

export const MonthlyDashboard: React.FC<MonthlyDashboardProps> = ({
  selectedMonthId,
  progress,
  language,
  defaultAgeFilter = 'all',
  onSelectMonth,
  onOpenActivity,
  onOpenPage,
  onToggleBookmark,
}) => {
  const t = getTranslations(language);
  const [ageFilter, setAgeFilter] = useState<AgeGroup>(defaultAgeFilter);
  const [statusFilter, setStatusFilter] = useState<'all' | 'not-started' | 'completed'>('all');
  const [jumpPageInput, setJumpPageInput] = useState('');

  const selectedMonth =
    MONTHS_STRUCTURE.find((m) => m.id === selectedMonthId) ?? MONTHS_STRUCTURE[0];
  const selectedMonthLocalizedName =
    t.monthly.months[selectedMonth.id - 1] ?? selectedMonth.name;

  const monthActivities = useMemo(
    () => getActivitiesByMonth(selectedMonth.id),
    [selectedMonth.id]
  );

  const filteredActivities = useMemo(() => {
    return monthActivities.filter((activity) => {
      if (ageFilter !== 'all' && activity.ageGroup !== ageFilter) return false;
      const status = getCompletionStatus(activity.id, progress);
      if (statusFilter === 'completed' && status !== 'completed') return false;
      if (statusFilter === 'not-started' && status === 'completed') return false;
      return true;
    });
  }, [monthActivities, ageFilter, statusFilter, progress]);

  const monthCompletedCount = useMemo(
    () =>
      monthActivities.filter((a) => progress.completedActivityIds.includes(a.id)).length,
    [monthActivities, progress.completedActivityIds]
  );

  const handleJumpPage = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(jumpPageInput);
    if (!Number.isNaN(num) && num >= 1 && num <= 365) {
      onOpenPage(num);
      setJumpPageInput('');
    }
  };

  const colors = getAccentClasses(selectedMonth.accent);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Header + Jump to Page */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-700 tabular-nums">
            365 Days of Fun · 12 Monthly Sections · Pages 1–365
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            {t.monthly.heading}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            {t.monthly.subtitle}
          </p>
        </div>

        <form onSubmit={handleJumpPage} className="flex items-center gap-2 self-start lg:self-auto">
          <label htmlFor="jump-page-monthly" className="sr-only">
            Jump to page number (1 to 365)
          </label>
          <input
            id="jump-page-monthly"
            type="number"
            min={1}
            max={365}
            value={jumpPageInput}
            onChange={(e) => setJumpPageInput(e.target.value)}
            placeholder={`${t.activity.page} 1–365`}
            className="w-32 min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none tabular-nums"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {t.activity.jumpToPage}
          </button>
        </form>
      </div>

      {/* 12-Month Selector Grid */}
      <section aria-label="12 Months of the Year">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {MONTHS_STRUCTURE.map((month) => {
            const isSelected = month.id === selectedMonth.id;
            const list = getActivitiesByMonth(month.id);
            const done = list.filter((a) =>
              progress.completedActivityIds.includes(a.id)
            ).length;

            return (
              <button
                key={month.id}
                type="button"
                onClick={() => onSelectMonth(month.id)}
                className={`flex min-h-[78px] flex-col justify-between rounded-2xl border p-3 text-left transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display text-sm font-extrabold">
                    {t.monthly.months[month.id - 1] ?? month.name}
                  </span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {String(month.id).padStart(2, '0')}
                  </span>
                </div>
                <div className="mt-1">
                  <p
                    className={`text-[11px] truncate ${
                      isSelected ? 'text-blue-50' : 'text-slate-500'
                    }`}
                  >
                    {month.theme}
                  </p>
                  <p
                    className={`mt-0.5 text-[11px] font-semibold tabular-nums ${
                      isSelected ? 'text-white' : 'text-slate-600'
                    }`}
                  >
                    {done} / {month.dayCount} done
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Month Header + Filters */}
      <section className="rounded-3xl border border-blue-100 bg-white p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${colors.iconBg}`}
            >
              <CategoryIcon category={selectedMonth.category} className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-700 tabular-nums">
                Month {selectedMonth.id} of 12 · Days {selectedMonth.startDay}–{selectedMonth.endDay} · Pages {selectedMonth.startPage}–{selectedMonth.endPage}
              </p>
              <h2 className="mt-0.5 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                {selectedMonthLocalizedName} — {selectedMonth.theme}
              </h2>
              <p className="mt-1 text-sm text-slate-600 max-w-2xl">{selectedMonth.summary}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="text-sm font-bold text-slate-700 tabular-nums">
              {monthCompletedCount} / {selectedMonth.dayCount} Completed
            </span>
            <button
              type="button"
              onClick={() => onOpenActivity(selectedMonth.firstActivityId, selectedMonth.id)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4" />
              Start Day {selectedMonth.startDay}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div
            role="group"
            aria-label="Filter activities by age group"
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
          >
            {(
              [
                { id: 'all', label: 'All Ages' },
                { id: '3-5', label: '3–5 yrs' },
                { id: '6-8', label: '6–8 yrs' },
                { id: '9-12', label: '9–12 yrs' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAgeFilter(tab.id)}
                className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  ageFilter === tab.id
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Filter activities by completion status"
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
          >
            {(
              [
                { id: 'all', label: `All (${monthActivities.length})` },
                { id: 'not-started', label: 'To Do' },
                { id: 'completed', label: `Completed (${monthCompletedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Daily Activities List for Selected Month (All 28–31 Unique Days) */}
      {filteredActivities.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            No activities match those filters in {selectedMonth.name}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Reset the age or status filter to view all {selectedMonth.dayCount} daily pages.
          </p>
          <button
            type="button"
            onClick={() => {
              setAgeFilter('all');
              setStatusFilter('all');
            }}
            className="mt-4 min-h-[44px] rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Show All {selectedMonth.dayCount} Days
          </button>
        </div>
      ) : (
        <section
          aria-label={`${selectedMonth.name} Daily Activities`}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredActivities.map((activity) => {
            const status = getCompletionStatus(activity.id, progress);
            const isBookmarked = progress.bookmarkedActivityIds.includes(activity.id);

            return (
              <article
                key={activity.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 hover:border-blue-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-2xl"
                      >
                        {activity.images.sceneEmoji}
                      </span>
                      <div className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                        <span className="block text-slate-800">
                          {selectedMonth.shortName} {activity.dayOfMonth} · Day {activity.dayNumber}
                        </span>
                        <span>Page {activity.pageNumber}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(activity.id)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark page'}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                        isBookmarked
                          ? 'bg-amber-50 text-amber-600'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <h3 className="mt-3.5 font-display text-base sm:text-lg font-bold text-slate-900">
                    {activity.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {activity.interactiveTypeLabel} · Ages {activity.ageGroup}
                  </p>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                    {activity.instructions}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    {status === 'completed' ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span className="text-emerald-700">Completed</span>
                      </>
                    ) : status === 'in-progress' ? (
                      <>
                        <Clock className="h-4 w-4 text-amber-600" />
                        <span className="text-amber-700">In Progress</span>
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5 text-slate-300" />
                        <span className="text-slate-500">Not Started</span>
                      </>
                    )}
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenActivity(activity.id, activity.monthId)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    Open Page
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
