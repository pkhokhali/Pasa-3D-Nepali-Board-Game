/**
 * ShellController.tsx — Unified swipe-gesture & button/AI throw dispatcher.
 *
 * Disabled during SELECT_MOVE so PanGestureHandler NEVER steals taps from
 * 3D pawns or highlighted tiles on Android.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  PanGestureHandler,
  State,
  PanGestureHandlerStateChangeEvent,
} from 'react-native-gesture-handler';
import { create } from 'zustand';
import { useGameStore } from '../store/useGameStore';
import { GamePhase } from '../types/game';
import { MIN_SWIPE_DISTANCE } from '../constants/gameConfig';

export interface ThrowCommand {
  throwId: number;
  dirX: number;
  dirZ: number;
  power: number;
}

interface ThrowStoreState {
  /** Pending command to be executed by ShellManager inside the Canvas. */
  pendingCommand: ThrowCommand | null;
  /** ID of the currently airborne/launched throw (prevents frame-0 evaluation). */
  activeThrowId: number;
  /** Monotonic counter for unique throws. */
  nextThrowId: number;
  /** Trigger a physics throw from swipe, UI button, or AI turn. */
  triggerThrow: (dirX?: number, dirZ?: number, power?: number) => void;
  /** Called by ShellManager right after velocities are applied to all 7 shells. */
  markLaunched: (throwId: number) => void;
  /** Reset active throw tracking on new game / menu. */
  resetThrowStore: () => void;
}

export const useThrowStore = create<ThrowStoreState>((set, get) => ({
  pendingCommand: null,
  activeThrowId: 0,
  nextThrowId: 1,

  triggerThrow: (dirX = 0, dirZ = -0.35, power = 1.0) => {
    const game = useGameStore.getState();
    if (game.phase !== GamePhase.TURN_START || game.winner !== null) return;

    const throwId = get().nextThrowId;
    set({
      nextThrowId: throwId + 1,
      pendingCommand: {
        throwId,
        dirX: Math.max(-1.5, Math.min(1.5, dirX)),
        dirZ: Math.max(-1.5, Math.min(1.5, dirZ)),
        power: Math.max(0.75, Math.min(1.45, power)),
      },
    });
    game.startThrow();
  },

  markLaunched: (throwId: number) => {
    set({ pendingCommand: null, activeThrowId: throwId });
  },

  resetThrowStore: () => {
    set({ pendingCommand: null, activeThrowId: 0 });
  },
}));

interface ShellControllerProps {
  children: React.ReactNode;
}

const ShellController: React.FC<ShellControllerProps> = ({ children }) => {
  const phase = useGameStore((s) => s.phase);
  const currentPlayer = useGameStore((s) => s.players[s.currentPlayerIndex]);
  const winner = useGameStore((s) => s.winner);
  const triggerThrow = useThrowStore((s) => s.triggerThrow);

  const canSwipeThrow =
    phase === GamePhase.TURN_START &&
    winner === null &&
    currentPlayer !== undefined &&
    !currentPlayer.isAI;

  const onHandlerStateChange = (event: PanGestureHandlerStateChangeEvent) => {
    if (event.nativeEvent.state !== State.END) return;
    if (!canSwipeThrow) return;

    const { velocityX, velocityY, translationX, translationY } = event.nativeEvent;
    const distance = Math.hypot(translationX, translationY);

    // Ignore accidental tiny taps
    if (distance < MIN_SWIPE_DISTANCE) return;

    const dirX = velocityX / 1200;
    const dirZ = velocityY / 1200;
    const power = 0.85 + Math.min(distance / 320, 0.6);

    triggerThrow(dirX, dirZ, power);
  };

  return (
    <PanGestureHandler
      enabled={canSwipeThrow}
      minDist={20}
      onHandlerStateChange={onHandlerStateChange}
    >
      <View style={styles.container}>{children}</View>
    </PanGestureHandler>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default ShellController;
