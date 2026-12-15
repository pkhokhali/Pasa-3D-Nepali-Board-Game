/**
 * gameConfig.ts — Global configuration, physics tuning, and Royal Nepali Heritage palette.
 */

// ─── Royal Nepali Heritage Palette ──────────────────────────────────────────

export const THEME = {
  bgDeep: '#160D08',
  bgSurface: '#24150E',
  bgCard: 'rgba(34, 20, 13, 0.92)',
  bgCardLight: 'rgba(52, 31, 20, 0.88)',
  gold: '#E6B84C',
  goldBright: '#FFD873',
  goldDim: '#9A7629',
  crimson: '#B8292F',
  ivory: '#F7EEDB',
  ivoryMuted: '#C7B89E',
  woodDark: '#2C1810',
  woodMid: '#4A2C1D',
  woodTile: '#6B442E',
  woodTileAlt: '#5C3926',
  brass: '#C99B3B',
  borderGold: 'rgba(230, 184, 76, 0.45)',
  borderSubtle: 'rgba(247, 238, 219, 0.14)',
} as const;

// ─── Player Colours (High-Contrast Lacquer Tones) ───────────────────────────

export const PLAYER_COLORS: readonly string[] = [
  '#D93829', // Player 1 — Sindoor Crimson
  '#E6A82E', // Player 2 — Royal Marigold Gold
  '#1BA39C', // Player 3 — Himalayan Turquoise
  '#8B5CF6', // Player 4 — Royal Amethyst
] as const;

export const PLAYER_ACCENT_COLORS: readonly string[] = [
  '#FF8A7A', // Crimson tint
  '#FFE08A', // Gold tint
  '#6FE3DC', // Turquoise tint
  '#C4B5FD', // Amethyst tint
] as const;

export const PLAYER_HOME_TILE_COLORS: readonly string[] = [
  '#7A2B24', // Arm 0 home column (deep sindoor wood)
  '#7D5D22', // Arm 1 home column (burnished gold wood)
  '#1F5955', // Arm 2 home column (deep turquoise wood)
  '#4A3378', // Arm 3 home column (deep amethyst wood)
] as const;

export const PLAYER_NAMES: readonly string[] = [
  'You',
  'Gorkha',
  'Patan',
  'Bhaktapur',
] as const;

// ─── Board Dimensions ───────────────────────────────────────────────────────

export const TILE_SIZE = 0.44;
export const TILE_GAP = 0.06;
export const TILE_STEP = TILE_SIZE + TILE_GAP; // 0.50

export const ARM_ROWS = 8;
export const ARM_COLS = 3;
export const TILES_PER_ARM = ARM_ROWS * ARM_COLS; // 24
export const TOTAL_TILES = TILES_PER_ARM * 4 + 1; // 97

export const TILE_HEIGHT = 0.09;
export const SAFE_ZONE_ELEVATION = 0.045;

// ─── Physics Constants ──────────────────────────────────────────────────────

export const GRAVITY: [number, number, number] = [0, -14.0, 0];

/** Mass of each cowrie shell (kg). */
export const SHELL_MASS = 0.08;

/** Flattened box half-extents so cowrie shells tumble and settle cleanly flat. */
export const SHELL_HALF_EXTENTS: [number, number, number] = [0.16, 0.065, 0.22];

/** Invisible arena walls around the center so shells stay visible on screen. */
export const SHELL_ARENA_HALF_SIZE = 2.15;
export const SHELL_ARENA_CEILING = 5.5;

/** Swipe-to-throw tuning. */
export const MIN_SWIPE_DISTANCE = 35;
export const VELOCITY_THRESHOLD = 0.08;
export const ANGULAR_VELOCITY_THRESHOLD = 0.15;

/** Timing guards to prevent premature frame-0 evaluation or infinite wobbling. */
export const MIN_THROW_SETTLE_SECONDS = 0.8;
export const MAX_THROW_SETTLE_SECONDS = 3.6;

/** Dot-product threshold for determining "mouth up" (local +Y dot world +Y). */
export const MOUTH_UP_DOT_THRESHOLD = 0.15;

export const SHELL_COUNT = 7;
export const SHELL_RESTITUTION = 0.35;
export const SHELL_FRICTION = 0.55;
export const SHELL_LINEAR_DAMPING = 0.32;
export const SHELL_ANGULAR_DAMPING = 0.38;

// ─── Scoring Rules ──────────────────────────────────────────────────────────

export const PAU_STEPS = 25;
export const CHHAKKA_STEPS = 7;

// ─── Board Visual ───────────────────────────────────────────────────────────

export const BOARD_COLOR = '#2C1810';
export const SAFE_ZONE_COLOR = '#B8892E';
export const TILE_COLOR = '#6B442E';
export const TILE_ALT_COLOR = '#5C3926';
export const TILE_HIGHLIGHT_COLOR = '#FFD873';
export const CHARKONI_COLOR = '#4E1D1B';

// ─── Pawn Visual & Animation ────────────────────────────────────────────────

export const PAWN_RADIUS = 0.135;
export const PAWN_HEIGHT = 0.38;
export const PAWN_STACK_OFFSET = 0.125;
export const PAWN_HOP_HEIGHT = 0.36;
export const PAWN_STEP_DURATION_MS = 115;
export const PAWN_FAST_STEP_DURATION_MS = 52; // Used for 25-step Pau!

/** Delay (ms) to let players read the cowrie roll result before auto-moving / selecting. */
export const SCORE_READ_DELAY_MS = 900;

// ─── Camera & Lighting ──────────────────────────────────────────────────────

export const CAMERA_FOV = 46;
export const SUN_POSITION: [number, number, number] = [6, 14, 7];
export const SUN_INTENSITY = 1.35;
export const AMBIENT_INTENSITY = 0.65;
