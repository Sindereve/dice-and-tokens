import { fireEvent, render, screen } from '@testing-library/react-native';
import { useColorScheme } from 'react-native';
import { PALETTES, SIZE, useThemeMode } from '@/shared/theme';
import { Button, Card, Divider, Text } from '@/shared/ui';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(() => 'light'),
  useColorScheme: jest.fn(() => 'light'),
}));

afterEach(() => {
  useThemeMode.setState({ mode: 'system' });
});

it.each(['light', 'dark'] as const)('follows the %s system palette', async (scheme) => {
  jest.mocked(useColorScheme).mockReturnValue(scheme);
  const colors = PALETTES[scheme];
  await render(
    <Card testID="card">
      <Text>Title</Text>
      <Divider testID="line" />
      <Text tone="muted">Details</Text>
    </Card>,
  );
  expect(screen.getByTestId('card')).toHaveStyle({ backgroundColor: colors.card });
  expect(screen.getByTestId('line')).toHaveStyle({ backgroundColor: colors.line });
  expect(screen.getByText('Title')).toHaveStyle({ color: colors.ink });
  expect(screen.getByText('Details')).toHaveStyle({ color: colors.muted });
});

it('distinguishes loading from disabled and allows retry once active', async () => {
  const onPress = jest.fn();
  const props = { label: 'Retry', onPress };
  const { rerender } = await render(<Button {...props} loading />);
  const button = () => screen.getByRole('button', { name: 'Retry' });
  expect(screen.getByRole('button', { name: 'Retry', busy: true })).toBeDisabled();
  await fireEvent.press(button());
  await rerender(<Button {...props} disabled />);
  expect(button()).toBeDisabled();
  await fireEvent.press(button());
  expect(onPress).not.toHaveBeenCalled();
  await rerender(<Button {...props} variant="secondary" />);
  expect(button()).toHaveStyle({ minHeight: SIZE.touch, minWidth: SIZE.touch });
  await fireEvent.press(button());
  expect(onPress).toHaveBeenCalledTimes(1);
});
