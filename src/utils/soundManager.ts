/**
 * soundManager.ts — Natural cowrie acoustics, wooden SFX, haptics & Nepali ambient BGM.
 */
import { NativeModules, Platform, Vibration } from 'react-native';
import { useSettingsStore } from '../store/useSettingsStore';

const NativeAudio = Platform.OS === 'android' ? NativeModules.PasaAudio : null;

const CLACK_SOUNDS = [
  'cowrie_clack_1',
  'cowrie_clack_2',
  'cowrie_clack_3',
  'cowrie_clack_4',
  'cowrie_clack_5',
] as const;

let lastClackTime = 0;

function play(name: string, volume = 0.85, rate = 1.0) {
  if (!useSettingsStore.getState().soundEnabled) return;
  try {
    NativeAudio?.playSound?.(name, volume, rate);
  } catch {
    // Ignore
  }
}

function vibrate(pattern: number | number[]) {
  if (!useSettingsStore.getState().hapticsEnabled) return;
  try {
    Vibration.vibrate(pattern);
  } catch {
    // Ignore
  }
}

export const soundManager = {
  /** Sync looping Nepali Bansuri ambient BGM with current settings. */
  syncMusic() {
    const enabled = useSettingsStore.getState().musicEnabled;
    try {
      if (enabled) {
        NativeAudio?.startMusic?.(0.24);
      } else {
        NativeAudio?.stopMusic?.();
      }
    } catch {
      // Ignore
    }
  },

  /** Authentic cupped-hand porcelain cowrie rattle on fling launch. */
  playCowrieThrow() {
    play('cowrie_rattle', 0.88, 0.94 + Math.random() * 0.14);
    vibrate(14);
  },

  /** Dry aragonite porcelain clack on Cannon-es floor & shell-to-shell impacts. */
  playCowrieClack(impactSpeed: number) {
    const now = Date.now();
    if (now - lastClackTime < 22) return;
    lastClackTime = now;

    const vol = Math.max(0.22, Math.min(1.0, impactSpeed / 4.8));
    const sound = CLACK_SOUNDS[Math.floor(Math.random() * CLACK_SOUNDS.length)];
    const rate = 0.88 + Math.random() * 0.28;
    play(sound, vol, rate);

    if (impactSpeed > 2.4) {
      vibrate(7);
    }
  },

  /** Crisp wooden click when player touches a token to move. */
  playPawnSelect() {
    play('pawn_select', 0.72, 1.0);
    vibrate(10);
  },

  /** Organic wooden tap as a token hops onto each tile. */
  playPawnHop(stepIndex = 0) {
    const rate = 0.94 + (stepIndex % 4) * 0.04;
    play('pawn_hop', 0.76, rate);
  },

  /** Nepali madal thump + bronze shimmer on capture. */
  playCapture() {
    play('capture_hit', 0.95, 1.0);
    vibrate([0, 35, 30, 55]);
  },

  /** Temple-bell flourish for Pau (25), Chhakka (7), or Charkoni finish. */
  playSpecialChime() {
    play('special_chime', 0.9, 1.0);
    vibrate([0, 22, 30, 30]);
  },

  /** Celebratory chord fanfare on winning. */
  playVictory() {
    play('victory_fanfare', 1.0, 1.0);
    vibrate([0, 40, 40, 40, 50, 90]);
  },
};
