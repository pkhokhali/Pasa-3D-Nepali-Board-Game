/**
 * ThrowPrompt.tsx — Minimalist, non-blocking Fling & Touch-Token gesture cues.
 *
 * Completely removes intrusive buttons and Goti pills so players:
 *   - Fling upward anywhere on the board to toss the 7 cowries
 *   - Touch any glowing token directly on the 3D board to move it
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useGameStore } from '../store/useGameStore';
import { GamePhase } from '../types/game';
import { THEME } from '../constants/gameConfig';

export const ThrowPrompt: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const winner = useGameStore((s) => s.winner);

  const floatAnim = useRef(new Animated.Value(0)).current;

  const currentPlayer = players[currentPlayerIndex];
  const isHumanFling =
    winner === null &&
    phase === GamePhase.TURN_START &&
    currentPlayer !== undefined &&
    !currentPlayer.isAI;

  useEffect(() => {
    if (!isHumanFling) {
      floatAnim.stopAnimation();
      floatAnim.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 550,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 550,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isHumanFling, floatAnim]);

  if (winner !== null || !currentPlayer) return null;

  // ── AI Turn ──
  if (currentPlayer.isAI) {
    return (
      <View style={styles.dock} pointerEvents="none">
        <View style={styles.pill}>
          <View
            style={[styles.dot, { backgroundColor: currentPlayer.color }]}
          />
          <Text style={styles.pillText}>
            {currentPlayer.name} (AI){' '}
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

  // ── Human Fling Cue (positioned cleanly with visible cowries in tray!) ──
  if (phase === GamePhase.TURN_START) {
    return (
      <View style={styles.dock} pointerEvents="none">
        <Animated.View
          style={[
            styles.flingPill,
            {
              borderColor: THEME.goldBright,
              transform: [{ translateY: floatAnim }],
            },
          ]}
        >
          <Text style={styles.flingArrow}>↑↑</Text>
          <Text style={styles.flingText}>
            Fling cowries up to throw!
          </Text>
        </Animated.View>
      </View>
    );
  }

  // ── Human Direct Token Touch Cue ──
  if (phase === GamePhase.SELECT_MOVE) {
    return (
      <View style={styles.dock} pointerEvents="none">
        <View style={styles.selectPill}>
          <Text style={styles.selectText}>
            ✨ Touch a glowing token to move
          </Text>
        </View>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    bottom: 10,
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  flingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(34, 20, 13, 0.86)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1.5,
  },
  flingArrow: {
    color: THEME.goldBright,
    fontSize: 18,
    fontWeight: '900',
  },
  flingText: {
    color: THEME.ivory,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  selectPill: {
    backgroundColor: 'rgba(54, 32, 14, 0.92)',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: THEME.goldBright,
  },
  selectText: {
    color: THEME.goldBright,
    fontSize: 13,
    fontWeight: '800',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: THEME.bgCard,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.borderGold,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  pillText: {
    color: THEME.ivory,
    fontSize: 12,
    fontWeight: '600',
  },
});
