/**
 * App.tsx — Entry point for Pasa 3D with animated Royal Nepali Splash Screen
 * and policy-compliant bottom AdMob Anchored Adaptive Banner.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { GameScreen } from './src/components/GameScreen';
import { MainMenu } from './src/ui/MainMenu';
import { AdBanner } from './src/ui/AdBanner';
import { useGameStore } from './src/store/useGameStore';
import { useSettingsStore } from './src/store/useSettingsStore';
import { soundManager } from './src/utils/soundManager';
import { THEME } from './src/constants/gameConfig';

const splashImage = require('./assets/splash.png');

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const loaded = useSettingsStore((s) => s.loaded);
  const musicEnabled = useSettingsStore((s) => s.musicEnabled);
  const [showSplash, setShowSplash] = useState(true);
  const splashOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Sync Nepali ambient BGM whenever settings finish loading or musicEnabled toggles
  useEffect(() => {
    if (loaded) {
      soundManager.syncMusic();
    }
  }, [loaded, musicEnabled]);

  useEffect(() => {
    const holdTimer = setTimeout(() => {
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }).start(() => {
        setShowSplash(false);
      });
    }, 1400);

    return () => clearTimeout(holdTimer);
  }, [splashOpacity]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={THEME.bgDeep} />

        {/* Dedicated flex column: main content above, non-overlapping AdBanner below */}
        <View style={styles.contentArea}>
          {screen === 'MENU' ? <MainMenu /> : <GameScreen />}
        </View>

        {/* AdMob policy: never display ads on the splash screen */}
        {!showSplash && <AdBanner />}

        {showSplash && (
          <Animated.View
            style={[styles.splashOverlay, { opacity: splashOpacity }]}
            pointerEvents="none"
          >
            <Image
              source={splashImage}
              style={styles.splashImage}
              resizeMode="cover"
            />
          </Animated.View>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bgDeep,
  },
  contentArea: {
    flex: 1,
  },
  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: THEME.bgDeep,
    zIndex: 999,
  },
  splashImage: {
    width: '100%',
    height: '100%',
  },
});
