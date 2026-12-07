import React, { useState } from 'react';
import { BRAND_IMAGES, BRAND_INFO, type BrandImageKey } from '../../data/brandAssets';

interface SafeImageProps {
  imageKey: BrandImageKey;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  eager?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  imageKey,
  alt,
  className = '',
  fallbackTitle,
  eager = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-sky-100 via-blue-50 to-amber-50 p-6 text-center ${className}`}
      >
        <img
          src="/icon.svg"
          alt=""
          aria-hidden="true"
          className="h-14 w-14 rounded-2xl shadow-sm"
        />
        <span className="mt-3 font-display text-base font-bold text-slate-800">
          {fallbackTitle ?? BRAND_INFO.appName}
        </span>
      </div>
    );
  }

  return (
    <img
      src={BRAND_IMAGES[imageKey]}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'md', showTagline = false }) => {
  const iconDimensions =
    size === 'sm' ? 'h-9 w-9 rounded-xl' : size === 'lg' ? 'h-16 w-16 rounded-2xl' : 'h-11 w-11 rounded-xl';
  const titleClass =
    size === 'sm'
      ? 'text-lg font-extrabold tracking-tight'
      : size === 'lg'
        ? 'text-2xl sm:text-3xl font-extrabold tracking-tight'
        : 'text-xl font-extrabold tracking-tight';

  return (
    <div className="flex items-center gap-3 min-w-0">
      <div className={`${iconDimensions} shrink-0 overflow-hidden bg-sky-100 shadow-sm ring-1 ring-blue-200/80`}>
        <SafeImage
          imageKey="appIcon"
          alt="Kidventure tiger mascot icon"
          className="h-full w-full object-cover scale-125"
          eager
        />
      </div>
      <div className="min-w-0">
        <span className={`block font-display text-slate-900 whitespace-nowrap truncate ${titleClass}`}>
          {BRAND_INFO.appName}
        </span>
        {showTagline && (
          <span className="block text-xs font-medium text-slate-500 mt-0.5">
            {BRAND_INFO.tagline}
          </span>
        )}
      </div>
    </div>
  );
};
