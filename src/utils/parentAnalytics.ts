import { ALL_365_ACTIVITIES, getActivityById, getActivitiesByMonth } from '../data/ebook/ebookCatalog';
import { computeStreakInfo, getExplorerLevel, getLocalDateKey, type ExplorerLevelInfo, type StreakInfo } from '../data/gamification';
import { MONTHS_STRUCTURE } from '../data/phase1Structure';
import type { ChildProfile, ChildProgressData, EbookActivity, LearningCategoryId } from '../types/app';

export interface CategoryMasteryItem {
  category: LearningCategoryId;
  label: string;
  completed: number;
  total: number;
  percent: number;
}

export interface MonthProgressItem {
  monthId: number;
  name: string;
  shortName: string;
  theme: string;
  completed: number;
  total: number;
  percent: number;
}

export interface ChildAnalyticsSummary {
  completedCount: number;
  totalActivities: number;
  completionPercent: number;
  starsEarned: number;
  correctAnswers: number;
  savedDrawingsCount: number;
  claimedStickersCount: number;
  bookmarkedCount: number;
  explorerLevel: ExplorerLevelInfo;
  streak: StreakInfo;
  todaySeconds: number;
  totalSeconds: number;
  categoryMastery: CategoryMasteryItem[];
  topStrengths: CategoryMasteryItem[];
  suggestedFocus: CategoryMasteryItem[];
  monthProgress: MonthProgressItem[];
  recentActivities: Array<{
    activity: EbookActivity;
    completed: boolean;
  }>;
}

export interface ParentGateChallenge {
  question: string;
  answer: string;
}

const PARENT_CHALLENGES: ParentGateChallenge[] = [
  { question: 'What is 7 × 6?', answer: '42' },
  { question: 'What is 8 × 4?', answer: '32' },
  { question: 'What is 9 × 5?', answer: '45' },
  { question: 'What is 14 + 19?', answer: '33' },
  { question: 'What is 12 × 3?', answer: '36' },
  { question: 'What is 27 + 15?', answer: '42' },
  { question: 'What is 6 × 8?', answer: '48' },
];

export function generateParentGateChallenge(): ParentGateChallenge {
  const idx = Math.floor(Math.random() * PARENT_CHALLENGES.length);
  return PARENT_CHALLENGES[idx] ?? PARENT_CHALLENGES[0];
}

export function formatDurationCompact(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  if (mins < 1) {
    return safe > 0 ? `${safe}s` : '0m';
  }
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs > 0) {
    return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
  }
  return `${mins}m`;
}

export function isBedtimeActive(enabled: boolean, startHour: number): boolean {
  if (!enabled) return false;
  const hour = new Date().getHours();
  // Quiet hours run from startHour (e.g., 20:00) until 06:00 next morning
  return hour >= startHour || hour < 6;
}

export function computeChildAnalytics(progress: ChildProgressData): ChildAnalyticsSummary {
  const completedSet = new Set(progress.completedActivityIds);
  const totalActivities = ALL_365_ACTIVITIES.length;
  const completedCount = progress.completedActivityIds.length;
  const completionPercent = Math.round((completedCount / Math.max(1, totalActivities)) * 100);

  const explorerLevel = getExplorerLevel(progress.starsEarned);
  const streak = computeStreakInfo(progress.activityDates ?? []);

  const todayKey = getLocalDateKey();
  const timeMap = progress.dailyTimeSpentSecondsByDate ?? {};
  const todaySeconds = timeMap[todayKey] ?? 0;
  const totalSeconds = Object.values(timeMap).reduce((sum, sec) => sum + (Number.isFinite(sec) ? sec : 0), 0);

  const categoryTotals = new Map<LearningCategoryId, { label: string; completed: number; total: number }>();
  for (const act of ALL_365_ACTIVITIES) {
    const entry = categoryTotals.get(act.category) ?? {
      label: act.categoryLabel,
      completed: 0,
      total: 0,
    };
    entry.total += 1;
    if (completedSet.has(act.id)) {
      entry.completed += 1;
    }
    categoryTotals.set(act.category, entry);
  }

  const categoryMastery: CategoryMasteryItem[] = Array.from(categoryTotals.entries()).map(
    ([category, info]) => ({
      category,
      label: info.label,
      completed: info.completed,
      total: info.total,
      percent: Math.round((info.completed / Math.max(1, info.total)) * 100),
    })
  );

  const topStrengths = [...categoryMastery]
    .filter((item) => item.completed > 0)
    .sort((a, b) => b.percent - a.percent || b.completed - a.completed)
    .slice(0, 3);

  const suggestedFocus = [...categoryMastery]
    .sort((a, b) => a.percent - b.percent || a.completed - b.completed)
    .slice(0, 3);

  const monthProgress: MonthProgressItem[] = MONTHS_STRUCTURE.map((month) => {
    const items = getActivitiesByMonth(month.id);
    const done = items.filter((a) => completedSet.has(a.id)).length;
    return {
      monthId: month.id,
      name: month.name,
      shortName: month.shortName,
      theme: month.theme,
      completed: done,
      total: items.length,
      percent: Math.round((done / Math.max(1, items.length)) * 100),
    };
  });

  const recentActivities = (progress.recentActivityIds ?? []).slice(0, 8).map((id) => {
    const activity = getActivityById(id);
    return {
      activity,
      completed: completedSet.has(activity.id),
    };
  });

  return {
    completedCount,
    totalActivities,
    completionPercent,
    starsEarned: progress.starsEarned,
    correctAnswers: progress.correctAnswers,
    savedDrawingsCount: progress.savedDrawings?.length ?? 0,
    claimedStickersCount: progress.claimedStickerIds?.length ?? 0,
    bookmarkedCount: progress.bookmarkedActivityIds?.length ?? 0,
    explorerLevel,
    streak,
    todaySeconds,
    totalSeconds,
    categoryMastery,
    topStrengths,
    suggestedFocus,
    monthProgress,
    recentActivities,
  };
}

export function downloadParentProgressReportPng(
  child: ChildProfile,
  analytics: ChildAnalyticsSummary,
  parentName: string
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clean paper background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 1200, 900);

  // Header band
  const headerGrad = ctx.createLinearGradient(0, 0, 1200, 0);
  headerGrad.addColorStop(0, '#1D4ED8');
  headerGrad.addColorStop(1, '#4338CA');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, 1200, 170);

  ctx.fillStyle = '#BFDBFE';
  ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('KIDVENTURE · PARENT PROGRESS REPORT', 56, 56);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 42px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${child.nickname}'s Learning Summary`, 56, 110);

  const dateStr = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  ctx.fillStyle = '#E0E7FF';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `Age Group ${child.ageGroup} · Explorer Level ${analytics.explorerLevel.level} (${analytics.explorerLevel.title}) · Prepared for ${parentName} · ${dateStr}`,
    56,
    144
  );

  // 4 Summary KPI cards
  const kpis = [
    { label: 'ACTIVITIES COMPLETED', value: `${analytics.completedCount} / ${analytics.totalActivities}`, sub: `${analytics.completionPercent}% of 365 Days` },
    { label: 'STARS EARNED', value: `${analytics.starsEarned}`, sub: `${analytics.correctAnswers} correct answers` },
    { label: 'LEARNING STREAK', value: `${analytics.streak.currentStreak} days`, sub: `Best: ${analytics.streak.longestStreak} days` },
    { label: 'TOTAL LEARNING TIME', value: formatDurationCompact(analytics.totalSeconds), sub: `Today: ${formatDurationCompact(analytics.todaySeconds)}` },
  ];

  kpis.forEach((kpi, i) => {
    const x = 56 + i * 276;
    const y = 204;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, 258, 126, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
    ctx.fillText(kpi.label, x + 22, y + 36);

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 32px system-ui, -apple-system, sans-serif';
    ctx.fillText(kpi.value, x + 22, y + 80);

    ctx.fillStyle = '#475569';
    ctx.font = '600 14px system-ui, -apple-system, sans-serif';
    ctx.fillText(kpi.sub, x + 22, y + 106);
  });

  // Left panel: 12-Month Breakdown
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(56, 360, 560, 444, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('12-Month Curriculum Progress', 84, 404);

  analytics.monthProgress.forEach((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 84 + col * 260;
    const y = 432 + row * 58;

    ctx.fillStyle = '#1E293B';
    ctx.font = '700 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${m.shortName} · ${m.completed}/${m.total}`, x, y + 16);

    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.roundRect(x, y + 26, 234, 12, 6);
    ctx.fill();

    if (m.percent > 0) {
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.roundRect(x, y + 26, Math.max(12, Math.round((234 * m.percent) / 100)), 12, 6);
      ctx.fill();
    }
  });

  // Right panel: Subject Insights & Creative Output
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(640, 360, 504, 444, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('Subject Strengths & Highlights', 668, 404);

  ctx.fillStyle = '#059669';
  ctx.font = '700 14px system-ui, -apple-system, sans-serif';
  ctx.fillText('TOP EXPLORED SUBJECTS', 668, 440);

  if (analytics.topStrengths.length === 0) {
    ctx.fillStyle = '#64748B';
    ctx.font = '500 15px system-ui, -apple-system, sans-serif';
    ctx.fillText('Complete activities to reveal top strengths.', 668, 468);
  } else {
    analytics.topStrengths.forEach((s, idx) => {
      const y = 470 + idx * 34;
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 16px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${idx + 1}. ${s.label} — ${s.completed}/${s.total} (${s.percent}%)`, 668, y);
    });
  }

  ctx.fillStyle = '#4F46E5';
  ctx.font = '700 14px system-ui, -apple-system, sans-serif';
  ctx.fillText('RECOMMENDED NEXT AREAS', 668, 600);

  analytics.suggestedFocus.forEach((s, idx) => {
    const y = 630 + idx * 32;
    ctx.fillStyle = '#334155';
    ctx.font = '600 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(`• ${s.label} (${s.completed}/${s.total} completed)`, 668, y);
  });

  ctx.fillStyle = '#F1F5F9';
  ctx.beginPath();
  ctx.roundRect(668, 728, 448, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.font = '700 15px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `Creative Artworks Saved: ${analytics.savedDrawingsCount}   ·   Stickers Claimed: ${analytics.claimedStickersCount}`,
    688,
    760
  );

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = '600 14px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Based on "365 Days of Fun – A Creative Activity Book for Kids" · Generated privately on device',
    56,
    856
  );

  const link = document.createElement('a');
  link.download = `${child.nickname.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-progress-report.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
