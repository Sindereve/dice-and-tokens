const internal = process.env.FAMI_INTERNAL === '1';
module.exports = {
  name: 'fami',
  slug: 'fami',
  scheme: 'fami',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  platforms: ['android', 'ios'],
  ios: {
    bundleIdentifier: 'app.fami.mobile',
    infoPlist: {
      NSLocalNetworkUsageDescription: 'Подключение к серверу fami в локальной сети.',
    },
  },
  android: { package: 'app.fami.mobile' },
  extra: { internal },
  plugins: [
    'expo-router',
    'expo-secure-store',
    ['expo-build-properties', { android: { usesCleartextTraffic: internal } }],
  ],
};
