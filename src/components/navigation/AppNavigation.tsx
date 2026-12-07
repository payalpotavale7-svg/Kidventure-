import React from 'react';
import {
  Award,
  Calendar,
  Compass,
  Home,
  Music,
  Settings,
  Shield,
  Sparkles,
  VolumeX,
} from 'lucide-react';
import { getTranslations } from '../../data/translations';
import type { ActiveScreen, AppMode, ChildProfile } from '../../types/app';
import { BrandMark } from '../common/BrandLogo';
import { LanguageQuickSwitcher } from '../common/LanguageQuickSwitcher';

interface AppNavigationProps {
  appMode: AppMode;
  activeScreen: ActiveScreen;
  activeChild: ChildProfile | null;
  language: string;
  onSelectLanguage: (code: string) => void;
  backgroundMusic: boolean;
  onToggleMusic: () => void;
  onSelectChildScreen: (screen: 'home' | 'monthly' | 'explore' | 'achievements') => void;
  onEnterParentMode: (screen?: 'parent-dashboard' | 'settings') => void;
  onReturnToChildMode: () => void;
}

export const AppNavigation: React.FC<AppNavigationProps> = ({
  appMode,
  activeScreen,
  language,
  onSelectLanguage,
  backgroundMusic,
  onToggleMusic,
  onSelectChildScreen,
  onEnterParentMode,
  onReturnToChildMode,
}) => {
  const t = getTranslations(language);

  if (appMode === 'parent') {
    return (
      <header className="sticky top-0 z-30 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onEnterParentMode('parent-dashboard')}
            className="text-left focus-visible:outline-2 rounded-xl"
          >
            <BrandMark size="sm" />
          </button>

          <nav className="flex items-center gap-5 text-sm font-semibold">
            <button
              type="button"
              onClick={() => onEnterParentMode('parent-dashboard')}
              className={`min-h-[44px] inline-flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeScreen === 'parent-dashboard'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shield className="h-4 w-4" />
              {t.nav.parentDashboard}
            </button>
            <button
              type="button"
              onClick={() => onEnterParentMode('settings')}
              className={`min-h-[44px] inline-flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeScreen === 'settings'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Settings className="h-4 w-4" />
              {t.nav.settings}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageQuickSwitcher
              currentLanguage={language}
              onSelectLanguage={onSelectLanguage}
            />
            <button
              type="button"
              onClick={onReturnToChildMode}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              {t.nav.kidsMode}
            </button>
          </div>
        </div>
      </header>
    );
  }

  const childNavLinks = [
    { id: 'home' as const, label: t.nav.home, icon: Home },
    { id: 'monthly' as const, label: t.nav.journey365, icon: Calendar },
    { id: 'explore' as const, label: t.nav.explore, icon: Compass },
    { id: 'achievements' as const, label: t.nav.achievements, icon: Award },
  ];

  return (
    <>
      {/* Desktop & Mobile Compact Top Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-blue-100/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between gap-3 md:gap-6 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onSelectChildScreen('home')}
            className="text-left focus-visible:outline-2 rounded-xl shrink-0"
          >
            <BrandMark size="sm" />
          </button>

          <nav
            aria-label="Kids Learning Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
          >
            {childNavLinks.map((item) => {
              const isActive =
                activeScreen === item.id ||
                (activeScreen === 'activity' && item.id === 'monthly');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectChildScreen(item.id)}
                  className={`min-h-[44px] border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <LanguageQuickSwitcher
              currentLanguage={language}
              onSelectLanguage={onSelectLanguage}
            />
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={backgroundMusic ? 'Mute background music' : 'Play background music'}
              title={backgroundMusic ? 'Background Music: ON' : 'Background Music: OFF'}
              className={`inline-flex h-10 w-10 md:h-11 md:w-11 items-center justify-center rounded-xl border transition-colors shrink-0 ${
                backgroundMusic
                  ? 'border-purple-300 bg-purple-50 text-purple-700'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              {backgroundMusic ? <Music className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => onEnterParentMode('parent-dashboard')}
              className="inline-flex min-h-[40px] md:min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 md:px-4 py-2 text-xs md:text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">{t.nav.parentZone}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Ergonomic Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden pb-safe"
      >
        <div className="grid h-15 grid-cols-4 items-center">
          {childNavLinks.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeScreen === item.id ||
              (activeScreen === 'activity' && item.id === 'monthly');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectChildScreen(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition-colors px-1 ${
                  isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
                <span className="text-[10px] font-semibold tracking-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
