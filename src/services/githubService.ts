import { siteConfig } from '@/config/env';

export interface GitHubUserProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string;
  htmlUrl: string;
  publicRepos: number;
  followers: number;
  following: number;
}

export interface GitHubRepo {
  id: string;
  name: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  languageColor: string | null;
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  pushedAt: string;
  fork: boolean;
}

export interface LanguageSlice {
  language: string;
  count: number;
  percentage: number;
  color: string;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export interface GitHubDashboardData {
  profile: GitHubUserProfile;
  repos: GitHubRepo[];
  totalStars: number;
  totalForks: number;
  languages: LanguageSlice[];
  contributions: ContributionDay[] | null;
  contributionWeeks: ContributionWeek[] | null;
  contributionsTotal: number | null;
  contributionsSource: 'live' | 'unavailable';
  contributionsRange?: {
    from: string;
    to: string;
  };
  fetchedAt: number;
}

export type GitHubDataSource = 'live' | 'cached';

export interface GitHubDashboardResult {
  data: GitHubDashboardData;
  source: GitHubDataSource;
  fetchedAt: number;
  lastUpdated: number;
  fallbackReason?: string;
}

interface GitHubServerResponse {
  ok?: boolean;
  error?: string;
  code?: string;
  data?: Partial<GitHubDashboardData>;
}

const CACHE_KEY_PREFIX = 'portfolio_github_cache_v2_';
const LEGACY_CACHE_KEY_PREFIX = 'portfolio_github_cache_v1_';
const DEFAULT_GITHUB_USERNAME = 'KeerthanYU';

const inMemoryFallbackCache = new Map<string, GitHubDashboardData>();

function isValidCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isValidGitHubPayload(value: unknown): value is GitHubDashboardData {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<GitHubDashboardData>;
  if (!candidate.profile || typeof candidate.profile !== 'object') return false;

  const p = candidate.profile as Partial<GitHubUserProfile>;
  return (
    typeof p.login === 'string' &&
    p.login.length > 0 &&
    isValidCount(p.publicRepos) &&
    isValidCount(p.followers) &&
    isValidCount(candidate.totalStars) &&
    isValidCount(candidate.totalForks) &&
    Array.isArray(candidate.repos) &&
    Array.isArray(candidate.languages) &&
    typeof candidate.fetchedAt === 'number' &&
    Number.isFinite(candidate.fetchedAt)
  );
}

function cacheKeyFor(username: string): string {
  return `${CACHE_KEY_PREFIX}${username.toLowerCase()}`;
}

export function readStoredGitHubFallback(
  username: string,
  storage: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null
): GitHubDashboardData | null {
  const mem = inMemoryFallbackCache.get(username.toLowerCase());
  if (mem && isValidGitHubPayload(mem)) {
    return mem;
  }

  if (!storage) return null;
  try {
    const raw = storage.getItem(cacheKeyFor(username));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidGitHubPayload(parsed)) return null;
    inMemoryFallbackCache.set(username.toLowerCase(), parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function writeStoredGitHubFallback(
  username: string,
  data: GitHubDashboardData,
  storage: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null
): void {
  inMemoryFallbackCache.set(username.toLowerCase(), data);
  if (!storage) return;
  try {
    storage.setItem(cacheKeyFor(username), JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function removeMatchingStorageKeys(storage: Storage | null): void {
  if (!storage) return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (
        k &&
        (k.startsWith(CACHE_KEY_PREFIX) || k.startsWith(LEGACY_CACHE_KEY_PREFIX))
      ) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      storage.removeItem(k);
    }
  } catch {
    // Ignore storage access errors
  }
}

export interface ClearCacheOptions {
  localStorageImpl?: Storage | null;
  sessionStorageImpl?: Storage | null;
}

export function clearGitHubCache(
  username: string = siteConfig.githubUsername,
  options: ClearCacheOptions = {}
): void {
  inMemoryFallbackCache.delete(username.toLowerCase());
  inMemoryFallbackCache.clear();

  const ls =
    options.localStorageImpl !== undefined
      ? options.localStorageImpl
      : typeof localStorage !== 'undefined'
        ? localStorage
        : null;
  const ss =
    options.sessionStorageImpl !== undefined
      ? options.sessionStorageImpl
      : typeof sessionStorage !== 'undefined'
        ? sessionStorage
        : null;

  removeMatchingStorageKeys(ls);
  removeMatchingStorageKeys(ss);
}

export function buildGitHubEndpointUrl(
  username: string,
  refresh: boolean,
  timestampMs: number
): string {
  const params = new URLSearchParams();
  if (username && username !== DEFAULT_GITHUB_USERNAME) {
    params.set('username', username);
  }
  if (refresh) {
    params.set('refresh', 'true');
    params.set('_t', String(timestampMs));
  }
  const qs = params.toString();
  return qs ? `/api/github?${qs}` : '/api/github';
}

function validateServerResponse(payload: GitHubServerResponse): GitHubDashboardData {
  if (!payload || payload.ok !== true || !payload.data) {
    throw new Error(payload?.error || 'GitHub API did not return valid data.');
  }
  if (!isValidGitHubPayload(payload.data)) {
    throw new Error('GitHub API returned an incomplete or malformed payload.');
  }
  return payload.data;
}

export interface FetchGitHubOptions {
  refresh?: boolean;
  username?: string;
  fetchImpl?: typeof fetch;
  localStorageImpl?: Storage | null;
  sessionStorageImpl?: Storage | null;
  timeoutMs?: number;
  now?: () => number;
}

export async function fetchGitHubDashboard(
  options: FetchGitHubOptions = {}
): Promise<GitHubDashboardResult> {
  const username = options.username ?? siteConfig.githubUsername;
  const refresh = options.refresh ?? false;
  const fetchImpl = options.fetchImpl ?? fetch;
  const localStorageImpl =
    options.localStorageImpl !== undefined
      ? options.localStorageImpl
      : typeof localStorage !== 'undefined'
        ? localStorage
        : null;
  const sessionStorageImpl =
    options.sessionStorageImpl !== undefined
      ? options.sessionStorageImpl
      : typeof sessionStorage !== 'undefined'
        ? sessionStorage
        : null;
  const timeoutMs = options.timeoutMs ?? 12000;
  const now = options.now ?? (() => Date.now());

  if (refresh) {
    clearGitHubCache(username, { localStorageImpl, sessionStorageImpl });
  }

  const endpoint = buildGitHubEndpointUrl(username, refresh, now());
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const requestInit: RequestInit = refresh
      ? {
          method: 'GET',
          cache: 'no-store',
          headers: {
            Accept: 'application/json',
            'Cache-Control': 'no-cache',
            Pragma: 'no-cache',
          },
          signal: controller.signal,
        }
      : {
          method: 'GET',
          headers: {
            Accept: 'application/json',
          },
          signal: controller.signal,
        };

    const response = await fetchImpl(endpoint, requestInit);
    const rawText = await response.text();

    let parsed: GitHubServerResponse;
    try {
      parsed = JSON.parse(rawText) as GitHubServerResponse;
    } catch {
      throw new Error(`Invalid JSON from GitHub API (HTTP ${response.status}).`);
    }

    if (!response.ok) {
      throw new Error(parsed?.error || `GitHub API returned HTTP ${response.status}.`);
    }

    const validated = validateServerResponse(parsed);
    writeStoredGitHubFallback(username, validated, localStorageImpl);

    return {
      data: validated,
      source: 'live',
      fetchedAt: validated.fetchedAt,
      lastUpdated: validated.fetchedAt,
    };
  } catch (err) {
    const failureMessage =
      err instanceof Error && err.name === 'AbortError'
        ? 'GitHub API request timed out.'
        : err instanceof Error
          ? err.message
          : 'Unable to reach GitHub API.';

    if (!refresh) {
      const storedFallback = readStoredGitHubFallback(username, localStorageImpl);
      if (storedFallback) {
        return {
          data: storedFallback,
          source: 'cached',
          fetchedAt: storedFallback.fetchedAt,
          lastUpdated: storedFallback.fetchedAt,
          fallbackReason: failureMessage,
        };
      }
    }

    throw new Error(failureMessage);
  } finally {
    clearTimeout(timer);
  }
}
