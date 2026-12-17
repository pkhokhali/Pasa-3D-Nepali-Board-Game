/**
 * game.ts — Core type definitions for Pasa 3D v2.0.
 */

export type AppScreen = 'MENU' | 'PLAYING';

export type CameraViewMode = 'ISOMETRIC' | 'TOP_DOWN';

export interface PlayerSeatConfig {
  id: number;
  name: string;
  active: boolean;
  isAI: boolean;
}

export interface GameModeConfig {
  seats: PlayerSeatConfig[];
  /** Classic Pasa = 4 gotis per player; Quick Match = 2 gotis per player. */
  pawnsPerPlayer: 2 | 4;
}

export enum GamePhase {
  TURN_START = 'TURN_START',
  SHELL_THROW = 'SHELL_THROW',
  SCORE_CHECK = 'SCORE_CHECK',
  SELECT_MOVE = 'SELECT_MOVE',
  EXECUTE_MOVE = 'EXECUTE_MOVE',
  NEXT_TURN = 'NEXT_TURN',
}

export interface Tile {
  nodeIndex: number;
  position: [number, number, number];
  isSafeZone: boolean;
  armIndex: number;
  isHomeColumn: boolean;
  occupants: string[];
}

export type PawnId = string;

export interface Pawn {
  id: PawnId;
  playerId: number;
  pawnIndex: number;
  pathIndex: number;
  isFinished: boolean;
}

export interface Player {
  id: number;
  name: string;
  color: string;
  accentColor: string;
  armIndex: 0 | 1 | 2 | 3;
  isAI: boolean;
  isActive: boolean;
  pawns: Pawn[];
}

export interface ShellState {
  index: number;
  settled: boolean;
  mouthUp: boolean;
}

export type SpecialThrow = 'PAU' | 'CHHAKKA' | null;

export interface RollResult {
  mouthUpCount: number;
  shellOutcomes: boolean[];
  steps: number;
  special: SpecialThrow;
  grantsBonus: boolean;
}

export interface MovingPawnState {
  pawnId: PawnId;
  playerId: number;
  fromPathIndex: number;
  toPathIndex: number;
}

export interface GameEventBanner {
  id: number;
  type: 'CAPTURE' | 'HOME' | 'NO_MOVES' | 'BONUS';
  message: string;
}

export interface MatchStats {
  captures: number;
  paus: number;
  chhakkas: number;
  bonusStreak: number;
}

export interface GameState {
  // Navigation & modals
  screen: AppScreen;
  cameraMode: CameraViewMode;
  showRules: boolean;
  showSettings: boolean;
  showTutorial: boolean;

  // Core FSM state
  phase: GamePhase;
  players: Player[];
  pawnsPerPlayer: 2 | 4;
  currentPlayerIndex: number;
  tiles: Tile[];
  shells: ShellState[];
  lastRoll: RollResult | null;
  bonusThrow: boolean;
  winner: number | null;
  selectedPawnId: PawnId | null;
  movingPawn: MovingPawnState | null;
  lastEvent: GameEventBanner | null;
  turnNumber: number;
  stats: MatchStats;

  // Actions
  startNewGame: (config: GameModeConfig) => void;
  returnToMenu: () => void;
  toggleCameraMode: () => void;
  setCameraMode: (mode: CameraViewMode) => void;
  setShowRules: (show: boolean) => void;
  setShowSettings: (show: boolean) => void;
  setShowTutorial: (show: boolean) => void;

  startThrow: () => void;
  setRollResult: (mouthUpCount: number, shellOutcomes?: boolean[]) => void;
  selectPawn: (pawnId: PawnId) => void;
  completeMove: () => void;
  nextTurn: () => void;
  capturePawn: (pawnId: PawnId) => void;
  checkWinCondition: () => boolean;
  getValidMoves: () => PawnId[];
  chooseAIMove: () => PawnId | null;
  resetGame: () => void;
}
