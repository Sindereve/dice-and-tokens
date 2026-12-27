import { isAxiosError } from 'axios';
import { client } from '@/shared/api/client';

export type Connection = 'ready' | 'offline' | 'database' | 'unknown';

export async function checkConnection(signal: AbortSignal): Promise<Connection> {
  try {
    const health = await client.get<{ status: string; service: string }>('/health', { signal });
    if (health.data?.status !== 'ok' || health.data.service !== 'fami-backend') return 'offline';
  } catch (error) {
    if (signal.aborted) throw error;
    return 'offline';
  }
  try {
    const ready = await client.get<{ status: string }>('/ready', { signal });
    return ready.data?.status === 'ready' ? 'ready' : 'unknown';
  } catch (error) {
    if (signal.aborted) throw error;
    return isAxiosError(error) && error.response?.status === 503 ? 'database' : 'unknown';
  }
}
