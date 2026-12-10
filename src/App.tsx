/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { AppNavigation } from './components/navigation/AppNavigation';
import { CelebrationBanner } from './components/common/CelebrationBanner';
import { OfflineIndicator, PWAUpdateToast } from './components/common/PWAControls';
import { ScreenTimeOverlay } from './components/common/ScreenTimeOverlay';
import { AuthScreen } from './components/screens/AuthScreen';
import { HomeDashboard } from './components/screens/HomeDashboard';
import { MonthlyDashboard } from './components/screens/MonthlyDashboard';
import { SplashScreen } from './components/screens/SplashScreen';
import { WelcomeScreen } from './components/screens/WelcomeScreen';
import { BRAND_INFO } from './data/brandAssets';
import { useAppState } from './hooks/useAppState';
import { backgroundMusicController } from './utils/audioEngine';
import { isBedtimeActive } from './utils/parentAnalytics';

const ExploreScreen = lazy(() =>
  import('./components/screens/ExploreScreen').then((m) => ({ default: m.ExploreScreen }))
);
const ActivityScreen = lazy(() =>
  import('./components/screens/ActivityScreen').then((m) => ({ default: m.ActivityScreen }))
);
const AchievementsScreen = lazy(() =>
  import('./components/screens/AchievementsScreen').then((m) => ({
    default: m.AchievementsScreen,
  }))
);
const ParentDashboard = lazy(() =>
  import('./components/screens/ParentDashboard').then((m) => ({ default: m.ParentDashboard }))
);
const SettingsScreen = lazy(() =>
  import('./components/screens/SettingsScreen').then((m) => ({ default: m.SettingsScreen }))
);

function ScreenLoadingFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center justify-center gap-3 text-center">
      <div className="h-9 w-9 rounded-full border-3 border-blue-200 border-t-blue-600 animate-spin" />
      <p className="text-sm font-semibold text-slate-500">Opening adventure...</p>
    </div>
  );
}

export default function App() {
  const state = useAppState();
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const updateSwRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    if (import.meta.env.DEV) {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker
          .getRegistrations()
          .then((registrations) => {
            registrations.forEach((registration) => {
              const scriptUrl =
                registration.active?.scriptURL ||
                registration.waiting?.scriptURL ||
                registration.installing?.scriptURL ||
                '';
              if (scriptUrl.includes('dev-sw')) {
                void registration.unregister();
              }
            });
          })
          .catch(() => {
            // Ignore cleanup errors in restricted frames
          });
      }
      return;
    }

    try {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          setUpdateAvailable(true);
        },
      });
      updateSwRef.current = updateSW;
    } catch {
      // Gracefully skip if service worker registration is blocked
    }
  }, []);

  useEffect(() => {
    backgroundMusicController.sync(
      state.settings.backgroundMusic,
      state.settings.backgroundTrack,
      state.settings.musicVolume
    );
    return () => {
      backgroundMusicController.stop();
    };
  }, [
    state.settings.backgroundMusic,
    state.settings.backgroundTrack,
    state.settings.musicVolume,
  ]);

  useEffect(() => {
    document.documentElement.lang = state.settings.language || 'en-IN';
  }, [state.settings.language]);

  if (state.entryStage === 'splash') {
    return (
      <>
        <SplashScreen
          onComplete={state.finishSplash}
          reduceAnimations={state.settings.reduceAnimations}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (state.entryStage === 'welcome') {
    return (
      <>
        <WelcomeScreen
          onContinue={() => state.setEntryStage('auth')}
          onQuickGuest={() => state.enterAsGuest('Explorer', '6-8', 'tigo')}
          reduceAnimations={state.settings.reduceAnimations}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (state.entryStage === 'auth') {
    return (
      <>
        <AuthScreen
          onBack={() => state.setEntryStage('welcome')}
          onEnterGuest={state.enterAsGuest}
          onSignInFamily={state.signInFamily}
        />
        <OfflineIndicator />
      </>
    );
  }

  const handleStartLearning = () => {
    state.openActivity('day-001', 1);
  };

  const handleContinueLearning = () => {
    const targetId = state.activeProgress.lastOpenedActivityId ?? 'day-001';
    state.openActivity(targetId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFF] text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <AppNavigation
        appMode={state.appMode}
        activeScreen={state.activeScreen}
        activeChild={state.activeChild}
        language={state.settings.language}
        onSelectLanguage={(code) => state.updateSettings({ language: code })}
        backgroundMusic={state.settings.backgroundMusic}
        onToggleMusic={() =>
          state.updateSettings({ backgroundMusic: !state.settings.backgroundMusic })
        }
        onSelectChildScreen={(screen) => state.returnToChildMode(screen)}
        onEnterParentMode={(screen) => state.enterParentMode(screen)}
        onReturnToChildMode={() => state.returnToChildMode('home')}
      />

      <main id="main-content" className="flex-1 pb-24 md:pb-12">
        <Suspense fallback={<ScreenLoadingFallback />}>
          {state.appMode === 'child' && state.activeScreen === 'home' && (
            <HomeDashboard
              activeChild={state.activeChild}
              childrenList={state.children}
              progress={state.activeProgress}
              language={state.settings.language}
              hiddenCategories={state.settings.hiddenCategories}
              onSwitchChild={state.switchActiveChild}
              onStartLearning={handleStartLearning}
              onContinueLearning={handleContinueLearning}
              onOpenJourney={() => state.returnToChildMode('monthly')}
              onOpenMonth={state.openMonth}
              onOpenActivity={state.openActivity}
              onOpenAchievements={() => state.returnToChildMode('achievements')}
            />
          )}

          {state.appMode === 'child' && state.activeScreen === 'monthly' && (
            <MonthlyDashboard
              selectedMonthId={state.selectedMonthId}
              progress={state.activeProgress}
              language={state.settings.language}
              defaultAgeFilter={state.settings.ageFilter}
              onSelectMonth={state.setSelectedMonthId}
              onOpenActivity={state.openActivity}
              onOpenPage={state.openPage}
              onToggleBookmark={state.toggleBookmark}
            />
          )}

          {state.appMode === 'child' && state.activeScreen === 'explore' && (
            <ExploreScreen
              progress={state.activeProgress}
              defaultAgeFilter={state.settings.ageFilter}
              hiddenCategories={state.settings.hiddenCategories}
              onOpenActivity={state.openActivity}
              onToggleBookmark={state.toggleBookmark}
            />
          )}

          {state.appMode === 'child' && state.activeScreen === 'activity' && (
            <ActivityScreen
              activityId={state.selectedActivityId}
              settings={state.settings}
              progress={state.activeProgress}
              onBack={() => state.returnToChildMode('monthly')}
              onNavigateActivity={state.openActivity}
              onOpenPage={state.openPage}
              onToggleBookmark={state.toggleBookmark}
              onCompleteActivity={state.completeActivity}
              onSaveDrawing={state.saveDrawing}
            />
          )}

          {state.appMode === 'child' && state.activeScreen === 'achievements' && (
            <AchievementsScreen
              activeChild={state.activeChild}
              progress={state.activeProgress}
              language={state.settings.language}
              onStartActivity={state.openActivity}
              onDeleteDrawing={state.deleteDrawing}
              onClaimSticker={state.claimSticker}
            />
          )}

          {state.appMode === 'parent' &&
            (state.activeScreen === 'parent-dashboard' || !state.parentUnlocked) && (
              <ParentDashboard
                unlocked={state.parentUnlocked}
                onUnlock={() => state.setParentUnlocked(true)}
                account={state.account}
                childrenList={state.children}
                activeChild={state.activeChild}
                progressByChild={state.progressByChild}
                settings={state.settings}
                todaySecondsSpent={state.todaySecondsSpent}
                onSwitchChild={state.switchActiveChild}
                onAddChild={state.addChildProfile}
                onUpdateChild={state.updateChildProfile}
                onDeleteChild={state.deleteChildProfile}
                onUpdateSettings={state.updateSettings}
                onResetTodayTimer={state.resetTodayScreenTime}
                onResetProgress={state.resetActiveChildProgress}
                onExportBackup={state.exportFamilyBackupJson}
                onImportBackup={state.importFamilyBackupJson}
                onPreviewActivity={state.openActivity}
                onOpenSettings={() => state.enterParentMode('settings')}
                onReturnToKids={() => state.returnToChildMode('home')}
                onSwitchAccount={state.signOutToWelcome}
              />
            )}

          {state.appMode === 'parent' &&
            state.parentUnlocked &&
            state.activeScreen === 'settings' && (
              <SettingsScreen
                settings={state.settings}
                onUpdateSettings={state.updateSettings}
              />
            )}
        </Suspense>
      </main>

      <footer className="hidden md:block border-t border-slate-200/70 bg-white/70">
        <div className="mx-auto max-w-6xl px-6 lg:px-8 py-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            {BRAND_INFO.appName} · {BRAND_INFO.tagline}
          </span>
          <span>
            Based on {BRAND_INFO.ebookTitle} · Ages {BRAND_INFO.ageRange}
          </span>
        </div>
      </footer>

      <CelebrationBanner
        celebration={state.lastCelebration}
        onDismiss={state.dismissCelebration}
      />

      {state.appMode === 'child' &&
        (state.isTimeLimitReached ||
          (!state.bedtimeDismissedSession &&
            isBedtimeActive(
              state.settings.bedtimeModeEnabled,
              state.settings.bedtimeStartHour
            ))) && (
          <ScreenTimeOverlay
            mode={state.isTimeLimitReached ? 'time-limit' : 'bedtime'}
            childName={state.activeChild?.nickname ?? 'Explorer'}
            todaySecondsSpent={state.todaySecondsSpent}
            dailyLimitMinutes={state.settings.dailyTimeLimitMinutes}
            parentPin={state.settings.parentPin}
            onGrantExtraTime={state.grantExtraScreenTime}
            onDismissBedtime={state.dismissBedtimeForSession}
            onOpenParentDashboard={() => state.enterParentMode('parent-dashboard')}
          />
        )}

      <PWAUpdateToast
        visible={updateAvailable}
        onReload={() => {
          updateSwRef.current?.(true);
          setUpdateAvailable(false);
        }}
        onDismiss={() => setUpdateAvailable(false)}
      />
      <OfflineIndicator />
    </div>
  );
}
