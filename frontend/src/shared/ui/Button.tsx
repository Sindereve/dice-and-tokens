import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, space, type } from '@/shared/theme';

export function Button({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { opacity: disabled || pressed ? 0.7 : 1 }]}
    >
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  button: {
    padding: space.medium,
    backgroundColor: colors.primary,
    borderRadius: 18,
    alignItems: 'center',
  },
  text: { fontSize: type.body, color: colors.card, fontWeight: '600', textAlign: 'center' },
});
