import { getAllEffectiveActivities } from './ebook/ebookCatalog';
import type { AgeGroup, ChildProgressData, EbookActivity, LearningCategoryId } from '../types/app';

export interface DailyMissionSlot {
  slotNumber: 1 | 2 | 3;
  slotTitle: string;
  slotSubtitle: string;
  accent: 'blue' | 'orange' | 'emerald';
  activity: EbookActivity;
  completed: boolean;
}

const SLOT_DEFINITIONS: Array<{
  slotNumber: 1 | 2 | 3;
  slotTitle: string;
  slotSubtitle: string;
  accent: 'blue' | 'orange' | 'emerald';
  categories: LearningCategoryId[];
}> = [
  {
    slotNumber: 1,
    slotTitle: 'Core Skills',
    slotSubtitle: 'Alphabet, Numbers & Knowledge',
    accent: 'blue',
    categories: ['alphabet', 'numbers', 'general-knowledge'],
  },
  {
    slotNumber: 2,
    slotTitle: 'Creative Spark',
    slotSubtitle: 'Drawing, Stories, Rhymes & Crafts',
    accent: 'orange',
    categories: ['drawing', 'storytelling', 'music-rhymes', 'crafts'],
  },
  {
    slotNumber: 3,
    slotTitle: 'Discovery Quest',
    slotSubtitle: 'Science, Brain Games & Nature',
    accent: 'emerald',
    categories: ['science', 'brain-games', 'nature', 'life-skills', 'family-fun'],
  },
];

function getDaySeed(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.max(1, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
}

export function getDailyAdventurePlan(
  ageGroup: AgeGroup = 'all',
  progress: ChildProgressData,
  hiddenCategories: LearningCategoryId[] = []
): DailyMissionSlot[] {
  const all = getAllEffectiveActivities().filter(
    (a) => !hiddenCategories.includes(a.category)
  );
  const completedSet = new Set(progress.completedActivityIds);
  const seed = getDaySeed();

  return SLOT_DEFINITIONS.map((def, slotIndex) => {
    const slotPool = all.filter((a) => def.categories.includes(a.category));
    const ageMatched =
      ageGroup !== 'all' ? slotPool.filter((a) => a.ageGroup === ageGroup) : slotPool;
    const effectivePool = ageMatched.length > 0 ? ageMatched : slotPool.length > 0 ? slotPool : all;

    // Pick deterministically for today; if completed already, keep it visible with checkmark so child sees their 3/3 progress!
    const pickIdx = (seed * 7 + slotIndex * 13) % Math.max(1, effectivePool.length);
    const chosen = effectivePool[pickIdx] ?? all[0];

    return {
      slotNumber: def.slotNumber,
      slotTitle: def.slotTitle,
      slotSubtitle: def.slotSubtitle,
      accent: def.accent,
      activity: chosen,
      completed: completedSet.has(chosen.id),
    };
  });
}
