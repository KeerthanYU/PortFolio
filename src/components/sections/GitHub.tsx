import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowUpRight, Check, RefreshCw } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useGitHub } from '@/hooks/useGitHub';
import { siteConfig } from '@/config/env';
import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { MagneticButton } from '@/components/ui/Button';
import type { ContributionDay } from '@/services/githubService';

const CONTRIBUTION_CELL_CLASSES: Record<ContributionDay['level'], string> = {
  0: 'bg-[#171717] border-[rgba(245,241,232,0.06)]',
  1: 'bg-[#42341F] border-[#594629]',
  2: 'bg-[#7A5E35] border-[#967443]',
  3: 'bg-[#C5A46D] border-[#D4B684]',
  4: 'bg-[#C66B38] border-[#DA7D49]',
};

const EDITORIAL_CHART_PALETTE = [
  '#C5A46D',
  '#C66B38',
  '#A7834E',
  '#B8B3AA',
  '#77736C',
  '#5A5650',
];

const formatDateShort = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
};

const formatTimestamp = (ms: number) => {
  try {
    return new Date(ms).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

export const GitHub: React.FC = () => {
  const {
    data,
    source,
    lastUpdated,
    fallbackReason,
    loading,
    isRefreshing,
    refreshSucceeded,
    error,
    refresh,
  } = useGitHub();

  const profileUrl = `https://github.com/${siteConfig.githubUsername}`;

  const weeks: ContributionDay[][] = [];
  if (data?.contributionWeeks && data.contributionWeeks.length > 0) {
    for (const week of data.contributionWeeks) {
      weeks.push(week.contributionDays);
    }
  } else if (data?.contributions) {
    for (let i = 0; i < data.contributions.length; i += 7) {
      weeks.push(data.contributions.slice(i, i + 7));
    }
  }

  const statusLabel = isRefreshing
    ? 'REFRESHING'
    : loading && !data
      ? 'SYNCING'
      : source === 'live' && data
        ? 'LIVE FEED'
        : source === 'cached' && data
          ? 'CACHED FEED'
          : 'UNAVAILABLE';

  const statusToneClass =
    statusLabel === 'CACHED FEED' || statusLabel === 'UNAVAILABLE'
      ? 'text-[#C66B38]'
      : 'text-[#C5A46D]';

  return (
    <SectionWrapper id="github" atmosphere="graphite">
      <SectionHeading
        index="05"
        eyebrow="Open Source & Repositories"
        title="Public repositories and commit rhythm."
        accentWord="commit rhythm"
        description="Synchronized through a server-authenticated GitHub GraphQL endpoint with complete repository pagination, 26-week contribution telemetry, and instant cache-bypassing refresh."
      />

      {/* Profile Header Line */}
      <div className="flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          {data?.profile.avatarUrl ? (
            <img
              src={data.profile.avatarUrl}
              alt={`${data.profile.login} GitHub avatar`}
              width={52}
              height={52}
              loading="lazy"
              className="h-13 w-13 rounded-[3px] border border-[rgba(245,241,232,0.18)] object-cover grayscale contrast-110"
            />
          ) : (
            <div className="flex h-13 w-13 items-center justify-center rounded-[3px] border border-[rgba(245,241,232,0.16)] bg-[#171717] text-[#F5F1E8]">
              <FaGithub size={22} />
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="font-display text-xl font-medium text-[#F5F1E8]">
                @{data?.profile.login ?? siteConfig.githubUsername}
              </h3>
              <span
                className={`font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-200 ${statusToneClass}`}
              >
                {statusLabel}
              </span>
              {lastUpdated && data && (
                <span className="font-mono text-[10px] text-[#77736C]">
                  · Updated {formatTimestamp(lastUpdated)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#B8B3AA] sm:text-sm">
              {data?.profile.bio ??
                'Computer Science student engineering applied AI, full-stack systems, and algorithmic solutions.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading || isRefreshing}
            aria-label="Refresh GitHub data"
            className="inline-flex items-center gap-1.5 rounded-[3px] border border-[rgba(245,241,232,0.18)] px-3.5 py-2 text-xs text-[#B8B3AA] transition-colors hover:border-[#C5A46D] hover:text-[#F5F1E8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRefreshing ? (
              <>
                <RefreshCw size={12} className="animate-spin text-[#C5A46D]" />
                <span>Refreshing...</span>
              </>
            ) : refreshSucceeded ? (
              <>
                <Check size={12} className="text-[#C5A46D]" />
                <span className="text-[#F5F1E8]">Updated</span>
              </>
            ) : (
              <>
                <RefreshCw size={12} />
                <span>Refresh</span>
              </>
            )}
          </button>

          <MagneticButton
            variant="primary"
            href={data?.profile.htmlUrl ?? profileUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaGithub size={14} />
            <span>Explore My GitHub</span>
            <ArrowUpRight size={14} />
          </MagneticButton>
        </div>
      </div>

      {/* Cached Fallback Notice (Displayed only when live fetch failed and stored fallback is shown) */}
      {source === 'cached' && data && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-l-2 border-[#C66B38] bg-[#111111] px-4 py-3 text-xs text-[#B8B3AA]">
          <span>
            Live GitHub sync unavailable ({fallbackReason || error || 'network failure'}). Showing cached snapshot from{' '}
            <span className="font-mono text-[#F5F1E8]">
              {lastUpdated ? new Date(lastUpdated).toLocaleString() : 'earlier session'}
            </span>
            .
          </span>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={isRefreshing}
            className="font-mono text-[11px] text-[#C5A46D] underline underline-offset-4 hover:text-[#F5F1E8] disabled:opacity-50"
          >
            Retry Live Sync
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && !data && (
        <div className="grid grid-cols-2 border-y border-[rgba(245,241,232,0.12)] py-6 lg:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="h-16 animate-pulse bg-[#171717]/60 p-4" />
          ))}
        </div>
      )}

      {/* Unavailable State (No cached fallback available) */}
      {error && !data && (
        <div className="flex flex-col items-start justify-between gap-4 border-y border-[#C66B38]/40 bg-[#171717] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertCircle size={17} className="mt-0.5 shrink-0 text-[#C66B38]" />
            <div>
              <p className="text-sm font-medium text-[#F5F1E8]">
                GitHub live feed temporarily unavailable
              </p>
              <p className="mt-1 text-xs text-[#B8B3AA]">
                {error} Repositories and commit history remain accessible directly on GitHub.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={isRefreshing}
              className="border border-[rgba(245,241,232,0.2)] px-3.5 py-1.5 text-xs text-[#F5F1E8] transition hover:border-[#C5A46D] hover:text-[#C5A46D]"
            >
              Retry
            </button>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link-underline text-xs font-medium text-[#C5A46D]"
            >
              <span>Open GitHub</span>
              <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      )}

      {/* Clean Architectural Metrics Row */}
      {data && (
        <div className="grid grid-cols-2 divide-y divide-[rgba(245,241,232,0.12)] border-y border-[rgba(245,241,232,0.12)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="py-6 sm:pr-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#77736C]">
              Public Repositories
            </span>
            <p className="mt-2 font-display text-3xl font-medium text-[#F5F1E8]">
              <AnimatedCounter value={data.profile.publicRepos} />
            </p>
          </div>
          <div className="py-6 sm:px-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#77736C]">
              Total Stars
            </span>
            <p className="mt-2 font-display text-3xl font-medium text-[#C5A46D]">
              <AnimatedCounter value={data.totalStars} />
            </p>
          </div>
          <div className="py-6 sm:px-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#77736C]">
              Total Forks
            </span>
            <p className="mt-2 font-display text-3xl font-medium text-[#F5F1E8]">
              <AnimatedCounter value={data.totalForks} />
            </p>
          </div>
          <div className="py-6 sm:pl-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#77736C]">
              Followers
            </span>
            <p className="mt-2 font-display text-3xl font-medium text-[#F5F1E8]">
              <AnimatedCounter value={data.profile.followers} />
            </p>
          </div>
        </div>
      )}

      {/* Contribution Matrix & Language Breakdown */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h4 className="font-display text-base font-medium text-[#F5F1E8]">
                Contribution Activity
              </h4>
              <p className="mt-0.5 text-xs text-[#77736C]">
                {data?.contributionsSource === 'live' && data.contributionsTotal !== null
                  ? `${data.contributionsTotal.toLocaleString()} contributions across the last 26 weeks`
                  : 'Contribution calendar unavailable in current response'}
              </p>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C5A46D]">
              {data?.contributionsSource === 'live' ? 'GraphQL Calendar' : 'Unavailable'}
            </span>
          </div>

          {data?.contributionsSource === 'live' && weeks.length > 0 ? (
            <div className="border border-[rgba(245,241,232,0.12)] bg-[#080808] p-5">
              <div className="overflow-x-auto pb-1">
                <div className="inline-flex gap-1.5">
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1.5">
                      {week.map((day) => (
                        <div
                          key={day.date}
                          title={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatDateShort(day.date)}`}
                          className={`h-3 w-3 rounded-[2px] border ${CONTRIBUTION_CELL_CLASSES[day.level]}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between font-mono text-[10px] text-[#77736C]">
                <span>26-week UTC window</span>
                <div className="flex items-center gap-1">
                  <span>Less</span>
                  {([0, 1, 2, 3, 4] as const).map((lvl) => (
                    <span
                      key={lvl}
                      className={`h-2.5 w-2.5 rounded-[2px] border ${CONTRIBUTION_CELL_CLASSES[lvl]}`}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-[rgba(245,241,232,0.12)] bg-[#080808] p-5">
              <div
                aria-hidden="true"
                className="grid gap-1 opacity-35"
                style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
              >
                {Array.from({ length: 90 }).map((_, idx) => (
                  <span key={idx} className="h-2.5 w-full bg-[#171717]" />
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#77736C]">
                  Contribution calendar could not be retrieved. Contribution numbers are omitted rather than fabricated.
                </p>
                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] text-[#C5A46D] hover:text-[#F5F1E8]"
                >
                  Inspect on GitHub →
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="mb-4 flex items-baseline justify-between">
            <div>
              <h4 className="font-display text-base font-medium text-[#F5F1E8]">
                Language Distribution
              </h4>
              <p className="mt-0.5 text-xs text-[#77736C]">Across owned public repositories</p>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#77736C]">
              Share %
            </span>
          </div>

          {data && data.languages.length > 0 ? (
            <div className="h-48 border border-[rgba(245,241,232,0.12)] bg-[#080808] p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.languages}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 6, bottom: 4 }}
                >
                  <XAxis type="number" hide domain={[0, 100]} />
                  <YAxis
                    type="category"
                    dataKey="language"
                    width={84}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#B8B3AA', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(245,241,232,0.03)' }}
                    contentStyle={{
                      backgroundColor: '#111111',
                      borderColor: 'rgba(245,241,232,0.16)',
                      borderRadius: '2px',
                      fontSize: '12px',
                      color: '#F5F1E8',
                    }}
                    formatter={(value) => [`${value}%`, 'Repository Share']}
                  />
                  <Bar dataKey="percentage" radius={[0, 2, 2, 0]} barSize={12}>
                    {data.languages.map((entry, index) => (
                      <Cell
                        key={entry.language}
                        fill={EDITORIAL_CHART_PALETTE[index % EDITORIAL_CHART_PALETTE.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-48 items-center justify-center border border-[rgba(245,241,232,0.12)] bg-[#080808] px-5 text-center text-xs text-[#77736C]">
              {loading
                ? 'Reading repository languages...'
                : 'Language metrics will populate when public tagged repositories are available.'}
            </div>
          )}
        </div>
      </div>

      {/* Latest Six Non-Fork Public Repositories */}
      {data && data.repos.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="mt-12"
        >
          <div className="mb-4 flex items-baseline justify-between">
            <h4 className="font-display text-lg font-medium text-[#F5F1E8]">
              Latest Public Repositories
            </h4>
            <span className="font-mono text-[11px] text-[#77736C]">
              Latest {Math.min(6, data.repos.length)} non-fork · {data.profile.publicRepos} owned public
            </span>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[rgba(245,241,232,0.12)] border border-[rgba(245,241,232,0.12)] bg-[#080808] md:grid-cols-2 md:divide-x lg:grid-cols-3">
            {data.repos.slice(0, 6).map((repo) => (
              <a
                key={repo.id}
                href={repo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between p-6 transition-colors duration-200 hover:bg-[#171717]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="font-display text-base font-medium text-[#F5F1E8] transition-colors group-hover:text-[#C5A46D]">
                      {repo.name}
                    </h5>
                    <ArrowUpRight
                      size={14}
                      className="shrink-0 text-[#77736C] transition-colors group-hover:text-[#C5A46D]"
                    />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#77736C]">
                    {repo.description || 'Public repository by Keerthan Y.U.'}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[rgba(245,241,232,0.08)] pt-3 font-mono text-[10px] text-[#B8B3AA]">
                  <div className="flex items-center gap-3">
                    {repo.language && <span className="text-[#C5A46D]">{repo.language}</span>}
                    <span>★ {repo.stargazersCount}</span>
                    <span>⑂ {repo.forksCount}</span>
                  </div>
                  <span className="text-[#77736C]">{formatDateShort(repo.pushedAt)}</span>
                </div>
              </a>
            ))}
          </div>
        </motion.div>
      ) : data && data.repos.length === 0 ? (
        <div className="mt-10 border border-[rgba(245,241,232,0.12)] bg-[#080808] p-6 text-center text-xs text-[#77736C]">
          No non-fork public repositories found for @{data.profile.login}.
        </div>
      ) : null}
    </SectionWrapper>
  );
};
