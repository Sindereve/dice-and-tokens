import Heart from 'lucide-react-native/icons/heart';
import Monitor from 'lucide-react-native/icons/monitor';
import Moon from 'lucide-react-native/icons/moon';
import Sun from 'lucide-react-native/icons/sun';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Diagnostics } from '@/features/connection';
import { APP_VERSION, DIAGNOSTICS_ENABLED } from '@/shared/config';
import { t } from '@/shared/i18n';
import { OPACITY, SIZE, SPACE, useTheme, useThemeMode } from '@/shared/theme';
import { IconButton, Text } from '@/shared/ui';

const MODES = [
  ['light', Sun],
  ['system', Monitor],
  ['dark', Moon],
] as const;

function ThemePicker() {
  const { mode, setMode } = useThemeMode();
  return (
    <View style={styles.modes}>
      {MODES.map(([key, icon]) => (
        <IconButton
          key={key}
          icon={icon}
          label={t(`theme.${key}`)}
          selected={mode === key}
          onPress={() => setMode(key)}
        />
      ))}
    </View>
  );
}

export function HomeScreen() {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.paper }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.inner}>
          <View style={styles.brand}>
            <View
              style={styles.mark}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <View style={[styles.orb, styles.left, { backgroundColor: colors.peach }]} />
              <View style={[styles.orb, styles.right, { backgroundColor: colors.lilac }]} />
              <View style={styles.heart}>
                <Heart color={colors.mark} fill={colors.mark} size={SIZE.heart} />
              </View>
            </View>
            <Text variant="brand" accessibilityRole="header">
              {t('home.name')}
            </Text>
            <Text variant="lead" tone="muted" style={styles.center}>
              {t('home.subtitle')}
            </Text>
          </View>
          {DIAGNOSTICS_ENABLED && <Diagnostics />}
          <ThemePicker />
        </View>
      </ScrollView>
      <Text variant="caption" tone="muted" style={styles.version}>
        {t('home.version', { value: APP_VERSION })}
      </Text>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: SPACE.screen },
  inner: { width: '100%', maxWidth: SIZE.content, gap: SPACE.section },
  brand: { alignItems: 'center', gap: SPACE.small },
  modes: { flexDirection: 'row', gap: SPACE.small, justifyContent: 'center', flexWrap: 'wrap' },
  heart: { zIndex: 1 },
  mark: {
    width: SIZE.markWidth,
    height: SIZE.mark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  left: { left: 0 },
  right: { right: 0 },
  orb: {
    position: 'absolute',
    width: SIZE.mark,
    height: SIZE.mark,
    borderRadius: SIZE.mark / 2,
    opacity: OPACITY.overlap,
  },
  center: { textAlign: 'center' },
  version: { textAlign: 'center', padding: SPACE.medium },
});
