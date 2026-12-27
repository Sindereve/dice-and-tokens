import { useColorScheme } from 'react-native';
import { create } from 'zustand';

const LIGHT = {
  paper: '#FBF7F0',
  card: '#FFFFFF',
  ink: '#382942',
  muted: '#706475',
  primary: '#603C75',
  onPrimary: '#FFFFFF',
  soft: '#EFE6F6',
  peach: '#FFB497',
  rose: '#D75363',
  lilac: '#D7C4EF',
  mark: '#603C75',
  success: '#247358',
  failure: '#AE3C31',
  line: '#EFE8E4',
};

const DARK: typeof LIGHT = {
  ...LIGHT,
  paper: '#241E2E',
  card: '#342C40',
  ink: '#FFF6ED',
  muted: '#CABCCD',
  primary: '#D7BBEF',
  onPrimary: '#331F44',
  soft: '#473650',
  success: '#91DDBA',
  failure: '#FFA897',
  line: '#493F53',
};

export const PALETTES = { light: LIGHT, dark: DARK };
export type ThemeMode = keyof typeof PALETTES | 'system';
export const useThemeMode = create<{ mode: ThemeMode; setMode: (mode: ThemeMode) => void }>(
  (set) => ({ mode: 'system', setMode: (mode) => set({ mode }) }),
);

export function useTheme() {
  const system = useColorScheme();
  const mode = useThemeMode((state) => state.mode);
  const scheme = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
  return { colors: PALETTES[scheme], dark: scheme === 'dark' };
}

export const SPACE = { unit: 4, small: 8, medium: 16, screen: 20, large: 24, section: 40 };
export const RADIUS = { button: 16, card: 24, field: 16 };
export const SIZE = { touch: 48, icon: 20, content: 420, mark: 80, markWidth: 128, heart: 32 };
export const OPACITY = { pressed: 0.78, disabled: 0.55, overlap: 0.85 };
export const TYPOGRAPHY = {
  caption: { fontSize: 14, fontFamily: 'ManropeMedium' },
  status: { fontSize: 14, fontFamily: 'ManropeMedium' },
  body: { fontSize: 16, fontFamily: 'ManropeMedium' },
  button: { fontSize: 16, fontFamily: 'ManropeSemiBold' },
  lead: { fontSize: 19, fontFamily: 'ManropeMedium' },
  brand: { fontSize: 60, fontFamily: 'ManropeExtraBold', letterSpacing: -3 },
} as const;
