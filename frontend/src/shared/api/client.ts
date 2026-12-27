import { create } from 'axios';
import { apiUrl } from '@/shared/config';

export const client = create({ baseURL: apiUrl, timeout: 10_000 });
