/**
 * InterstitialAdManager.tsx
 * 
 * Singleton hook: call `useInterstitialAd()` in screens that need
 * interstitial ad support. It loads the ad once, shows it when
 * `showIfReady()` is called (with frequency cap), then reloads.
 *
 * Frequency cap: max 1 ad per 3 minutes (enforced via ads.service).
 *
 * Usage:
 *   const { showIfReady } = useInterstitialAd();
 *   // call showIfReady() when navigating between listing detail views
 */
import { useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';
import { AD_IDS } from '../services/ads.service';


type AdStatus = 'idle' | 'loading' | 'ready' | 'showing' | 'error';

// ── Try to import AdMob ──────────────────────────────────────
let InterstitialAd: any = null;
let AdEventType: any   = null;

try {
  const admob    = require('react-native-google-mobile-ads');
  InterstitialAd  = admob.InterstitialAd;
  AdEventType     = admob.AdEventType;
} catch {
  // Not installed
}

const UNIT_ID = Platform.OS === 'ios'
  ? AD_IDS.ios.interstitial
  : AD_IDS.android.interstitial;

const TEST_UNIT_ID = 'ca-app-pub-3940256099942544/1033173712';

export function useInterstitialAd() {
  const adRef   = useRef<any>(null);
  const status  = useRef<AdStatus>('idle');

  const load = useCallback(() => {
    if (!InterstitialAd) return;
    if (status.current === 'loading' || status.current === 'ready') return;

    const unitId = __DEV__ ? TEST_UNIT_ID : UNIT_ID;
    const ad = InterstitialAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly: false,
    });

    status.current = 'loading';
    adRef.current  = ad;

    const unsubLoaded = ad.addAdEventListener(AdEventType.LOADED, () => {
      status.current = 'ready';
    });

    const unsubClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      status.current = 'idle';
      unsubLoaded();
      unsubClosed();
      // Reload for next time
      setTimeout(load, 500);
    });

    const unsubError = ad.addAdEventListener(AdEventType.ERROR, () => {
      status.current = 'error';
      setTimeout(load, 30_000); // retry in 30s
    });

    ad.load();
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /** Show the ad if loaded; safe to call even when not ready. */
  const showIfReady = useCallback(() => {
    if (status.current !== 'ready' || !adRef.current) return false;
    try {
      adRef.current.show();
      status.current = 'showing';
      return true;
    } catch {
      return false;
    }
  }, []);

  return { showIfReady, isReady: () => status.current === 'ready' };
}
