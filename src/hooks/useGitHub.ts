import { useCallback, useEffect, useState } from 'react';
import { fetchGitHubDashboard, type GitHubDashboardData } from '@/services/githubService';

interface UseGitHubState {
  data: GitHubDashboardData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useGitHub(): UseGitHubState {
  const [data, setData] = useState<GitHubDashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchGitHubDashboard(force);
      setData(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach GitHub API right now.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const refresh = useCallback(async () => {
    await load(true);
  }, [load]);

  return { data, loading, error, refresh };
}
