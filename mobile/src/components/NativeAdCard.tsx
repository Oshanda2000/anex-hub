/**
 * NativeAdCard.tsx
 * Native ad placeholder inserted every 5 listings in the feed.
 *
 * When react-native-google-mobile-ads is installed, this renders
 * a NativeAd component. Until then it shows a styled placeholder
 * that won't break the app.
 *
 * Visual design: matches listing card proportions but clearly
 * "Sponsored" labeled. Does NOT block surrounding listings.
 */
import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { spacing, borderRadius, typography, shadows } from '../constants/theme';
import { AD_IDS } from '../services/ads.service';

// ── Try to import AdMob NativeAd ─────────────────────────────
let NativeAdView: any = null;
let NativeMediaView: any = null;

try {
  const admob = require('react-native-google-mobile-ads');
  NativeAdView   = admob.NativeAdView;
  NativeMediaView = admob.NativeMediaView;
} catch {
  // Not installed — use placeholder
}

export function NativeAdCard() {
  const { colors } = useTheme();
  const unitId = Platform.OS === 'ios' ? AD_IDS.ios.nativeAdvanced : AD_IDS.android.nativeAdvanced;

  // Real NativeAd when SDK is available
  if (NativeAdView) {
    return (
      <NativeAdView
        unitId={__DEV__ ? 'ca-app-pub-3940256099942544/2247696110' : unitId}
        style={[styles.card, { backgroundColor: colors.surface }]}
      >
        <View style={styles.sponsoredBadge}>
          <Ionicons name="megaphone-outline" size={11} color={colors.textMuted} />
          <Text style={[styles.sponsoredText, { color: colors.textMuted }]}>Sponsored</Text>
        </View>
        <View style={styles.adRow}>
          {NativeMediaView && (
            <NativeMediaView style={styles.adMedia} />
          )}
          <View style={styles.adContent}>
            <Text style={[styles.adHeadline, { color: colors.text }]} numberOfLines={2}>
              Ad Headline
            </Text>
            <Text style={[styles.adBody, { color: colors.textSecondary }]} numberOfLines={2}>
              Ad body text goes here
            </Text>
            <TouchableOpacity style={[styles.ctaButton, { backgroundColor: colors.primary }]}>
              <Text style={styles.ctaText}>Learn More</Text>
            </TouchableOpacity>
          </View>
        </View>
      </NativeAdView>
    );
  }

  // ── Placeholder when SDK is not installed ────────────────────
  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <View style={styles.sponsoredBadge}>
        <Ionicons name="megaphone-outline" size={11} color={colors.textMuted} />
        <Text style={[styles.sponsoredText, { color: colors.textMuted }]}>Sponsored</Text>
      </View>

      <View style={styles.adRow}>
        {/* Ad image placeholder */}
        <View style={[styles.adMediaPlaceholder, { backgroundColor: colors.surfaceAlt }]}>
          <Ionicons name="image-outline" size={32} color={colors.textLight} />
        </View>

        <View style={styles.adContent}>
          <Text style={[styles.adHeadline, { color: colors.text }]} numberOfLines={2}>
            Find Your Perfect Home Today
          </Text>
          <Text style={[styles.adBody, { color: colors.textSecondary }]} numberOfLines={2}>
            Discover great deals on property listings near you.
          </Text>
          <TouchableOpacity
            style={[styles.ctaButton, { backgroundColor: colors.primary }]}
            activeOpacity={0.8}
          >
            <Text style={styles.ctaText}>Learn More</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.xl,
    marginBottom: 16,
    padding: spacing.md,
    ...shadows.sm,
    overflow: 'hidden',
  },
  sponsoredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.sm,
  },
  sponsoredText: {
    ...typography.caption,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  adRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  adMedia: {
    width: 90,
    height: 90,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  adMediaPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adContent: {
    flex: 1,
    gap: 6,
  },
  adHeadline: {
    ...typography.h4,
    fontSize: 14,
  },
  adBody: {
    ...typography.bodySmall,
    lineHeight: 18,
  },
  ctaButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    marginTop: 4,
  },
  ctaText: {
    ...typography.caption,
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
});
