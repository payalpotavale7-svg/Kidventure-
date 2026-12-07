import React, { useState } from 'react';
import { Eye, Globe, Music, ShieldCheck, Sparkles, Type, Volume2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../data/phase1Structure';
import { getTranslations } from '../../data/translations';
import type { AppSettings } from '../../types/app';
import { BACKGROUND_TRACKS, playSoundEffect } from '../../utils/audioEngine';
import { speakText } from '../../utils/speech';
import { OfflinePackCard, PWAInstallButton } from '../common/PWAControls';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const t = getTranslations(settings.language);
  const [voiceFeedback, setVoiceFeedback] = useState<string>('');

  const handleTestVoice = () => {
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === settings.language);
    const ok = speakText(
      t.voiceGreeting,
      settings.language,
      settings.voiceVolume,
      undefined,
      settings.narrationSpeed
    );
    if (!ok) {
      setVoiceFeedback('Speech playback is not supported in this browser; readable text is always available.');
    } else {
      setVoiceFeedback(`Playing native voice preview for ${langObj?.label ?? 'English'} (${langObj?.nativeLabel ?? 'English'}).`);
    }
  };

  const handleTestSoundEffects = () => {
    playSoundEffect('celebrate', true, settings.voiceVolume);
    setVoiceFeedback('Played celebration sound effect chime!');
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      <div>
        <p className="text-xs font-semibold text-blue-700">Preferences &amp; Accessibility</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          {t.settings.heading}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Customize language, narration speed, background melodies, sound effects, and app installation.
        </p>
      </div>

      {/* Language & Voice Narration */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Globe className="h-5 w-5 text-blue-600" />
            <h2 className="font-display text-xl font-bold text-slate-900">{t.settings.languageVoice}</h2>
          </div>
          <button
            type="button"
            onClick={handleTestVoice}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100 transition-colors whitespace-nowrap"
          >
            <Volume2 className="h-4 w-4" />
            {t.settings.testVoice}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = settings.language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  onUpdateSettings({ language: lang.code });
                  const nextBundle = getTranslations(lang.code);
                  speakText(
                    nextBundle.voiceGreeting,
                    lang.code,
                    settings.voiceVolume,
                    undefined,
                    settings.narrationSpeed
                  );
                  setVoiceFeedback(`Language switched to ${lang.label} (${lang.nativeLabel}).`);
                }}
                className={`min-h-[56px] rounded-2xl border p-2.5 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <span className="block text-sm font-bold">{lang.label}</span>
                <span className="block text-xs text-slate-500 mt-0.5">{lang.nativeLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Narration Speed */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-sm font-bold text-slate-900">{t.settings.narrationSpeed}</p>
            <p className="text-xs text-slate-500">Adjust voice speed for younger learners or fluent readers</p>
          </div>
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {(
              [
                { id: 'slow', label: 'Slow' },
                { id: 'normal', label: 'Normal' },
                { id: 'fast', label: 'Fast' },
              ] as const
            ).map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => onUpdateSettings({ narrationSpeed: sp.id })}
                className={`min-h-[36px] rounded-lg px-3.5 text-xs font-bold transition-colors ${
                  settings.narrationSpeed === sp.id
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        </div>

        {voiceFeedback && (
          <p role="status" className="text-xs font-medium text-blue-700">
            {voiceFeedback}
          </p>
        )}
      </section>

      {/* Music & Sound Controls */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Music className="h-5 w-5 text-purple-600" />
            <h2 className="font-display text-xl font-bold text-slate-900">{t.settings.musicSound}</h2>
          </div>
          <button
            type="button"
            onClick={handleTestSoundEffects}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3.5 text-xs font-bold text-purple-800 hover:bg-purple-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Test Chime
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <div>
              <p className="text-sm font-bold text-slate-900">{t.settings.backgroundMusic}</p>
              <p className="text-xs text-slate-500">Gentle synthesized kids melodies</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.backgroundMusic}
              onClick={() => onUpdateSettings({ backgroundMusic: !settings.backgroundMusic })}
              className={`min-h-[38px] min-w-[68px] rounded-xl px-3 text-xs font-bold transition-colors ${
                settings.backgroundMusic
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {settings.backgroundMusic ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <div>
              <p className="text-sm font-bold text-slate-900">{t.settings.soundEffects}</p>
              <p className="text-xs text-slate-500">Gentle chimes, page turns &amp; star rewards</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEffects}
              onClick={() => onUpdateSettings({ soundEffects: !settings.soundEffects })}
              className={`min-h-[38px] min-w-[68px] rounded-xl px-3 text-xs font-bold transition-colors ${
                settings.soundEffects
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {settings.soundEffects ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Background Melody Selector */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-slate-600">{t.settings.chooseMelody}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
            {BACKGROUND_TRACKS.map((track) => {
              const selected = settings.backgroundTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ backgroundTrack: track.id, backgroundMusic: true })
                  }
                  className={`min-h-[60px] rounded-2xl border p-3 text-left transition-colors ${
                    selected
                      ? 'border-purple-600 bg-purple-50 text-purple-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-purple-300'
                  }`}
                >
                  <span className="block text-xs font-extrabold">{track.title}</span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">{track.mood}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center justify-between text-sm font-semibold text-slate-800">
              <label htmlFor="music-volume">Music Volume</label>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {settings.musicVolume}%
              </span>
            </div>
            <input
              id="music-volume"
              type="range"
              min={0}
              max={100}
              value={settings.musicVolume}
              onChange={(e) => onUpdateSettings({ musicVolume: Number(e.target.value) })}
              className="mt-2 w-full accent-blue-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm font-semibold text-slate-800">
              <label htmlFor="voice-volume">Voice &amp; Narration Volume</label>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {settings.voiceVolume}%
              </span>
            </div>
            <input
              id="voice-volume"
              type="range"
              min={0}
              max={100}
              value={settings.voiceVolume}
              onChange={(e) => onUpdateSettings({ voiceVolume: Number(e.target.value) })}
              className="mt-2 w-full accent-blue-600"
            />
          </div>
        </div>
      </section>

      {/* Accessibility & Reading Comfort */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Accessibility &amp; Reading Comfort
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Adapt typography, contrast, and motion for young readers on mobile, tablet, or desktop.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
            <div className="flex items-start gap-3">
              <Type className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Large Reading Text
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Slightly enlarges instructions and buttons for early readers (ages 3–6).
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.largeText}
              onClick={() => onUpdateSettings({ largeText: !settings.largeText })}
              className={`min-h-[40px] min-w-[72px] shrink-0 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                settings.largeText
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {settings.largeText ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <div className="flex items-start gap-3">
              <Eye className="h-5 w-5 text-indigo-600 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  High-Contrast Focus Mode
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Boosts visual clarity and crispness on bright screens and tablets.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.highContrast}
              onClick={() => onUpdateSettings({ highContrast: !settings.highContrast })}
              className={`min-h-[40px] min-w-[72px] shrink-0 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                settings.highContrast
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {settings.highContrast ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5 last:pb-0">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Reduce Animations
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Calm screen transitions for comfortable, distraction-free learning.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.reduceAnimations}
              onClick={() => onUpdateSettings({ reduceAnimations: !settings.reduceAnimations })}
              className={`min-h-[40px] min-w-[72px] shrink-0 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                settings.reduceAnimations
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {settings.reduceAnimations ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </section>

      <div className="space-y-4">
        <PWAInstallButton variant="card" />
        <OfflinePackCard />
      </div>

      {/* Privacy Notice */}
      <section className="rounded-3xl border border-emerald-100 bg-emerald-50/50 p-5 flex items-start gap-3 text-sm text-emerald-950">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
        <div>
          <h3 className="font-display font-bold">Family Privacy &amp; Safe Learning</h3>
          <p className="mt-1 text-xs sm:text-sm text-emerald-900/80 leading-relaxed">
            Kidventure stores child nicknames, saved drawings, and learning progress privately on this device with zero child tracking or public feeds.
          </p>
        </div>
      </section>
    </div>
  );
};
