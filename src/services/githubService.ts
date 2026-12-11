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
  location: string | null;
  blog: string | null;
  createdAt: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  pushedAt: string;
  fork: boolean;
  topics: string[];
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

export interface GitHubDashboardData {
  profile: GitHubUserProfile;
  repos: GitHubRepo[];
  totalStars: number;
  totalForks: number;
  languages: LanguageSlice[];
  contributions: ContributionDay[] | null;
  contributionsTotal: number | null;
  contributionsSource: 'live' | 'unavailable';
  fetchedAt: number;
  fromCache: boolean;
}

const CACHE_KEY_PREFIX = 'portfolio_github_cache_v1_';
const CACHE_TTL_MS = 15 * 60 * 1000;

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#C5A46D',
  JavaScript: '#D4B684',
  Python: '#A7834E',
  Java: '#C66B38',
  'C++': '#B8B3AA',
  C: '#77736C',
  Dart: '#C5A46D',
  HTML: '#C66B38',
  CSS: '#A7834E',
  Jupyter: '#C66B38',
};

const pickLanguageColor = (lang: string): string => {
  return LANGUAGE_COLORS[lang] ?? '#B8B3AA';
};

const readCache = (username: string): GitHubDashboardData | null => {
  try {
    const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${username.toLowerCase()}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GitHubDashboardData;
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) {
      return null;
    }
    return { ...parsed, fromCache: true };
  } catch {
    return null;
  }
};

const writeCache = (username: string, data: GitHubDashboardData): void => {
  try {
    localStorage.setItem(`${CACHE_KEY_PREFIX}${username.toLowerCase()}`, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
};

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });
    if (response.status === 403 && response.headers.get('X-RateLimit-Remaining') === '0') {
      const resetEpoch = Number(response.headers.get('X-RateLimit-Reset') || '0');
      const resetTime = resetEpoch ? new Date(resetEpoch * 1000).toLocaleTimeString() : 'shortly';
      throw new Error(`GitHub API rate limit reached. Resets at ${resetTime}.`);
    }
    if (!response.ok) {
      throw new Error(`GitHub API returned status ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

interface RawGitHubUser {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  location: string | null;
  blog: string | null;
  created_at: string;
}

interface RawGitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  topics?: string[];
}

interface RawContributionsResponse {
  total?: Record<string, number>;
  contributions?: Array<{
    date: string;
    count: number;
    level: 0 | 1 | 2 | 3 | 4;
  }>;
}

export async function fetchGitHubDashboard(forceRefresh = false): Promise<GitHubDashboardData> {
  const username = siteConfig.githubUsername;
  if (!forceRefresh) {
    const cached = readCache(username);
    if (cached) return cached;
  }

  const [rawUser, rawRepos] = await Promise.all([
    fetchJsonWithTimeout<RawGitHubUser>(`https://api.github.com/users/${encodeURIComponent(username)}`),
    fetchJsonWithTimeout<RawGitHubRepo[]>(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`
    ),
  ]);

  let contributions: ContributionDay[] | null = null;
  let contributionsTotal: number | null = null;
  let contributionsSource: 'live' | 'unavailable' = 'unavailable';

  try {
    const contribRes = await fetchJsonWithTimeout<RawContributionsResponse>(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      6500
    );
    if (Array.isArray(contribRes.contributions) && contribRes.contributions.length > 0) {
      contributions = contribRes.contributions.slice(-182); // Last ~26 weeks for crisp layout density
      contributionsTotal =
        contribRes.total?.lastYear ??
        contribRes.contributions.reduce((acc, day) => acc + day.count, 0);
      contributionsSource = 'live';
    }
  } catch {
    contributions = null;
    contributionsTotal = null;
    contributionsSource = 'unavailable';
  }

  const repos: GitHubRepo[] = rawRepos.map((repo) => ({
    id: repo.id,
    name: repo.name,
    description: repo.description,
    htmlUrl: repo.html_url,
    homepage: repo.homepage,
    language: repo.language,
    stargazersCount: repo.stargazers_count,
    forksCount: repo.forks_count,
    updatedAt: repo.updated_at,
    pushedAt: repo.pushed_at,
    fork: repo.fork,
    topics: repo.topics ?? [],
  }));

  const ownedRepos = repos.filter((r) => !r.fork);
  const totalStars = repos.reduce((sum, r) => sum + r.stargazersCount, 0);
  const totalForks = repos.reduce((sum, r) => sum + r.forksCount, 0);

  const languageCounts = new Map<string, number>();
  for (const repo of ownedRepos.length > 0 ? ownedRepos : repos) {
    if (repo.language) {
      languageCounts.set(repo.language, (languageCounts.get(repo.language) ?? 0) + 1);
    }
  }

  const totalTaggedRepos = Array.from(languageCounts.values()).reduce((sum, c) => sum + c, 0) || 1;
  const languages: LanguageSlice[] = Array.from(languageCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([language, count]) => ({
      language,
      count,
      percentage: Math.round((count / totalTaggedRepos) * 100),
      color: pickLanguageColor(language),
    }));

  const latestSortedRepos = [...repos].sort(
    (a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime()
  );

  const result: GitHubDashboardData = {
    profile: {
      login: rawUser.login,
      name: rawUser.name,
      bio: rawUser.bio,
      avatarUrl: rawUser.avatar_url,
      htmlUrl: rawUser.html_url,
      publicRepos: rawUser.public_repos,
      followers: rawUser.followers,
      following: rawUser.following,
      location: rawUser.location,
      blog: rawUser.blog,
      createdAt: rawUser.created_at,
    },
    repos: latestSortedRepos,
    totalStars,
    totalForks,
    languages,
    contributions,
    contributionsTotal,
    contributionsSource,
    fetchedAt: Date.now(),
    fromCache: false,
  };

  writeCache(username, result);
  return result;
}
