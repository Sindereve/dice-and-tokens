import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AppState } from 'react-native';
import Home from '@/app';
import { AppProviders } from '@/providers';
import { client } from '@/shared/api';

jest.mock('@/shared/config', () => ({
  API_URL: 'http://test.local',
  APP_VERSION: '0.1.0',
  DIAGNOSTICS_ENABLED: true,
}));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

const health = { data: { status: 'ok', service: 'fami-backend' } };
const ready = { data: { status: 'ready' } };

function open() {
  return render(
    <AppProviders>
      <Home />
    </AppProviders>,
  );
}

afterEach(() => {
  jest.restoreAllMocks();
});

it('shows the initial screen while checking', async () => {
  jest.spyOn(client, 'get').mockImplementation(() => new Promise(() => {}));
  await open();
  expect(screen.getByText('fami')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Проверяем…' })).toBeDisabled();
});

it('checks the server before the database', async () => {
  const get = jest.spyOn(client, 'get').mockResolvedValueOnce(health).mockResolvedValueOnce(ready);
  await open();
  expect(await screen.findByText('Доступна')).toBeTruthy();
  expect(screen.getByLabelText('Сервер: Подключён')).toBeTruthy();
  expect(screen.getByLabelText('База данных: Доступна')).toBeTruthy();
  expect(get.mock.calls.map(([url]) => url)).toEqual(['/health', '/ready']);
});

it('skips the database check when offline', async () => {
  const get = jest.spyOn(client, 'get').mockRejectedValue(new Error('offline'));
  await open();
  expect(await screen.findByText('Недоступен')).toBeTruthy();
  expect(screen.getByText('Нет данных')).toBeTruthy();
  expect(get).toHaveBeenCalledTimes(1);
});

it('distinguishes database downtime from server downtime', async () => {
  jest
    .spyOn(client, 'get')
    .mockResolvedValueOnce(health)
    .mockRejectedValueOnce({ isAxiosError: true, response: { status: 503 } });
  await open();
  expect(await screen.findByText('Недоступна')).toBeTruthy();
  expect(screen.getByLabelText('Сервер: Подключён')).toBeTruthy();
  expect(screen.getByLabelText('База данных: Недоступна')).toBeTruthy();
});

it('retries manually after a failed check', async () => {
  jest
    .spyOn(client, 'get')
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce(health)
    .mockResolvedValueOnce(ready);
  await open();
  await screen.findByText('Недоступен');
  await fireEvent.press(screen.getByText('Проверить подключение'));
  expect(await screen.findByText('Доступна')).toBeTruthy();
});

it('checks again after the app returns to the foreground', async () => {
  const events = jest.spyOn(AppState, 'addEventListener');
  jest
    .spyOn(client, 'get')
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce(health)
    .mockResolvedValueOnce(ready);
  await open();
  await screen.findByText('Недоступен');
  const listeners = events.mock.calls.filter(([type]) => type === 'change').slice(-1);
  expect(listeners).toHaveLength(1);
  await act(async () => {
    for (const [, listener] of listeners) {
      listener('background');
      listener('active');
    }
  });
  expect(await screen.findByText('Доступна')).toBeTruthy();
});

it('rejects an unexpected service without probing its database', async () => {
  const get = jest
    .spyOn(client, 'get')
    .mockResolvedValueOnce({ data: { status: 'ok', service: 'other' } });
  await open();
  expect(await screen.findByText('Недоступен')).toBeTruthy();
  expect(screen.getByText('v0.1.0')).toBeTruthy();
  expect(get).toHaveBeenCalledTimes(1);
});

it('reports an unknown state for a malformed readiness response', async () => {
  jest.spyOn(client, 'get').mockResolvedValueOnce(health).mockResolvedValueOnce({ data: null });
  await open();
  expect(await screen.findByText('Подключён')).toBeTruthy();
  expect(screen.getByText('Нет данных')).toBeTruthy();
});

it('changes themes without resetting the connection query', async () => {
  const get = jest.spyOn(client, 'get').mockResolvedValueOnce(health).mockResolvedValueOnce(ready);
  await open();
  await screen.findByText('Доступна');
  for (const [name, color] of [
    ['Тёмная тема', '#FFF6ED'],
    ['Светлая тема', '#382942'],
  ]) {
    const button = screen.getByRole('button', { name });
    await fireEvent.press(button);
    expect(screen.getByRole('button', { name, selected: true })).toBeTruthy();
    expect(screen.getByText('fami')).toHaveStyle({ color });
  }
  await fireEvent.press(screen.getByRole('button', { name: 'Как на устройстве' }));
  expect(get).toHaveBeenCalledTimes(2);
});
