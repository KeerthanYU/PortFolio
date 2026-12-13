/**
 * Vercel Serverless Endpoint: /api/github
 *
 * Uses GitHub's official GraphQL API (https://api.github.com/graphql) authenticated
 * exclusively on the server via `process.env.GITHUB_TOKEN`.
 *
 * Token Permissions:
 * - Prefer a fine-grained personal access token with default read-only access to public
 *   repositories (no private repository permissions needed).
 * - Never expose GITHUB_TOKEN to client code, logs, or API responses.
 *
 * Caching Modes:
 * - Normal (`/api/github`): `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`
 * - Manual Refresh (`/api/github?refresh=true`): `Cache-Control: no-store` (+ CDN no-store)
 */

export interface GitHubApiRequestLike {
  method?: string;
  url?: string;
  query?: Record<string, string | string[] | undefined>;
}

export interface GitHubApiResponseLike {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (chunk?: string) => void;
  status?: (code: number) => GitHubApiResponseLike;
  json?: (body: unknown) => void;
}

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

export interface GitHubRepoSummary {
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

export interface GitHubApiPayloadData {
  profile: GitHubUserProfile;
  repos: GitHubRepoSummary[];
  totalStars: number;
  totalForks: number;
  languages: LanguageSlice[];
  contributions: ContributionDay[] | null;
  contributionWeeks: ContributionWeek[] | null;
  contributionsTotal: number | null;
  contributionsSource: 'live' | 'unavailable';
  contributionsRange: {
    from: string;
    to: string;
  };
  aggregationMeta: {
    includesForksInTotals: true;
    excludesPrivateRepos: true;
    repositoriesProcessed: number;
    pagesFetched: number;
  };
  fetchedAt: number;
}

export interface GitHubApiSuccessBody {
  ok: true;
  data: GitHubApiPayloadData;
}

export interface GitHubApiErrorBody {
  ok: false;
  error: string;
  code:
    | 'METHOD_NOT_ALLOWED'
    | 'INVALID_USERNAME'
    | 'MISSING_GITHUB_TOKEN'
    | 'INVALID_GITHUB_TOKEN'
    | 'RATE_LIMIT_EXCEEDED'
    | 'USER_NOT_FOUND'
    | 'UPSTREAM_TIMEOUT'
    | 'UPSTREAM_INVALID_RESPONSE'
    | 'PARTIAL_GRAPHQL_RESPONSE'
    | 'PAGINATION_FAILED'
    | 'UPSTREAM_UNAVAILABLE';
}

export interface GitHubHandlerOptions {
  fetchImpl?: typeof fetch;
  token?: string | null;
  defaultUsername?: string;
  timeoutMs?: number;
  maxDurationMs?: number;
  maxPages?: number;
  now?: () => number;
}

const DEFAULT_GITHUB_USERNAME = 'KeerthanYU';
const USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

const NORMAL_CACHE_HEADER = 'public, s-maxage=60, stale-while-revalidate=300';
const REFRESH_CACHE_HEADER = 'no-store, no-cache, must-revalidate, max-age=0';
const ERROR_CACHE_HEADER = 'no-store';

const EDITORIAL_CHART_COLORS: Record<string, string> = {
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

const INITIAL_OVERVIEW_QUERY = `
  query GitHubOverview($login: String!, $from: DateTime!, $to: DateTime!) {
    rateLimit {
      limit
      remaining
      resetAt
    }
    user(login: $login) {
      login
      name
      bio
      avatarUrl
      url
      followers {
        totalCount
      }
      following {
        totalCount
      }
      ownedPublicRepos: repositories(
        first: 100
        privacy: PUBLIC
        ownerAffiliations: OWNER
      ) {
        totalCount
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          isFork
          stargazerCount
          forkCount
          primaryLanguage {
            name
            color
          }
        }
      }
      latestRepos: repositories(
        first: 6
        privacy: PUBLIC
        ownerAffiliations: OWNER
        isFork: false
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        nodes {
          id
          name
          description
          url
          homepageUrl
          stargazerCount
          forkCount
          pushedAt
          updatedAt
          isFork
          primaryLanguage {
            name
            color
          }
        }
      }
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

const PAGINATED_REPOS_QUERY = `
  query GitHubRepoPage($login: String!, $cursor: String!) {
    rateLimit {
      limit
      remaining
      resetAt
    }
    user(login: $login) {
      repositories(
        first: 100
        after: $cursor
        privacy: PUBLIC
        ownerAffiliations: OWNER
      ) {
        totalCount
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          isFork
          stargazerCount
          forkCount
          primaryLanguage {
            name
            color
          }
        }
      }
    }
  }
`;

class GitHubUpstreamError extends Error {
  status: number;
  code: GitHubApiErrorBody['code'];

  constructor(status: number, code: GitHubApiErrorBody['code'], message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function sendJson(
  res: GitHubApiResponseLike,
  statusCode: number,
  body: GitHubApiSuccessBody | GitHubApiErrorBody,
  cacheControl: string,
  bypassCdn = false
): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (bypassCdn) {
    res.setHeader('CDN-Cache-Control', 'no-store');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
    res.setHeader('Pragma', 'no-cache');
  } else if (statusCode === 200) {
    res.setHeader('CDN-Cache-Control', NORMAL_CACHE_HEADER);
  } else {
    res.setHeader('CDN-Cache-Control', 'no-store');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  }

  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const target = res.status(statusCode);
    if (typeof target.json === 'function') {
      target.json(body);
      return;
    }
  }

  res.statusCode = statusCode;
  res.end(JSON.stringify(body));
}

function getQueryParam(req: GitHubApiRequestLike, key: string): string | null {
  const direct = req.query?.[key];
  if (typeof direct === 'string') return direct.trim();
  if (Array.isArray(direct) && typeof direct[0] === 'string') return direct[0].trim();

  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const val = parsed.searchParams.get(key);
      return val ? val.trim() : null;
    } catch {
      return null;
    }
  }
  return null;
}

function mapContributionLevel(
  level: unknown,
  count: number
): 0 | 1 | 2 | 3 | 4 {
  switch (level) {
    case 'NONE':
      return 0;
    case 'FIRST_QUARTILE':
      return 1;
    case 'SECOND_QUARTILE':
      return 2;
    case 'THIRD_QUARTILE':
      return 3;
    case 'FOURTH_QUARTILE':
      return 4;
    default:
      if (count <= 0) return 0;
      if (count <= 2) return 1;
      if (count <= 5) return 2;
      if (count <= 9) return 3;
      return 4;
  }
}

function pickLanguageColor(lang: string): string {
  return EDITORIAL_CHART_COLORS[lang] ?? '#A7A29A';
}

interface RawGraphQLError {
  type?: string;
  message?: string;
}

interface RawRepoAggregateNode {
  isFork?: boolean;
  stargazerCount?: unknown;
  forkCount?: unknown;
  primaryLanguage?: {
    name?: unknown;
    color?: unknown;
  } | null;
}

interface RawLatestRepoNode {
  id?: unknown;
  name?: unknown;
  description?: unknown;
  url?: unknown;
  homepageUrl?: unknown;
  stargazerCount?: unknown;
  forkCount?: unknown;
  pushedAt?: unknown;
  updatedAt?: unknown;
  isFork?: unknown;
  primaryLanguage?: {
    name?: unknown;
    color?: unknown;
  } | null;
}

interface RawOverviewGraphQLData {
  rateLimit?: {
    limit?: number;
    remaining?: number;
    resetAt?: string;
  } | null;
  user?: {
    login?: unknown;
    name?: unknown;
    bio?: unknown;
    avatarUrl?: unknown;
    url?: unknown;
    followers?: { totalCount?: unknown } | null;
    following?: { totalCount?: unknown } | null;
    ownedPublicRepos?: {
      totalCount?: unknown;
      pageInfo?: {
        hasNextPage?: unknown;
        endCursor?: unknown;
      } | null;
      nodes?: Array<RawRepoAggregateNode | null> | null;
    } | null;
    latestRepos?: {
      nodes?: Array<RawLatestRepoNode | null> | null;
    } | null;
    contributionsCollection?: {
      contributionCalendar?: {
        totalContributions?: unknown;
        weeks?: Array<{
          contributionDays?: Array<{
            date?: unknown;
            contributionCount?: unknown;
            contributionLevel?: unknown;
          }> | null;
        }> | null;
      } | null;
    } | null;
  } | null;
}

interface RawPaginatedGraphQLData {
  user?: {
    repositories?: {
      totalCount?: unknown;
      pageInfo?: {
        hasNextPage?: unknown;
        endCursor?: unknown;
      } | null;
      nodes?: Array<RawRepoAggregateNode | null> | null;
    } | null;
  } | null;
}

interface GraphQLResponseEnvelope<T> {
  data?: T;
  errors?: RawGraphQLError[];
}

async function executeGitHubGraphQL<T>(
  fetchImpl: typeof fetch,
  token: string,
  query: string,
  variables: Record<string, unknown>,
  timeoutMs: number
): Promise<GraphQLResponseEnvelope<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/vnd.github+json',
        'User-Agent': 'KeerthanYU-Portfolio-Server/1.0',
      },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    });

    if (response.status === 401) {
      throw new GitHubUpstreamError(
        401,
        'INVALID_GITHUB_TOKEN',
        'GitHub authentication token is invalid or expired.'
      );
    }

    const remainingHeader = response.headers.get('X-RateLimit-Remaining');
    if (
      response.status === 429 ||
      (response.status === 403 && remainingHeader === '0')
    ) {
      const resetEpoch = Number(response.headers.get('X-RateLimit-Reset') || '0');
      const resetHint = resetEpoch
        ? ` Resets at ${new Date(resetEpoch * 1000).toISOString()}.`
        : '';
      throw new GitHubUpstreamError(
        429,
        'RATE_LIMIT_EXCEEDED',
        `GitHub API rate limit exceeded.${resetHint}`
      );
    }

    if (response.status >= 500) {
      throw new GitHubUpstreamError(
        503,
        'UPSTREAM_UNAVAILABLE',
        `GitHub GraphQL service returned HTTP ${response.status}.`
      );
    }

    if (!response.ok) {
      throw new GitHubUpstreamError(
        502,
        'UPSTREAM_UNAVAILABLE',
        `GitHub GraphQL returned unexpected HTTP ${response.status}.`
      );
    }

    const rawText = await response.text();
    let parsed: GraphQLResponseEnvelope<T>;
    try {
      parsed = JSON.parse(rawText) as GraphQLResponseEnvelope<T>;
    } catch {
      throw new GitHubUpstreamError(
        502,
        'UPSTREAM_INVALID_RESPONSE',
        'GitHub GraphQL returned malformed JSON.'
      );
    }

    if (!parsed || typeof parsed !== 'object') {
      throw new GitHubUpstreamError(
        502,
        'UPSTREAM_INVALID_RESPONSE',
        'GitHub GraphQL returned an empty response.'
      );
    }

    return parsed;
  } catch (err) {
    if (err instanceof GitHubUpstreamError) {
      throw err;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new GitHubUpstreamError(
        504,
        'UPSTREAM_TIMEOUT',
        'GitHub GraphQL request timed out.'
      );
    }
    throw new GitHubUpstreamError(
      503,
      'UPSTREAM_UNAVAILABLE',
      'Unable to reach GitHub GraphQL API.'
    );
  } finally {
    clearTimeout(timer);
  }
}

function classifyGraphQLErrors(errors: RawGraphQLError[]): GitHubUpstreamError {
  const rateLimited = errors.some(
    (e) =>
      e.type === 'RATE_LIMITED' ||
      (typeof e.message === 'string' && e.message.toLowerCase().includes('rate limit'))
  );
  if (rateLimited) {
    return new GitHubUpstreamError(
      429,
      'RATE_LIMIT_EXCEEDED',
      'GitHub GraphQL rate limit exceeded.'
    );
  }

  const notFound = errors.some((e) => e.type === 'NOT_FOUND');
  if (notFound) {
    return new GitHubUpstreamError(404, 'USER_NOT_FOUND', 'GitHub user was not found.');
  }

  const sanitizedMsg =
    typeof errors[0]?.message === 'string' && errors[0].message.length > 0
      ? errors[0].message
      : 'GitHub GraphQL returned an error.';

  return new GitHubUpstreamError(502, 'PARTIAL_GRAPHQL_RESPONSE', sanitizedMsg);
}

function isNonNegNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function get26WeekUtcRange(nowMs: number): { from: string; to: string } {
  const to = new Date(nowMs);
  const from = new Date(nowMs - 181 * 24 * 60 * 60 * 1000);
  from.setUTCHours(0, 0, 0, 0);
  return {
    from: from.toISOString(),
    to: to.toISOString(),
  };
}

function readServerEnv(name: string): string | null {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const val = proc?.env?.[name]?.trim();
  return val && val.length > 0 ? val : null;
}

export async function handleGitHubRequest(
  req: GitHubApiRequestLike,
  res: GitHubApiResponseLike,
  options: GitHubHandlerOptions = {}
): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase();
  if (method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(
      res,
      405,
      {
        ok: false,
        error: 'Method not allowed. Use GET.',
        code: 'METHOD_NOT_ALLOWED',
      },
      ERROR_CACHE_HEADER,
      true
    );
    return;
  }

  const refreshFlag = getQueryParam(req, 'refresh') === 'true';
  const cachePolicy = refreshFlag ? REFRESH_CACHE_HEADER : NORMAL_CACHE_HEADER;

  const requestedUsername = getQueryParam(req, 'username');
  const serverDefaultUsername =
    options.defaultUsername ??
    readServerEnv('GITHUB_USERNAME') ??
    DEFAULT_GITHUB_USERNAME;
  const username = requestedUsername ?? serverDefaultUsername;

  if (!username || !USERNAME_REGEX.test(username)) {
    sendJson(
      res,
      400,
      {
        ok: false,
        error: 'Invalid GitHub username parameter.',
        code: 'INVALID_USERNAME',
      },
      ERROR_CACHE_HEADER,
      true
    );
    return;
  }

  const token =
    options.token !== undefined ? options.token : readServerEnv('GITHUB_TOKEN');

  if (!token) {
    sendJson(
      res,
      503,
      {
        ok: false,
        error: 'Server GitHub authentication token is not configured.',
        code: 'MISSING_GITHUB_TOKEN',
      },
      ERROR_CACHE_HEADER,
      true
    );
    return;
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 6000;
  const maxDurationMs = options.maxDurationMs ?? 8500;
  const maxPages = options.maxPages ?? 50;
  const now = options.now ?? (() => Date.now());

  const startMs = now();
  const range = get26WeekUtcRange(startMs);

  try {
    const overviewEnvelope = await executeGitHubGraphQL<RawOverviewGraphQLData>(
      fetchImpl,
      token,
      INITIAL_OVERVIEW_QUERY,
      { login: username, from: range.from, to: range.to },
      timeoutMs
    );

    const user = overviewEnvelope.data?.user;

    if (user === null) {
      sendJson(
        res,
        404,
        {
          ok: false,
          error: 'GitHub profile not found.',
          code: 'USER_NOT_FOUND',
        },
        ERROR_CACHE_HEADER,
        true
      );
      return;
    }

    if (!user || typeof user !== 'object') {
      if (Array.isArray(overviewEnvelope.errors) && overviewEnvelope.errors.length > 0) {
        throw classifyGraphQLErrors(overviewEnvelope.errors);
      }
      throw new GitHubUpstreamError(
        502,
        'UPSTREAM_INVALID_RESPONSE',
        'GitHub GraphQL response missed user data.'
      );
    }

    // Validate required profile, repository aggregates & latest 6 repos
    if (
      typeof user.login !== 'string' ||
      !user.followers ||
      !isNonNegNumber(user.followers.totalCount) ||
      !user.ownedPublicRepos ||
      !isNonNegNumber(user.ownedPublicRepos.totalCount) ||
      !Array.isArray(user.ownedPublicRepos.nodes) ||
      !user.latestRepos ||
      !Array.isArray(user.latestRepos.nodes)
    ) {
      if (Array.isArray(overviewEnvelope.errors) && overviewEnvelope.errors.length > 0) {
        throw classifyGraphQLErrors(overviewEnvelope.errors);
      }
      throw new GitHubUpstreamError(
        502,
        'PARTIAL_GRAPHQL_RESPONSE',
        'GitHub GraphQL returned an incomplete profile or repository payload.'
      );
    }

    // Aggregate all owned public repositories (paginating if total > 100)
    const allRepoNodes: RawRepoAggregateNode[] = [];
    for (const node of user.ownedPublicRepos.nodes) {
      if (node && typeof node === 'object') {
        allRepoNodes.push(node);
      }
    }

    let pagesFetched = 1;
    let hasNextPage = Boolean(user.ownedPublicRepos.pageInfo?.hasNextPage);
    let endCursor =
      typeof user.ownedPublicRepos.pageInfo?.endCursor === 'string'
        ? user.ownedPublicRepos.pageInfo.endCursor
        : null;
    const seenCursors = new Set<string>();

    while (hasNextPage) {
      if (!endCursor || seenCursors.has(endCursor)) {
        throw new GitHubUpstreamError(
          502,
          'PAGINATION_FAILED',
          'GitHub repository pagination stalled due to invalid cursor.'
        );
      }
      if (pagesFetched >= maxPages) {
        throw new GitHubUpstreamError(
          502,
          'PAGINATION_FAILED',
          'Repository pagination exceeded safe page budget.'
        );
      }
      const elapsed = now() - startMs;
      if (elapsed >= maxDurationMs) {
        throw new GitHubUpstreamError(
          504,
          'UPSTREAM_TIMEOUT',
          'Repository pagination exceeded serverless execution time budget.'
        );
      }

      seenCursors.add(endCursor);
      const remainingBudget = Math.max(1000, maxDurationMs - elapsed);
      const pageEnvelope = await executeGitHubGraphQL<RawPaginatedGraphQLData>(
        fetchImpl,
        token,
        PAGINATED_REPOS_QUERY,
        { login: username, cursor: endCursor },
        Math.min(timeoutMs, remainingBudget)
      );

      if (Array.isArray(pageEnvelope.errors) && pageEnvelope.errors.length > 0) {
        throw classifyGraphQLErrors(pageEnvelope.errors);
      }

      const repoConn = pageEnvelope.data?.user?.repositories;
      if (!repoConn || !Array.isArray(repoConn.nodes)) {
        throw new GitHubUpstreamError(
          502,
          'PAGINATION_FAILED',
          'GitHub repository pagination returned an incomplete page.'
        );
      }

      for (const node of repoConn.nodes) {
        if (node && typeof node === 'object') {
          allRepoNodes.push(node);
        }
      }

      pagesFetched += 1;
      hasNextPage = Boolean(repoConn.pageInfo?.hasNextPage);
      endCursor =
        typeof repoConn.pageInfo?.endCursor === 'string'
          ? repoConn.pageInfo.endCursor
          : null;
    }

    // Compute exact star, fork & language distributions across all owned public repositories
    let totalStars = 0;
    let totalForks = 0;
    const languageCounts = new Map<string, number>();
    let nonForkLanguageCount = 0;

    for (const repo of allRepoNodes) {
      const stars = isNonNegNumber(repo.stargazerCount) ? repo.stargazerCount : 0;
      const forks = isNonNegNumber(repo.forkCount) ? repo.forkCount : 0;
      totalStars += stars;
      totalForks += forks;

      const langName =
        typeof repo.primaryLanguage?.name === 'string' && repo.primaryLanguage.name.trim()
          ? repo.primaryLanguage.name.trim()
          : null;

      if (langName && !repo.isFork) {
        languageCounts.set(langName, (languageCounts.get(langName) ?? 0) + 1);
        nonForkLanguageCount += 1;
      }
    }

    // Fallback to all repos for language share if user only has forked tagged repos
    if (nonForkLanguageCount === 0) {
      for (const repo of allRepoNodes) {
        const langName =
          typeof repo.primaryLanguage?.name === 'string' && repo.primaryLanguage.name.trim()
            ? repo.primaryLanguage.name.trim()
            : null;
        if (langName) {
          languageCounts.set(langName, (languageCounts.get(langName) ?? 0) + 1);
        }
      }
    }

    const totalTaggedRepos =
      Array.from(languageCounts.values()).reduce((sum, count) => sum + count, 0) || 1;

    const languages: LanguageSlice[] = Array.from(languageCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([language, count]) => ({
        language,
        count,
        percentage: Math.round((count / totalTaggedRepos) * 100),
        color: pickLanguageColor(language),
      }));

    // Map latest 6 non-fork public repositories sorted by PUSHED_AT DESC
    const latestRepos: GitHubRepoSummary[] = user.latestRepos.nodes
      .filter((node): node is RawLatestRepoNode => Boolean(node && typeof node === 'object'))
      .filter((node) => node.isFork !== true)
      .slice(0, 6)
      .map((node) => ({
        id: typeof node.id === 'string' ? node.id : String(node.name ?? ''),
        name: typeof node.name === 'string' ? node.name : 'untitled',
        description:
          typeof node.description === 'string' && node.description.trim().length > 0
            ? node.description
            : null,
        htmlUrl: typeof node.url === 'string' ? node.url : `https://github.com/${user.login}`,
        homepage:
          typeof node.homepageUrl === 'string' && node.homepageUrl.trim().length > 0
            ? node.homepageUrl
            : null,
        language:
          typeof node.primaryLanguage?.name === 'string'
            ? node.primaryLanguage.name
            : null,
        languageColor:
          typeof node.primaryLanguage?.color === 'string'
            ? node.primaryLanguage.color
            : null,
        stargazersCount: isNonNegNumber(node.stargazerCount) ? node.stargazerCount : 0,
        forksCount: isNonNegNumber(node.forkCount) ? node.forkCount : 0,
        pushedAt: typeof node.pushedAt === 'string' ? node.pushedAt : '',
        updatedAt: typeof node.updatedAt === 'string' ? node.updatedAt : '',
        fork: Boolean(node.isFork),
      }));

    // Map 26-week contribution calendar safely (do not fabricate if missing)
    const rawCalendar = user.contributionsCollection?.contributionCalendar;
    let contributions: ContributionDay[] | null = null;
    let contributionWeeks: ContributionWeek[] | null = null;
    let contributionsTotal: number | null = null;
    let contributionsSource: 'live' | 'unavailable' = 'unavailable';

    if (
      rawCalendar &&
      isNonNegNumber(rawCalendar.totalContributions) &&
      Array.isArray(rawCalendar.weeks)
    ) {
      const parsedWeeks: ContributionWeek[] = [];
      const flatDays: ContributionDay[] = [];

      for (const week of rawCalendar.weeks) {
        const rawDays = Array.isArray(week?.contributionDays) ? week.contributionDays : [];
        const weekDays: ContributionDay[] = [];
        for (const day of rawDays) {
          if (typeof day?.date === 'string' && isNonNegNumber(day.contributionCount)) {
            const mappedDay: ContributionDay = {
              date: day.date,
              count: day.contributionCount,
              level: mapContributionLevel(day.contributionLevel, day.contributionCount),
            };
            weekDays.push(mappedDay);
            flatDays.push(mappedDay);
          }
        }
        if (weekDays.length > 0) {
          parsedWeeks.push({ contributionDays: weekDays });
        }
      }

      if (flatDays.length > 0) {
        contributionWeeks = parsedWeeks;
        contributions = flatDays;
        contributionsTotal = rawCalendar.totalContributions;
        contributionsSource = 'live';
      }
    }

    const payload: GitHubApiPayloadData = {
      profile: {
        login: user.login,
        name: typeof user.name === 'string' ? user.name : null,
        bio: typeof user.bio === 'string' ? user.bio : null,
        avatarUrl: typeof user.avatarUrl === 'string' ? user.avatarUrl : '',
        htmlUrl: typeof user.url === 'string' ? user.url : `https://github.com/${user.login}`,
        publicRepos: user.ownedPublicRepos.totalCount,
        followers: user.followers.totalCount,
        following: isNonNegNumber(user.following?.totalCount)
          ? user.following.totalCount
          : 0,
      },
      repos: latestRepos,
      totalStars,
      totalForks,
      languages,
      contributions,
      contributionWeeks,
      contributionsTotal,
      contributionsSource,
      contributionsRange: range,
      aggregationMeta: {
        includesForksInTotals: true,
        excludesPrivateRepos: true,
        repositoriesProcessed: allRepoNodes.length,
        pagesFetched,
      },
      fetchedAt: now(),
    };

    sendJson(res, 200, { ok: true, data: payload }, cachePolicy, refreshFlag);
  } catch (err) {
    const upstreamErr =
      err instanceof GitHubUpstreamError
        ? err
        : new GitHubUpstreamError(
            503,
            'UPSTREAM_UNAVAILABLE',
            'Unable to fetch GitHub statistics.'
          );

    sendJson(
      res,
      upstreamErr.status,
      {
        ok: false,
        error: upstreamErr.message,
        code: upstreamErr.code,
      },
      ERROR_CACHE_HEADER,
      true
    );
  }
}

export default async function handler(
  req: GitHubApiRequestLike,
  res: GitHubApiResponseLike
): Promise<void> {
  await handleGitHubRequest(req, res);
}
