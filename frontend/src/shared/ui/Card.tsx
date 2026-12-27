import { StyleSheet, View, type ViewProps } from 'react-native';
import { RADIUS, SPACE, useTheme } from '@/shared/theme';

export function Card({ style, ...props }: ViewProps) {
  const { colors } = useTheme();
  return <View {...props} style={[styles.card, { backgroundColor: colors.card }, style]} />;
}

export function Divider({ testID }: Pick<ViewProps, 'testID'>) {
  const { colors } = useTheme();
  return <View testID={testID} style={[styles.line, { backgroundColor: colors.line }]} />;
}

const styles = StyleSheet.create({
  card: { borderRadius: RADIUS.card, paddingHorizontal: SPACE.medium },
  line: { height: StyleSheet.hairlineWidth },
});
