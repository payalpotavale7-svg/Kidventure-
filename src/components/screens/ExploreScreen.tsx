import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { INTERACTIVE_TYPE_LABELS } from '../../data/ebook/ebookBuilder';
import {
  getAllEffectiveActivities,
  getCompletionStatus,
} from '../../data/ebook/ebookCatalog';
import { HOME_LEARNING_HUBS } from '../../data/phase1Structure';
import type {
  AgeGroup,
  ChildProgressData,
  InteractiveEngineType,
  LearningCategoryId,
} from '../../types/app';

interface ExploreScreenProps {
  progress: ChildProgressData;
  defaultAgeFilter?: AgeGroup;
  hiddenCategories?: LearningCategoryId[];
  onOpenActivity: (activityId: string, monthId: number) => void;
  onToggleBookmark: (activityId: string) => void;
}

const PAGE_SIZE = 12;

export const ExploreScreen: React.FC<ExploreScreenProps> = ({
  progress,
  defaultAgeFilter = 'all',
  hiddenCategories = [],
  onOpenActivity,
  onToggleBookmark,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | LearningCategoryId | 'bookmarked' | 'recent'
  >('all');
  const [selectedEngine, setSelectedEngine] = useState<'all' | InteractiveEngineType>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredActivities = useMemo(() => {
    let base = getAllEffectiveActivities();

    if (hiddenCategories.length > 0) {
      base = base.filter((a) => !hiddenCategories.includes(a.category));
    }

    if (defaultAgeFilter !== 'all') {
      base = base.filter((a) => a.ageGroup === defaultAgeFilter);
    }

    if (selectedCategory === 'bookmarked') {
      base = base.filter((a) => progress.bookmarkedActivityIds.includes(a.id));
    } else if (selectedCategory === 'recent') {
      const order = new Map(progress.recentActivityIds.map((id, i) => [id, i]));
      base = base
        .filter((a) => order.has(a.id))
        .sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
    } else if (selectedCategory !== 'all') {
      base = base.filter((a) => a.category === selectedCategory);
    }

    if (selectedEngine !== 'all') {
      base = base.filter((a) => a.interactiveType === selectedEngine);
    }

    return base;
  }, [
    selectedCategory,
    selectedEngine,
    defaultAgeFilter,
    hiddenCategories,
    progress.bookmarkedActivityIds,
    progress.recentActivityIds,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredActivities.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = filteredActivities.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleCategoryChange = (
    next: 'all' | LearningCategoryId | 'bookmarked' | 'recent'
  ) => {
    setSelectedCategory(next);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-purple-700 tabular-nums">
            Complete 365-Day Library · Paginated Explorer
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Explore All 365 Activities
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            Browse by subject, interactive activity type, saved bookmarks, or recently opened pages.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <label htmlFor="engine-filter" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
            Activity Type:
          </label>
          <select
            id="engine-filter"
            value={selectedEngine}
            onChange={(e) => {
              setSelectedEngine(e.target.value as 'all' | InteractiveEngineType);
              setCurrentPage(1);
            }}
            className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All Interactive Types</option>
            {Object.entries(INTERACTIVE_TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter activities by topic">
        <button
          type="button"
          onClick={() => handleCategoryChange('all')}
          className={`min-h-[42px] rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap tabular-nums ${
            selectedCategory === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          All 365
        </button>

        <button
          type="button"
          onClick={() => handleCategoryChange('bookmarked')}
          className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap tabular-nums ${
            selectedCategory === 'bookmarked'
              ? 'bg-amber-500 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          Bookmarked ({progress.bookmarkedActivityIds.length})
        </button>

        <button
          type="button"
          onClick={() => handleCategoryChange('recent')}
          className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap tabular-nums ${
            selectedCategory === 'recent'
              ? 'bg-purple-600 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          Recently Viewed ({progress.recentActivityIds.length})
        </button>

        {HOME_LEARNING_HUBS.filter((h) => h.id !== 'achievements').map((hub) => (
          <button
            key={hub.id}
            type="button"
            onClick={() => handleCategoryChange(hub.id as LearningCategoryId)}
            className={`min-h-[42px] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              selectedCategory === hub.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {hub.title}
          </button>
        ))}

        {(
          [
            { id: 'crafts', label: 'DIY Crafts' },
            { id: 'nature', label: 'Nature' },
            { id: 'life-skills', label: 'Life Skills' },
            { id: 'family-fun', label: 'Family Fun' },
          ] as const
        ).map((extra) => (
          <button
            key={extra.id}
            type="button"
            onClick={() => handleCategoryChange(extra.id)}
            className={`min-h-[42px] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              selectedCategory === extra.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {extra.label}
          </button>
        ))}
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between text-xs font-medium text-slate-500 tabular-nums">
        <span>
          Showing {filteredActivities.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
          {Math.min(safePage * PAGE_SIZE, filteredActivities.length)} of {filteredActivities.length}{' '}
          activities
        </span>
        <span>
          Page {safePage} of {totalPages}
        </span>
      </div>

      {pageItems.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            No matching activities found
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Clear your filters or bookmark activities as you explore the 365-day book.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedEngine('all');
              setCurrentPage(1);
            }}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Show All 365 Activities
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pageItems.map((activity) => {
              const isBookmarked = progress.bookmarkedActivityIds.includes(activity.id);
              const status = getCompletionStatus(activity.id, progress);

              return (
                <article
                  key={activity.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 hover:border-blue-300 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50 text-2xl"
                      >
                        {activity.images.sceneEmoji}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(activity.id)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark activity'}
                        className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                          isBookmarked
                            ? 'bg-amber-50 text-amber-600'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <p className="mt-3.5 text-xs font-medium text-slate-500 tabular-nums">
                      Page {activity.pageNumber} · {activity.monthName} · {activity.categoryLabel} · Ages {activity.ageGroup}
                    </p>
                    <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                      {activity.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
                      {activity.instructions}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-500">
                      {status === 'completed' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Completed
                        </span>
                      ) : (
                        activity.interactiveTypeLabel
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenActivity(activity.id, activity.monthId)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
                    >
                      Start Activity
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="text-sm font-semibold text-slate-700 tabular-nums px-2">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
