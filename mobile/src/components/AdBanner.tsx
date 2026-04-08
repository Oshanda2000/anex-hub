/**
 * AdBanner.tsx
 * Adaptive banner ad for the Home screen bottom bar.
 *
 * Falls back gracefully if react-native-google-mobile-ads is not installed.
 * To enable real ads:
 *   npx expo install react-native-google-mobile-ads
 *   Add plugin to app.json (see README)
 */
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { spacing, borderRadius, typography } from '../constants/theme';
import { AD_IDS } from '../services/ads.service';

// ── Try to import AdMob — graceful no-op if not installed ────
let BannerAd: any = null;
let BannerAdSize: any = null;
let TestIds: any = null;

try {
  const admob = require('react-native-google-mobile-ads');
  BannerAd    = admob.BannerAd;
  BannerAdSize = admob.BannerAdSize;
  TestIds     = admob.TestIds;
} catch {
  // Package not installed — will use placeholder UI
}

interface AdBannerProps {
  /** Use TEST ad IDs during development */
  testMode?: boolean;
}

export function AdBanner({ testMode = __DEV__ }: AdBannerProps) {
  const { colors } = useTheme();

  const unitId = Platform.OS === 'ios' ? AD_IDS.ios.banner : AD_IDS.android.banner;

  // Real AdMob banner
  if (BannerAd && BannerAdSize) {
    return (
      <View style={[styles.container, { backgroundColor: colors.surface }]}>
        <Text style={[styles.adLabel, { color: colors.textMuted }]}>Advertisement</Text>
        <BannerAd
          unitId={testMode && TestIds ? TestIds.ADAPTIVE_BANNER : unitId}
          size={BannerAdSize.ADAPTIVE_BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: false }}
          onAdFailedToLoad={(err: any) => console.warn('Banner ad failed:', err)}
        />
      </View>
    );
  }

  // Placeholder (no SDK installed)
  return (
    <View style={[styles.placeholder, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
      <Text style={[styles.placeholderText, { color: colors.textMuted }]}>📢 Advertisement</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  adLabel: {
    ...typography.caption,
    marginBottom: spacing.xxs,
  },
  placeholder: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderRadius: 0,
  },
  placeholderText: {
    ...typography.caption,
    letterSpacing: 0.5,
  },
});
