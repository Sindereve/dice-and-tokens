import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { OPACITY, RADIUS, SIZE, useTheme } from '@/shared/theme';

type Props = {
  icon: LucideIcon;
  label: string;
  selected?: boolean;
  onPress: () => void;
  disabled?: boolean;
};

export function IconButton({ icon: Icon, label, selected, onPress, disabled = false }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: selected ? colors.primary : colors.card },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Icon color={selected ? colors.onPrimary : colors.muted} size={SIZE.icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: SIZE.touch,
    height: SIZE.touch,
    borderRadius: RADIUS.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: OPACITY.pressed },
  disabled: { opacity: OPACITY.disabled },
});
