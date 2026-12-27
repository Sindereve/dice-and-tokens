import { isLoaded } from 'expo-font';
import { Text as NativeText, type TextProps } from 'react-native';
import { TYPOGRAPHY, useTheme } from '@/shared/theme';

type Props = TextProps & {
  variant?: keyof typeof TYPOGRAPHY;
  tone?: 'ink' | 'muted' | 'primary' | 'onPrimary' | 'success' | 'failure';
};

export function Text({ variant = 'body', tone = 'ink', style, ...props }: Props) {
  const { colors } = useTheme();
  const typography = TYPOGRAPHY[variant];
  const fontFamily = isLoaded(typography.fontFamily) ? typography.fontFamily : undefined;
  return <NativeText {...props} style={[typography, { color: colors[tone], fontFamily }, style]} />;
}
