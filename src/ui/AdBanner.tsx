/**
 * AdBanner.tsx — Policy-compliant Anchored Adaptive Banner Ad component.
 *
 * Compliance highlights:
 *   - Uses Google's official test Banner Ad Unit ID in __DEV__ mode and the
 *     production Ad Unit ID in release builds.
 *   - Occupies a dedicated, non-overlapping bottom container with a clear
 *     visual separator from all interactive game buttons.
 */
import React from 'react';
import {
  Platform,
  StyleSheet,
  View,
  ViewProps,
  requireNativeComponent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { THEME } from '../constants/gameConfig';

const PROD_BANNER_AD_UNIT_ID = 'ca-app-pub-5729640735270473/2606393014';
const TEST_BANNER_AD_UNIT_ID = 'ca-app-pub-3940256099942544/6300978111';

interface NativeAdBannerProps extends ViewProps {
  adUnitId: string;
}

const NativeAdMobBanner =
  Platform.OS === 'android'
    ? requireNativeComponent<NativeAdBannerProps>('AdMobBannerView')
    : null;

export const AdBanner: React.FC = () => {
  const insets = useSafeAreaInsets();

  if (Platform.OS !== 'android' || !NativeAdMobBanner) {
    return null;
  }

  const adUnitId = __DEV__ ? TEST_BANNER_AD_UNIT_ID : PROD_BANNER_AD_UNIT_ID;

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 4) },
      ]}
    >
      <NativeAdMobBanner adUnitId={adUnitId} style={styles.banner} />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    backgroundColor: THEME.bgDeep,
    borderTopWidth: 1,
    borderTopColor: 'rgba(230, 184, 76, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  banner: {
    width: '100%',
    height: 60,
  },
});
