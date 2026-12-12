/**
 * Vercel Serverless Endpoint: /api/leetcode?username=<handle>
 *
 * Architecture & Upstream Provider Notes:
 * - Primary upstream: LeetCode's official GraphQL endpoint (https://leetcode.com/graphql)
 *   executed server-side (eliminates browser CORS issues and Heroku sleep/503 failures).
 * - Secondary upstream fallback: alfa-leetcode-api (https://alfa-leetcode-api.onrender.com)
 *   when GraphQL is blocked or temporarily unavailable.
 *
 * Documented Upstream Limitations:
 * 1. `leetcode.com/graphql` is an undocumented schema and may rate-limit (HTTP 429) or
 *    return Cloudflare/bot challenges (HTTP 403/503) from shared cloud IPs.
 * 2. `userContestRanking` returns `null` when a user has no rated contest history.
 * 3. `userCalendar.streak` can be omitted if the user has no activity in the queried year.
 * 4. Community fallback APIs (`onrender.com`) can experience cold starts or rate limits;
 *    therefore strict timeouts and validation are enforced and unavailable data is never faked.
 */

export interface ApiRequestLike {
  method?: string;
  url?: string;
  query?: Record<string, string | string[] | undefined>;
}

export interface ApiResponseLike {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (chunk?: string) => void;
  status?: (code: number) => ApiResponseLike;
  json?: (body: unknown) => void;
}

export interface NormalizedLeetCodeStats {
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
}

export interface LeetCodeApiSuccessBody {
  ok: true;
  data: NormalizedLeetCodeStats;
}

export interface LeetCodeApiErrorBody {
  ok: false;
  error: string;
  code:
    | 'METHOD_NOT_ALLOWED'
    | 'INVALID_USERNAME'
    | 'USER_NOT_FOUND'
    | 'UPSTREAM_TIMEOUT'
    | 'UPSTREAM_INVALID_RESPONSE'
    | 'UPSTREAM_UNAVAILABLE';
}

export interface HandlerOptions {
  fetchImpl?: typeof fetch;
  graphqlTimeoutMs?: number;
  fallbackTimeoutMs?: number;
  now?: () => number;
}

const USERNAME_REGEX = /^[a-zA-Z0-9_-]{1,30}$/;
const SUCCESS_CACHE_HEADER = 'public, s-maxage=300, stale-while-revalidate=600';
const ERROR_CACHE_HEADER = 'no-store';

const LEETCODE_GRAPHQL_QUERY = `
  query getUserProfile($username: String!, $year: Int!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      username
      profile {
        ranking
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
        totalSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      userCalendar(year: $year) {
        streak
      }
    }
    userContestRanking(username: $username) {
      rating
    }
  }
`;

class UpstreamError extends Error {
  status: number;
  code: LeetCodeApiErrorBody['code'];

  constructor(status: number, code: LeetCodeApiErrorBody['code'], message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function sendJson(
  res: ApiResponseLike,
  statusCode: number,
  body: LeetCodeApiSuccessBody | LeetCodeApiErrorBody,
  cacheControl: string
): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('X-Content-Type-Options', 'nosniff');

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

function extractUsername(req: ApiRequestLike): string | null {
  const fromQuery = req.query?.username;
  if (typeof fromQuery === 'string') {
    return fromQuery.trim();
  }
  if (Array.isArray(fromQuery) && typeof fromQuery[0] === 'string') {
    return fromQuery[0].trim();
  }
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const raw = parsed.searchParams.get('username');
      return raw ? raw.trim() : null;
    } catch {
      return null;
    }
  }
  return null;
}

function isValidNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value) && value >= 0;
}

function toOptionalPositiveInt(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.round(value);
  }
  return null;
}

function toOptionalNonNegativeInt(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return Math.round(value);
  }
  return null;
}

async function fetchJsonSafe<T>(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(url, {
      ...init,
      signal: controller.signal,
    });

    if (response.status === 404) {
      throw new UpstreamError(404, 'USER_NOT_FOUND', 'LeetCode profile not found.');
    }
    if (response.status === 503 || response.status === 429 || response.status >= 500) {
      throw new UpstreamError(
        503,
        'UPSTREAM_UNAVAILABLE',
        `Upstream provider returned HTTP ${response.status}.`
      );
    }
    if (!response.ok) {
      throw new UpstreamError(
        502,
        'UPSTREAM_UNAVAILABLE',
        `Upstream provider returned HTTP ${response.status}.`
      );
    }

    const rawText = await response.text();
    try {
      return JSON.parse(rawText) as T;
    } catch {
      throw new UpstreamError(
        502,
        'UPSTREAM_INVALID_RESPONSE',
        'Upstream provider returned malformed JSON.'
      );
    }
  } catch (err) {
    if (err instanceof UpstreamError) {
      throw err;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new UpstreamError(504, 'UPSTREAM_TIMEOUT', 'Upstream LeetCode request timed out.');
    }
    throw new UpstreamError(
      503,
      'UPSTREAM_UNAVAILABLE',
      'Unable to connect to upstream LeetCode statistics provider.'
    );
  } finally {
    clearTimeout(timer);
  }
}

interface GraphQLSubmissionCount {
  difficulty?: string;
  count?: unknown;
  submissions?: unknown;
}

interface GraphQLPayload {
  errors?: Array<{ message?: string }>;
  data?: {
    allQuestionsCount?: Array<{ difficulty?: string; count?: unknown }>;
    matchedUser?: {
      username?: string;
      profile?: { ranking?: unknown } | null;
      submitStatsGlobal?: {
        acSubmissionNum?: GraphQLSubmissionCount[];
        totalSubmissionNum?: GraphQLSubmissionCount[];
      } | null;
      userCalendar?: { streak?: unknown } | null;
    } | null;
    userContestRanking?: { rating?: unknown } | null;
  };
}

async function fetchFromLeetCodeGraphQL(
  username: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
  now: () => number
): Promise<NormalizedLeetCodeStats> {
  const currentYear = new Date(now()).getUTCFullYear();
  const payload = await fetchJsonSafe<GraphQLPayload>(
    fetchImpl,
    'https://leetcode.com/graphql',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Referer: 'https://leetcode.com',
        Origin: 'https://leetcode.com',
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioStatsClient/1.0)',
      },
      body: JSON.stringify({
        query: LEETCODE_GRAPHQL_QUERY,
        variables: { username, year: currentYear },
      }),
    },
    timeoutMs
  );

  if (!payload || typeof payload !== 'object' || !payload.data) {
    throw new UpstreamError(
      502,
      'UPSTREAM_INVALID_RESPONSE',
      'LeetCode GraphQL response missed data payload.'
    );
  }

  const { matchedUser, allQuestionsCount, userContestRanking } = payload.data;

  if (matchedUser === null) {
    throw new UpstreamError(404, 'USER_NOT_FOUND', 'LeetCode profile not found.');
  }

  const acList = matchedUser?.submitStatsGlobal?.acSubmissionNum;
  if (!Array.isArray(acList) || acList.length === 0) {
    throw new UpstreamError(
      502,
      'UPSTREAM_INVALID_RESPONSE',
      'LeetCode GraphQL response is missing solved problem counts.'
    );
  }

  const findCount = (list: GraphQLSubmissionCount[], diff: string): unknown =>
    list.find((item) => item?.difficulty === diff)?.count;

  const totalSolved = findCount(acList, 'All');
  const easySolved = findCount(acList, 'Easy');
  const mediumSolved = findCount(acList, 'Medium');
  const hardSolved = findCount(acList, 'Hard');

  if (
    !isValidNonNegativeInt(totalSolved) ||
    !isValidNonNegativeInt(easySolved) ||
    !isValidNonNegativeInt(mediumSolved) ||
    !isValidNonNegativeInt(hardSolved)
  ) {
    throw new UpstreamError(
      502,
      'UPSTREAM_INVALID_RESPONSE',
      'LeetCode GraphQL returned invalid difficulty statistics.'
    );
  }

  const qTotals = Array.isArray(allQuestionsCount) ? allQuestionsCount : [];
  const findQTotal = (diff: string): number | null =>
    toOptionalPositiveInt(qTotals.find((q) => q?.difficulty === diff)?.count);

  const totalList = matchedUser?.submitStatsGlobal?.totalSubmissionNum;
  let acceptanceRate: number | null = null;
  if (Array.isArray(totalList)) {
    const acAllSubs = acList.find((item) => item?.difficulty === 'All')?.submissions;
    const totalAllSubs = totalList.find((item) => item?.difficulty === 'All')?.submissions;
    if (
      typeof acAllSubs === 'number' &&
      typeof totalAllSubs === 'number' &&
      Number.isFinite(acAllSubs) &&
      Number.isFinite(totalAllSubs) &&
      totalAllSubs > 0
    ) {
      acceptanceRate = Math.round((acAllSubs / totalAllSubs) * 1000) / 10;
    }
  }

  return {
    username: matchedUser?.username ?? username,
    totalSolved,
    totalQuestions: findQTotal('All'),
    easySolved,
    totalEasy: findQTotal('Easy'),
    mediumSolved,
    totalMedium: findQTotal('Medium'),
    hardSolved,
    totalHard: findQTotal('Hard'),
    ranking: toOptionalPositiveInt(matchedUser?.profile?.ranking),
    acceptanceRate,
    contestRating: toOptionalPositiveInt(userContestRanking?.rating),
    streak: toOptionalNonNegativeInt(matchedUser?.userCalendar?.streak),
    primaryLanguages: ['Java', 'C++ STL', 'Python'],
    sourceLabel: 'LeetCode GraphQL',
    fetchedAt: now(),
  };
}

interface AlfaSolvedPayload {
  solvedProblem?: unknown;
  easySolved?: unknown;
  mediumSolved?: unknown;
  hardSolved?: unknown;
  errors?: unknown;
}

interface AlfaCalendarPayload {
  streak?: unknown;
}

interface AlfaContestPayload {
  contestRating?: unknown;
}

async function fetchFromAlfaFallback(
  username: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
  now: () => number
): Promise<NormalizedLeetCodeStats> {
  const encoded = encodeURIComponent(username);
  const solved = await fetchJsonSafe<AlfaSolvedPayload>(
    fetchImpl,
    `https://alfa-leetcode-api.onrender.com/${encoded}/solved`,
    { method: 'GET', headers: { Accept: 'application/json' } },
    timeoutMs
  );

  if (
    !solved ||
    typeof solved !== 'object' ||
    !isValidNonNegativeInt(solved.solvedProblem) ||
    !isValidNonNegativeInt(solved.easySolved) ||
    !isValidNonNegativeInt(solved.mediumSolved) ||
    !isValidNonNegativeInt(solved.hardSolved)
  ) {
    throw new UpstreamError(
      502,
      'UPSTREAM_INVALID_RESPONSE',
      'Fallback LeetCode endpoint returned incomplete statistics.'
    );
  }

  let streak: number | null = null;
  let contestRating: number | null = null;

  await Promise.allSettled([
    fetchJsonSafe<AlfaCalendarPayload>(
      fetchImpl,
      `https://alfa-leetcode-api.onrender.com/${encoded}/calendar`,
      { method: 'GET', headers: { Accept: 'application/json' } },
      Math.min(timeoutMs, 3000)
    ).then((cal) => {
      streak = toOptionalNonNegativeInt(cal?.streak);
    }),
    fetchJsonSafe<AlfaContestPayload>(
      fetchImpl,
      `https://alfa-leetcode-api.onrender.com/${encoded}/contest`,
      { method: 'GET', headers: { Accept: 'application/json' } },
      Math.min(timeoutMs, 3000)
    ).then((contest) => {
      contestRating = toOptionalPositiveInt(contest?.contestRating);
    }),
  ]);

  return {
    username,
    totalSolved: solved.solvedProblem,
    totalQuestions: null,
    easySolved: solved.easySolved,
    totalEasy: null,
    mediumSolved: solved.mediumSolved,
    totalMedium: null,
    hardSolved: solved.hardSolved,
    totalHard: null,
    ranking: null,
    acceptanceRate: null,
    contestRating,
    streak,
    primaryLanguages: ['Java', 'C++ STL', 'Python'],
    sourceLabel: 'alfa-leetcode-api',
    fetchedAt: now(),
  };
}

export async function handleLeetCodeRequest(
  req: ApiRequestLike,
  res: ApiResponseLike,
  options: HandlerOptions = {}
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
      ERROR_CACHE_HEADER
    );
    return;
  }

  const username = extractUsername(req);
  if (!username || !USERNAME_REGEX.test(username)) {
    sendJson(
      res,
      400,
      {
        ok: false,
        error: 'Missing or invalid LeetCode username query parameter.',
        code: 'INVALID_USERNAME',
      },
      ERROR_CACHE_HEADER
    );
    return;
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const graphqlTimeoutMs = options.graphqlTimeoutMs ?? 5000;
  const fallbackTimeoutMs = options.fallbackTimeoutMs ?? 4000;
  const now = options.now ?? (() => Date.now());

  let primaryError: UpstreamError | null = null;

  try {
    const data = await fetchFromLeetCodeGraphQL(username, fetchImpl, graphqlTimeoutMs, now);
    sendJson(res, 200, { ok: true, data }, SUCCESS_CACHE_HEADER);
    return;
  } catch (err) {
    primaryError =
      err instanceof UpstreamError
        ? err
        : new UpstreamError(503, 'UPSTREAM_UNAVAILABLE', 'Primary upstream failed.');

    if (primaryError.code === 'USER_NOT_FOUND') {
      sendJson(
        res,
        404,
        {
          ok: false,
          error: primaryError.message,
          code: 'USER_NOT_FOUND',
        },
        ERROR_CACHE_HEADER
      );
      return;
    }
  }

  try {
    const fallbackData = await fetchFromAlfaFallback(
      username,
      fetchImpl,
      fallbackTimeoutMs,
      now
    );
    sendJson(res, 200, { ok: true, data: fallbackData }, SUCCESS_CACHE_HEADER);
    return;
  } catch (err) {
    const secondaryError =
      err instanceof UpstreamError
        ? err
        : new UpstreamError(503, 'UPSTREAM_UNAVAILABLE', 'Fallback upstream failed.');

    const chosen =
      primaryError.code === 'UPSTREAM_TIMEOUT' && secondaryError.code === 'UPSTREAM_TIMEOUT'
        ? primaryError
        : secondaryError.status === 503 || primaryError.status === 503
          ? new UpstreamError(
              503,
              'UPSTREAM_UNAVAILABLE',
              'LeetCode statistics upstream services are temporarily unavailable.'
            )
          : primaryError;

    sendJson(
      res,
      chosen.status,
      {
        ok: false,
        error: chosen.message,
        code: chosen.code,
      },
      ERROR_CACHE_HEADER
    );
  }
}

export default async function handler(
  req: ApiRequestLike,
  res: ApiResponseLike
): Promise<void> {
  await handleLeetCodeRequest(req, res);
}
