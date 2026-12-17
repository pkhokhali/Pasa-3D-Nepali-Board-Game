/**
 * TurnIndicator.tsx — Compact Royal Nepali Top HUD Bar with Settings & Tutorial.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/useGameStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { THEME } from '../constants/gameConfig';

export const TurnIndicator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const players = useGameStore((s) => s.players);
  const pawnsPerPlayer = useGameStore((s) => s.pawnsPerPlayer);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const setShowTutorial = useGameStore((s) => s.setShowTutorial);
  const setShowSettings = useGameStore((s) => s.setShowSettings);
  const returnToMenu = useGameStore((s) => s.returnToMenu);

  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const musicEnabled = useSettingsStore((s) => s.musicEnabled);
  const setSoundEnabled = useSettingsStore((s) => s.setSoundEnabled);
  const setMusicEnabled = useSettingsStore((s) => s.setMusicEnabled);
  const isAudioOn = soundEnabled || musicEnabled;

  const toggleQuickAudio = () => {
    const next = !isAudioOn;
    setSoundEnabled(next);
    setMusicEnabled(next);
  };

  const activePlayers = players.filter((p) => p.isActive);
  const pipIndices = Array.from({ length: pawnsPerPlayer }, (_, i) => i);

  return (
    <View
      style={[styles.wrapper, { paddingTop: Math.max(insets.top + 4, 10) }]}
      pointerEvents="box-none"
    >
      <View style={styles.topRow}>
        <TouchableOpacity
          activeOpacity={0.75}
          style={styles.iconBtn}
          onPress={returnToMenu}
        >
          <Text style={styles.iconBtnText}>‹ Menu</Text>
        </TouchableOpacity>

        <Text style={styles.brandTitle}>पासा • PASA</Text>

        <View style={styles.rightActions}>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.iconBtn}
            onPress={toggleQuickAudio}
          >
            <Text style={styles.iconBtnText}>{isAudioOn ? '🔊' : '🔇'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.iconBtn}
            onPress={toggleCameraMode}
          >
            <Text style={styles.iconBtnText}>
              {cameraMode === 'ISOMETRIC' ? '2D' : '3D'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.iconBtn}
            onPress={() => setShowTutorial(true)}
          >
            <Text style={styles.iconBtnText}>?</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.iconBtn}
            onPress={() => setShowSettings(true)}
          >
            <Text style={styles.iconBtnText}>⚙</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.playersRow} pointerEvents="none">
        {activePlayers.map((player) => {
          const isTurn = player.id === currentPlayerIndex;
          const finishedCount = player.pawns.filter((p) => p.isFinished).length;

          return (
            <View
              key={player.id}
              style={[
                styles.playerChip,
                isTurn && {
                  borderColor: THEME.goldBright,
                  backgroundColor: 'rgba(48, 28, 16, 0.96)',
                },
              ]}
            >
              <View style={styles.chipHeader}>
                <View
                  style={[styles.crestDot, { backgroundColor: player.color }]}
                />
                <Text
                  style={[styles.chipName, isTurn && styles.chipNameActive]}
                  numberOfLines={1}
                >
                  {player.name}
                </Text>
              </View>

              <View style={styles.pipsRow}>
                {pipIndices.map((idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.pip,
                      idx < finishedCount
                        ? {
                            backgroundColor: THEME.goldBright,
                            borderColor: THEME.goldBright,
                          }
                        : { borderColor: player.color },
                    ]}
                  />
                ))}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 10,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandTitle: {
    color: THEME.goldBright,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  rightActions: {
    flexDirection: 'row',
    gap: 5,
  },
  iconBtn: {
    backgroundColor: THEME.bgCard,
    borderWidth: 1,
    borderColor: THEME.borderGold,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
  },
  iconBtnText: {
    color: THEME.ivory,
    fontSize: 12,
    fontWeight: '700',
  },
  playersRow: {
    flexDirection: 'row',
    gap: 5,
  },
  playerChip: {
    flex: 1,
    backgroundColor: THEME.bgCard,
    borderRadius: 9,
    paddingVertical: 5,
    paddingHorizontal: 7,
    borderWidth: 1.5,
    borderColor: THEME.borderSubtle,
  },
  chipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },
  crestDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chipName: {
    color: THEME.ivoryMuted,
    fontSize: 10,
    fontWeight: '600',
    flex: 1,
  },
  chipNameActive: {
    color: THEME.goldBright,
    fontWeight: '800',
  },
  pipsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  pip: {
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.2,
    backgroundColor: 'transparent',
  },
});
