import Constants from 'expo-constants';

export const APP_VERSION = Constants.expoConfig?.version ?? '0.1.0';
export const DIAGNOSTICS_ENABLED = __DEV__ || Constants.expoConfig?.extra?.internal === true;
export const API_URL = process.env.EXPO_PUBLIC_API_URL?.trim();
