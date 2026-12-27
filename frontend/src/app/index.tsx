import Heart from 'lucide-react-native/icons/heart';
import { View, Text, ScrollView, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Diagnostics } from '@/features/connection/Diagnostics';
import { diagnostics, version } from '@/shared/config';
import { colors, space, type } from '@/shared/theme';

export default function Home() {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.inner}>
          <View style={styles.brand}>
            <View style={styles.mark}>
              <View style={[styles.orb, { backgroundColor: colors.peach, left: 0 }]} />
              <View style={[styles.orb, { backgroundColor: colors.lilac, right: 0 }]} />
              <Heart color={colors.primary} fill={colors.primary} size={33} />
            </View>
            <Text style={styles.title} accessibilityRole="header">
              fami
            </Text>
            <Text style={styles.subtitle}>Пространство для двоих</Text>
          </View>
          {diagnostics && <Diagnostics />}
        </View>
      </ScrollView>
      <Text style={styles.version}>v{version}</Text>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: space.large },
  inner: { width: '100%', maxWidth: 420, gap: space.section },
  brand: { alignItems: 'center', gap: space.small },
  mark: { width: 128, height: 80, alignItems: 'center', justifyContent: 'center' },
  orb: { position: 'absolute', width: 80, height: 80, borderRadius: 40, opacity: 0.85 },
  title: { fontSize: type.brand, fontWeight: '800', letterSpacing: -3, color: colors.ink },
  subtitle: { fontSize: type.lead, color: colors.muted, textAlign: 'center' },
  version: {
    color: colors.muted,
    textAlign: 'center',
    fontSize: type.caption,
    padding: space.medium,
  },
});
