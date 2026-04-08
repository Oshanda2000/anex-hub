/**
 * useRewardedAd.ts
 * Hook for rewarded ads — used to reveal contact numbers.
 *
 * Usage:
 *   const { showRewardedAd, isLoading } = useRewardedAd();
 *   await showRewardedAd(() => setNumberRevealed(true));
 */
import { useEffect, useRef, useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { AD_IDS } from '../services/ads.service';


let RewardedAd: any  = null;
let RewardedAdEventType: any = null;
let AdEventType: any = null;

try {
  const admob         = require('react-native-google-mobile-ads');
  RewardedAd          = admob.RewardedAd;
  RewardedAdEventType = admob.RewardedAdEventType;
  AdEventType         = admob.AdEventType;
} catch {
  // Not installed
}

const UNIT_ID = Platform.OS === 'ios'
  ? AD_IDS.ios.rewarded
  : AD_IDS.android.rewarded;

const TEST_UNIT_ID = 'ca-app-pub-3940256099942544/5224354917';

export function useRewardedAd() {
  const adRef    = useRef<any>(null);
  const isReady  = useRef(false);
  const [isLoading, setIsLoading] = useState(false);

  const load = useCallback(() => {
    if (!RewardedAd) return;
    const unitId = __DEV__ ? TEST_UNIT_ID : UNIT_ID;
    const ad = RewardedAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly: false,
    });
    adRef.current = ad;
    isReady.current = false;

    const unsubLoaded = ad.addAdEventListener(
      RewardedAdEventType.LOADED ?? AdEventType?.LOADED,
      () => { isReady.current = true; setIsLoading(false); }
    );

    const unsubError = ad.addAdEventListener(
      AdEventType?.ERROR ?? 'error',
      () => { isReady.current = false; setIsLoading(false); }
    );

    setIsLoading(true);
    ad.load();

    return () => { unsubLoaded(); unsubError(); };
  }, []);

  useEffect(() => { load(); }, [load]);

  /**
   * Show the rewarded ad and call `onRewarded` if the user completes it.
   * Falls back to directly granting the reward when SDK is absent.
   */
  const showRewardedAd = useCallback((onRewarded: () => void): Promise<void> => {
    return new Promise((resolve) => {
      // No SDK — grant reward immediately (dev/fallback)
      if (!RewardedAd || !adRef.current) {
        onRewarded();
        resolve();
        return;
      }

      if (!isReady.current) {
        // Ad not ready — fall back to direct reward for UX
        onRewarded();
        resolve();
        return;
      }

      let earned = false;

      const unsubEarned = adRef.current.addAdEventListener(
        RewardedAdEventType?.EARNED_REWARD ?? 'rewarded',
        () => { earned = true; onRewarded(); }
      );

      const unsubClosed = adRef.current.addAdEventListener(
        RewardedAdEventType?.CLOSED ?? AdEventType?.CLOSED ?? 'closed',
        () => {
          unsubEarned();
          unsubClosed();
          // Reload for next time
          setTimeout(load, 500);
          resolve();
        }
      );

      try {
        adRef.current.show();
        isReady.current = false;
      } catch {
        unsubEarned();
        unsubClosed();
        onRewarded(); // Grant reward on error to not frustrate user
        resolve();
      }
    });
  }, [load]);

  return { showRewardedAd, isLoading };
}
