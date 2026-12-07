import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Database,
  Download,
  Edit3,
  Flame,
  KeyRound,
  Lock,
  LogOut,
  Moon,
  Plus,
  RotateCcw,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { AGE_GROUPS, AVATAR_OPTIONS, HOME_LEARNING_HUBS } from '../../data/phase1Structure';
import type {
  AgeGroup,
  AppSettings,
  AvatarId,
  ChildProfile,
  ChildProgressData,
  LearningCategoryId,
  ParentAccount,
} from '../../types/app';
import {
  computeChildAnalytics,
  downloadParentProgressReportPng,
  formatDurationCompact,
  generateParentGateChallenge,
} from '../../utils/parentAnalytics';
import { OfflinePackCard, PWAInstallButton } from '../common/PWAControls';
import { EbookStudioPanel } from '../parent/EbookStudioPanel';

type ParentTab = 'analytics' | 'profiles' | 'safety' | 'ebook-studio' | 'backup';

const FALLBACK_PROGRESS: ChildProgressData = {
  completedActivityIds: [],
  bookmarkedActivityIds: [],
  recentActivityIds: [],
  lastOpenedActivityId: null,
  starsEarned: 0,
  correctAnswers: 0,
  savedDrawings: [],
  activityDates: [],
  claimedStickerIds: [],
  dailyTimeSpentSecondsByDate: {},
};

const ALL_CONTENT_CATEGORIES: Array<{ id: LearningCategoryId; label: string }> = [
  ...HOME_LEARNING_HUBS.filter(
    (h): h is typeof h & { id: LearningCategoryId } => h.id !== 'achievements'
  ).map((h) => ({ id: h.id, label: h.title })),
  { id: 'crafts', label: 'DIY Crafts & Creativity' },
  { id: 'nature', label: 'Nature & Environment' },
  { id: 'life-skills', label: 'Life Skills & Habits' },
  { id: 'family-fun', label: 'Family Fun & Challenges' },
];

interface ParentDashboardProps {
  unlocked: boolean;
  onUnlock: () => void;
  account: ParentAccount | null;
  childrenList: ChildProfile[];
  activeChild: ChildProfile | null;
  progressByChild: Record<string, ChildProgressData>;
  settings: AppSettings;
  todaySecondsSpent: number;
  onSwitchChild: (childId: string) => void;
  onAddChild: (nickname: string, ageGroup: Exclude<AgeGroup, 'all'>, avatar: AvatarId) => void;
  onUpdateChild: (
    childId: string,
    patch: { nickname: string; ageGroup: Exclude<AgeGroup, 'all'>; avatar: AvatarId }
  ) => void;
  onDeleteChild: (childId: string) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetTodayTimer: () => void;
  onResetProgress: () => void;
  onExportBackup: () => string;
  onImportBackup: (jsonText: string) => { ok: boolean; message: string };
  onPreviewActivity: (activityId: string, monthId: number) => void;
  onOpenSettings: () => void;
  onReturnToKids: () => void;
  onSwitchAccount: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  unlocked,
  onUnlock,
  account,
  childrenList,
  activeChild,
  progressByChild,
  settings,
  todaySecondsSpent,
  onSwitchChild,
  onAddChild,
  onUpdateChild,
  onDeleteChild,
  onUpdateSettings,
  onResetTodayTimer,
  onResetProgress,
  onExportBackup,
  onImportBackup,
  onPreviewActivity,
  onOpenSettings,
  onReturnToKids,
  onSwitchAccount,
}) => {
  const [activeTab, setActiveTab] = useState<ParentTab>('analytics');
  const [gateChallenge, setGateChallenge] = useState(() => generateParentGateChallenge());
  const [gateAnswer, setGateAnswer] = useState('');
  const [gateError, setGateError] = useState('');

  // Add / Edit Child state
  const [showAddChild, setShowAddChild] = useState(false);
  const [newNickname, setNewNickname] = useState('');
  const [newAge, setNewAge] = useState<Exclude<AgeGroup, 'all'>>('6-8');
  const [newAvatar, setNewAvatar] = useState<AvatarId>('maya');

  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [editNickname, setEditNickname] = useState('');
  const [editAge, setEditAge] = useState<Exclude<AgeGroup, 'all'>>('6-8');
  const [editAvatar, setEditAvatar] = useState<AvatarId>('tigo');
  const [confirmDeleteChild, setConfirmDeleteChild] = useState<ChildProfile | null>(null);

  // PIN management state
  const [pinDraft, setPinDraft] = useState('');
  const [pinStatus, setPinStatus] = useState<string>('');

  // Backup / Reset state
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ ok: boolean; message: string } | null>(null);
  const [reportNotice, setReportNotice] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasCustomPin = Boolean(settings.parentPin && settings.parentPin.length === 4);

  const handleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = hasCustomPin ? settings.parentPin! : gateChallenge.answer;
    if (gateAnswer.trim() === expected) {
      setGateError('');
      setGateAnswer('');
      onUnlock();
    } else {
      setGateError(
        hasCustomPin
          ? 'Incorrect 4-digit Parent PIN. Please try again.'
          : 'That answer did not match. Please double-check and try again.'
      );
    }
  };

  const activeProgress = activeChild
    ? progressByChild[activeChild.id] ?? FALLBACK_PROGRESS
    : FALLBACK_PROGRESS;

  const analytics = useMemo(() => computeChildAnalytics(activeProgress), [activeProgress]);

  if (!unlocked) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-8 shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-900">
            Grown-Ups Only
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {hasCustomPin
              ? 'Enter your 4-digit Parent PIN to view learning analytics, profiles, and safety controls.'
              : 'Solve this quick parent check to view learning analytics, screen-time limits, and family controls.'}
          </p>

          <form onSubmit={handleGateSubmit} className="mt-6 space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="parent-gate" className="block text-sm font-semibold text-slate-800">
                  {hasCustomPin ? '4-Digit Parent PIN' : gateChallenge.question}
                </label>
                {!hasCustomPin && (
                  <button
                    type="button"
                    onClick={() => {
                      setGateChallenge(generateParentGateChallenge());
                      setGateAnswer('');
                      setGateError('');
                    }}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    New check
                  </button>
                )}
              </div>
              <input
                id="parent-gate"
                type={hasCustomPin ? 'password' : 'number'}
                inputMode="numeric"
                maxLength={hasCustomPin ? 4 : 6}
                value={gateAnswer}
                onChange={(e) => setGateAnswer(e.target.value)}
                placeholder={hasCustomPin ? '••••' : 'Enter answer'}
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-slate-200 bg-slate-50 px-4 text-base font-semibold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                autoFocus
              />
            </div>

            {gateError && (
              <p role="alert" className="text-xs font-semibold text-red-600">
                {gateError}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="submit"
                className="flex-1 min-h-[46px] rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
              >
                Unlock Parent Zone
              </button>
              <button
                type="button"
                onClick={onReturnToKids}
                className="min-h-[46px] rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Back to Kids
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const handleCreateChild = (e: React.FormEvent) => {
    e.preventDefault();
    onAddChild(newNickname.trim() || 'Explorer', newAge, newAvatar);
    setNewNickname('');
    setShowAddChild(false);
  };

  const startEditingChild = (child: ChildProfile) => {
    setEditingChildId(child.id);
    setEditNickname(child.nickname);
    setEditAge(child.ageGroup);
    setEditAvatar(child.avatar);
  };

  const handleSaveEditChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChildId) return;
    onUpdateChild(editingChildId, {
      nickname: editNickname,
      ageGroup: editAge,
      avatar: editAvatar,
    });
    setEditingChildId(null);
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinDraft.replace(/\D/g, '');
    if (cleaned.length !== 4) {
      setPinStatus('Please enter exactly 4 numeric digits.');
      return;
    }
    onUpdateSettings({ parentPin: cleaned });
    setPinDraft('');
    setPinStatus('4-digit Parent PIN saved! It will protect Parent Zone and screen-time overrides.');
  };

  const handleClearPin = () => {
    onUpdateSettings({ parentPin: undefined });
    setPinDraft('');
    setPinStatus('Parent PIN removed. Dynamic grown-up math check is now active.');
  };

  const toggleCategoryVisibility = (catId: LearningCategoryId) => {
    const existing = settings.hiddenCategories ?? [];
    const next = existing.includes(catId)
      ? existing.filter((id) => id !== catId)
      : [...existing, catId];
    onUpdateSettings({ hiddenCategories: next });
  };

  const handleDownloadBackup = () => {
    const json = onExportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateSlug = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `kidventure-backup-${dateSlug}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupNotice({
      ok: true,
      message: 'Family backup (.json) downloaded! Save it safely to restore on another device.',
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportBackup(text);
      setBackupNotice(result);
    } catch {
      setBackupNotice({
        ok: false,
        message: 'Could not read the selected file. Please try again.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleDownloadReport = () => {
    if (!activeChild) return;
    downloadParentProgressReportPng(
      activeChild,
      analytics,
      account?.parentName ?? 'Parent'
    );
    setReportNotice(`Downloaded printable PNG report for ${activeChild.nickname}.`);
  };

  const timeLimitPercent =
    settings.dailyTimeLimitMinutes > 0
      ? Math.min(100, Math.round((todaySecondsSpent / (settings.dailyTimeLimitMinutes * 60)) * 100))
      : 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            Parent Suite · {account?.parentName ?? 'Guest Family'} ({account?.mode === 'family' ? 'Family Profile' : 'Guest Mode'})
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Parent Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Track real learning analytics, manage multiple children, set healthy screen-time limits, and back up family progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Settings className="h-4 w-4" />
            App Settings
          </button>
          <button
            type="button"
            onClick={onSwitchAccount}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <LogOut className="h-4 w-4" />
            Switch Account
          </button>
        </div>
      </div>

      {/* Active Learner Bar + Tab Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4">
        {activeChild && (
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl ${
                (AVATAR_OPTIONS.find((a) => a.id === activeChild.avatar) ?? AVATAR_OPTIONS[0]).bg
              }`}
            >
              {(AVATAR_OPTIONS.find((a) => a.id === activeChild.avatar) ?? AVATAR_OPTIONS[0]).emoji}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Viewing Child</p>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-extrabold text-slate-900 truncate">
                  {activeChild.nickname}
                </span>
                <span className="text-xs font-semibold text-blue-700">
                  Ages {activeChild.ageGroup} · Lvl {analytics.explorerLevel.level}
                </span>
              </div>
            </div>
          </div>
        )}

        <div
          role="tablist"
          aria-label="Parent dashboard sections"
          className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1"
        >
          {(
            [
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'profiles', label: `Profiles (${childrenList.length})`, icon: Users },
              { id: 'safety', label: 'Safety & Limits', icon: Shield },
              { id: 'ebook-studio', label: 'eBook Studio', icon: BookOpen },
              { id: 'backup', label: 'Backup & Data', icon: Database },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: LEARNING ANALYTICS & PROGRESS REPORT */}
      {activeTab === 'analytics' && activeChild && (
        <div className="space-y-6">
          {/* Primary KPI Grid */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Real-Time Learning Snapshot
                </h2>
                <p className="text-xs text-slate-500">
                  All figures reflect {activeChild.nickname}’s completed pages, active learning timer, and earned rewards.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Download Progress Report (PNG)
              </button>
            </div>

            {reportNotice && (
              <p role="status" className="text-xs font-semibold text-emerald-700">
                {reportNotice}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-100 pt-5">
              <div className="rounded-2xl bg-slate-50/80 border border-slate-100 p-4">
                <span className="text-xs font-semibold text-slate-500">Activities Completed</span>
                <p className="mt-1 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                  {analytics.completedCount}
                  <span className="text-base font-bold text-slate-400"> / 365</span>
                </p>
                <p className="mt-1 text-xs font-medium text-blue-700 tabular-nums">
                  {analytics.completionPercent}% of 365 Days · {analytics.correctAnswers} correct
                </p>
              </div>

              <div className="rounded-2xl bg-amber-50/60 border border-amber-100 p-4">
                <span className="text-xs font-semibold text-amber-800">Stars &amp; Explorer Rank</span>
                <p className="mt-1 flex items-center gap-2 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                  <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
                  {analytics.starsEarned}
                </p>
                <p className="mt-1 text-xs font-medium text-amber-900/80">
                  Lvl {analytics.explorerLevel.level} · {analytics.explorerLevel.title}
                </p>
              </div>

              <div className="rounded-2xl bg-orange-50/60 border border-orange-100 p-4">
                <span className="text-xs font-semibold text-orange-800">Learning Streak</span>
                <p className="mt-1 flex items-center gap-2 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                  <Flame className="h-6 w-6 text-orange-500" />
                  {analytics.streak.currentStreak}d
                </p>
                <p className="mt-1 text-xs font-medium text-orange-900/80 tabular-nums">
                  Best streak: {analytics.streak.longestStreak} days · {analytics.claimedStickersCount} stickers
                </p>
              </div>

              <div className="rounded-2xl bg-indigo-50/60 border border-indigo-100 p-4">
                <span className="text-xs font-semibold text-indigo-800">Screen Time Today</span>
                <p className="mt-1 flex items-center gap-2 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                  <Clock className="h-6 w-6 text-indigo-600" />
                  {formatDurationCompact(todaySecondsSpent)}
                </p>
                <p className="mt-1 text-xs font-medium text-indigo-900/80 tabular-nums">
                  {settings.dailyTimeLimitMinutes > 0
                    ? `Goal: ${settings.dailyTimeLimitMinutes}m (${timeLimitPercent}%)`
                    : 'No daily limit set'}{' '}
                  · Total: {formatDurationCompact(analytics.totalSeconds)}
                </p>
              </div>
            </div>
          </section>

          {/* Subject Mastery & Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  12-Subject Mastery Breakdown
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  {analytics.savedDrawingsCount} saved artworks
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {analytics.categoryMastery.map((item) => (
                  <div
                    key={item.category}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-800 truncate">{item.label}</span>
                      <span className="font-mono font-semibold text-slate-600 tabular-nums shrink-0">
                        {item.completed}/{item.total} ({item.percent}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Award className="h-5 w-5 text-emerald-600" />
                  Learning Insights
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Based strictly on {activeChild.nickname}’s completed pages so far.
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">
                  Top Strengths
                </h3>
                {analytics.topStrengths.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
                    Complete a few activities to highlight {activeChild.nickname}’s favorite and strongest learning areas.
                  </p>
                ) : (
                  analytics.topStrengths.map((s) => (
                    <div
                      key={s.category}
                      className="flex items-center justify-between rounded-2xl bg-emerald-50/70 border border-emerald-100 px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-bold text-emerald-950">{s.label}</span>
                      <span className="font-mono font-bold text-emerald-700 tabular-nums">
                        {s.completed} done ({s.percent}%)
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-indigo-700">
                  Recommended Next Focus
                </h3>
                {analytics.suggestedFocus.map((s) => (
                  <div
                    key={s.category}
                    className="flex items-center justify-between rounded-2xl bg-indigo-50/60 border border-indigo-100 px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-bold text-indigo-950">{s.label}</span>
                    <span className="font-mono font-semibold text-indigo-700 tabular-nums">
                      {s.completed}/{s.total}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* 12-Month Curriculum Progress + Recent Activity Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                12-Month Journey Progress
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {analytics.monthProgress.map((m) => (
                  <div
                    key={m.monthId}
                    className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-900">{m.shortName}</span>
                      <span className="font-mono text-[11px] font-bold text-slate-600 tabular-nums">
                        {m.completed}/{m.total}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${m.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                Recent Activity Log
              </h2>
              {analytics.recentActivities.length === 0 ? (
                <p className="rounded-2xl bg-slate-50 p-4 text-xs text-slate-600">
                  No pages opened yet for {activeChild.nickname}. Once they explore activities, their recent pages appear here.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {analytics.recentActivities.map(({ activity, completed }) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          Page {activity.pageNumber} · {activity.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {activity.monthName} · {activity.categoryLabel}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${
                          completed
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {completed ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            Done
                          </>
                        ) : (
                          'Opened'
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: MULTI-CHILD PROFILES */}
      {activeTab === 'profiles' && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Family Child Profiles ({childrenList.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Each child gets independent 365-day progress, streaks, stickers, drawings, and screen-time tracking.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAddChild((v) => !v)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              Add Child
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {childrenList.map((child) => {
              const avatar = AVATAR_OPTIONS.find((a) => a.id === child.avatar) ?? AVATAR_OPTIONS[0];
              const isSelected = activeChild?.id === child.id;
              const childAnalytics = computeChildAnalytics(
                progressByChild[child.id] ?? FALLBACK_PROGRESS
              );
              const isEditing = editingChildId === child.id;

              return (
                <div key={child.id} className="py-4 first:pt-1 last:pb-1 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ${avatar.bg}`}
                      >
                        {avatar.emoji}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-base font-bold text-slate-900 truncate">
                          {child.nickname}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          Ages {child.ageGroup} · {childAnalytics.completedCount}/365 done ·{' '}
                          {childAnalytics.starsEarned} stars · {childAnalytics.streak.currentStreak}d streak ·{' '}
                          {formatDurationCompact(childAnalytics.todaySeconds)} today
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSwitchChild(child.id)}
                        className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                          isSelected
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isSelected ? 'Active Profile' : 'Switch To'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? setEditingChildId(null) : startEditingChild(child)
                        }
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      {childrenList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteChild(child)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:border-red-200 hover:bg-red-50"
                          aria-label={`Delete ${child.nickname}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing && (
                    <form
                      onSubmit={handleSaveEditChild}
                      className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={editNickname}
                          onChange={(e) => setEditNickname(e.target.value)}
                          placeholder="Child nickname"
                          required
                          className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                        <select
                          value={editAge}
                          onChange={(e) => setEditAge(e.target.value as Exclude<AgeGroup, 'all'>)}
                          aria-label="Edit child age group"
                          className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
                        >
                          {AGE_GROUPS.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {AVATAR_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setEditAvatar(opt.id)}
                            className={`flex h-10 w-10 items-center justify-center rounded-xl border text-lg ${
                              editAvatar === opt.id
                                ? 'border-blue-600 bg-blue-100'
                                : 'border-slate-200 bg-white'
                            }`}
                            aria-label={opt.label}
                          >
                            {opt.emoji}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="min-h-[40px] rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingChildId(null)}
                          className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>

          {showAddChild && (
            <form
              onSubmit={handleCreateChild}
              className="space-y-4 border-t border-slate-100 pt-5"
            >
              <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-blue-600" />
                Add Another Child Profile
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newNickname}
                  onChange={(e) => setNewNickname(e.target.value)}
                  placeholder="Child nickname"
                  required
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
                <select
                  value={newAge}
                  onChange={(e) => setNewAge(e.target.value as Exclude<AgeGroup, 'all'>)}
                  aria-label="New child age group"
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                >
                  {AGE_GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                {AVATAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setNewAvatar(opt.id)}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border text-lg ${
                      newAvatar === opt.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-slate-200 bg-white'
                    }`}
                    aria-label={opt.label}
                  >
                    {opt.emoji}
                  </button>
                ))}
              </div>
              <div className="flex gap-2.5">
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-blue-600 px-5 py-2 text-sm font-bold text-white hover:bg-blue-700"
                >
                  Save Profile
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddChild(false)}
                  className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* TAB 3: SAFETY, SCREEN-TIME & CONTENT CONTROLS */}
      {activeTab === 'safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Screen Time & Bedtime */}
          <section className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 space-y-6">
            <div className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-indigo-600" />
              <h2 className="font-display text-xl font-bold text-slate-900">
                Daily Screen-Time &amp; Bedtime
              </h2>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  Daily Learning Limit:{' '}
                  <strong className="text-blue-700">
                    {settings.dailyTimeLimitMinutes === 0
                      ? 'Unlimited'
                      : `${settings.dailyTimeLimitMinutes} min`}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={onResetTodayTimer}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  Reset Today ({formatDurationCompact(todaySecondsSpent)})
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {[0, 15, 30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onUpdateSettings({ dailyTimeLimitMinutes: mins })}
                    className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors tabular-nums ${
                      settings.dailyTimeLimitMinutes === mins
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {mins === 0 ? 'None' : `${mins}m`}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500">
                When the daily limit is reached, a gentle break screen invites your child to stretch and rest eyes until you extend time.
              </p>
            </div>

            {/* Bedtime Quiet Mode */}
            <div className="border-t border-slate-100 pt-5 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <Moon className="h-5 w-5 text-indigo-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Bedtime Quiet Hours</p>
                    <p className="text-xs text-slate-500">
                      Show a calm good-night reminder during sleeping hours (until 6:00 AM).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.bedtimeModeEnabled}
                  onClick={() =>
                    onUpdateSettings({ bedtimeModeEnabled: !settings.bedtimeModeEnabled })
                  }
                  className={`min-h-[38px] min-w-[68px] shrink-0 rounded-xl px-3 text-xs font-bold transition-colors ${
                    settings.bedtimeModeEnabled
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {settings.bedtimeModeEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {settings.bedtimeModeEnabled && (
                <div className="flex items-center justify-between rounded-2xl bg-indigo-50/60 border border-indigo-100 px-4 py-3">
                  <label htmlFor="bedtime-hour" className="text-xs font-bold text-indigo-950">
                    Bedtime Starts At
                  </label>
                  <select
                    id="bedtime-hour"
                    value={settings.bedtimeStartHour}
                    onChange={(e) =>
                      onUpdateSettings({ bedtimeStartHour: Number(e.target.value) })
                    }
                    className="min-h-[38px] rounded-xl border border-indigo-200 bg-white px-3 text-xs font-bold text-slate-900"
                  >
                    <option value={19}>7:00 PM</option>
                    <option value={20}>8:00 PM</option>
                    <option value={21}>9:00 PM</option>
                    <option value={22}>10:00 PM</option>
                  </select>
                </div>
              )}
            </div>

            {/* Custom 4-Digit Parent PIN */}
            <div className="border-t border-slate-100 pt-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-slate-700" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Custom 4-Digit Parent PIN
                  </h3>
                </div>
                <span className="text-xs font-semibold text-emerald-700">
                  {hasCustomPin ? 'PIN Active' : 'Math Check Active'}
                </span>
              </div>

              <form onSubmit={handleSavePin} className="flex flex-wrap gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinDraft}
                  onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                  placeholder={hasCustomPin ? 'New 4-digit PIN' : 'Set 4-digit PIN'}
                  aria-label="Set 4-digit Parent PIN"
                  className="flex-1 min-w-[140px] min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[42px] rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  Save PIN
                </button>
                {hasCustomPin && (
                  <button
                    type="button"
                    onClick={handleClearPin}
                    className="min-h-[42px] rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Remove PIN
                  </button>
                )}
              </form>
              {pinStatus && (
                <p role="status" className="text-xs font-medium text-blue-700">
                  {pinStatus}
                </p>
              )}
            </div>
          </section>

          {/* Age Filter & Subject Visibility Controls */}
          <section className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <h2 className="font-display text-xl font-bold text-slate-900">
                Age &amp; Content Controls
              </h2>
            </div>

            <div>
              <label
                htmlFor="parent-age-filter"
                className="block text-sm font-semibold text-slate-800"
              >
                Default Age Filter (Applied across Monthly &amp; Explore)
              </label>
              <select
                id="parent-age-filter"
                value={settings.ageFilter}
                onChange={(e) => onUpdateSettings({ ageFilter: e.target.value as AgeGroup })}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                <option value="all">All Ages (3–12 Years)</option>
                <option value="3-5">Ages 3–5 (Early Explorers)</option>
                <option value="6-8">Ages 6–8 (Young Learners)</option>
                <option value="9-12">Ages 9–12 (Creative Thinkers)</option>
              </select>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-800">
                  Visible Subjects in Library
                </p>
                {(settings.hiddenCategories?.length ?? 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ hiddenCategories: [] })}
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    Enable All
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Focus your child’s Explore library by toggling subjects on or off.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {ALL_CONTENT_CATEGORIES.map((cat) => {
                  const hidden = (settings.hiddenCategories ?? []).includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategoryVisibility(cat.id)}
                      className={`flex min-h-[42px] items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors ${
                        hidden
                          ? 'border-slate-200 bg-slate-50 text-slate-400 line-through'
                          : 'border-emerald-200 bg-emerald-50/50 text-emerald-950'
                      }`}
                    >
                      <span className="truncate">{cat.label}</span>
                      <span className="ml-2 shrink-0 text-[11px]">
                        {hidden ? 'Hidden' : 'On'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-start gap-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>
                Child-safe architecture: zero ads, zero external links inside child activities, and zero public chat or tracking.
              </span>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: EBOOK STUDIO (PDF UPLOAD & PAGE EDITOR) */}
      {activeTab === 'ebook-studio' && (
        <EbookStudioPanel onPreviewActivity={onPreviewActivity} />
      )}

      {/* TAB 5: FAMILY BACKUP, EXPORT & DATA MANAGEMENT */}
      {activeTab === 'backup' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <Download className="h-5 w-5 text-blue-600" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Export Family Backup
                </h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Download a complete private backup file (`.json`) containing all child profiles, 365-day progress, streaks, stickers, saved drawings, custom eBook pages, and parent preferences.
              </p>
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
              >
                <Download className="h-4 w-4" />
                Download Backup (.json)
              </button>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <Upload className="h-5 w-5 text-indigo-600" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Restore Family Backup
                </h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Moving to a new tablet, phone, or computer? Choose a previously exported Kidventure `.json` backup to restore everything instantly.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-sm font-bold text-indigo-800 hover:bg-indigo-100 transition-colors"
              >
                <Upload className="h-4 w-4" />
                Choose Backup File (.json)
              </button>
            </section>
          </div>

          {backupNotice && (
            <div
              role="status"
              className={`rounded-2xl border p-4 text-sm font-semibold ${
                backupNotice.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {backupNotice.message}
            </div>
          )}

          <div className="space-y-4">
            <PWAInstallButton variant="card" />
            <OfflinePackCard />
          </div>

          {/* Device Storage & Cross-Platform Portability Guide */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Cross-Platform &amp; Device Storage Overview
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Built as a portable, installable PWA ready for Android phones, iPhones, iPads, Windows PCs, and Macs.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                <p className="font-bold text-slate-500">Saved Family Storage</p>
                <p className="mt-1 font-display text-xl font-extrabold text-slate-900 tabular-nums">
                  {(() => {
                    try {
                      const mainBytes = (
                        window.localStorage.getItem('kids_learning_adventure_phase1_v1') ?? ''
                      ).length;
                      const ebookBytes = (
                        window.localStorage.getItem('kids_learning_adventure_custom_ebook_v1') ?? ''
                      ).length;
                      return `${Math.max(1, Math.round((mainBytes + ebookBytes) / 1024))} KB`;
                    } catch {
                      return 'Private';
                    }
                  })()}
                </p>
                <p className="mt-0.5 text-slate-500">Stored locally on this device</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                <p className="font-bold text-slate-500">Curriculum Library</p>
                <p className="mt-1 font-display text-xl font-extrabold text-slate-900 tabular-nums">
                  365 Days · 12 Months
                </p>
                <p className="mt-0.5 text-slate-500">10 interactive engines + worksheets</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                <p className="font-bold text-slate-500">Voice &amp; Languages</p>
                <p className="mt-1 font-display text-xl font-extrabold text-slate-900 tabular-nums">
                  10 Languages Ready
                </p>
                <p className="mt-0.5 text-slate-500">English + 9 regional Indian languages</p>
              </div>
            </div>
          </section>

          {activeChild && (
            <section className="rounded-3xl border border-red-100 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Reset {activeChild.nickname}’s Progress
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Clears completed activities, stars, streaks, stickers, bookmarks, and saved drawings for {activeChild.nickname} only.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Progress
              </button>
            </section>
          )}
        </div>
      )}

      {/* Safe In-App Reset Confirmation Modal */}
      {confirmReset && activeChild && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
            <h3 id="reset-dialog-title" className="font-display text-lg font-bold text-slate-900">
              Reset {activeChild.nickname}’s Progress?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              This clears earned stars, completed pages, streaks, stickers, and saved drawings for {activeChild.nickname} on this device.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
              >
                Reset Now
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Safe In-App Delete Child Confirmation Modal */}
      {confirmDeleteChild && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-child-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
            <h3 id="delete-child-title" className="font-display text-lg font-bold text-slate-900">
              Delete {confirmDeleteChild.nickname}’s Profile?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              This permanently removes {confirmDeleteChild.nickname} and their saved progress on this device. Export a family backup first if you want to keep a copy.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  onDeleteChild(confirmDeleteChild.id);
                  setConfirmDeleteChild(null);
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
              >
                Delete Profile
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteChild(null)}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
