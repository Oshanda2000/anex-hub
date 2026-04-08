# ANEX HUB — Monetization & UI Upgrade Guide

## What Was Added

### 🎨 UI/UX Improvements

| Component | Changes |
|---|---|
| `HomeScreen` | Sticky header, featured carousel, category filter pills, native ads every 5 listings, infinite scroll |
| `ListingDetailModal` | Gradient gallery, facility icons with colors, rewarded "reveal contact", locked CTA buttons |
| `App.tsx` | 4-tab nav (Explore, Saved, Post, Alerts, Profile), AdBanner on Home only |
| `FeaturedCarousel` | Auto-scrolling carousel with gradient overlay, pagination dots |
| `CategoryFilter` | Colored icon pills: All, Annex, Boarding, Room, Apartment, House |
| `NativeAdCard` | Native ad in feed — real SDK when installed; placeholder fallback |
| `AdBanner` | Adaptive banner at bottom of Home screen |

---

### 💰 Ad Integration Summary

| Ad Type | Placement | Trigger |
|---|---|---|
| **Banner** | Home screen bottom | Always visible on Home tab |
| **Native** | Listing feed | Every 5 listing cards |
| **Interstitial** | Between listings | After 4 listing views, max 1 per 3 min |
| **Rewarded** | Contact reveal button | User taps "Watch Ad to Reveal Number" |

---

## Step 1 — Install react-native-google-mobile-ads

```bash
cd mobile
npx expo install react-native-google-mobile-ads
```

> Requires a **Development Build** (not Expo Go).
> Build with: `npx expo run:android` or `eas build --profile development`

---

## Step 2 — Replace Test Ad IDs with Production IDs

Edit `mobile/src/services/ads.service.ts`:

```typescript
export const AD_IDS = {
  android: {
    banner:        'ca-app-pub-XXXXXXXX/XXXXXXXXXX',
    interstitial:  'ca-app-pub-XXXXXXXX/XXXXXXXXXX',
    rewarded:      'ca-app-pub-XXXXXXXX/XXXXXXXXXX',
    nativeAdvanced:'ca-app-pub-XXXXXXXX/XXXXXXXXXX',
  },
  ios: {
    banner:        'ca-app-pub-XXXXXXXX/XXXXXXXXXX',
    interstitial:  'ca-app-pub-XXXXXXXX/XXXXXXXXXX',
    rewarded:      'ca-app-pub-XXXXXXXX/XXXXXXXXXX',
    nativeAdvanced:'ca-app-pub-XXXXXXXX/XXXXXXXXXX',
  },
};
```

Edit `mobile/app.json`:
- Replace `androidAppId` under the `react-native-google-mobile-ads` plugin
- Replace `iosAppId` under the same plugin

---

## Step 3 — AppLovin MAX Mediation

### Install SDK
```bash
npx expo install react-native-applovin-max
```

### Add to app.json plugins:
```json
["react-native-applovin-max", { "sdkKey": "YOUR_APPLOVIN_MAX_SDK_KEY" }]
```

### Update ads.service.ts:
```typescript
export const APPLOVIN_SDK_KEY = 'YOUR_REAL_MAX_SDK_KEY';
```

### Initialize in App.tsx:
```typescript
import AppLovinMAX from 'react-native-applovin-max';
import { APPLOVIN_SDK_KEY } from './src/services/ads.service';

useEffect(() => {
  AppLovinMAX.initialize(APPLOVIN_SDK_KEY)
    .then(() => console.log('AppLovin MAX ready'));
}, []);
```

### eCPM Floor Settings (AppLovin MAX Dashboard)

| Format | Floor |
|---|---|
| Banner | $0.30 |
| Native | $1.00 |
| Interstitial | $3.00 |
| Rewarded | $7.00 |

---

## Frequency Cap Settings

File: `mobile/src/services/ads.service.ts`

```typescript
const INTERSTITIAL_COOLDOWN_MS      = 3 * 60 * 1000; // 3 minutes
const INTERSTITIAL_LISTINGS_TRIGGER = 4;              // After N listing views
```

---

## Contact Reveal Flow

1. Listing opens → contact number is **hidden**
2. CTA buttons show "Reveal & Call" (locked with padlock icon)
3. User taps → rewarded ad plays
4. Ad completes → number revealed, buttons unlock to Call/WhatsApp
5. If ad fails/unavailable → reward granted anyway (never blocks users)

---

## New File Structure

```
mobile/src/
├── components/
│   ├── AdBanner.tsx          ← Adaptive banner (Home bottom)
│   ├── NativeAdCard.tsx      ← Native ad in feed (every 5)
│   ├── FeaturedCarousel.tsx  ← Auto-scroll featured slider
│   └── CategoryFilter.tsx    ← Property type filter pills
├── hooks/
│   ├── useInterstitialAd.ts  ← Interstitial + frequency cap
│   └── useRewardedAd.ts      ← Rewarded ad for contact reveal
└── services/
    └── ads.service.ts        ← AD IDs, eCPM floors, view counter
```

---

## Production Checklist

- [ ] Replace all test Ad Unit IDs (ads.service.ts)
- [ ] Replace AdMob App IDs in app.json
- [ ] Set AppLovin MAX SDK key
- [ ] Enable mediation in AdMob dashboard
- [ ] Build production APK/IPA via EAS
- [ ] Test rewarded ad on real device
- [ ] Enable GDPR consent flow if required
