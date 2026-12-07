import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { BRAND_INFO } from '../../data/brandAssets';
import { SafeImage } from '../common/BrandLogo';

interface SplashScreenProps {
  onComplete: () => void;
  reduceAnimations: boolean;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete, reduceAnimations }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = reduceAnimations ? 700 : 1800;
    const stepMs = 40;
    const increment = 100 / (duration / stepMs);

    const interval = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          window.clearInterval(interval);
          return 100;
        }
        return next;
      });
    }, stepMs);

    const timer = window.setTimeout(() => {
      onComplete();
    }, duration + 250);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timer);
    };
  }, [onComplete, reduceAnimations]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-b from-[#EBF4FF] via-[#F7FAFF] to-[#FFFDF5] px-6 py-10">
      <motion.div
        initial={reduceAnimations ? false : { opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg text-center"
      >
        <div className="mx-auto h-36 w-36 sm:h-44 sm:w-44 overflow-hidden rounded-[2rem] bg-sky-100 shadow-lg ring-4 ring-white">
          <SafeImage
            imageKey="appIcon"
            alt="Kidventure tiger cub mascot icon"
            className="h-full w-full object-cover scale-125"
            eager
          />
        </div>

        <h1 className="mt-7 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          {BRAND_INFO.appName}
        </h1>
        <p className="mt-2 text-base sm:text-lg font-semibold text-blue-700">
          {BRAND_INFO.tagline}
        </p>
        <p className="mt-2 text-xs sm:text-sm text-slate-500">
          Inspired by {BRAND_INFO.ebookTitle} · Ages {BRAND_INFO.ageRange}
        </p>

        <div className="mx-auto mt-8 max-w-xs">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-blue-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 via-amber-400 to-emerald-500 transition-all duration-100"
              style={{ width: `${Math.min(100, Math.round(progress))}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-medium text-slate-500 tabular-nums">
            <span>Preparing your learning adventure</span>
            <span>{Math.min(100, Math.round(progress))}%</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-xs ring-1 ring-blue-200 transition-colors hover:bg-blue-50 whitespace-nowrap"
        >
          Enter Now
          <ArrowRight className="h-4 w-4" />
        </button>
      </motion.div>
    </div>
  );
};
