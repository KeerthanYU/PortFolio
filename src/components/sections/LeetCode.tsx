import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowUpRight, RefreshCw } from 'lucide-react';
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
          color: '#B8B3AA',
        },
        {
          label: 'Medium',
          solved: data.mediumSolved,
          total: data.totalMedium,
          color: '#C5A46D',
        },
        {
          label: 'Hard',
          solved: data.hardSolved,
          total: data.totalHard,
          color: '#C66B38',
        },
      ]
    : [];

  const totalSolved = data?.totalSolved ?? 0;
  const maxReference =
    data?.totalQuestions && data.totalQuestions > 0
      ? data.totalQuestions
      : Math.max(totalSolved, 1);
  const ringCircumference = 2 * Math.PI * 56;
  const ringRatio = data
    ? Math.min(
        1,
        data.totalQuestions ? totalSolved / maxReference : Math.min(0.85, totalSolved / 400)
      )
    : 0;
  const strokeDashoffset = ringCircumference * (1 - ringRatio);

  return (
    <SectionWrapper id="competitive" atmosphere="black">
      <SectionHeading
        index="06"
        eyebrow="Competitive Programming"
        title="Algorithmic practice and problem-solving consistency."
        accentWord="problem-solving consistency"
        description="LeetCode progression focused on data structures, graph algorithms, dynamic programming, and clean Java, C++ STL, and Python implementations."
      />

      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-[rgba(245,241,232,0.12)] pb-6 md:flex-row md:items-center">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-[3px] border border-[rgba(245,241,232,0.16)] bg-[#111111] text-[#C5A46D]">
            <SiLeetcode size={20} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="font-display text-xl font-medium text-[#F5F1E8]">
                @{siteConfig.leetcodeUsername}
              </h3>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C5A46D]">
                {loading
                  ? 'Fetching'
                  : error && !data
                    ? 'Feed Unavailable'
                    : data?.isStaleFallback
                      ? 'Cached Fallback · Live Unavailable'
                      : data?.fromCache
                        ? `Cached · ${data.sourceLabel}`
                        : `Live · ${data?.sourceLabel}`}
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-[#77736C]">
              Primary Languages: Java · C++ STL · Python
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            aria-label="Refresh LeetCode stats"
            className="inline-flex items-center gap-1.5 rounded-[3px] border border-[rgba(245,241,232,0.18)] px-3.5 py-2 text-xs text-[#B8B3AA] transition-colors hover:border-[#C5A46D] hover:text-[#F5F1E8] disabled:opacity-45"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>

          <MagneticButton
            variant="primary"
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <SiLeetcode size={14} />
            <span>View My LeetCode Profile</span>
            <ArrowUpRight size={14} />
          </MagneticButton>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && !data && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-52 animate-pulse bg-[#111111] lg:col-span-4" />
          <div className="h-52 animate-pulse bg-[#111111] lg:col-span-8" />
        </div>
      )}

      {/* Neutral Unavailable Fallback (Zero fabricated statistics) */}
      {error && !data && (
        <div className="mt-8 grid grid-cols-1 divide-y divide-[rgba(245,241,232,0.12)] border border-[rgba(245,241,232,0.12)] bg-[#111111] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          <div className="p-6 lg:col-span-7">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#C66B38]" />
              <div>
                <h4 className="font-display text-base font-medium text-[#F5F1E8]">
                  Live LeetCode metrics temporarily unreachable
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B8B3AA]">
                  Public LeetCode endpoints returned an error ({error}). Placeholder numbers are intentionally omitted to keep all reported achievements authentic.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs">
              <button
                type="button"
                onClick={() => void refresh()}
                className="border border-[rgba(245,241,232,0.2)] px-4 py-2 text-[#F5F1E8] transition hover:border-[#C5A46D] hover:text-[#C5A46D]"
              >
                Retry Fetch
              </button>
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link-underline text-[#C5A46D]"
              >
                <span>Open leetcode.com/u/{siteConfig.leetcodeUsername}</span>
                <ArrowUpRight size={13} />
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 lg:col-span-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C5A46D]">
                Algorithmic Focus
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#B8B3AA]">
                Consistent practice across arrays, sliding window, trees, graphs, dynamic programming, and greedy optimization.
              </p>
            </div>
            <p className="mt-4 font-mono text-[11px] text-[#77736C]">
              Java · C++ STL · Python · DAA Patterns
            </p>
          </div>
        </div>
      )}

      {/* Stale Cache Fallback Notice (Clearly distinguished from live metrics) */}
      {data?.isStaleFallback && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-l-2 border-[#C66B38] bg-[#111111] px-4 py-3 text-xs text-[#B8B3AA]">
          <span>
            Displaying last verified snapshot from{' '}
            <span className="font-mono text-[#F5F1E8]">
              {new Date(data.fetchedAt).toLocaleString()}
            </span>{' '}
            ({data.fallbackReason || 'live API temporarily unavailable'}).
          </span>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className="font-mono text-[11px] text-[#C5A46D] underline underline-offset-4 hover:text-[#F5F1E8] disabled:opacity-50"
          >
            Retry Live Sync
          </button>
        </div>
      )}

      {/* Live Editorial Telemetry */}
      {data && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center"
        >
          {/* Minimal Circular Progress Ring */}
          <div className="flex flex-col items-center justify-center border border-[rgba(245,241,232,0.12)] bg-[#111111] p-7 lg:col-span-4">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132">
                <circle
                  cx="66"
                  cy="66"
                  r="56"
                  fill="none"
                  stroke="#1F1F1F"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="66"
                  cy="66"
                  r="56"
                  fill="none"
                  stroke="#C5A46D"
                  strokeWidth="6"
                  strokeLinecap="butt"
                  strokeDasharray={ringCircumference}
                  initial={{ strokeDashoffset: ringCircumference }}
                  whileInView={{ strokeDashoffset }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#77736C]">
                  Solved
                </span>
                <span className="font-display text-3xl font-medium text-[#F5F1E8]">
                  <AnimatedCounter value={data.totalSolved} />
                </span>
                {data.totalQuestions && (
                  <span className="font-mono text-[10px] text-[#77736C]">
                    / {data.totalQuestions}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-6 grid w-full grid-cols-2 divide-x divide-[rgba(245,241,232,0.12)] border-t border-[rgba(245,241,232,0.12)] pt-4 text-center">
              <div className="pr-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#77736C]">
                  Contest Rating
                </span>
                <p className="mt-1 font-display text-base font-medium text-[#F5F1E8]">
                  {data.contestRating !== null ? data.contestRating : 'N/A'}
                </p>
              </div>
              <div className="pl-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#77736C]">
                  Streak
                </span>
                <p className="mt-1 font-display text-base font-medium text-[#C5A46D]">
                  {data.streak !== null ? `${data.streak} days` : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Difficulty Breakdown + Chart */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-8">
            <div className="grid grid-cols-1 divide-y divide-[rgba(245,241,232,0.12)] border border-[rgba(245,241,232,0.12)] bg-[#111111] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {difficultyRows.map((row) => {
                const pct =
                  row.total && row.total > 0
                    ? Math.min(100, Math.round((row.solved / row.total) * 100))
                    : totalSolved > 0
                      ? Math.round((row.solved / totalSolved) * 100)
                      : 0;
                return (
                  <div key={row.label} className="p-5">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-[#B8B3AA]">{row.label}</span>
                      <span className="text-[#77736C]">{pct}%</span>
                    </div>
                    <p className="mt-2 font-display text-2xl font-medium text-[#F5F1E8]">
                      <AnimatedCounter value={row.solved} />
                      {row.total && (
                        <span className="ml-1 font-mono text-xs font-normal text-[#77736C]">
                          /{row.total}
                        </span>
                      )}
                    </p>
                    <div className="mt-3 h-1 w-full bg-[#1F1F1F]">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full"
                        style={{ backgroundColor: row.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="border border-[rgba(245,241,232,0.12)] bg-[#111111] p-5 md:col-span-7">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#77736C]">
                  Distribution by Difficulty
                </p>
                <div className="h-32 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={difficultyRows}
                      margin={{ top: 4, right: 8, left: -18, bottom: 0 }}
                    >
                      <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#B8B3AA', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#77736C', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(245,241,232,0.03)' }}
                        contentStyle={{
                          backgroundColor: '#080808',
                          borderColor: 'rgba(245,241,232,0.16)',
                          borderRadius: '2px',
                          fontSize: '12px',
                          color: '#F5F1E8',
                        }}
                      />
                      <Bar dataKey="solved" radius={[2, 2, 0, 0]} barSize={28}>
                        {difficultyRows.map((entry) => (
                          <Cell key={entry.label} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="flex flex-col justify-between border border-[rgba(245,241,232,0.12)] bg-[#111111] p-5 md:col-span-5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C5A46D]">
                    Language Tooling
                  </p>
                  <p className="mt-2 font-display text-base font-medium text-[#F5F1E8]">
                    {data.primaryLanguages.join(' · ')}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#77736C]">
                    Focused on clean asymptotic bounds, readable implementations, and edge-case discipline.
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[rgba(245,241,232,0.1)] pt-3 font-mono text-[11px]">
                  <span className="text-[#B8B3AA]">
                    {data.ranking ? `Rank #${data.ranking.toLocaleString()}` : 'Rank N/A'}
                  </span>
                  {data.acceptanceRate !== null && (
                    <span className="text-[#C5A46D]">
                      {data.acceptanceRate.toFixed(1)}% AC
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </SectionWrapper>
  );
};
