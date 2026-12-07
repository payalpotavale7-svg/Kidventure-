import type {
  ActivityCompletionStatus,
  AgeGroup,
  ChildProgressData,
  EbookActivity,
  InteractiveEngineType,
  LearningCategoryId,
} from '../../types/app';
import { getCustomActivityOverride } from './customActivityStore';
import { INTERACTIVE_TYPE_LABELS } from './ebookBuilder';
import {
  FEBRUARY_ACTIVITIES,
  JANUARY_ACTIVITIES,
  MARCH_ACTIVITIES,
} from './months/q1Months';
import {
  APRIL_ACTIVITIES,
  JUNE_ACTIVITIES,
  MAY_ACTIVITIES,
} from './months/q2Months';
import {
  AUGUST_ACTIVITIES,
  JULY_ACTIVITIES,
  SEPTEMBER_ACTIVITIES,
} from './months/q3Months';
import {
  DECEMBER_ACTIVITIES,
  NOVEMBER_ACTIVITIES,
  OCTOBER_ACTIVITIES,
} from './months/q4Months';

export const ACTIVITIES_BY_MONTH: Record<number, EbookActivity[]> = {
  1: JANUARY_ACTIVITIES,
  2: FEBRUARY_ACTIVITIES,
  3: MARCH_ACTIVITIES,
  4: APRIL_ACTIVITIES,
  5: MAY_ACTIVITIES,
  6: JUNE_ACTIVITIES,
  7: JULY_ACTIVITIES,
  8: AUGUST_ACTIVITIES,
  9: SEPTEMBER_ACTIVITIES,
  10: OCTOBER_ACTIVITIES,
  11: NOVEMBER_ACTIVITIES,
  12: DECEMBER_ACTIVITIES,
};

export const ALL_365_ACTIVITIES: EbookActivity[] = [
  ...JANUARY_ACTIVITIES,
  ...FEBRUARY_ACTIVITIES,
  ...MARCH_ACTIVITIES,
  ...APRIL_ACTIVITIES,
  ...MAY_ACTIVITIES,
  ...JUNE_ACTIVITIES,
  ...JULY_ACTIVITIES,
  ...AUGUST_ACTIVITIES,
  ...SEPTEMBER_ACTIVITIES,
  ...OCTOBER_ACTIVITIES,
  ...NOVEMBER_ACTIVITIES,
  ...DECEMBER_ACTIVITIES,
];

// Fast O(1) indexed lookup maps
const BY_ID = new Map<string, EbookActivity>();
const BY_PAGE = new Map<number, EbookActivity>();

for (const activity of ALL_365_ACTIVITIES) {
  BY_ID.set(activity.id, activity);
  BY_PAGE.set(activity.pageNumber, activity);
}

// Backward-compatible mapping for any saved Phase 1 sample IDs
const LEGACY_SAMPLE_MAP: Record<string, string> = {
  'sample-jan-01': 'day-001',
  'sample-feb-32': 'day-032',
  'sample-mar-60': 'day-060',
  'sample-apr-91': 'day-091',
  'sample-may-121': 'day-121',
  'sample-jun-152': 'day-152',
  'sample-jul-182': 'day-182',
  'sample-aug-213': 'day-213',
  'sample-sep-244': 'day-244',
  'sample-oct-274': 'day-274',
  'sample-nov-305': 'day-305',
  'sample-dec-335': 'day-335',
};

function applyCustomOverride(base: EbookActivity): EbookActivity {
  const patch = getCustomActivityOverride(base.id);
  if (!patch) return base;
  const nextInteractiveType = patch.interactiveType ?? base.interactiveType;
  const nextTitle = patch.title?.trim() || base.title;
  const nextInstructions = patch.instructions?.trim() || base.instructions;
  return {
    ...base,
    title: nextTitle,
    instructions: nextInstructions,
    example: patch.example?.trim() || base.example,
    steps: patch.steps && patch.steps.length > 0 ? patch.steps : base.steps,
    learningObjectives:
      patch.learningObjectives && patch.learningObjectives.length > 0
        ? patch.learningObjectives
        : base.learningObjectives,
    ageGroup: patch.ageGroup ?? base.ageGroup,
    interactiveType: nextInteractiveType,
    interactiveTypeLabel: INTERACTIVE_TYPE_LABELS[nextInteractiveType] ?? base.interactiveTypeLabel,
    audioInfo: {
      ...base.audioInfo,
      narrationText: `${base.monthName}, Day ${base.dayNumber}: ${nextTitle}. ${nextInstructions}`,
    },
  };
}

export function normalizeActivityId(activityId: string): string {
  return LEGACY_SAMPLE_MAP[activityId] ?? activityId;
}

export function getBaseActivityById(activityId: string): EbookActivity {
  const normalized = normalizeActivityId(activityId);
  return BY_ID.get(normalized) ?? ALL_365_ACTIVITIES[0];
}

export function getActivityById(activityId: string): EbookActivity {
  return applyCustomOverride(getBaseActivityById(activityId));
}

export function getActivityByPage(pageNumber: number): EbookActivity | undefined {
  const clamped = Math.max(1, Math.min(365, Math.floor(pageNumber)));
  const found = BY_PAGE.get(clamped);
  return found ? applyCustomOverride(found) : undefined;
}

export function getActivitiesByMonth(monthId: number): EbookActivity[] {
  const list = ACTIVITIES_BY_MONTH[monthId] ?? JANUARY_ACTIVITIES;
  return list.map(applyCustomOverride);
}

export function getAllEffectiveActivities(): EbookActivity[] {
  return ALL_365_ACTIVITIES.map(applyCustomOverride);
}

export function getCompletionStatus(
  activityId: string,
  progress: ChildProgressData
): ActivityCompletionStatus {
  const normalized = normalizeActivityId(activityId);
  if (progress.completedActivityIds.includes(normalized)) {
    return 'completed';
  }
  if (progress.recentActivityIds.includes(normalized)) {
    return 'in-progress';
  }
  return 'not-started';
}

export interface ActivitySearchFilters {
  query?: string;
  monthId?: number | null;
  category?: LearningCategoryId | 'all';
  ageGroup?: AgeGroup;
  interactiveType?: InteractiveEngineType | 'all';
}

export function searchEbookActivities(filters: ActivitySearchFilters): EbookActivity[] {
  const rawQuery = (filters.query ?? '').trim().toLowerCase();
  const pageMatch = rawQuery.match(/^(?:page|day|#)?\s*(\d{1,3})$/);
  const exactNumber = pageMatch ? Number(pageMatch[1]) : null;

  return getAllEffectiveActivities().filter((activity) => {
    if (filters.monthId && activity.monthId !== filters.monthId) {
      return false;
    }
    if (filters.category && filters.category !== 'all' && activity.category !== filters.category) {
      return false;
    }
    if (filters.ageGroup && filters.ageGroup !== 'all' && activity.ageGroup !== filters.ageGroup) {
      return false;
    }
    if (
      filters.interactiveType &&
      filters.interactiveType !== 'all' &&
      activity.interactiveType !== filters.interactiveType
    ) {
      return false;
    }

    if (!rawQuery) return true;

    if (exactNumber !== null && exactNumber >= 1 && exactNumber <= 365) {
      return activity.pageNumber === exactNumber || activity.dayNumber === exactNumber;
    }

    return (
      activity.title.toLowerCase().includes(rawQuery) ||
      activity.monthName.toLowerCase().includes(rawQuery) ||
      activity.categoryLabel.toLowerCase().includes(rawQuery) ||
      activity.interactiveTypeLabel.toLowerCase().includes(rawQuery) ||
      activity.instructions.toLowerCase().includes(rawQuery) ||
      activity.ageGroup.includes(rawQuery) ||
      activity.keywords.some((kw) => kw.includes(rawQuery))
    );
  });
}
