import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Compass, ShieldCheck } from 'lucide-react';
import { BRAND_INFO } from '../../data/brandAssets';
import { BrandMark, SafeImage } from '../common/BrandLogo';
import { PWAInstallButton } from '../common/PWAControls';

interface WelcomeScreenProps {
  onContinue: () => void;
  onQuickGuest: () => void;
  reduceAnimations: boolean;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onContinue,
  onQuickGuest,
  reduceAnimations,
}) => {
  return (
    <div className="min-h-screen w-full bg-[#F7FAFF] flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
        <BrandMark size="sm" />
        <PWAInstallButton variant="button" />
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 pb-12 pt-4 flex items-center">
        <div className="grid w-full grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <motion.div
            initial={reduceAnimations ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-sm font-semibold text-blue-700">
              Ages {BRAND_INFO.ageRange} · 12 Monthly Adventures · 365 Daily Activities
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Every Day Is a New Story to Play and Discover
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Meet <strong className="text-slate-900">{BRAND_INFO.mascotName}</strong> and friends{' '}
              <strong className="text-slate-900">{BRAND_INFO.friendsNames}</strong>! Explore
              alphabets, numbers, colouring, science, brain games, and stories from{' '}
              <span className="font-medium text-slate-800">{BRAND_INFO.ebookTitle}</span>.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-blue-600 px-7 py-3.5 text-base font-bold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.98] whitespace-nowrap"
              >
                Get Started
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onQuickGuest}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-base font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.98] whitespace-nowrap"
              >
                Try as Guest Explorer
              </button>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-200/80 pt-7">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">12 Monthly Themes</h2>
                  <p className="mt-0.5 text-xs text-slate-600">January through December</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Compass className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">Playful Learning</h2>
                  <p className="mt-0.5 text-xs text-slate-600">Touch & desktop ready</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">Parent Controlled</h2>
                  <p className="mt-0.5 text-xs text-slate-600">Safe space for ages 3–12</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={reduceAnimations ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex"
          >
            <div className="relative w-full overflow-hidden rounded-3xl bg-white p-3 shadow-sm border border-blue-100 flex flex-col">
              <div className="relative flex-1 min-h-[260px] sm:min-h-[340px] overflow-hidden rounded-2xl bg-sky-50">
                <SafeImage
                  imageKey="logoHero"
                  alt="Tigo the baby tiger cub mascot with cartoon boy Aarav and girl Maya surrounded by ABC letters, 123 numbers, stars, and a rainbow"
                  className="h-full w-full object-cover"
                  eager
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 py-1 text-xs sm:text-sm text-slate-600">
                <span className="font-semibold text-slate-800">{BRAND_INFO.tagline}</span>
                <span>Phone · Tablet · Computer</span>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};
