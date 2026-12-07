import { getActivityByPage } from './ebook/ebookCatalog';
import type { ChildProgressData, EbookActivity } from '../types/app';

export interface ExplorerLevelInfo {
  level: number;
  title: string;
  emoji: string;
  minStars: number;
  nextThreshold: number | null;
  progressPercent: number;
}

const LEVELS = [
  { level: 1, title: 'Curious Cub', emoji: '🐯', minStars: 0 },
  { level: 2, title: 'Rainbow Scout', emoji: '🌈', minStars: 15 },
  { level: 3, title: 'Creative Builder', emoji: '🎨', minStars: 40 },
  { level: 4, title: 'Science Explorer', emoji: '🔬', minStars: 80 },
  { level: 5, title: 'Puzzle Champion', emoji: '🧩', minStars: 150 },
  { level: 6, title: '365 Days Grand Master', emoji: '🏆', minStars: 300 },
];

export function getExplorerLevel(starsEarned: number): ExplorerLevelInfo {
  let current = LEVELS[0];
  let next: (typeof LEVELS)[number] | null = LEVELS[1];

  for (let i = 0; i < LEVELS.length; i++) {
    if (starsEarned >= LEVELS[i].minStars) {
      current = LEVELS[i];
      next = LEVELS[i + 1] ?? null;
    }
  }

  const progressPercent = next
    ? Math.min(
        100,
        Math.round(
          ((starsEarned - current.minStars) / Math.max(1, next.minStars - current.minStars)) * 100
        )
      )
    : 100;

  return {
    level: current.level,
    title: current.title,
    emoji: current.emoji,
    minStars: current.minStars,
    nextThreshold: next ? next.minStars : null,
    progressPercent,
  };
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  activeToday: boolean;
  last7Days: { dateKey: string; dayLabel: string; completed: boolean }[];
}

export function computeStreakInfo(activityDates: string[] = []): StreakInfo {
  const uniqueSet = new Set(activityDates);
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const activeToday = uniqueSet.has(todayKey);

  // Compute current consecutive streak ending today or yesterday
  let currentStreak = 0;
  const cursor = new Date(today);
  if (!activeToday) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (uniqueSet.has(getLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Compute longest streak across sorted unique dates
  const sorted = Array.from(uniqueSet).sort();
  let longestStreak = 0;
  let running = 0;
  let prevTime: number | null = null;
  for (const key of sorted) {
    const [y, m, d] = key.split('-').map(Number);
    const t = new Date(y, m - 1, d).getTime();
    if (prevTime !== null && Math.round((t - prevTime) / 86400000) === 1) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevTime = t;
  }

  // Build last 7 calendar days strip
  const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const last7Days: StreakInfo['last7Days'] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - offset);
    const key = getLocalDateKey(dt);
    last7Days.push({
      dateKey: key,
      dayLabel: weekdayLabels[dt.getDay()],
      completed: uniqueSet.has(key),
    });
  }

  return { currentStreak, longestStreak, activeToday, last7Days };
}

export function getTodaysSpotlightActivity(): EbookActivity {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.max(1, Math.min(365, Math.floor(diff / 86400000)));
  return getActivityByPage(dayOfYear) ?? getActivityByPage(1)!;
}

export interface RewardSticker {
  id: string;
  name: string;
  emoji: string;
  requirementLabel: string;
  isUnlocked: (progress: ChildProgressData, streak: StreakInfo) => boolean;
}

export const STICKER_CATALOG: RewardSticker[] = [
  {
    id: 'tigo-paw',
    name: 'Tigo’s Golden Paw',
    emoji: '🐯',
    requirementLabel: 'Complete your first daily activity',
    isUnlocked: (p) => p.completedActivityIds.length >= 1,
  },
  {
    id: 'rainbow-painter',
    name: 'Rainbow Brush',
    emoji: '🎨',
    requirementLabel: 'Save 1 drawing in Drawing Studio',
    isUnlocked: (p) => (p.savedDrawings?.length ?? 0) >= 1,
  },
  {
    id: 'book-keeper',
    name: 'Magic Bookmark',
    emoji: '🔖',
    requirementLabel: 'Bookmark 1 favourite activity',
    isUnlocked: (p) => p.bookmarkedActivityIds.length >= 1,
  },
  {
    id: 'spark-stars',
    name: 'Shooting Star',
    emoji: '🌠',
    requirementLabel: 'Earn 9 or more Stars',
    isUnlocked: (p) => p.starsEarned >= 9,
  },
  {
    id: 'streak-spark',
    name: '2-Day Flame',
    emoji: '🔥',
    requirementLabel: 'Learn 2 days in a row',
    isUnlocked: (_p, s) => s.longestStreak >= 2,
  },
  {
    id: 'alphabet-ace',
    name: 'Alphabet Ace',
    emoji: '🔤',
    requirementLabel: 'Complete 3 January Alphabet pages',
    isUnlocked: (p) =>
      p.completedActivityIds.filter((id) => {
        const n = Number(id.replace('day-', ''));
        return n >= 1 && n <= 31;
      }).length >= 3,
  },
  {
    id: 'math-rocket',
    name: 'Math Rocket',
    emoji: '🚀',
    requirementLabel: 'Complete 3 February Numbers pages',
    isUnlocked: (p) =>
      p.completedActivityIds.filter((id) => {
        const n = Number(id.replace('day-', ''));
        return n >= 32 && n <= 59;
      }).length >= 3,
  },
  {
    id: 'science-owl',
    name: 'Lab Discovery Owl',
    emoji: '🦉',
    requirementLabel: 'Complete 2 Science or Nature pages',
    isUnlocked: (p) =>
      p.completedActivityIds.filter((id) => {
        const n = Number(id.replace('day-', ''));
        return (n >= 91 && n <= 120) || (n >= 244 && n <= 273);
      }).length >= 2,
  },
  {
    id: 'puzzle-crown',
    name: 'Brain Game Crown',
    emoji: '👑',
    requirementLabel: 'Complete 10 total daily activities',
    isUnlocked: (p) => p.completedActivityIds.length >= 10,
  },
  {
    id: 'music-bell',
    name: 'Harmony Bell',
    emoji: '🎵',
    requirementLabel: 'Earn 25 or more Stars',
    isUnlocked: (p) => p.starsEarned >= 25,
  },
  {
    id: 'earth-leaf',
    name: 'Planet Protector',
    emoji: '🌍',
    requirementLabel: 'Complete 25 total daily activities',
    isUnlocked: (p) => p.completedActivityIds.length >= 25,
  },
  {
    id: 'super-trophy',
    name: '365 Legend Trophy',
    emoji: '🏆',
    requirementLabel: 'Earn 100 or more Stars',
    isUnlocked: (p) => p.starsEarned >= 100,
  },
];
