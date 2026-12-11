import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  GitFork,
  RefreshCw,
  Star,
  Users,
} from 'lucide-react';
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

const CONTRIBUTION_CELL_COLORS: Record<ContributionDay['level'], string> = {
  0: 'bg-white/[0.04] border-white/[0.04]',
  1: 'bg-cyan-950/80 border-cyan-800/40',
  2: 'bg-cyan-700/75 border-cyan-500/40',
  3: 'bg-cyan-500/85 border-cyan-400/50',
  4: 'bg-violet-400 border-violet-300/60 shadow-[0_0_8px_rgba(139,92,246,0.45)]',
};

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

export const GitHub: React.FC = () => {
  const { data, loading, error, refresh } = useGitHub();
  const profileUrl = `https://github.com/${siteConfig.githubUsername}`;

  // Group 182 days (26 weeks) into columns of 7 days for GitHub-style calendar grid
  const weeks: ContributionDay[][] = [];
  if (data?.contributions) {
    for (let i = 0; i < data.contributions.length; i += 7) {
      weeks.push(data.contributions.slice(i, i + 7));
    }
  }

  return (
    <SectionWrapper id="github">
      <SectionHeading
        index="05"
        eyebrow="Open Source & Code Activity"
        title="Live GitHub engineering footprint."
        accentWord="GitHub engineering"
        description="Synchronized directly with GitHub REST API endpoints with response caching, rate-limit resilience, and transparent fallback handling."
      />

      <div className="space-y-6">
        {/* Top Profile & Stats Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="panel-surface rounded-3xl p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-6 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              {data?.profile.avatarUrl ? (
                <img
                  src={data.profile.avatarUrl}
                  alt={`${data.profile.login} GitHub avatar`}
                  width={56}
                  height={56}
                  loading="lazy"
                  className="h-14 w-14 rounded-2xl border border-white/15 object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#030303] text-slate-200">
                  <FaGithub size={26} />
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                    @{data?.profile.login ?? siteConfig.githubUsername}
                  </h3>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                      error
                        ? 'border-amber-400/35 bg-amber-500/10 text-amber-300'
                        : loading
                          ? 'border-slate-600 bg-white/[0.04] text-slate-400'
                          : 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300'
                    }`}
                  >
                    {loading
                      ? 'SYNCING...'
                      : error
                        ? 'OFFLINE FALLBACK'
                        : data?.fromCache
                          ? 'CACHED LIVE DATA'
                          : 'LIVE GITHUB API'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#94A3B8] sm:text-sm">
                  {data?.profile.bio ??
                    'Computer Science undergraduate building applied AI/ML, full-stack, and systems software.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void refresh()}
                disabled={loading}
                aria-label="Refresh GitHub data"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs text-slate-300 transition hover:border-cyan-400/45 hover:text-white disabled:opacity-50"
              >
                <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                <span>Refresh</span>
              </button>

              <MagneticButton
                variant="primary"
                href={data?.profile.htmlUrl ?? profileUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaGithub size={15} />
                <span>Explore My GitHub</span>
                <ArrowUpRight size={15} />
              </MagneticButton>
            </div>
          </div>

          {/* Loading Skeleton */}
          {loading && !data && (
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-24 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]"
                />
              ))}
            </div>
          )}

          {/* Error Notice (Never breaks the dashboard) */}
          {error && !data && (
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-400/25 bg-amber-500/[0.06] p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-300" />
                <div>
                  <p className="text-sm font-medium text-amber-100">
                    GitHub live telemetry temporarily unavailable
                  </p>
                  <p className="mt-1 text-xs text-amber-200/80">
                    {error} You can inspect repositories and activity directly on GitHub.
                  </p>
                </div>
              </div>
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-4 py-1.5 text-xs font-medium text-amber-100 transition hover:bg-amber-400/25"
              >
                Open GitHub <ExternalLinkIcon />
              </a>
            </div>
          )}

          {/* Live Metrics */}
          {data && (
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/[0.08] bg-[#030303]/70 p-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                  Public Repositories
                </span>
                <p className="mt-2 font-display text-3xl font-semibold text-[#F8FAFC]">
                  <AnimatedCounter value={data.profile.publicRepos} />
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#030303]/70 p-4">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                  <Star size={11} className="text-cyan-400" /> Total Stars
                </span>
                <p className="mt-2 font-display text-3xl font-semibold text-[#F8FAFC]">
                  <AnimatedCounter value={data.totalStars} />
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#030303]/70 p-4">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                  <GitFork size={11} className="text-violet-400" /> Total Forks
                </span>
                <p className="mt-2 font-display text-3xl font-semibold text-[#F8FAFC]">
                  <AnimatedCounter value={data.totalForks} />
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#030303]/70 p-4">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                  <Users size={11} className="text-blue-400" /> Followers
                </span>
                <p className="mt-2 font-display text-3xl font-semibold text-[#F8FAFC]">
                  <AnimatedCounter value={data.profile.followers} />
                </p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Contribution Graph & Language Distribution */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Contribution Calendar */}
          <div className="panel-surface rounded-3xl p-6 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Contribution Activity
                </h4>
                <p className="text-xs text-[#94A3B8]">
                  {data?.contributionsSource === 'live' && data.contributionsTotal !== null
                    ? `${data.contributionsTotal.toLocaleString()} public contributions in the past year`
                    : 'Public contribution graph unavailable in current session'}
                </p>
              </div>
              <span className="rounded-full border border-white/10 bg-[#030303]/70 px-2.5 py-1 font-mono text-[10px] text-slate-400">
                {data?.contributionsSource === 'live' ? 'VERIFIED FEED' : 'UNAVAILABLE'}
              </span>
            </div>

            {data?.contributionsSource === 'live' && weeks.length > 0 ? (
              <div className="overflow-x-auto pb-2">
                <div className="inline-flex gap-1.5">
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1.5">
                      {week.map((day) => (
                        <div
                          key={day.date}
                          title={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatDateShort(day.date)}`}
                          className={`h-3 w-3 rounded-[3px] border transition-transform hover:scale-125 ${CONTRIBUTION_CELL_COLORS[day.level]}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>Last 26 weeks</span>
                  <div className="flex items-center gap-1">
                    <span>Less</span>
                    {([0, 1, 2, 3, 4] as const).map((lvl) => (
                      <span
                        key={lvl}
                        className={`h-2.5 w-2.5 rounded-[2px] border ${CONTRIBUTION_CELL_COLORS[lvl]}`}
                      />
                    ))}
                    <span>More</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#030303]/60 p-5">
                {/* Structural grid background clearly marked unavailable — never fake numbers */}
                <div aria-hidden="true" className="grid grid-cols-18 gap-1 opacity-30">
                  {Array.from({ length: 90 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="h-2.5 w-full rounded-[2px] border border-white/5 bg-white/[0.04]"
                    />
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-400">
                    Unauthenticated public calendar feed could not be loaded. Contribution counts are not fabricated.
                  </p>
                  <a
                    href={profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-cyan-300 hover:text-cyan-200"
                  >
                    Inspect on GitHub →
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Language Distribution (Recharts) */}
          <div className="panel-surface rounded-3xl p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h4 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Language Distribution
                </h4>
                <p className="text-xs text-[#94A3B8]">
                  Across public repositories
                </p>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                Primary Stack
              </span>
            </div>

            {data && data.languages.length > 0 ? (
              <div className="h-48 w-full">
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
                      width={86}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#CBD5E1', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                      contentStyle={{
                        backgroundColor: '#080B14',
                        borderColor: 'rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#F8FAFC',
                      }}
                      formatter={(value) => [`${value}% of tagged repos`, 'Share']}
                    />
                    <Bar dataKey="percentage" radius={[0, 6, 6, 0]} barSize={14}>
                      {data.languages.map((entry) => (
                        <Cell key={entry.language} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-44 items-center justify-center rounded-2xl border border-white/[0.06] bg-[#030303]/60 px-4 text-center text-xs text-slate-400">
                {loading
                  ? 'Analyzing repository languages...'
                  : 'Language tags will appear here as public repositories are populated.'}
              </div>
            )}
          </div>
        </div>

        {/* Latest Public Repositories */}
        {data && data.repos.length > 0 && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h4 className="font-display text-lg font-semibold text-[#F8FAFC]">
                Latest Public Repositories
              </h4>
              <span className="font-mono text-[11px] text-slate-400">
                Showing {Math.min(6, data.repos.length)} of {data.repos.length} fetched
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.repos.slice(0, 6).map((repo) => (
                <a
                  key={repo.id}
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="panel-surface-interactive group flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h5 className="font-display text-base font-semibold text-[#F8FAFC] transition-colors group-hover:text-cyan-300">
                        {repo.name}
                      </h5>
                      <ArrowUpRight
                        size={15}
                        className="shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-300"
                      />
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#94A3B8]">
                      {repo.description || 'Public repository under KeerthanYU.'}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3 text-[11px] text-slate-400">
                    <div className="flex items-center gap-3">
                      {repo.language && (
                        <span className="inline-flex items-center gap-1.5 font-mono text-slate-300">
                          <span className="h-2 w-2 rounded-full bg-cyan-400" />
                          {repo.language}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Star size={12} /> {repo.stargazersCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork size={12} /> {repo.forksCount}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">
                      {formatDateShort(repo.pushedAt)}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
};

const ExternalLinkIcon = () => <ArrowUpRight size={13} aria-hidden="true" />;
