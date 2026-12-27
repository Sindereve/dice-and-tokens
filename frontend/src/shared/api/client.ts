import { create } from 'axios';
import { API_URL } from '@/shared/config';

export const client = create({ baseURL: API_URL, timeout: 10_000 });
