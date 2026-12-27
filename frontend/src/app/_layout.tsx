import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'react-native';
import { AppProviders } from '@/providers';
import { useTheme } from '@/shared/theme';

export default function Layout() {
  const { colors, dark } = useTheme();
  const [loaded, error] = useFonts({
    ManropeMedium: Manrope_500Medium,
    ManropeSemiBold: Manrope_600SemiBold,
    ManropeExtraBold: Manrope_800ExtraBold,
  });
  if (!loaded && !error) return null;
  return (
    <AppProviders>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}
      />
    </AppProviders>
  );
}
