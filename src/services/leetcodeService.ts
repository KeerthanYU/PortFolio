import { siteConfig } from '@/config/env';

export interface LeetCodeStatsData {
  username: string;
  totalSolved: number;
  totalQuestions: number | null;
  easySolved: number;
  totalEasy: number | null;
  mediumSolved: number;
  totalMedium: number | null;
  hardSolved: number;
  totalHard: number | null;
  ranking: number | null;
  acceptanceRate: number | null;
  contestRating: number | null;
  streak: number | null;
  primaryLanguages: string[];
  sourceLabel: string;
  fetchedAt: number;
  fromCache: boolean;
  isStaleFallback: boolean;
  fallbackReason?: string;
}

interface ServerlessApiResponse {
  ok?: boolean;
  error?: string;
  code?: string;
  data?: Partial<LeetCodeStatsData>;
}

const CACHE_KEY_PREFIX = 'portfolio_leetcode_cache_v2_';
const FRESH_CACHE_TTL_MS = 5 * 60 * 1000;

function isValidCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value) && value >= 0;
}

function isValidCachedRecord(record: unknown): record is LeetCodeStatsData {
  if (!record || typeof record !== 'object') return false;
  const candidate = record as Partial<LeetCodeStatsData>;
  return (
    typeof candidate.username === 'string' &&
    isValidCount(candidate.totalSolved) &&
    isValidCount(candidate.easySolved) &&
    isValidCount(candidate.mediumSolved) &&
    isValidCount(candidate.hardSolved) &&
    typeof candidate.fetchedAt === 'number' &&
    Number.isFinite(candidate.fetchedAt)
  );
}

export function readStoredLeetCodeCache(
  username: string,
  storage: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null
): LeetCodeStatsData | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(`${CACHE_KEY_PREFIX}${username.toLowerCase()}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidCachedRecord(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredLeetCodeCache(
  username: string,
  data: LeetCodeStatsData,
  storage: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null
): void {
  if (!storage) return;
  try {
    storage.setItem(`${CACHE_KEY_PREFIX}${username.toLowerCase()}`, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildLeetCodeEndpointUrl(username: string): string {
  if (siteConfig.leetcodeApiUrl) {
    return siteConfig.leetcodeApiUrl.includes('{username}')
      ? siteConfig.leetcodeApiUrl.replace('{username}', encodeURIComponent(username))
      : `${siteConfig.leetcodeApiUrl.replace(/\/$/, '')}?username=${encodeURIComponent(username)}`;
  }
  return `/api/leetcode?username=${encodeURIComponent(username)}`;
}

function normalizeServerPayload(
  payload: ServerlessApiResponse,
  fallbackUsername: string
): LeetCodeStatsData {
  if (!payload || payload.ok !== true || !payload.data || typeof payload.data !== 'object') {
    throw new Error(payload?.error || 'LeetCode API response did not indicate success.');
  }

  const d = payload.data;
  if (
    !isValidCount(d.totalSolved) ||
    !isValidCount(d.easySolved) ||
    !isValidCount(d.mediumSolved) ||
    !isValidCount(d.hardSolved)
  ) {
    throw new Error('LeetCode API response is missing valid solved statistics.');
  }

  return {
    username: typeof d.username === 'string' && d.username ? d.username : fallbackUsername,
    totalSolved: d.totalSolved,
    totalQuestions: typeof d.totalQuestions === 'number' ? d.totalQuestions : null,
    easySolved: d.easySolved,
    totalEasy: typeof d.totalEasy === 'number' ? d.totalEasy : null,
    mediumSolved: d.mediumSolved,
    totalMedium: typeof d.totalMedium === 'number' ? d.totalMedium : null,
    hardSolved: d.hardSolved,
    totalHard: typeof d.totalHard === 'number' ? d.totalHard : null,
    ranking: typeof d.ranking === 'number' && d.ranking > 0 ? d.ranking : null,
    acceptanceRate: typeof d.acceptanceRate === 'number' ? d.acceptanceRate : null,
    contestRating: typeof d.contestRating === 'number' && d.contestRating > 0 ? d.contestRating : null,
    streak: typeof d.streak === 'number' && d.streak >= 0 ? d.streak : null,
    primaryLanguages:
      Array.isArray(d.primaryLanguages) && d.primaryLanguages.length > 0
        ? d.primaryLanguages
        : ['Java', 'C++ STL', 'Python'],
    sourceLabel: typeof d.sourceLabel === 'string' && d.sourceLabel ? d.sourceLabel : 'Vercel API',
    fetchedAt: typeof d.fetchedAt === 'number' ? d.fetchedAt : Date.now(),
    fromCache: false,
    isStaleFallback: false,
  };
}

export interface FetchLeetCodeOptions {
  forceRefresh?: boolean;
  fetchImpl?: typeof fetch;
  storage?: Storage | null;
  timeoutMs?: number;
  now?: () => number;
}

export async function fetchLeetCodeStats(
  forceRefreshOrOptions: boolean | FetchLeetCodeOptions = false
): Promise<LeetCodeStatsData> {
  const options: FetchLeetCodeOptions =
    typeof forceRefreshOrOptions === 'boolean'
      ? { forceRefresh: forceRefreshOrOptions }
      : forceRefreshOrOptions;

  const forceRefresh = options.forceRefresh ?? false;
  const fetchImpl = options.fetchImpl ?? fetch;
  const storage =
    options.storage !== undefined
      ? options.storage
      : typeof localStorage !== 'undefined'
        ? localStorage
        : null;
  const timeoutMs = options.timeoutMs ?? 10000;
  const now = options.now ?? (() => Date.now());

  const username = siteConfig.leetcodeUsername;
  const cached = readStoredLeetCodeCache(username, storage);

  if (!forceRefresh && cached && now() - cached.fetchedAt <= FRESH_CACHE_TTL_MS) {
    return {
      ...cached,
      fromCache: true,
      isStaleFallback: false,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(buildLeetCodeEndpointUrl(username), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: ServerlessApiResponse;
    try {
      parsed = JSON.parse(rawText) as ServerlessApiResponse;
    } catch {
      throw new Error(`Invalid JSON from LeetCode API (HTTP ${response.status}).`);
    }

    if (!response.ok) {
      throw new Error(parsed?.error || `LeetCode API returned HTTP ${response.status}.`);
    }

    const normalized = normalizeServerPayload(parsed, username);
    writeStoredLeetCodeCache(username, normalized, storage);
    return normalized;
  } catch (err) {
    const failureMessage =
      err instanceof Error && err.name === 'AbortError'
        ? 'LeetCode API request timed out.'
        : err instanceof Error
          ? err.message
          : 'Unable to reach LeetCode API.';

    if (cached) {
      return {
        ...cached,
        fromCache: true,
        isStaleFallback: true,
        fallbackReason: failureMessage,
      };
    }

    throw new Error(failureMessage);
  } finally {
    clearTimeout(timer);
  }
}
