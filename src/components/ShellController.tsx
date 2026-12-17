/**
 * ShellController.tsx — Ultra-responsive fling-to-throw gesture controller.
 *
 * Maps the player's actual finger fling speed & direction directly into
 * a realistic forward-arc hand toss of the 7 cowries onto the wooden board.
 * Automatically disabled during SELECT_MOVE so direct token taps work with 100% precision.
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
import { soundManager } from '../utils/soundManager';

export interface ThrowCommand {
  throwId: number;
  dirX: number;
  dirZ: number;
  power: number;
}

interface ThrowStoreState {
  pendingCommand: ThrowCommand | null;
  activeThrowId: number;
  nextThrowId: number;
  triggerThrow: (dirX?: number, dirZ?: number, power?: number) => void;
  markLaunched: (throwId: number) => void;
  resetThrowStore: () => void;
}

export const useThrowStore = create<ThrowStoreState>((set, get) => ({
  pendingCommand: null,
  activeThrowId: 0,
  nextThrowId: 1,

  triggerThrow: (dirX = 0, dirZ = -1.0, power = 1.05) => {
    const game = useGameStore.getState();
    if (game.phase !== GamePhase.TURN_START || game.winner !== null) return;

    soundManager.playCowrieThrow();

    const throwId = get().nextThrowId;
    set({
      nextThrowId: throwId + 1,
      pendingCommand: {
        throwId,
        dirX: Math.max(-1.6, Math.min(1.6, dirX)),
        dirZ: Math.max(-1.8, Math.min(1.2, dirZ)),
        power: Math.max(0.8, Math.min(1.5, power)),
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

  const canFlingThrow =
    phase === GamePhase.TURN_START &&
    winner === null &&
    currentPlayer !== undefined &&
    !currentPlayer.isAI;

  const onHandlerStateChange = (event: PanGestureHandlerStateChangeEvent) => {
    if (event.nativeEvent.state !== State.END) return;
    if (!canFlingThrow) return;

    const { velocityX, velocityY, translationX, translationY } = event.nativeEvent;
    const distance = Math.hypot(translationX, translationY);
    const speed = Math.hypot(velocityX, velocityY);

    // Accept either a deliberate swipe or a crisp flick
    if (distance < MIN_SWIPE_DISTANCE && speed < 350) return;

    const dirX = Math.max(-1.4, Math.min(1.4, velocityX / 950));
    // Bias forward (-Z) so upward flings arc gracefully onto the board center
    const rawZ = velocityY / 950;
    const dirZ = Math.min(-0.45, Math.max(-1.65, rawZ - 0.35));
    const power = 0.9 + Math.min((speed / 2200) + (distance / 420), 0.55);

    triggerThrow(dirX, dirZ, power);
  };

  return (
    <PanGestureHandler
      enabled={canFlingThrow}
      minDist={12}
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
