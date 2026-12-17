/**
 * VictoryModal.tsx — Royal Gold celebration screen with match highlights.
 */
import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useGameStore } from '../store/useGameStore';
import { useThrowStore } from '../components/ShellController';
import { THEME } from '../constants/gameConfig';

export const VictoryModal: React.FC = () => {
  const winner = useGameStore((s) => s.winner);
  const players = useGameStore((s) => s.players);
  const turnNumber = useGameStore((s) => s.turnNumber);
  const stats = useGameStore((s) => s.stats);
  const resetGame = useGameStore((s) => s.resetGame);
  const returnToMenu = useGameStore((s) => s.returnToMenu);
  const resetThrowStore = useThrowStore((s) => s.resetThrowStore);

  if (winner === null) return null;
  const winningPlayer = players[winner];
  if (!winningPlayer) return null;

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.crown}>♛</Text>
          <Text style={styles.nepaliWin}>विजय!</Text>
          <View style={styles.winnerRow}>
            <View
              style={[
                styles.winnerDot,
                { backgroundColor: winningPlayer.color },
              ]}
            />
            <Text style={styles.winnerName}>{winningPlayer.name} Wins!</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{turnNumber}</Text>
              <Text style={styles.statLabel}>Turns</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.captures}</Text>
              <Text style={styles.statLabel}>Captures</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.paus + stats.chhakkas}</Text>
              <Text style={styles.statLabel}>Pau/Chhakka</Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.primaryBtn}
            onPress={() => {
              resetThrowStore();
              resetGame();
            }}
          >
            <Text style={styles.primaryBtnText}>PLAY AGAIN</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.secondaryBtn}
            onPress={() => {
              resetThrowStore();
              returnToMenu();
            }}
          >
            <Text style={styles.secondaryBtnText}>MAIN MENU</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: THEME.bgSurface,
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: THEME.goldBright,
  },
  crown: {
    fontSize: 44,
    color: THEME.goldBright,
    marginBottom: 4,
  },
  nepaliWin: {
    fontSize: 32,
    fontWeight: '800',
    color: THEME.goldBright,
    marginBottom: 8,
  },
  winnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  winnerDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: THEME.goldBright,
  },
  winnerName: {
    color: THEME.ivory,
    fontSize: 22,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  statValue: {
    color: THEME.goldBright,
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    color: THEME.ivoryMuted,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: THEME.gold,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryBtnText: {
    color: '#1E1108',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  secondaryBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.borderGold,
  },
  secondaryBtnText: {
    color: THEME.gold,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
});
