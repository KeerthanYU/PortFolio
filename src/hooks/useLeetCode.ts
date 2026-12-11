import { useCallback, useEffect, useState } from 'react';
import { fetchLeetCodeStats, type LeetCodeStatsData } from '@/services/leetcodeService';

interface UseLeetCodeState {
  data: LeetCodeStatsData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useLeetCode(): UseLeetCodeState {
  const [data, setData] = useState<LeetCodeStatsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchLeetCodeStats(force);
      setData(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to fetch live LeetCode stats right now.';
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
