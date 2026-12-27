import { useQuery } from '@tanstack/react-query';
import CheckCircle2 from 'lucide-react-native/icons/circle-check';
import CircleDashed from 'lucide-react-native/icons/circle-dashed';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import Database from 'lucide-react-native/icons/database';
import Server from 'lucide-react-native/icons/server';
import { useEffect } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { apiUrl } from '@/shared/config';
import { colors, space, type } from '@/shared/theme';
import { Button } from '@/shared/ui/Button';
import { checkConnection } from './check';

function Row({ title, value, ok }: { title: string; value: string; ok?: boolean }) {
  const Icon = title === 'Сервер' ? Server : Database;
  const Status = ok === undefined ? CircleDashed : ok ? CheckCircle2 : CircleAlert;
  const color = ok === undefined ? colors.muted : ok ? colors.success : colors.failure;
  return (
    <View style={styles.row}>
      <Icon size={20} color={colors.primary} />
      <Text style={styles.label}>{title}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Status size={18} color={color} />
    </View>
  );
}

export function Diagnostics() {
  const configured = !!apiUrl && /^https?:\/\/[^/\s]+\/?$/.test(apiUrl);
  const { data, isFetching, refetch } = useQuery({
    queryKey: ['connection', apiUrl],
    enabled: configured,
    queryFn: ({ signal }) => checkConnection(signal),
    retry: false,
    gcTime: 0,
  });
  useEffect(() => {
    if (!configured) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refetch();
    });
    return () => subscription.remove();
  }, [configured, refetch]);
  if (!configured)
    return <Text style={styles.label}>Укажите адрес сервера в EXPO_PUBLIC_API_URL</Text>;
  const server = isFetching ? undefined : data !== 'offline';
  const db = isFetching || data === 'unknown' || !server ? undefined : data === 'ready';
  return (
    <View style={styles.section}>
      <View style={styles.card} accessibilityLiveRegion="polite">
        <Row
          title="Сервер"
          ok={server}
          value={isFetching ? 'Проверка…' : server ? 'Подключён' : 'Недоступен'}
        />
        <View style={styles.line} />
        <Row
          title="База данных"
          ok={db}
          value={
            isFetching
              ? 'Проверка…'
              : db === undefined
                ? 'Нет данных'
                : db
                  ? 'Доступна'
                  : 'Недоступна'
          }
        />
      </View>
      <Button
        disabled={isFetching}
        label={isFetching ? 'Проверяем…' : 'Проверить подключение'}
        onPress={() => void refetch()}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  section: { gap: space.medium, width: '100%' },
  card: { backgroundColor: colors.card, borderRadius: 22, paddingHorizontal: space.medium },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.small,
    paddingVertical: space.medium,
  },
  label: { fontSize: type.body, color: colors.ink, flex: 1 },
  value: { fontSize: type.caption, fontWeight: '500', flexShrink: 1 },
  line: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
});
