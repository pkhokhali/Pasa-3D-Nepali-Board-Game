/**
 * useSettingsStore.ts — Persisted user preferences (stored via expo-file-system).
 */
import { create } from 'zustand';
import * as FileSystem from 'expo-file-system';

const SETTINGS_FILE = `${FileSystem.documentDirectory ?? ''}pasa_settings_v2.json`;

export interface SettingsState {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  fastMode: boolean;
  autoMoveSingle: boolean;
  hasSeenTutorial: boolean;
  loaded: boolean;

  loadSettings: () => Promise<void>;
  setSoundEnabled: (v: boolean) => void;
  setMusicEnabled: (v: boolean) => void;
  setHapticsEnabled: (v: boolean) => void;
  setFastMode: (v: boolean) => void;
  setAutoMoveSingle: (v: boolean) => void;
  markTutorialSeen: () => void;
}

async function persistSettings(state: SettingsState) {
  if (!FileSystem.documentDirectory) return;
  try {
    const payload = JSON.stringify({
      soundEnabled: state.soundEnabled,
      musicEnabled: state.musicEnabled,
      hapticsEnabled: state.hapticsEnabled,
      fastMode: state.fastMode,
      autoMoveSingle: state.autoMoveSingle,
      hasSeenTutorial: state.hasSeenTutorial,
    });
    await FileSystem.writeAsStringAsync(SETTINGS_FILE, payload);
  } catch {
    // Non-critical
  }
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  fastMode: false,
  autoMoveSingle: false,
  hasSeenTutorial: false,
  loaded: false,

  loadSettings: async () => {
    if (get().loaded || !FileSystem.documentDirectory) return;
    try {
      const info = await FileSystem.getInfoAsync(SETTINGS_FILE);
      if (info.exists) {
        const raw = await FileSystem.readAsStringAsync(SETTINGS_FILE);
        const parsed = JSON.parse(raw);
        set({
          soundEnabled: parsed.soundEnabled ?? true,
          musicEnabled: parsed.musicEnabled ?? true,
          hapticsEnabled: parsed.hapticsEnabled ?? true,
          fastMode: parsed.fastMode ?? false,
          autoMoveSingle: parsed.autoMoveSingle ?? false,
          hasSeenTutorial: parsed.hasSeenTutorial ?? false,
          loaded: true,
        });
        return;
      }
    } catch {
      // Fallback to defaults
    }
    set({ loaded: true });
  },

  setSoundEnabled: (soundEnabled) => {
    set({ soundEnabled });
    persistSettings(get());
  },

  setMusicEnabled: (musicEnabled) => {
    set({ musicEnabled });
    persistSettings(get());
  },

  setHapticsEnabled: (hapticsEnabled) => {
    set({ hapticsEnabled });
    persistSettings(get());
  },

  setFastMode: (fastMode) => {
    set({ fastMode });
    persistSettings(get());
  },

  setAutoMoveSingle: (autoMoveSingle) => {
    set({ autoMoveSingle });
    persistSettings(get());
  },

  markTutorialSeen: () => {
    set({ hasSeenTutorial: true });
    persistSettings(get());
  },
}));
