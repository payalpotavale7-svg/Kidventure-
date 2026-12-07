import type { AgeGroup, InteractiveEngineType } from '../../types/app';

export interface CustomActivityOverride {
  title?: string;
  instructions?: string;
  example?: string;
  steps?: string[];
  learningObjectives?: string[];
  ageGroup?: Exclude<AgeGroup, 'all'>;
  interactiveType?: InteractiveEngineType;
  sourceLabel?: string;
  updatedAt: string;
}

export interface CustomEbookMeta {
  sourceFileName: string;
  importedAt: string;
  importedCount: number;
}

interface StoredCustomEbook {
  overrides: Record<string, CustomActivityOverride>;
  meta: CustomEbookMeta | null;
}

const CUSTOM_EBOOK_STORAGE_KEY = 'kids_learning_adventure_custom_ebook_v1';

type Listener = () => void;
const listeners = new Set<Listener>();

function notifyListeners(): void {
  listeners.forEach((fn) => fn());
}

export function subscribeCustomEbookChanges(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let memoryCache: StoredCustomEbook | null = null;

function readStore(): StoredCustomEbook {
  if (memoryCache) return memoryCache;
  if (typeof window === 'undefined') {
    memoryCache = { overrides: {}, meta: null };
    return memoryCache;
  }
  try {
    const raw = window.localStorage.getItem(CUSTOM_EBOOK_STORAGE_KEY);
    if (!raw) {
      memoryCache = { overrides: {}, meta: null };
      return memoryCache;
    }
    const parsed = JSON.parse(raw) as Partial<StoredCustomEbook>;
    memoryCache = {
      overrides:
        parsed.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : {},
      meta: parsed.meta ?? null,
    };
    return memoryCache;
  } catch {
    memoryCache = { overrides: {}, meta: null };
    return memoryCache;
  }
}

function writeStore(next: StoredCustomEbook): void {
  memoryCache = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CUSTOM_EBOOK_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
  notifyListeners();
}

export function getCustomActivityOverrides(): Record<string, CustomActivityOverride> {
  return readStore().overrides;
}

export function getCustomActivityOverride(activityId: string): CustomActivityOverride | undefined {
  return readStore().overrides[activityId];
}

export function getCustomEbookMeta(): CustomEbookMeta | null {
  return readStore().meta;
}

export function saveCustomActivityOverride(
  activityId: string,
  override: Omit<CustomActivityOverride, 'updatedAt'>
): void {
  const current = readStore();
  writeStore({
    ...current,
    overrides: {
      ...current.overrides,
      [activityId]: {
        ...current.overrides[activityId],
        ...override,
        updatedAt: new Date().toISOString(),
      },
    },
  });
}

export function bulkSaveCustomActivityOverrides(
  incoming: Record<string, Omit<CustomActivityOverride, 'updatedAt'>>,
  meta?: CustomEbookMeta
): number {
  const current = readStore();
  const now = new Date().toISOString();
  const merged = { ...current.overrides };
  let count = 0;

  for (const [id, patch] of Object.entries(incoming)) {
    merged[id] = {
      ...merged[id],
      ...patch,
      updatedAt: now,
    };
    count += 1;
  }

  writeStore({
    overrides: merged,
    meta: meta ?? current.meta,
  });

  return count;
}

export function removeCustomActivityOverride(activityId: string): void {
  const current = readStore();
  if (!current.overrides[activityId]) return;
  const nextOverrides = { ...current.overrides };
  delete nextOverrides[activityId];
  writeStore({
    ...current,
    overrides: nextOverrides,
  });
}

export function clearAllCustomActivityOverrides(): void {
  writeStore({ overrides: {}, meta: null });
}
