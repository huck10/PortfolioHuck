import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchPortfolioData,
  getFallbackPortfolioBundle,
  PortfolioBundle,
} from '../lib/portfolioService';
import { isSupabaseConfigured } from '../lib/supabase';

interface PortfolioContextValue {
  data: PortfolioBundle;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  isConfigured: boolean;
  refresh: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioBundle>(() => getFallbackPortfolioBundle());
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (!isSupabaseConfigured) {
      setData(getFallbackPortfolioBundle());
      setLoading(false);
      setRefreshing(false);
      setError(null);
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const bundle = await fetchPortfolioData({ forceRefresh: isRefresh });
      setData(bundle);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load portfolio data from Supabase.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const refresh = useCallback(async () => {
    await load(true);
  }, [load]);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        refreshing,
        error,
        isConfigured: isSupabaseConfigured,
        refresh,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside a PortfolioProvider.');
  }
  return ctx;
}
