/**
 * TurnIndicator.tsx — Compact Royal Nepali Heritage Top HUD Bar.
 *
 * Shows all active players with their color crest, finished-goti pips,
 * active turn glow, plus quick-access Camera Toggle, Rules, and Menu buttons.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/useGameStore';
import { THEME } from '../constants/gameConfig';

export const TurnIndicator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const setShowRules = useGameStore((s) => s.setShowRules);
  const returnToMenu = useGameStore((s) => s.returnToMenu);

  const activePlayers = players.filter((p) => p.isActive);

  return (
    <View
      style={[styles.wrapper, { paddingTop: Math.max(insets.top + 6, 14) }]}
      pointerEvents="box-none"
    >
      {/* ── Top Utility Strip ── */}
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
            onPress={toggleCameraMode}
          >
            <Text style={styles.iconBtnText}>
              {cameraMode === 'ISOMETRIC' ? '2D' : '3D'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.iconBtn}
            onPress={() => setShowRules(true)}
          >
            <Text style={styles.iconBtnText}>?</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Compact Player Scorecards ── */}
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

              {/* 4 Goti progress pips */}
              <View style={styles.pipsRow}>
                {[0, 1, 2, 3].map((idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.pip,
                      idx < finishedCount
                        ? { backgroundColor: THEME.goldBright, borderColor: THEME.goldBright }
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
    paddingHorizontal: 12,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandTitle: {
    color: THEME.goldBright,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 2,
  },
  rightActions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    backgroundColor: THEME.bgCard,
    borderWidth: 1,
    borderColor: THEME.borderGold,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
  },
  iconBtnText: {
    color: THEME.ivory,
    fontSize: 12,
    fontWeight: '700',
  },
  playersRow: {
    flexDirection: 'row',
    gap: 6,
  },
  playerChip: {
    flex: 1,
    backgroundColor: THEME.bgCard,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1.5,
    borderColor: THEME.borderSubtle,
  },
  chipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  crestDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  chipName: {
    color: THEME.ivoryMuted,
    fontSize: 11,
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
