import { BRAND_IMAGES } from '../data/brandAssets';

const OFFLINE_CACHE_NAME = 'kids-adventure-offline-pack-v1';

const CRITICAL_ASSETS = [
  ...Object.values(BRAND_IMAGES),
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
];

export interface OfflinePackStatus {
  supported: boolean;
  cachedCount: number;
  totalCount: number;
  ready: boolean;
}

export async function getOfflinePackStatus(): Promise<OfflinePackStatus> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return {
      supported: false,
      cachedCount: 0,
      totalCount: CRITICAL_ASSETS.length,
      ready: false,
    };
  }
  try {
    const cache = await caches.open(OFFLINE_CACHE_NAME);
    const keys = await cache.keys();
    const cachedCount = keys.length;
    return {
      supported: true,
      cachedCount,
      totalCount: CRITICAL_ASSETS.length,
      ready: cachedCount >= CRITICAL_ASSETS.length,
    };
  } catch {
    return {
      supported: false,
      cachedCount: 0,
      totalCount: CRITICAL_ASSETS.length,
      ready: false,
    };
  }
}

export async function prepareOfflineLearningPack(): Promise<OfflinePackStatus> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return {
      supported: false,
      cachedCount: 0,
      totalCount: CRITICAL_ASSETS.length,
      ready: false,
    };
  }
  const cache = await caches.open(OFFLINE_CACHE_NAME);
  let cachedCount = 0;

  await Promise.all(
    CRITICAL_ASSETS.map(async (url) => {
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res.ok) {
          await cache.put(url, res.clone());
          cachedCount += 1;
        }
      } catch {
        // Skip unreachable asset cleanly
      }
    })
  );

  return {
    supported: true,
    cachedCount,
    totalCount: CRITICAL_ASSETS.length,
    ready: cachedCount > 0,
  };
}
