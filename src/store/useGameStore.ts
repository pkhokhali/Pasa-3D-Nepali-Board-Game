/**
 * useGameStore.ts — Zustand Finite State Machine for Pasa 3D v2.0.
 */
import { create } from 'zustand';
import {
  GamePhase,
  GameState,
  GameModeConfig,
  CameraViewMode,
  Pawn,
  Player,
  ShellState,
  RollResult,
  PawnId,
  Tile,
  GameEventBanner,
} from '../types/game';
import {
  PLAYER_COLORS,
  PLAYER_ACCENT_COLORS,
  PLAYER_NAMES,
  SHELL_COUNT,
  PAU_STEPS,
  CHHAKKA_STEPS,
  SCORE_READ_DELAY_MS,
} from '../constants/gameConfig';
import {
  createInitialTiles,
  PATH_LENGTH,
  getTileAtPathIndex,
} from '../constants/boardLayout';
import { useSettingsStore } from './useSettingsStore';
import { soundManager } from '../utils/soundManager';

export const DEFAULT_GAME_CONFIG: GameModeConfig = {
  pawnsPerPlayer: 4,
  seats: [
    { id: 0, name: PLAYER_NAMES[0], active: true, isAI: false },
    { id: 1, name: PLAYER_NAMES[1], active: true, isAI: true },
    { id: 2, name: PLAYER_NAMES[2], active: true, isAI: true },
    { id: 3, name: PLAYER_NAMES[3], active: true, isAI: true },
  ],
};

let pendingPhaseTimer: ReturnType<typeof setTimeout> | null = null;
let eventCounter = 1;

function clearPendingTimer() {
  if (pendingPhaseTimer) {
    clearTimeout(pendingPhaseTimer);
    pendingPhaseTimer = null;
  }
}

function makeEvent(
  type: GameEventBanner['type'],
  message: string,
): GameEventBanner {
  return { id: eventCounter++, type, message };
}

function createMatchState(config: GameModeConfig) {
  const pawnCount = config.pawnsPerPlayer ?? 4;

  const players: Player[] = config.seats.map((seat, i) => {
    const pawns: Pawn[] = Array.from({ length: pawnCount }, (_, j) => ({
      id: `p${i}_g${j}`,
      playerId: i,
      pawnIndex: j,
      pathIndex: -1,
      isFinished: false,
    }));

    return {
      id: i,
      name: seat.name || PLAYER_NAMES[i],
      color: PLAYER_COLORS[i],
      accentColor: PLAYER_ACCENT_COLORS[i],
      armIndex: i as 0 | 1 | 2 | 3,
      isAI: seat.isAI,
      isActive: seat.active,
      pawns,
    };
  });

  const firstActiveIndex = Math.max(
    0,
    players.findIndex((p) => p.isActive),
  );

  const shells: ShellState[] = Array.from({ length: SHELL_COUNT }, (_, i) => ({
    index: i,
    settled: false,
    mouthUp: false,
  }));

  return {
    phase: GamePhase.TURN_START,
    players,
    pawnsPerPlayer: pawnCount,
    currentPlayerIndex: firstActiveIndex,
    tiles: createInitialTiles(),
    shells,
    lastRoll: null as RollResult | null,
    bonusThrow: false,
    winner: null as number | null,
    selectedPawnId: null as PawnId | null,
    movingPawn: null,
    lastEvent: null as GameEventBanner | null,
    turnNumber: 1,
    stats: {
      captures: 0,
      paus: 0,
      chhakkas: 0,
      bonusStreak: 0,
    },
  };
}

let lastUsedConfig: GameModeConfig = DEFAULT_GAME_CONFIG;

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'MENU',
  cameraMode: 'ISOMETRIC',
  showRules: false,
  showSettings: false,
  showTutorial: false,
  ...createMatchState(DEFAULT_GAME_CONFIG),

  startNewGame: (config: GameModeConfig) => {
    clearPendingTimer();
    lastUsedConfig = config;
    set({
      screen: 'PLAYING',
      showRules: false,
      showSettings: false,
      ...createMatchState(config),
    });
  },

  returnToMenu: () => {
    clearPendingTimer();
    set({
      screen: 'MENU',
      showRules: false,
      showSettings: false,
    });
  },

  toggleCameraMode: () => {
    set((s) => ({
      cameraMode: s.cameraMode === 'ISOMETRIC' ? 'TOP_DOWN' : 'ISOMETRIC',
    }));
  },

  setCameraMode: (cameraMode: CameraViewMode) => {
    set({ cameraMode });
  },

  setShowRules: (showRules: boolean) => set({ showRules }),
  setShowSettings: (showSettings: boolean) => set({ showSettings }),
  setShowTutorial: (showTutorial: boolean) => set({ showTutorial }),

  startThrow: () => {
    const { phase, winner } = get();
    if (phase !== GamePhase.TURN_START || winner !== null) return;
    clearPendingTimer();

    set({
      phase: GamePhase.SHELL_THROW,
      lastRoll: null,
      lastEvent: null,
      shells: Array.from({ length: SHELL_COUNT }, (_, i) => ({
        index: i,
        settled: false,
        mouthUp: false,
      })),
    });
  },

  setRollResult: (mouthUpCount: number, shellOutcomes?: boolean[]) => {
    const state = get();
    if (state.phase !== GamePhase.SHELL_THROW) return;

    const clamped = Math.max(0, Math.min(SHELL_COUNT, mouthUpCount));
    const outcomes: boolean[] =
      shellOutcomes && shellOutcomes.length === SHELL_COUNT
        ? shellOutcomes
        : Array.from({ length: SHELL_COUNT }, (_, i) => i < clamped);

    let steps: number;
    let special: RollResult['special'] = null;
    let grantsBonus = false;

    if (clamped === 0) {
      steps = PAU_STEPS;
      special = 'PAU';
      grantsBonus = true;
      soundManager.playSpecialChime();
    } else if (clamped === SHELL_COUNT) {
      steps = CHHAKKA_STEPS;
      special = 'CHHAKKA';
      grantsBonus = true;
      soundManager.playSpecialChime();
    } else {
      steps = clamped;
    }

    const lastRoll: RollResult = {
      mouthUpCount: clamped,
      shellOutcomes: outcomes,
      steps,
      special,
      grantsBonus,
    };

    const shells: ShellState[] = outcomes.map((mouthUp, index) => ({
      index,
      settled: true,
      mouthUp,
    }));

    const nextStats = {
      ...state.stats,
      paus: state.stats.paus + (special === 'PAU' ? 1 : 0),
      chhakkas: state.stats.chhakkas + (special === 'CHHAKKA' ? 1 : 0),
    };

    set({
      lastRoll,
      shells,
      stats: nextStats,
      bonusThrow: state.bonusThrow || grantsBonus,
      phase: GamePhase.SCORE_CHECK,
    });

    const delay = useSettingsStore.getState().fastMode
      ? 480
      : SCORE_READ_DELAY_MS;

    clearPendingTimer();
    pendingPhaseTimer = setTimeout(() => {
      pendingPhaseTimer = null;
      const current = get();
      if (current.phase !== GamePhase.SCORE_CHECK) return;

      const validMoves = current.getValidMoves();
      const activePlayer = current.players[current.currentPlayerIndex];
      const autoMoveSingle = useSettingsStore.getState().autoMoveSingle;

      if (validMoves.length === 0) {
        if (current.bonusThrow) {
          set({
            phase: GamePhase.TURN_START,
            bonusThrow: false,
            lastEvent: makeEvent('NO_MOVES', 'No valid move — Bonus Throw!'),
          });
        } else {
          set({
            lastEvent: makeEvent('NO_MOVES', 'No valid move — Turn passed'),
          });
          pendingPhaseTimer = setTimeout(() => {
            pendingPhaseTimer = null;
            get().nextTurn();
          }, 600);
        }
      } else if (validMoves.length === 1 && !activePlayer.isAI && autoMoveSingle) {
        current.selectPawn(validMoves[0]);
      } else if (activePlayer.isAI) {
        set({ phase: GamePhase.SELECT_MOVE });
        pendingPhaseTimer = setTimeout(() => {
          pendingPhaseTimer = null;
          const aiMove = get().chooseAIMove();
          if (aiMove) {
            get().selectPawn(aiMove);
          } else {
            get().nextTurn();
          }
        }, useSettingsStore.getState().fastMode ? 240 : 420);
      } else {
        set({ phase: GamePhase.SELECT_MOVE });
      }
    }, delay);
  },

  getValidMoves: () => {
    const { players, currentPlayerIndex, lastRoll, tiles } = get();
    if (!lastRoll) return [];

    const currentPlayer = players[currentPlayerIndex];
    if (!currentPlayer || !currentPlayer.isActive) return [];

    const validMoves: PawnId[] = [];

    for (const pawn of currentPlayer.pawns) {
      if (pawn.isFinished) continue;

      const newPathIndex =
        pawn.pathIndex === -1
          ? lastRoll.steps - 1
          : pawn.pathIndex + lastRoll.steps;

      if (newPathIndex > PATH_LENGTH - 1) continue;

      const destTileIndex = getTileAtPathIndex(currentPlayerIndex, newPathIndex);
      if (destTileIndex < 0) continue;

      const destTile = tiles[destTileIndex];
      if (!destTile) continue;

      if (!destTile.isSafeZone && destTile.occupants.length > 0) {
        const hasFriendly = destTile.occupants.some((occId) =>
          currentPlayer.pawns.some((pw) => pw.id === occId),
        );
        if (hasFriendly) continue;
      }

      validMoves.push(pawn.id);
    }

    return validMoves;
  },

  chooseAIMove: () => {
    const { players, currentPlayerIndex, lastRoll, tiles, getValidMoves } = get();
    if (!lastRoll) return null;

    const validMoves = getValidMoves();
    if (validMoves.length === 0) return null;
    if (validMoves.length === 1) return validMoves[0];

    const currentPlayer = players[currentPlayerIndex];
    let bestPawnId = validMoves[0];
    let bestScore = -Infinity;

    for (const pawnId of validMoves) {
      const pawn = currentPlayer.pawns.find((p) => p.id === pawnId);
      if (!pawn) continue;

      const newPathIndex =
        pawn.pathIndex === -1
          ? lastRoll.steps - 1
          : pawn.pathIndex + lastRoll.steps;
      const destTileIndex = getTileAtPathIndex(currentPlayerIndex, newPathIndex);
      const destTile = tiles[destTileIndex];

      let score = 0;
      if (newPathIndex === PATH_LENGTH - 1) score += 1000;
      if (destTile && !destTile.isSafeZone && destTile.occupants.length > 0) {
        const hasOpponent = destTile.occupants.some(
          (id) => !currentPlayer.pawns.some((pw) => pw.id === id),
        );
        if (hasOpponent) score += 600;
      }
      if (destTile?.isHomeColumn) score += 220;
      if (destTile?.isSafeZone) score += 180;
      if (pawn.pathIndex === -1) score += 140;
      score += newPathIndex * 2 + Math.random() * 5;

      if (score > bestScore) {
        bestScore = score;
        bestPawnId = pawnId;
      }
    }

    return bestPawnId;
  },

  selectPawn: (pawnId: PawnId) => {
    const state = get();
    if (
      state.phase !== GamePhase.SELECT_MOVE &&
      state.phase !== GamePhase.SCORE_CHECK
    ) {
      return;
    }

    const validMoves = state.getValidMoves();
    if (!validMoves.includes(pawnId) || !state.lastRoll) return;

    const currentPlayer = state.players[state.currentPlayerIndex];
    const pawn = currentPlayer.pawns.find((p) => p.id === pawnId);
    if (!pawn) return;

    const toPathIndex =
      pawn.pathIndex === -1
        ? state.lastRoll.steps - 1
        : pawn.pathIndex + state.lastRoll.steps;

    clearPendingTimer();
    set({
      selectedPawnId: pawnId,
      phase: GamePhase.EXECUTE_MOVE,
      movingPawn: {
        pawnId,
        playerId: state.currentPlayerIndex,
        fromPathIndex: pawn.pathIndex,
        toPathIndex,
      },
    });
  },

  completeMove: () => {
    const state = get();
    const { movingPawn, players, currentPlayerIndex, tiles } = state;
    if (state.phase !== GamePhase.EXECUTE_MOVE || !movingPawn) return;

    const updatedPlayers: Player[] = players.map((p) => ({
      ...p,
      pawns: p.pawns.map((pw) => ({ ...pw })),
    }));
    const updatedTiles: Tile[] = tiles.map((t) => ({
      ...t,
      occupants: [...t.occupants],
    }));

    const currentPlayer = updatedPlayers[currentPlayerIndex];
    const pawn = currentPlayer.pawns.find((p) => p.id === movingPawn.pawnId);
    if (!pawn) return;

    if (movingPawn.fromPathIndex >= 0) {
      const oldTileIndex = getTileAtPathIndex(
        currentPlayerIndex,
        movingPawn.fromPathIndex,
      );
      if (oldTileIndex >= 0 && updatedTiles[oldTileIndex]) {
        updatedTiles[oldTileIndex].occupants = updatedTiles[
          oldTileIndex
        ].occupants.filter((id) => id !== movingPawn.pawnId);
      }
    }

    const isFinished = movingPawn.toPathIndex === PATH_LENGTH - 1;
    pawn.pathIndex = movingPawn.toPathIndex;
    pawn.isFinished = isFinished;

    let earnedBonus = false;
    let capturedCount = 0;
    let eventBanner: GameEventBanner | null = null;

    if (isFinished) {
      earnedBonus = true;
      soundManager.playSpecialChime();
      eventBanner = makeEvent(
        'HOME',
        `${currentPlayer.name} reached Charkoni! Bonus Throw!`,
      );
    } else {
      const newTileIndex = getTileAtPathIndex(
        currentPlayerIndex,
        movingPawn.toPathIndex,
      );
      if (newTileIndex >= 0 && updatedTiles[newTileIndex]) {
        const destTile = updatedTiles[newTileIndex];

        if (!destTile.isSafeZone && destTile.occupants.length > 0) {
          for (const occupantId of destTile.occupants) {
            for (const player of updatedPlayers) {
              const occPawn = player.pawns.find((p) => p.id === occupantId);
              if (occPawn && occPawn.playerId !== currentPlayerIndex) {
                occPawn.pathIndex = -1;
                occPawn.isFinished = false;
                earnedBonus = true;
                capturedCount++;
              }
            }
          }
          if (capturedCount > 0) {
            soundManager.playCapture();
            eventBanner = makeEvent(
              'CAPTURE',
              `⚔️ Captured! ${currentPlayer.name} earns a Bonus Throw!`,
            );
          }
          destTile.occupants = [movingPawn.pawnId];
        } else {
          destTile.occupants.push(movingPawn.pawnId);
        }
      }
    }

    const updatedStats = {
      ...state.stats,
      captures: state.stats.captures + capturedCount,
      bonusStreak:
        state.bonusThrow || earnedBonus ? state.stats.bonusStreak + 1 : 0,
    };

    if (currentPlayer.pawns.every((p) => p.isFinished)) {
      soundManager.playVictory();
      set({
        players: updatedPlayers,
        tiles: updatedTiles,
        stats: updatedStats,
        selectedPawnId: null,
        movingPawn: null,
        winner: currentPlayerIndex,
        phase: GamePhase.NEXT_TURN,
        lastEvent: makeEvent('HOME', `${currentPlayer.name} wins the match!`),
      });
      return;
    }

    const grantAnotherThrow = state.bonusThrow || earnedBonus;
    if (grantAnotherThrow && !eventBanner) {
      eventBanner = makeEvent(
        'BONUS',
        updatedStats.bonusStreak >= 2
          ? `🔥 ${updatedStats.bonusStreak}x Bonus Streak! Throw again!`
          : `${currentPlayer.name} gets a Bonus Throw!`,
      );
    }

    if (grantAnotherThrow) {
      set({
        players: updatedPlayers,
        tiles: updatedTiles,
        stats: updatedStats,
        selectedPawnId: null,
        movingPawn: null,
        bonusThrow: false,
        phase: GamePhase.TURN_START,
        lastEvent: eventBanner,
      });
    } else {
      set({
        players: updatedPlayers,
        tiles: updatedTiles,
        stats: updatedStats,
        selectedPawnId: null,
        movingPawn: null,
        lastEvent: eventBanner,
      });
      get().nextTurn();
    }
  },

  capturePawn: (pawnId: PawnId) => {
    const { players, tiles } = get();
    const updatedPlayers = players.map((p) => ({
      ...p,
      pawns: p.pawns.map((pw) => ({ ...pw })),
    }));
    const updatedTiles = tiles.map((t) => ({
      ...t,
      occupants: t.occupants.filter((id) => id !== pawnId),
    }));

    for (const player of updatedPlayers) {
      const pawn = player.pawns.find((p) => p.id === pawnId);
      if (pawn) {
        pawn.pathIndex = -1;
        pawn.isFinished = false;
        break;
      }
    }

    set({ players: updatedPlayers, tiles: updatedTiles, bonusThrow: true });
  },

  nextTurn: () => {
    set((state) => {
      let nextIdx = (state.currentPlayerIndex + 1) % state.players.length;
      for (let step = 0; step < state.players.length; step++) {
        if (state.players[nextIdx].isActive) break;
        nextIdx = (nextIdx + 1) % state.players.length;
      }

      return {
        currentPlayerIndex: nextIdx,
        bonusThrow: false,
        lastRoll: null,
        selectedPawnId: null,
        movingPawn: null,
        phase: GamePhase.TURN_START,
        turnNumber: state.turnNumber + 1,
        stats: {
          ...state.stats,
          bonusStreak: 0,
        },
      };
    });
  },

  checkWinCondition: () => {
    const { players, currentPlayerIndex } = get();
    return players[currentPlayerIndex].pawns.every((p) => p.isFinished);
  },

  resetGame: () => {
    clearPendingTimer();
    set({
      screen: 'PLAYING',
      showRules: false,
      showSettings: false,
      ...createMatchState(lastUsedConfig),
    });
  },
}));
