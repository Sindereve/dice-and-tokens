import CheckCircle2 from 'lucide-react-native/icons/circle-check';
import CircleDashed from 'lucide-react-native/icons/circle-dashed';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import Database from 'lucide-react-native/icons/database';
import Server from 'lucide-react-native/icons/server';
import { StyleSheet, View } from 'react-native';
import { t } from '@/shared/i18n';
import { SIZE, SPACE, useTheme } from '@/shared/theme';
import { Button, Card, Divider, Text } from '@/shared/ui';
import { useConnection } from '../model/useConnection';

const ICONS = { server: Server, database: Database };

type Kind = keyof typeof ICONS;

function statusText(kind: Kind, checking: boolean, ok?: boolean) {
  if (checking) return t('connection.checking');
  if (ok === undefined) return t('connection.unknown');
  if (kind === 'server') return ok ? t('connection.online') : t('connection.offline');
  return ok ? t('connection.available') : t('connection.unavailable');
}

function Row({ kind, checking, ok }: { kind: Kind; checking: boolean; ok?: boolean }) {
  const { colors } = useTheme();
  const value = statusText(kind, checking, ok);
  const Icon = ICONS[kind];
  const Status = ok === undefined ? CircleDashed : ok ? CheckCircle2 : CircleAlert;
  const color = ok === undefined ? colors.muted : ok ? colors.success : colors.failure;
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={t('connection.status', { name: t(`connection.${kind}`), value })}
    >
      <Icon size={SIZE.icon} color={colors.primary} />
      <Text style={styles.label}>{t(`connection.${kind}`)}</Text>
      <Text variant="status" style={[styles.value, { color }]}>
        {value}
      </Text>
      <Status size={SIZE.icon} color={color} />
    </View>
  );
}

export function Diagnostics() {
  const { configured, isFetching, server, database, retry } = useConnection();
  if (!configured) return <Text>{t('connection.missingUrl')}</Text>;
  return (
    <View style={styles.section}>
      <Card accessibilityLiveRegion="polite">
        <Row kind="server" ok={server} checking={isFetching} />
        <Divider />
        <Row kind="database" ok={database} checking={isFetching} />
      </Card>
      <Button
        loading={isFetching}
        label={isFetching ? t('connection.pending') : t('connection.retry')}
        onPress={retry}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  section: { gap: SPACE.medium, width: '100%' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.small,
    paddingVertical: SPACE.medium,
  },
  label: { flex: 1 },
  value: { flexShrink: 1 },
});
