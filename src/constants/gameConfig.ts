/**
 * gameConfig.ts — Sunlit Kathmandu Heritage palette, bright board craft & cowrie physics.
 */

export const THEME = {
  bgDeep: '#24140C',
  bgCanvas: '#3A2316',
  bgSurface: '#321D12',
  bgCard: 'rgba(46, 27, 17, 0.93)',
  bgCardLight: 'rgba(66, 40, 25, 0.90)',
  gold: '#EBBF52',
  goldBright: '#FFE082',
  goldDim: '#A67F2E',
  crimson: '#C92B31',
  ivory: '#FFF7E8',
  ivoryMuted: '#D9C8AE',
  woodDark: '#472818',
  woodMid: '#6E4229',
  woodTile: '#CFA06E',
  woodTileAlt: '#BA8856',
  brass: '#DDA944',
  borderGold: 'rgba(240, 196, 86, 0.55)',
  borderSubtle: 'rgba(255, 245, 226, 0.18)',
} as const;

export const PLAYER_COLORS: readonly string[] = [
  '#E53935', // Player 1 — Vivid Sindoor Crimson
  '#F5B429', // Player 2 — Sunlit Marigold Gold
  '#15B8AE', // Player 3 — Bright Himalayan Turquoise
  '#8C5BFF', // Player 4 — Radiant Royal Amethyst
] as const;

export const PLAYER_ACCENT_COLORS: readonly string[] = [
  '#FF8A80',
  '#FFE57F',
  '#80F2EB',
  '#C7B2FF',
] as const;

export const PLAYER_HOME_TILE_COLORS: readonly string[] = [
  '#C94A43', // Arm 0 home column (bright sindoor)
  '#D69E32', // Arm 1 home column (sunlit marigold)
  '#2AA89F', // Arm 2 home column (bright turquoise)
  '#7D5CC7', // Arm 3 home column (radiant amethyst)
] as const;

export const PLAYER_NAMES: readonly string[] = [
  'You',
  'Gorkha',
  'Patan',
  'Bhaktapur',
] as const;

// ─── Board Dimensions ───────────────────────────────────────────────────────

export const TILE_SIZE = 0.46;
export const TILE_GAP = 0.04;
export const TILE_STEP = TILE_SIZE + TILE_GAP; // 0.50

export const ARM_ROWS = 8;
export const ARM_COLS = 3;
export const TILES_PER_ARM = ARM_ROWS * ARM_COLS; // 24
export const TOTAL_TILES = TILES_PER_ARM * 4 + 1; // 97

export const TILE_HEIGHT = 0.10;
export const SAFE_ZONE_ELEVATION = 0.05;

// ─── Physics Constants ──────────────────────────────────────────────────────

export const GRAVITY: [number, number, number] = [0, -15.5, 0];

export const SHELL_MASS = 0.085;
export const SHELL_HALF_EXTENTS: [number, number, number] = [0.19, 0.08, 0.27];

export const SHELL_ARENA_HALF_SIZE = 2.45;
export const SHELL_ARENA_CEILING = 5.8;

export const MIN_SWIPE_DISTANCE = 18;
export const VELOCITY_THRESHOLD = 0.09;
export const ANGULAR_VELOCITY_THRESHOLD = 0.16;

export const MIN_THROW_SETTLE_SECONDS = 0.85;
export const MAX_THROW_SETTLE_SECONDS = 3.5;

export const MOUTH_UP_DOT_THRESHOLD = 0.15;

export const SHELL_COUNT = 7;
export const SHELL_RESTITUTION = 0.44;
export const SHELL_FRICTION = 0.48;
export const SHELL_LINEAR_DAMPING = 0.24;
export const SHELL_ANGULAR_DAMPING = 0.30;

// ─── Scoring Rules ──────────────────────────────────────────────────────────

export const PAU_STEPS = 25;
export const CHHAKKA_STEPS = 7;

// ─── Bright Sunlit Board Visuals ────────────────────────────────────────────

export const BOARD_COLOR = '#4E2C1B';
export const SAFE_ZONE_COLOR = '#F2C44D';
export const TILE_COLOR = '#D4A574';
export const TILE_ALT_COLOR = '#BE8B5A';
export const TILE_HIGHLIGHT_COLOR = '#FFF176';
export const TILE_CAPTURE_COLOR = '#FF3D3D';
export const CHARKONI_COLOR = '#8E2424';

// ─── Pawn Visual & Animation ────────────────────────────────────────────────

export const PAWN_RADIUS = 0.185;
export const PAWN_HEIGHT = 0.56;
export const PAWN_STACK_OFFSET = 0.14;
export const PAWN_HOP_HEIGHT = 0.44;
export const PAWN_STEP_DURATION_MS = 110;
export const PAWN_FAST_STEP_DURATION_MS = 50;

export const SCORE_READ_DELAY_MS = 850;

// ─── Bright Sunlit Lighting & Camera ────────────────────────────────────────

export const CAMERA_FOV = 45;
export const SUN_POSITION: [number, number, number] = [6, 16, 8];
export const SUN_INTENSITY = 1.85;
export const AMBIENT_INTENSITY = 1.1;
