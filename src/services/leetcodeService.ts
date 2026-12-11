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
}

const CACHE_KEY_PREFIX = 'portfolio_leetcode_cache_v1_';
const CACHE_TTL_MS = 20 * 60 * 1000;

const readCache = (username: string): LeetCodeStatsData | null => {
  try {
    const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${username.toLowerCase()}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LeetCodeStatsData;
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) {
      return null;
    }
    return { ...parsed, fromCache: true };
  } catch {
    return null;
  }
};

const writeCache = (username: string, data: LeetCodeStatsData): void => {
  try {
    localStorage.setItem(`${CACHE_KEY_PREFIX}${username.toLowerCase()}`, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
};

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

interface HerokuLeetCodePayload {
  status?: string;
  message?: string;
  totalSolved?: number;
  totalQuestions?: number;
  easySolved?: number;
  totalEasy?: number;
  mediumSolved?: number;
  totalMedium?: number;
  hardSolved?: number;
  totalHard?: number;
  acceptanceRate?: number;
  ranking?: number;
}

interface AlfaSolvedPayload {
  solvedProblem?: number;
  easySolved?: number;
  mediumSolved?: number;
  hardSolved?: number;
  totalSubmissionNum?: Array<{ difficulty: string; count: number; submissions: number }>;
  acSubmissionNum?: Array<{ difficulty: string; count: number; submissions: number }>;
}

interface AlfaCalendarPayload {
  streak?: number;
  totalActiveDays?: number;
}

interface AlfaContestPayload {
  contestRating?: number;
  contestTopPercentage?: number;
}

function normalizeHerokuPayload(
  payload: HerokuLeetCodePayload,
  username: string,
  sourceLabel: string
): LeetCodeStatsData | null {
  if (payload.status === 'error' || typeof payload.totalSolved !== 'number') {
    return null;
  }
  return {
    username,
    totalSolved: payload.totalSolved,
    totalQuestions: payload.totalQuestions ?? null,
    easySolved: payload.easySolved ?? 0,
    totalEasy: payload.totalEasy ?? null,
    mediumSolved: payload.mediumSolved ?? 0,
    totalMedium: payload.totalMedium ?? null,
    hardSolved: payload.hardSolved ?? 0,
    totalHard: payload.totalHard ?? null,
    ranking: typeof payload.ranking === 'number' && payload.ranking > 0 ? payload.ranking : null,
    acceptanceRate: typeof payload.acceptanceRate === 'number' ? payload.acceptanceRate : null,
    contestRating: null,
    streak: null,
    primaryLanguages: ['Java', 'C++ STL', 'Python'],
    sourceLabel,
    fetchedAt: Date.now(),
    fromCache: false,
  };
}

export async function fetchLeetCodeStats(forceRefresh = false): Promise<LeetCodeStatsData> {
  const username = siteConfig.leetcodeUsername;
  if (!forceRefresh) {
    const cached = readCache(username);
    if (cached) return cached;
  }

  // 1. Custom configured endpoint (if provided in VITE_LEETCODE_API_URL)
  if (siteConfig.leetcodeApiUrl) {
    const resolvedUrl = siteConfig.leetcodeApiUrl.includes('{username}')
      ? siteConfig.leetcodeApiUrl.replace('{username}', encodeURIComponent(username))
      : `${siteConfig.leetcodeApiUrl.replace(/\/$/, '')}/${encodeURIComponent(username)}`;
    const customPayload = await fetchJsonWithTimeout<HerokuLeetCodePayload>(resolvedUrl);
    const normalized = normalizeHerokuPayload(customPayload, username, 'Configured Endpoint');
    if (normalized) {
      writeCache(username, normalized);
      return normalized;
    }
  }

  // 2. Primary public CORS-enabled LeetCode stats endpoint
  try {
    const herokuPayload = await fetchJsonWithTimeout<HerokuLeetCodePayload>(
      `https://leetcode-stats-api.herokuapp.com/${encodeURIComponent(username)}`,
      7500
    );
    const normalized = normalizeHerokuPayload(herokuPayload, username, 'leetcode-stats-api');
    if (normalized) {
      writeCache(username, normalized);
      return normalized;
    }
  } catch {
    // Fall through to secondary public endpoint
  }

  // 3. Secondary fallback public endpoint (alfa-leetcode-api)
  const solvedPayload = await fetchJsonWithTimeout<AlfaSolvedPayload>(
    `https://alfa-leetcode-api.onrender.com/${encodeURIComponent(username)}/solved`,
    8500
  );

  if (typeof solvedPayload.solvedProblem !== 'number') {
    throw new Error('LeetCode stats endpoint did not return solved metrics.');
  }

  let streak: number | null = null;
  let contestRating: number | null = null;

  await Promise.allSettled([
    fetchJsonWithTimeout<AlfaCalendarPayload>(
      `https://alfa-leetcode-api.onrender.com/${encodeURIComponent(username)}/calendar`,
      5000
    ).then((cal) => {
      if (typeof cal.streak === 'number') streak = cal.streak;
    }),
    fetchJsonWithTimeout<AlfaContestPayload>(
      `https://alfa-leetcode-api.onrender.com/${encodeURIComponent(username)}/contest`,
      5000
    ).then((contest) => {
      if (typeof contest.contestRating === 'number' && contest.contestRating > 0) {
        contestRating = Math.round(contest.contestRating);
      }
    }),
  ]);

  const result: LeetCodeStatsData = {
    username,
    totalSolved: solvedPayload.solvedProblem,
    totalQuestions: null,
    easySolved: solvedPayload.easySolved ?? 0,
    totalEasy: null,
    mediumSolved: solvedPayload.mediumSolved ?? 0,
    totalMedium: null,
    hardSolved: solvedPayload.hardSolved ?? 0,
    totalHard: null,
    ranking: null,
    acceptanceRate: null,
    contestRating,
    streak,
    primaryLanguages: ['Java', 'C++ STL', 'Python'],
    sourceLabel: 'alfa-leetcode-api',
    fetchedAt: Date.now(),
    fromCache: false,
  };

  writeCache(username, result);
  return result;
}
