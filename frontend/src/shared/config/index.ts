import Constants from 'expo-constants';

export const version = Constants.expoConfig?.version ?? '0.1.0';
export const diagnostics = __DEV__ || Constants.expoConfig?.extra?.internal === true;
export const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
