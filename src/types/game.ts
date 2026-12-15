/**
 * game.ts — Core type definitions for the Pasa 3D board game.
 */

// ─── Screen & Mode ──────────────────────────────────────────────────────────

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
}

// ─── Game Phase FSM ─────────────────────────────────────────────────────────

export enum GamePhase {
  /** Waiting for the current player to initiate a throw. */
  TURN_START = 'TURN_START',
  /** Shells are in the air — physics simulation is running. */
  SHELL_THROW = 'SHELL_THROW',
  /** All shells have settled — showing the roll result briefly. */
  SCORE_CHECK = 'SCORE_CHECK',
  /** Player must choose which pawn to move. */
  SELECT_MOVE = 'SELECT_MOVE',
  /** The selected pawn is hopping tile-by-tile along the path. */
  EXECUTE_MOVE = 'EXECUTE_MOVE',
  /** Match over or transitioning turns. */
  NEXT_TURN = 'NEXT_TURN',
}

// ─── Board ──────────────────────────────────────────────────────────────────

export interface Tile {
  /** Unique index in the global tile array (0–96). Index 96 = Charkoni centre. */
  nodeIndex: number;
  /** World-space position [x, y, z] for rendering. */
  position: [number, number, number];
  /** True if this tile is a safe zone (Ghar) — no captures allowed here. */
  isSafeZone: boolean;
  /** Arm index (0–3) or -1 for Charkoni. */
  armIndex: number;
  /** True if this tile belongs to an arm's middle home column. */
  isHomeColumn: boolean;
  /** Array of PawnIds currently resting on this tile. */
  occupants: string[];
}

// ─── Players & Pawns ────────────────────────────────────────────────────────

export type PawnId = string;

export interface Pawn {
  id: PawnId;
  playerId: number;
  pawnIndex: number;
  /** -1 = in Home Yard (off-board), 0..PATH_LENGTH-1 = index in PLAYER_PATHS[playerId]. */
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

// ─── Shells & Roll Result ───────────────────────────────────────────────────

export interface ShellState {
  index: number;
  settled: boolean;
  mouthUp: boolean;
}

export type SpecialThrow = 'PAU' | 'CHHAKKA' | null;

export interface RollResult {
  mouthUpCount: number;
  /** Per-shell outcome (length 7): true = mouth-up, false = mouth-down. */
  shellOutcomes: boolean[];
  steps: number;
  special: SpecialThrow;
  grantsBonus: boolean;
}

// ─── Movement & Events ──────────────────────────────────────────────────────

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

// ─── Zustand Store Shape ────────────────────────────────────────────────────

export interface GameState {
  // Navigation & UI preferences
  screen: AppScreen;
  cameraMode: CameraViewMode;
  showRules: boolean;

  // Core FSM state
  phase: GamePhase;
  players: Player[];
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

  // Navigation & UI actions
  startNewGame: (config: GameModeConfig) => void;
  returnToMenu: () => void;
  toggleCameraMode: () => void;
  setShowRules: (show: boolean) => void;

  // Gameplay actions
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
