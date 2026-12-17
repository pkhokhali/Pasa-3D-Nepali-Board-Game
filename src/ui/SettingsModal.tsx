/**
 * SettingsModal.tsx — Game Settings modal accessible from Home Screen & In-Game HUD.
 */
import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useGameStore } from '../store/useGameStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { THEME } from '../constants/gameConfig';

export const SettingsModal: React.FC = () => {
  const showSettings = useGameStore((s) => s.showSettings);
  const setShowSettings = useGameStore((s) => s.setShowSettings);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const setCameraMode = useGameStore((s) => s.setCameraMode);

  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const musicEnabled = useSettingsStore((s) => s.musicEnabled);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const fastMode = useSettingsStore((s) => s.fastMode);
  const autoMoveSingle = useSettingsStore((s) => s.autoMoveSingle);

  const setSoundEnabled = useSettingsStore((s) => s.setSoundEnabled);
  const setMusicEnabled = useSettingsStore((s) => s.setMusicEnabled);
  const setHapticsEnabled = useSettingsStore((s) => s.setHapticsEnabled);
  const setFastMode = useSettingsStore((s) => s.setFastMode);
  const setAutoMoveSingle = useSettingsStore((s) => s.setAutoMoveSingle);

  return (
    <Modal
      visible={showSettings}
      transparent
      animationType="fade"
      onRequestClose={() => setShowSettings(false)}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>SETTINGS</Text>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Background Music</Text>
              <Text style={styles.rowSub}>Gentle Nepali Bansuri & Tanpura</Text>
            </View>
            <Switch
              value={musicEnabled}
              onValueChange={setMusicEnabled}
              trackColor={{ false: '#3A261B', true: THEME.goldDim }}
              thumbColor={musicEnabled ? THEME.goldBright : '#999'}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Sound Effects</Text>
              <Text style={styles.rowSub}>Natural cowrie clatter, hops & chimes</Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: '#3A261B', true: THEME.goldDim }}
              thumbColor={soundEnabled ? THEME.goldBright : '#999'}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Haptic Vibration</Text>
              <Text style={styles.rowSub}>Tactile bounce & capture feedback</Text>
            </View>
            <Switch
              value={hapticsEnabled}
              onValueChange={setHapticsEnabled}
              trackColor={{ false: '#3A261B', true: THEME.goldDim }}
              thumbColor={hapticsEnabled ? THEME.goldBright : '#999'}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Fast Animations</Text>
              <Text style={styles.rowSub}>Speed up token hops & AI turns</Text>
            </View>
            <Switch
              value={fastMode}
              onValueChange={setFastMode}
              trackColor={{ false: '#3A261B', true: THEME.goldDim }}
              thumbColor={fastMode ? THEME.goldBright : '#999'}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Auto-Move Single Token</Text>
              <Text style={styles.rowSub}>Off = always touch token yourself</Text>
            </View>
            <Switch
              value={autoMoveSingle}
              onValueChange={setAutoMoveSingle}
              trackColor={{ false: '#3A261B', true: THEME.goldDim }}
              thumbColor={autoMoveSingle ? THEME.goldBright : '#999'}
            />
          </View>

          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Camera Angle</Text>
              <Text style={styles.rowSub}>3D Isometric or 2D Top-Down</Text>
            </View>
            <View style={styles.camToggle}>
              <TouchableOpacity
                style={[
                  styles.camBtn,
                  cameraMode === 'ISOMETRIC' && styles.camBtnActive,
                ]}
                onPress={() => setCameraMode('ISOMETRIC')}
              >
                <Text
                  style={[
                    styles.camBtnText,
                    cameraMode === 'ISOMETRIC' && styles.camBtnTextActive,
                  ]}
                >
                  3D
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.camBtn,
                  cameraMode === 'TOP_DOWN' && styles.camBtnActive,
                ]}
                onPress={() => setCameraMode('TOP_DOWN')}
              >
                <Text
                  style={[
                    styles.camBtnText,
                    cameraMode === 'TOP_DOWN' && styles.camBtnTextActive,
                  ]}
                >
                  2D
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.closeBtn}
            onPress={() => setShowSettings(false)}
          >
            <Text style={styles.closeBtnText}>DONE</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    padding: 22,
  },
  card: {
    backgroundColor: THEME.bgSurface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: THEME.gold,
  },
  title: {
    color: THEME.goldBright,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2.5,
    textAlign: 'center',
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderSubtle,
  },
  rowText: {
    flex: 1,
    paddingRight: 12,
  },
  rowTitle: {
    color: THEME.ivory,
    fontSize: 14,
    fontWeight: '700',
  },
  rowSub: {
    color: THEME.ivoryMuted,
    fontSize: 11,
    marginTop: 2,
  },
  camToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 8,
    padding: 3,
    gap: 4,
  },
  camBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  camBtnActive: {
    backgroundColor: THEME.gold,
  },
  camBtnText: {
    color: THEME.ivoryMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  camBtnTextActive: {
    color: '#1E1108',
  },
  closeBtn: {
    marginTop: 16,
    backgroundColor: THEME.gold,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#1E1108',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },
});
