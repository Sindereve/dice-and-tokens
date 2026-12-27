import { Stack } from 'expo-router';
import { AppProviders } from '@/providers/AppProviders';

export default function Layout() {
  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false }} />
    </AppProviders>
  );
}
