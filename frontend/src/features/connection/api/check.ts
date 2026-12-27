import { isAxiosError } from 'axios';
import { z } from 'zod';
import { client } from '@/shared/api';

const healthSchema = z.object({ status: z.literal('ok'), service: z.literal('fami-backend') });
const readySchema = z.object({ status: z.literal('ready') });

export type Connection = 'ready' | 'offline' | 'database' | 'unknown';

export async function checkConnection(signal: AbortSignal): Promise<Connection> {
  try {
    const health = await client.get<unknown>('/health', { signal });
    if (!healthSchema.safeParse(health.data).success) return 'offline';
  } catch (error) {
    if (signal.aborted) throw error;
    return 'offline';
  }
  try {
    const ready = await client.get<unknown>('/ready', { signal });
    return readySchema.safeParse(ready.data).success ? 'ready' : 'unknown';
  } catch (error) {
    if (signal.aborted) throw error;
    return isAxiosError(error) && error.response?.status === 503 ? 'database' : 'unknown';
  }
}
