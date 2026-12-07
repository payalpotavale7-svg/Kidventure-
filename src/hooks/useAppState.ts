import { useCallback, useEffect, useState } from 'react';
import {
  getActivityById,
  getActivityByPage,
  normalizeActivityId,
} from '../data/ebook/ebookCatalog';
import type {
  ActiveScreen,
  AgeGroup,
  AppMode,
  AppSettings,
  AvatarId,
  ChildProfile,
  ChildProgressData,
  EntryStage,
  ParentAccount,
} from '../types/app';
import type { CelebrationPayload } from '../components/common/CelebrationBanner';
import {
  bulkSaveCustomActivityOverrides,
  getCustomActivityOverrides,
  getCustomEbookMeta,
  type CustomActivityOverride,
  type CustomEbookMeta,
} from '../data/ebook/customActivityStore';
import { getExplorerLevel, getLocalDateKey } from '../data/gamification';
import { playSoundEffect } from '../utils/audioEngine';

const STORAGE_KEY = 'kids_learning_adventure_phase1_v1';

interface PersistedState {
  hasCompletedOnboarding: boolean;
  account: ParentAccount | null;
  children: ChildProfile[];
  activeChildId: string | null;
  settings: AppSettings;
  progressByChild: Record<string, ChildProgressData>;
}

const DEFAULT_SETTINGS: AppSettings = {
  language: 'en-IN',
  backgroundMusic: false,
  backgroundTrack: 'sunny-meadow',
  soundEffects: true,
  musicVolume: 55,
  voiceVolume: 85,
  narrationSpeed: 'normal',
  reduceAnimations: false,
  dailyTimeLimitMinutes: 30,
  ageFilter: 'all',
  parentPin: undefined,
  bedtimeModeEnabled: false,
  bedtimeStartHour: 20,
  hiddenCategories: [],
  largeText: false,
  highContrast: false,
};

const EMPTY_PROGRESS: ChildProgressData = {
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

function migrateProgress(raw?: Partial<ChildProgressData>): ChildProgressData {
  if (!raw) return { ...EMPTY_PROGRESS, dailyTimeSpentSecondsByDate: {} };
  const dedupe = (arr: string[]) => Array.from(new Set(arr.map(normalizeActivityId)));
  const rawTimeMap =
    raw.dailyTimeSpentSecondsByDate && typeof raw.dailyTimeSpentSecondsByDate === 'object'
      ? raw.dailyTimeSpentSecondsByDate
      : {};
  const cleanTimeMap: Record<string, number> = {};
  for (const [k, v] of Object.entries(rawTimeMap)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      cleanTimeMap[k] = Math.floor(v);
    }
  }
  return {
    completedActivityIds: dedupe(raw.completedActivityIds ?? []),
    bookmarkedActivityIds: dedupe(raw.bookmarkedActivityIds ?? []),
    recentActivityIds: dedupe(raw.recentActivityIds ?? []),
    lastOpenedActivityId: raw.lastOpenedActivityId
      ? normalizeActivityId(raw.lastOpenedActivityId)
      : null,
    starsEarned: raw.starsEarned ?? 0,
    correctAnswers: raw.correctAnswers ?? 0,
    savedDrawings: Array.isArray(raw.savedDrawings) ? raw.savedDrawings : [],
    activityDates: Array.isArray(raw.activityDates) ? Array.from(new Set(raw.activityDates)) : [],
    claimedStickerIds: Array.isArray(raw.claimedStickerIds)
      ? Array.from(new Set(raw.claimedStickerIds))
      : [],
    dailyTimeSpentSecondsByDate: cleanTimeMap,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        hasCompletedOnboarding: false,
        account: null,
        children: [],
        activeChildId: null,
        settings: DEFAULT_SETTINGS,
        progressByChild: {},
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const normalizedProgress: Record<string, ChildProgressData> = {};
    if (parsed.progressByChild) {
      for (const [childId, data] of Object.entries(parsed.progressByChild)) {
        normalizedProgress[childId] = migrateProgress(data);
      }
    }
    return {
      hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
      account: parsed.account ?? null,
      children: Array.isArray(parsed.children) ? parsed.children : [],
      activeChildId: parsed.activeChildId ?? null,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      progressByChild: normalizedProgress,
    };
  } catch {
    return {
      hasCompletedOnboarding: false,
      account: null,
      children: [],
      activeChildId: null,
      settings: DEFAULT_SETTINGS,
      progressByChild: {},
    };
  }
}

export function useAppState() {
  const [persisted, setPersisted] = useState<PersistedState>(loadInitialState);
  const [entryStage, setEntryStage] = useState<EntryStage>('splash');
  const [appMode, setAppMode] = useState<AppMode>('child');
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('home');
  const [selectedMonthId, setSelectedMonthId] = useState<number>(1);
  const [selectedActivityId, setSelectedActivityId] = useState<string>('day-001');
  const [parentUnlocked, setParentUnlocked] = useState<boolean>(false);
  const [lastCelebration, setLastCelebration] = useState<CelebrationPayload | null>(null);
  const [extraSecondsToday, setExtraSecondsToday] = useState<number>(0);
  const [bedtimeDismissedSession, setBedtimeDismissedSession] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [persisted]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', persisted.settings.reduceAnimations);
    document.documentElement.classList.toggle('large-text', Boolean(persisted.settings.largeText));
    document.documentElement.classList.toggle('high-contrast', Boolean(persisted.settings.highContrast));
  }, [
    persisted.settings.reduceAnimations,
    persisted.settings.largeText,
    persisted.settings.highContrast,
  ]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const shortcut = params.get('shortcut');
    if (shortcut === 'monthly' || shortcut === 'explore' || shortcut === 'achievements') {
      setAppMode('child');
      setActiveScreen(shortcut);
    }
  }, []);

  const activeChild: ChildProfile | null =
    persisted.children.find((c) => c.id === persisted.activeChildId) ??
    persisted.children[0] ??
    null;

  const activeProgress: ChildProgressData = activeChild
    ? persisted.progressByChild[activeChild.id] ?? EMPTY_PROGRESS
    : EMPTY_PROGRESS;

  const todayKey = getLocalDateKey();
  const todaySecondsSpent = activeProgress.dailyTimeSpentSecondsByDate?.[todayKey] ?? 0;
  const effectiveLimitSeconds =
    persisted.settings.dailyTimeLimitMinutes > 0
      ? persisted.settings.dailyTimeLimitMinutes * 60 + extraSecondsToday
      : 0;
  const isTimeLimitReached =
    effectiveLimitSeconds > 0 && todaySecondsSpent >= effectiveLimitSeconds;

  // Real active screen-time tracker (counts only while in active child mode & visible tab)
  useEffect(() => {
    if (entryStage !== 'app' || appMode !== 'child' || !activeChild || isTimeLimitReached) {
      return;
    }
    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const dateKey = getLocalDateKey();
      setPersisted((prev) => {
        const current = prev.progressByChild[activeChild.id] ?? {
          ...EMPTY_PROGRESS,
          dailyTimeSpentSecondsByDate: {},
        };
        const currentMap = current.dailyTimeSpentSecondsByDate ?? {};
        const nextSec = (currentMap[dateKey] ?? 0) + 10;
        return {
          ...prev,
          progressByChild: {
            ...prev.progressByChild,
            [activeChild.id]: {
              ...current,
              dailyTimeSpentSecondsByDate: {
                ...currentMap,
                [dateKey]: nextSec,
              },
            },
          },
        };
      });
    }, 10000);
    return () => window.clearInterval(interval);
  }, [entryStage, appMode, activeChild, isTimeLimitReached]);

  const finishSplash = useCallback(() => {
    if (persisted.hasCompletedOnboarding && persisted.children.length > 0) {
      setEntryStage('app');
    } else {
      setEntryStage('welcome');
    }
  }, [persisted.hasCompletedOnboarding, persisted.children.length]);

  const enterAsGuest = useCallback(
    (nickname: string, ageGroup: Exclude<AgeGroup, 'all'>, avatar: AvatarId) => {
      const id = `child-${Date.now()}`;
      const child: ChildProfile = {
        id,
        nickname: nickname.trim() || 'Explorer',
        ageGroup,
        avatar,
        createdAt: new Date().toISOString(),
      };
      setPersisted((prev) => ({
        ...prev,
        hasCompletedOnboarding: true,
        account: { mode: 'guest', parentName: 'Guest Family' },
        children: [child],
        activeChildId: id,
        progressByChild: { ...prev.progressByChild, [id]: { ...EMPTY_PROGRESS } },
      }));
      setEntryStage('app');
      setAppMode('child');
      setActiveScreen('home');
    },
    []
  );

  const signInFamily = useCallback(
    (
      parentName: string,
      email: string,
      childNickname: string,
      ageGroup: Exclude<AgeGroup, 'all'>,
      avatar: AvatarId
    ) => {
      const id = `child-${Date.now()}`;
      const child: ChildProfile = {
        id,
        nickname: childNickname.trim() || 'Little Learner',
        ageGroup,
        avatar,
        createdAt: new Date().toISOString(),
      };
      setPersisted((prev) => ({
        ...prev,
        hasCompletedOnboarding: true,
        account: {
          mode: 'family',
          parentName: parentName.trim() || 'Parent',
          email: email.trim() || undefined,
        },
        children: [child],
        activeChildId: id,
        progressByChild: { ...prev.progressByChild, [id]: { ...EMPTY_PROGRESS } },
      }));
      setEntryStage('app');
      setAppMode('child');
      setActiveScreen('home');
    },
    []
  );

  const addChildProfile = useCallback(
    (nickname: string, ageGroup: Exclude<AgeGroup, 'all'>, avatar: AvatarId) => {
      const id = `child-${Date.now()}`;
      const newChild: ChildProfile = {
        id,
        nickname: nickname.trim() || 'Explorer',
        ageGroup,
        avatar,
        createdAt: new Date().toISOString(),
      };
      setPersisted((prev) => ({
        ...prev,
        children: [...prev.children, newChild],
        activeChildId: id,
        progressByChild: { ...prev.progressByChild, [id]: { ...EMPTY_PROGRESS } },
      }));
    },
    []
  );

  const switchActiveChild = useCallback((childId: string) => {
    setPersisted((prev) => ({ ...prev, activeChildId: childId }));
    setExtraSecondsToday(0);
  }, []);

  const updateChildProfile = useCallback(
    (
      childId: string,
      patch: { nickname: string; ageGroup: Exclude<AgeGroup, 'all'>; avatar: AvatarId }
    ) => {
      setPersisted((prev) => ({
        ...prev,
        children: prev.children.map((c) =>
          c.id === childId
            ? {
                ...c,
                nickname: patch.nickname.trim() || c.nickname,
                ageGroup: patch.ageGroup,
                avatar: patch.avatar,
              }
            : c
        ),
      }));
    },
    []
  );

  const deleteChildProfile = useCallback((childId: string) => {
    setPersisted((prev) => {
      if (prev.children.length <= 1) return prev;
      const remaining = prev.children.filter((c) => c.id !== childId);
      const nextProgress = { ...prev.progressByChild };
      delete nextProgress[childId];
      const nextActiveId =
        prev.activeChildId === childId ? remaining[0]?.id ?? null : prev.activeChildId;
      return {
        ...prev,
        children: remaining,
        activeChildId: nextActiveId,
        progressByChild: nextProgress,
      };
    });
  }, []);

  const resetTodayScreenTime = useCallback(() => {
    if (!activeChild) return;
    const dateKey = getLocalDateKey();
    setExtraSecondsToday(0);
    setPersisted((prev) => {
      const current = prev.progressByChild[activeChild.id] ?? EMPTY_PROGRESS;
      const nextMap = { ...(current.dailyTimeSpentSecondsByDate ?? {}) };
      nextMap[dateKey] = 0;
      return {
        ...prev,
        progressByChild: {
          ...prev.progressByChild,
          [activeChild.id]: {
            ...current,
            dailyTimeSpentSecondsByDate: nextMap,
          },
        },
      };
    });
  }, [activeChild]);

  const grantExtraScreenTime = useCallback((minutes: number) => {
    setExtraSecondsToday((prev) => prev + Math.max(1, minutes) * 60);
  }, []);

  const dismissBedtimeForSession = useCallback(() => {
    setBedtimeDismissedSession(true);
  }, []);

  const exportFamilyBackupJson = useCallback((): string => {
    return JSON.stringify(
      {
        app: 'Kidventure',
        schemaVersion: 10,
        exportedAt: new Date().toISOString(),
        data: persisted,
        customEbook: {
          overrides: getCustomActivityOverrides(),
          meta: getCustomEbookMeta(),
        },
      },
      null,
      2
    );
  }, [persisted]);

  const importFamilyBackupJson = useCallback(
    (jsonText: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(jsonText) as {
          data?: Partial<PersistedState>;
          customEbook?: {
            overrides?: Record<string, Omit<CustomActivityOverride, 'updatedAt'>>;
            meta?: CustomEbookMeta | null;
          };
        } & Partial<PersistedState>;
        const source: Partial<PersistedState> = parsed.data ?? parsed;
        if (!Array.isArray(source.children) || source.children.length === 0) {
          return {
            ok: false,
            message: 'Backup file does not contain any child profiles.',
          };
        }
        const normalizedProgress: Record<string, ChildProgressData> = {};
        if (source.progressByChild && typeof source.progressByChild === 'object') {
          for (const [cid, data] of Object.entries(source.progressByChild)) {
            normalizedProgress[cid] = migrateProgress(data);
          }
        }
        const validChildren: ChildProfile[] = source.children
          .filter((c) => c && typeof c.id === 'string' && typeof c.nickname === 'string')
          .map((c) => ({
            id: c.id,
            nickname: c.nickname.trim() || 'Explorer',
            ageGroup: c.ageGroup === '3-5' || c.ageGroup === '9-12' ? c.ageGroup : '6-8',
            avatar: c.avatar ?? 'tigo',
            createdAt: c.createdAt ?? new Date().toISOString(),
          }));

        if (validChildren.length === 0) {
          return {
            ok: false,
            message: 'No valid child profile entries found in this backup file.',
          };
        }

        const nextActiveId =
          source.activeChildId && validChildren.some((c) => c.id === source.activeChildId)
            ? source.activeChildId
            : validChildren[0].id;

        setPersisted({
          hasCompletedOnboarding: true,
          account: source.account ?? persisted.account,
          children: validChildren,
          activeChildId: nextActiveId,
          settings: { ...DEFAULT_SETTINGS, ...(source.settings ?? {}) },
          progressByChild: normalizedProgress,
        });
        setExtraSecondsToday(0);

        let restoredCustomPages = 0;
        if (
          parsed.customEbook?.overrides &&
          typeof parsed.customEbook.overrides === 'object'
        ) {
          restoredCustomPages = bulkSaveCustomActivityOverrides(
            parsed.customEbook.overrides,
            parsed.customEbook.meta ?? undefined
          );
        }

        return {
          ok: true,
          message:
            restoredCustomPages > 0
              ? `Restored ${validChildren.length} child profile${validChildren.length === 1 ? '' : 's'} and ${restoredCustomPages} custom eBook pages successfully.`
              : `Restored ${validChildren.length} child profile${validChildren.length === 1 ? '' : 's'} and learning history successfully.`,
        };
      } catch {
        return {
          ok: false,
          message: 'Could not read that file. Please choose a valid Kidventure .json backup.',
        };
      }
    },
    [persisted.account]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setPersisted((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const openActivity = useCallback(
    (activityId: string, monthId?: number) => {
      const resolved = getActivityById(activityId);
      setSelectedActivityId(resolved.id);
      setSelectedMonthId(monthId ?? resolved.monthId);
      setAppMode('child');
      setActiveScreen('activity');
      if (activeChild) {
        setPersisted((prev) => {
          const current = prev.progressByChild[activeChild.id] ?? EMPTY_PROGRESS;
          const nextRecent = [
            resolved.id,
            ...current.recentActivityIds.filter((id) => id !== resolved.id),
          ].slice(0, 16);
          return {
            ...prev,
            progressByChild: {
              ...prev.progressByChild,
              [activeChild.id]: {
                ...current,
                lastOpenedActivityId: resolved.id,
                recentActivityIds: nextRecent,
              },
            },
          };
        });
      }
    },
    [activeChild]
  );

  const openPage = useCallback(
    (pageNumber: number) => {
      const activity = getActivityByPage(pageNumber);
      if (activity) {
        openActivity(activity.id, activity.monthId);
      }
    },
    [openActivity]
  );

  const openMonth = useCallback((monthId: number) => {
    setSelectedMonthId(monthId);
    setAppMode('child');
    setActiveScreen('monthly');
  }, []);

  const toggleBookmark = useCallback(
    (activityId: string) => {
      if (!activeChild) return;
      const normalized = normalizeActivityId(activityId);
      setPersisted((prev) => {
        const current = prev.progressByChild[activeChild.id] ?? EMPTY_PROGRESS;
        const exists = current.bookmarkedActivityIds.includes(normalized);
        const nextBookmarks = exists
          ? current.bookmarkedActivityIds.filter((id) => id !== normalized)
          : [...current.bookmarkedActivityIds, normalized];
        return {
          ...prev,
          progressByChild: {
            ...prev.progressByChild,
            [activeChild.id]: { ...current, bookmarkedActivityIds: nextBookmarks },
          },
        };
      });
    },
    [activeChild]
  );

  const completeActivity = useCallback(
    (activityId: string, answeredCorrectly: boolean) => {
      if (!activeChild) return;
      const normalized = normalizeActivityId(activityId);
      const todayKey = getLocalDateKey();
      setPersisted((prev) => {
        const current = prev.progressByChild[activeChild.id] ?? EMPTY_PROGRESS;
        const alreadyCompleted = current.completedActivityIds.includes(normalized);
        const completedActivityIds = alreadyCompleted
          ? current.completedActivityIds
          : [...current.completedActivityIds, normalized];
        const starsAdded = alreadyCompleted ? 0 : answeredCorrectly ? 3 : 1;
        const correctAdded = !alreadyCompleted && answeredCorrectly ? 1 : 0;
        const prevLevel = getExplorerLevel(current.starsEarned).level;
        const nextStars = current.starsEarned + starsAdded;
        const nextLevelInfo = getExplorerLevel(nextStars);
        const nextDates = Array.from(new Set([...(current.activityDates ?? []), todayKey]));

        if (starsAdded > 0) {
          playSoundEffect('celebrate', prev.settings.soundEffects, prev.settings.voiceVolume);
          setLastCelebration({
            id: Date.now(),
            starsAdded,
            leveledUp: nextLevelInfo.level > prevLevel,
            levelTitle: `Level ${nextLevelInfo.level} · ${nextLevelInfo.title}`,
          });
        }

        return {
          ...prev,
          progressByChild: {
            ...prev.progressByChild,
            [activeChild.id]: {
              ...current,
              completedActivityIds,
              starsEarned: nextStars,
              correctAnswers: current.correctAnswers + correctAdded,
              activityDates: nextDates,
            },
          },
        };
      });
    },
    [activeChild]
  );

  const claimSticker = useCallback(
    (stickerId: string) => {
      if (!activeChild) return;
      setPersisted((prev) => {
        const current = prev.progressByChild[activeChild.id] ?? EMPTY_PROGRESS;
        const existing = current.claimedStickerIds ?? [];
        if (existing.includes(stickerId)) return prev;
        playSoundEffect('star', prev.settings.soundEffects, prev.settings.voiceVolume);
        return {
          ...prev,
          progressByChild: {
            ...prev.progressByChild,
            [activeChild.id]: {
              ...current,
              claimedStickerIds: [...existing, stickerId],
            },
          },
        };
      });
    },
    [activeChild]
  );

  const dismissCelebration = useCallback(() => {
    setLastCelebration(null);
  }, []);

  const saveDrawing = useCallback(
    (activityId: string, title: string, dataUrl: string) => {
      if (!activeChild) return;
      const entry = {
        id: `draw-${Date.now()}`,
        activityId: normalizeActivityId(activityId),
        title,
        dataUrl,
        savedAt: new Date().toISOString(),
      };
      setPersisted((prev) => {
        const current = prev.progressByChild[activeChild.id] ?? EMPTY_PROGRESS;
        const nextDrawings = [entry, ...(current.savedDrawings ?? [])].slice(0, 12);
        return {
          ...prev,
          progressByChild: {
            ...prev.progressByChild,
            [activeChild.id]: {
              ...current,
              savedDrawings: nextDrawings,
            },
          },
        };
      });
    },
    [activeChild]
  );

  const deleteDrawing = useCallback(
    (drawingId: string) => {
      if (!activeChild) return;
      setPersisted((prev) => {
        const current = prev.progressByChild[activeChild.id] ?? EMPTY_PROGRESS;
        return {
          ...prev,
          progressByChild: {
            ...prev.progressByChild,
            [activeChild.id]: {
              ...current,
              savedDrawings: (current.savedDrawings ?? []).filter((d) => d.id !== drawingId),
            },
          },
        };
      });
    },
    [activeChild]
  );

  const resetActiveChildProgress = useCallback(() => {
    if (!activeChild) return;
    setPersisted((prev) => ({
      ...prev,
      progressByChild: {
        ...prev.progressByChild,
        [activeChild.id]: { ...EMPTY_PROGRESS },
      },
    }));
  }, [activeChild]);

  const signOutToWelcome = useCallback(() => {
    setParentUnlocked(false);
    setAppMode('child');
    setEntryStage('auth');
  }, []);

  const enterParentMode = useCallback((target: 'parent-dashboard' | 'settings' = 'parent-dashboard') => {
    setAppMode('parent');
    setActiveScreen(target);
  }, []);

  const returnToChildMode = useCallback((target: 'home' | 'monthly' | 'explore' | 'achievements' = 'home') => {
    setAppMode('child');
    setActiveScreen(target);
  }, []);

  return {
    entryStage,
    setEntryStage,
    finishSplash,
    appMode,
    activeScreen,
    setActiveScreen,
    selectedMonthId,
    setSelectedMonthId,
    selectedActivityId,
    parentUnlocked,
    setParentUnlocked,
    account: persisted.account,
    children: persisted.children,
    activeChild,
    activeProgress,
    settings: persisted.settings,
    progressByChild: persisted.progressByChild,
    enterAsGuest,
    signInFamily,
    addChildProfile,
    updateChildProfile,
    deleteChildProfile,
    switchActiveChild,
    updateSettings,
    todaySecondsSpent,
    isTimeLimitReached,
    bedtimeDismissedSession,
    resetTodayScreenTime,
    grantExtraScreenTime,
    dismissBedtimeForSession,
    exportFamilyBackupJson,
    importFamilyBackupJson,
    openActivity,
    openPage,
    openMonth,
    toggleBookmark,
    completeActivity,
    claimSticker,
    lastCelebration,
    dismissCelebration,
    saveDrawing,
    deleteDrawing,
    resetActiveChildProgress,
    signOutToWelcome,
    enterParentMode,
    returnToChildMode,
  };
}
