import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AppState } from 'react-native';
import Home from '@/app';
import { AppProviders } from '@/providers/AppProviders';
import { client } from '@/shared/api/client';

jest.mock('@/shared/config', () => ({
  apiUrl: 'http://test.local',
  version: '0.1.0',
  diagnostics: true,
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
  expect(screen.getByText('Проверяем…')).toBeTruthy();
});

it('checks the server before the database', async () => {
  const get = jest.spyOn(client, 'get').mockResolvedValueOnce(health).mockResolvedValueOnce(ready);
  await open();
  expect(await screen.findByText('Доступна')).toBeTruthy();
  expect(screen.getByText('Подключён')).toBeTruthy();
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
  expect(screen.getByText('Подключён')).toBeTruthy();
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
