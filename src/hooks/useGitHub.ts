import { useCallback, useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/config/env';
import {
  clearGitHubCache,
  fetchGitHubDashboard,
  type GitHubDashboardData,
  type GitHubDashboardResult,
  type GitHubDataSource,
} from '@/services/githubService';

export interface UseGitHubState {
  data: GitHubDashboardData | null;
  source: GitHubDataSource | null;
  fetchedAt: number | null;
  lastUpdated: number | null;
  fallbackReason: string | null;
  loading: boolean;
  isRefreshing: boolean;
  refreshSucceeded: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useGitHub(): UseGitHubState {
  const [result, setResult] = useState<GitHubDashboardResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [refreshSucceeded, setRefreshSucceeded] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshingRef = useRef<boolean>(false);
  const latestResultRef = useRef<GitHubDashboardResult | null>(null);
  const successTimerRef = useRef<number | null>(null);

  useEffect(() => {
    latestResultRef.current = result;
  }, [result]);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchGitHubDashboard({ refresh: false });
        if (!active) return;
        setResult(res);
        setError(res.source === 'cached' ? res.fallbackReason ?? null : null);
      } catch (err) {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : 'Unable to reach GitHub API right now.';
        setError(message);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadInitial();

    return () => {
      active = false;
      if (successTimerRef.current !== null) {
        window.clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const refresh = useCallback(async () => {
    if (refreshingRef.current) return;

    refreshingRef.current = true;
    setIsRefreshing(true);
    setRefreshSucceeded(false);
    setError(null);

    if (successTimerRef.current !== null) {
      window.clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    }

    const previousResult = latestResultRef.current;

    try {
      // Step 1: Clear GitHub-only application cache before fresh fetch
      clearGitHubCache(siteConfig.githubUsername);

      // Steps 2 & 3: Bypass CDN/browser cache and fetch fresh GraphQL payload
      const freshResult = await fetchGitHubDashboard({ refresh: true });

      // Step 4: Replace React state immediately with validated live response
      setResult(freshResult);
      setError(null);
      setRefreshSucceeded(true);

      successTimerRef.current = window.setTimeout(() => {
        setRefreshSucceeded(false);
      }, 2800);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to refresh GitHub data.';
      setError(message);

      // Preserve previously displayed valid data marked honestly as CACHED FEED
      if (previousResult) {
        setResult({
          data: previousResult.data,
          source: 'cached',
          fetchedAt: previousResult.fetchedAt,
          lastUpdated: previousResult.lastUpdated,
          fallbackReason: message,
        });
      }
    } finally {
      // Step 5: Restore Refresh button state
      refreshingRef.current = false;
      setIsRefreshing(false);
    }
  }, []);

  return {
    data: result?.data ?? null,
    source: result?.source ?? null,
    fetchedAt: result?.fetchedAt ?? null,
    lastUpdated: result?.lastUpdated ?? null,
    fallbackReason: result?.fallbackReason ?? null,
    loading,
    isRefreshing,
    refreshSucceeded,
    error,
    refresh,
  };
}
