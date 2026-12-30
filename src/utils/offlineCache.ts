import { AIWaterPlan, LiveRainfallPayload } from '../types/water';

const OFFLINE_PROFILES_KEY = 'nira_offline_profiles_v1';
const SKETCH_CACHE_NAME = 'nira-sketch-assets';
const RAINFALL_CACHE_NAME = 'nira-rainfall-profiles';

export interface CachedLocationProfile {
  locationId: string;
  cachedAt: string;
  liveRainfall?: LiveRainfallPayload | null;
  aiSummary?: {
    en?: string;
    hi?: string;
  };
  aiPlan?: {
    en?: AIWaterPlan;
    hi?: AIWaterPlan;
  };
  explicitlySavedOffline?: boolean;
}

type OfflineStore = Record<string, CachedLocationProfile>;

function readStore(): OfflineStore {
  try {
    const raw = window.localStorage.getItem(OFFLINE_PROFILES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      return parsed as OfflineStore;
    }
  } catch {
    // Ignore storage parse issues
  }
  return {};
}

function writeStore(store: OfflineStore): void {
  try {
    window.localStorage.setItem(OFFLINE_PROFILES_KEY, JSON.stringify(store));
  } catch {
    // Keep going even if storage quota is tight
  }
}

export function getCachedProfile(locationId: string): CachedLocationProfile | null {
  const store = readStore();
  return store[locationId] ?? null;
}

export function listCachedProfiles(): CachedLocationProfile[] {
  const store = readStore();
  return Object.values(store).sort((a, b) => (a.cachedAt < b.cachedAt ? 1 : -1));
}

export function saveCachedRainfall(locationId: string, payload: LiveRainfallPayload): void {
  if (payload.status !== 'live') return;
  const store = readStore();
  const existing = store[locationId];
  store[locationId] = {
    ...existing,
    locationId,
    cachedAt: new Date().toISOString(),
    liveRainfall: payload,
  };
  writeStore(store);
}

export function saveCachedAiSummary(locationId: string, lang: 'en' | 'hi', text: string): void {
  if (!text.trim()) return;
  const store = readStore();
  const existing = store[locationId];
  store[locationId] = {
    ...existing,
    locationId,
    cachedAt: new Date().toISOString(),
    aiSummary: {
      ...(existing?.aiSummary ?? {}),
      [lang]: text,
    },
  };
  writeStore(store);
}

export function saveCachedAIPlan(locationId: string, lang: 'en' | 'hi', plan: AIWaterPlan): void {
  const store = readStore();
  const existing = store[locationId];
  store[locationId] = {
    ...existing,
    locationId,
    cachedAt: new Date().toISOString(),
    aiPlan: {
      ...(existing?.aiPlan ?? {}),
      [lang]: plan,
    },
  };
  writeStore(store);
}

export function getCachedAIPlan(locationId: string, lang: 'en' | 'hi'): AIWaterPlan | null {
  return getCachedProfile(locationId)?.aiPlan?.[lang] ?? null;
}

export function markProfileSavedOffline(locationId: string): CachedLocationProfile {
  const store = readStore();
  const existing = store[locationId];
  const updated: CachedLocationProfile = {
    ...existing,
    locationId,
    cachedAt: existing?.cachedAt ?? new Date().toISOString(),
    explicitlySavedOffline: true,
  };
  store[locationId] = updated;
  writeStore(store);
  return updated;
}

/**
 * Warms Service Worker Cache Storage with sketch illustrations and
 * the selected location's rainfall API endpoint for reliable rural offline use.
 */
export async function prewarmOfflineBundle(
  lat: number,
  lng: number,
  sketchUrls: string[]
): Promise<{ sketchesCached: number; rainfallCached: boolean }> {
  let sketchesCached = 0;
  let rainfallCached = false;

  if (typeof window === 'undefined' || !('caches' in window)) {
    return { sketchesCached, rainfallCached };
  }

  try {
    const sketchCache = await window.caches.open(SKETCH_CACHE_NAME);
    await Promise.all(
      sketchUrls.map(async (url) => {
        try {
          const match = await sketchCache.match(url);
          if (match) {
            sketchesCached += 1;
            return;
          }
          const resp = await fetch(url);
          if (resp.ok) {
            await sketchCache.put(url, resp);
            sketchesCached += 1;
          }
        } catch {
          // Skip unavailable asset while offline
        }
      })
    );
  } catch {
    // Ignore cache API errors
  }

  try {
    const rainfallUrl = `/api/rainfall?lat=${lat}&lng=${lng}`;
    const rainCache = await window.caches.open(RAINFALL_CACHE_NAME);
    const resp = await fetch(rainfallUrl);
    if (resp.ok) {
      await rainCache.put(rainfallUrl, resp.clone());
      rainfallCached = true;
    }
  } catch {
    // Keep existing cached snapshot if offline
  }

  return { sketchesCached, rainfallCached };
}
