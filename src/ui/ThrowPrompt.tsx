/**
 * ThrowPrompt.tsx — Bottom Action Dock for throwing cowries & quick-selecting gotis.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/useGameStore';
import { useThrowStore } from '../components/ShellController';
import { GamePhase } from '../types/game';
import { THEME } from '../constants/gameConfig';

export const ThrowPrompt: React.FC = () => {
  const insets = useSafeAreaInsets();
  const phase = useGameStore((s) => s.phase);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const winner = useGameStore((s) => s.winner);
  const getValidMoves = useGameStore((s) => s.getValidMoves);
  const selectPawn = useGameStore((s) => s.selectPawn);
  const triggerThrow = useThrowStore((s) => s.triggerThrow);

  if (winner !== null) return null;

  const currentPlayer = players[currentPlayerIndex];
  if (!currentPlayer) return null;

  const bottomPad = 14;

  // ── AI Turn Status ──
  if (currentPlayer.isAI) {
    return (
      <View
        style={[styles.dock, { paddingBottom: bottomPad }]}
        pointerEvents="none"
      >
        <View style={styles.statusPill}>
          <View
            style={[styles.statusDot, { backgroundColor: currentPlayer.color }]}
          />
          <Text style={styles.statusText}>
            {currentPlayer.name} (AI) is{' '}
            {phase === GamePhase.SHELL_THROW
              ? 'tossing cowries...'
              : phase === GamePhase.EXECUTE_MOVE
                ? 'moving...'
                : 'thinking...'}
          </Text>
        </View>
      </View>
    );
  }

  // ── Human TURN_START: Tactile Throw Button + Swipe Hint ──
  if (phase === GamePhase.TURN_START) {
    return (
      <View
        style={[styles.dock, { paddingBottom: bottomPad }]}
        pointerEvents="box-none"
      >
        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.throwButton,
            { borderColor: currentPlayer.accentColor },
          ]}
          onPress={() => {
            const dirX = (Math.random() - 0.5) * 0.6;
            const dirZ = -0.35 + (Math.random() - 0.5) * 0.4;
            triggerThrow(dirX, dirZ, 1.05 + Math.random() * 0.25);
          }}
        >
          <Text style={styles.throwButtonTitle}>THROW COWRIES</Text>
          <Text style={styles.throwButtonSub}>
            {currentPlayer.name}'s Turn • or swipe up on board
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Human SELECT_MOVE: Quick-Select Goti Pills ──
  if (phase === GamePhase.SELECT_MOVE) {
    const validPawnIds = getValidMoves();

    return (
      <View
        style={[styles.dock, { paddingBottom: bottomPad }]}
        pointerEvents="box-none"
      >
        <View style={styles.selectCard}>
          <Text style={styles.selectHint}>
            Tap a glowing Goti on the board or pick below:
          </Text>
          <View style={styles.pawnButtonsRow}>
            {validPawnIds.map((pawnId) => {
              const pawn = currentPlayer.pawns.find((p) => p.id === pawnId);
              if (!pawn) return null;
              const label =
                pawn.pathIndex === -1
                  ? `Goti ${pawn.pawnIndex + 1} (Enter)`
                  : `Goti ${pawn.pawnIndex + 1}`;
              return (
                <TouchableOpacity
                  key={pawnId}
                  activeOpacity={0.8}
                  style={[
                    styles.pawnBtn,
                    { borderColor: currentPlayer.color },
                  ]}
                  onPress={() => selectPawn(pawnId)}
                >
                  <View
                    style={[
                      styles.pawnBtnDot,
                      { backgroundColor: currentPlayer.color },
                    ]}
                  />
                  <Text style={styles.pawnBtnText}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    );
  }

  // ── Tossing / Moving Feedback ──
  return (
    <View
      style={[styles.dock, { paddingBottom: bottomPad }]}
      pointerEvents="none"
    >
      <View style={styles.statusPill}>
        <Text style={styles.statusText}>
          {phase === GamePhase.SHELL_THROW
            ? 'Tossing 7 cowries...'
            : phase === GamePhase.EXECUTE_MOVE
              ? 'Moving Goti...'
              : 'Counting cowries...'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  throwButton: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: THEME.gold,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: THEME.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  throwButtonTitle: {
    color: '#1E1108',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
  throwButtonSub: {
    color: '#3D2410',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  selectCard: {
    width: '100%',
    backgroundColor: THEME.bgCard,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: THEME.borderGold,
    alignItems: 'center',
  },
  selectHint: {
    color: THEME.goldBright,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  pawnButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  pawnBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  pawnBtnDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  pawnBtnText: {
    color: THEME.ivory,
    fontSize: 12,
    fontWeight: '700',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: THEME.bgCard,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: THEME.borderGold,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusText: {
    color: THEME.ivory,
    fontSize: 13,
    fontWeight: '600',
  },
});
