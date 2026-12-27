import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { API_URL } from '@/shared/config';
import { checkConnection } from '../api/check';

export function useConnection() {
  const configured = !!API_URL && /^https?:\/\/[^/\s]+\/?$/.test(API_URL);
  const { data, isFetching, refetch } = useQuery({
    queryKey: ['connection', API_URL],
    enabled: configured,
    queryFn: ({ signal }) => checkConnection(signal),
    retry: false,
    gcTime: 0,
  });
  useEffect(() => {
    if (!configured) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refetch();
    });
    return () => subscription.remove();
  }, [configured, refetch]);
  const server = isFetching || !data ? undefined : data !== 'offline';
  const database = !server || data === 'unknown' ? undefined : data === 'ready';
  return { configured, isFetching, server, database, retry: () => void refetch() };
}
