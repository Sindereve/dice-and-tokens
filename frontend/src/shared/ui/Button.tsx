import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { OPACITY, RADIUS, SIZE, SPACE, useTheme } from '@/shared/theme';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
};

export function Button({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
}: Props) {
  const { colors } = useTheme();
  const blocked = disabled || loading;
  const primary = variant === 'primary';
  const tone = primary ? 'onPrimary' : 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: primary ? colors.primary : colors.soft },
        pressed && styles.pressed,
        disabled && !loading && styles.disabled,
      ]}
    >
      {loading && <ActivityIndicator color={colors[tone]} />}
      <Text variant="button" tone={tone} style={styles.text}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  disabled: { opacity: OPACITY.disabled },
  pressed: { opacity: OPACITY.pressed },
  button: {
    minHeight: SIZE.touch,
    minWidth: SIZE.touch,
    padding: SPACE.medium,
    borderRadius: RADIUS.button,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: SPACE.small,
  },
  text: { flexShrink: 1, textAlign: 'center' },
});
