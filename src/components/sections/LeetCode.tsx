import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  Code2,
  Flame,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import { SiLeetcode } from 'react-icons/si';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLeetCode } from '@/hooks/useLeetCode';
import { siteConfig } from '@/config/env';
import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { MagneticButton } from '@/components/ui/Button';

interface DifficultyRow {
  label: 'Easy' | 'Medium' | 'Hard';
  solved: number;
  total: number | null;
  color: string;
  trackBg: string;
}

export const LeetCode: React.FC = () => {
  const { data, loading, error, refresh } = useLeetCode();
  const profileUrl = `https://leetcode.com/u/${siteConfig.leetcodeUsername}/`;

  const difficultyRows: DifficultyRow[] = data
    ? [
        {
          label: 'Easy',
          solved: data.easySolved,
          total: data.totalEasy,
          color: '#10B981',
          trackBg: 'bg-emerald-500/15',
        },
        {
          label: 'Medium',
          solved: data.mediumSolved,
          total: data.totalMedium,
          color: '#06B6D4',
          trackBg: 'bg-cyan-500/15',
        },
        {
          label: 'Hard',
          solved: data.hardSolved,
          total: data.totalHard,
          color: '#8B5CF6',
          trackBg: 'bg-violet-500/15',
        },
      ]
    : [];

  const totalSolved = data?.totalSolved ?? 0;
  const maxReference = data?.totalQuestions && data.totalQuestions > 0 ? data.totalQuestions : Math.max(totalSolved, 1);
  const ringCircumference = 2 * Math.PI * 56;
  const ringRatio = data
    ? Math.min(1, data.totalQuestions ? totalSolved / maxReference : Math.min(0.85, totalSolved / 400))
    : 0;
  const strokeDashoffset = ringCircumference * (1 - ringRatio);

  return (
    <SectionWrapper id="competitive">
      <SectionHeading
        index="06"
        eyebrow="Competitive Programming & DSA"
        title="Algorithmic discipline and problem-solving telemetry."
        accentWord="problem-solving telemetry"
        description="Tracking data structures, algorithmic speed, and difficulty distribution on LeetCode using Java, C++ STL, and Python."
      />

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6 }}
        className="panel-surface relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10"
      >
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/10 text-amber-300">
              <SiLeetcode size={24} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                  @{siteConfig.leetcodeUsername}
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
                    ? 'FETCHING STATS...'
                    : error
                      ? 'STATS UNAVAILABLE'
                      : data?.fromCache
                        ? `CACHED (${data.sourceLabel})`
                        : `LIVE (${data?.sourceLabel})`}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Primary DSA Tooling: Java • C++ STL • Python
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={loading}
              aria-label="Refresh LeetCode stats"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs text-slate-300 transition hover:border-cyan-400/45 hover:text-white disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Sync</span>
            </button>

            <MagneticButton
              variant="primary"
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <SiLeetcode size={15} />
              <span>View My LeetCode Profile</span>
              <ArrowUpRight size={15} />
            </MagneticButton>
          </div>
        </div>

        {/* Loading State */}
        {loading && !data && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-56 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03] lg:col-span-4" />
            <div className="h-56 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03] lg:col-span-8" />
          </div>
        )}

        {/* Neutral Unavailable Fallback State (No fabricated statistics!) */}
        {error && !data && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#030303]/70 p-6 lg:col-span-7">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-300" />
                <div>
                  <h4 className="text-base font-semibold text-[#F8FAFC]">
                    Live LeetCode endpoint unavailable
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    Public LeetCode statistics proxies could not be reached ({error}). To maintain complete integrity, placeholder numbers are never displayed as personal stats.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void refresh()}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white transition hover:border-cyan-400/45"
                >
                  Retry Fetch
                </button>
                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                >
                  Open leetcode.com/u/{siteConfig.leetcodeUsername} <ArrowUpRight size={13} />
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#030303]/70 p-6 lg:col-span-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-400">
                  Verified Competitive Focus
                </p>
                <h4 className="mt-2 font-display text-lg font-semibold text-white">
                  Core Algorithmic Stack
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                  Focused on Java DSA patterns, C++ STL optimization, graphs, dynamic programming, and interview problem-solving speed.
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {['Java', 'C++ STL', 'Python', 'Graphs & DP', 'Sliding Window'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Live Telemetry Layout */}
        {data && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            {/* Animated SVG Circular Progress Ring */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#030303]/75 p-6 lg:col-span-4">
              <div className="relative flex h-40 w-40 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132">
                  <defs>
                    <linearGradient id="lcRingGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#06B6D4" />
                      <stop offset="50%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="66"
                    cy="66"
                    r="56"
                    fill="none"
                    stroke="rgba(255,255,255,0.07)"
                    strokeWidth="9"
                  />
                  <motion.circle
                    cx="66"
                    cy="66"
                    r="56"
                    fill="none"
                    stroke="url(#lcRingGrad)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    whileInView={{ strokeDashoffset }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                    Solved
                  </span>
                  <span className="font-display text-3xl font-bold text-[#F8FAFC]">
                    <AnimatedCounter value={data.totalSolved} />
                  </span>
                  {data.totalQuestions && (
                    <span className="font-mono text-[10px] text-slate-500">
                      / {data.totalQuestions}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 grid w-full grid-cols-2 gap-2.5 text-center">
                <div className="rounded-xl border border-white/[0.07] bg-[#080B14] px-3 py-2">
                  <span className="flex items-center justify-center gap-1 font-mono text-[10px] text-slate-400">
                    <Trophy size={11} className="text-amber-300" /> Rating
                  </span>
                  <p className="mt-1 font-display text-sm font-semibold text-white">
                    {data.contestRating !== null ? data.contestRating : 'Unavailable'}
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-[#080B14] px-3 py-2">
                  <span className="flex items-center justify-center gap-1 font-mono text-[10px] text-slate-400">
                    <Flame size={11} className="text-cyan-400" /> Streak
                  </span>
                  <p className="mt-1 font-display text-sm font-semibold text-white">
                    {data.streak !== null ? `${data.streak}d` : 'Unavailable'}
                  </p>
                </div>
              </div>
            </div>

            {/* Difficulty Bars + Recharts Distribution + Language Tags */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {difficultyRows.map((row) => {
                  const pct =
                    row.total && row.total > 0
                      ? Math.min(100, Math.round((row.solved / row.total) * 100))
                      : totalSolved > 0
                        ? Math.round((row.solved / totalSolved) * 100)
                        : 0;
                  return (
                    <div
                      key={row.label}
                      className="rounded-2xl border border-white/[0.08] bg-[#030303]/70 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-medium text-slate-300">
                          {row.label}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">{pct}%</span>
                      </div>
                      <p className="mt-2 font-display text-2xl font-semibold text-white">
                        <AnimatedCounter value={row.solved} />
                        {row.total && (
                          <span className="ml-1 font-mono text-xs font-normal text-slate-500">
                            /{row.total}
                          </span>
                        )}
                      </p>
                      <div className={`mt-3 h-1.5 w-full overflow-hidden rounded-full ${row.trackBg}`}>
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="rounded-2xl border border-white/[0.08] bg-[#030303]/70 p-4 md:col-span-7">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Difficulty Distribution
                  </p>
                  <div className="h-32 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={difficultyRows} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                        <XAxis
                          dataKey="label"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                          contentStyle={{
                            backgroundColor: '#080B14',
                            borderColor: 'rgba(255,255,255,0.12)',
                            borderRadius: '10px',
                            fontSize: '12px',
                            color: '#F8FAFC',
                          }}
                        />
                        <Bar dataKey="solved" radius={[6, 6, 0, 0]} barSize={32}>
                          {difficultyRows.map((entry) => (
                            <Cell key={entry.label} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#030303]/70 p-4 md:col-span-5">
                  <div>
                    <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-400">
                      <Code2 size={12} /> Primary Languages
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {data.primaryLanguages.map((lang) => (
                        <span
                          key={lang}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <Award size={13} className="text-violet-400" />
                      {data.ranking ? `Global Rank #${data.ranking.toLocaleString()}` : 'Rank N/A'}
                    </span>
                    {data.acceptanceRate !== null && (
                      <span className="font-mono text-cyan-300">
                        {data.acceptanceRate.toFixed(1)}% AC
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </SectionWrapper>
  );
};
