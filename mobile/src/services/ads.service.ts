/**
 * ads.service.ts
 * Central Ad Manager for ANEX HUB
 *
 * Strategy:
 * - Uses react-native-google-mobile-ads for AdMob
 * - AppLovin MAX mediation is handled via AppLovin SDK config in app.json
 * - Implements frequency capping for interstitials (1 per 3 min)
 * - Exports helpers consumed by components
 *
 * TEST IDs are used during development.
 * Replace AD_IDS with real IDs before production build.
 */

// ── Ad Unit IDs ──────────────────────────────────────────────
// Switch to real IDs in production via app.json extra or env vars
export const AD_IDS = {
  // Android
  android: {
    banner:        'ca-app-pub-3940256099942544/6300978111', // TEST
    interstitial:  'ca-app-pub-3940256099942544/1033173712', // TEST
    rewarded:      'ca-app-pub-3940256099942544/5224354917', // TEST
    nativeAdvanced:'ca-app-pub-3940256099942544/2247696110', // TEST
  },
  // iOS
  ios: {
    banner:        'ca-app-pub-3940256099942544/2934735716', // TEST
    interstitial:  'ca-app-pub-3940256099942544/4411468910', // TEST
    rewarded:      'ca-app-pub-3940256099942544/1712485313', // TEST
    nativeAdvanced:'ca-app-pub-3940256099942544/3986624511', // TEST
  },
};

// ── Frequency Cap State ──────────────────────────────────────
let lastInterstitialShownAt: number | null = null;
let listingViewCount = 0;

const INTERSTITIAL_COOLDOWN_MS   = 3 * 60 * 1000;  // 3 minutes
const INTERSTITIAL_LISTINGS_TRIGGER = 4;            // show after N listing views

/**
 * Track each listing view; returns true when an interstitial should fire.
 */
export function trackListingView(): boolean {
  listingViewCount += 1;

  const now = Date.now();
  const cooldownOk = !lastInterstitialShownAt || (now - lastInterstitialShownAt > INTERSTITIAL_COOLDOWN_MS);
  const countOk    = listingViewCount >= INTERSTITIAL_LISTINGS_TRIGGER;

  if (cooldownOk && countOk) {
    lastInterstitialShownAt = now;
    listingViewCount = 0;
    return true;
  }
  return false;
}

/**
 * Reset the view counter (e.g., on refresh).
 */
export function resetListingViewCount() {
  listingViewCount = 0;
}

/**
 * eCPM Floor definitions for AppLovin MAX mediation.
 * These are passed during MAX SDK initialization.
 */
export const ECPM_FLOORS = {
  banner:       0.3,
  native:       1.0,
  interstitial: 3.0,
  rewarded:     7.0,
};

/**
 * AppLovin MAX SDK Key
 * Replace with your real key from AppLovin dashboard.
 */
export const APPLOVIN_SDK_KEY =
  'YOUR_APPLOVIN_MAX_SDK_KEY'; // TODO: Replace before production
