/**
 * boardLayout.ts — Geometrically exact Pasa cross-board, safe zones, home yards & paths.
 *
 * Coordinate convention (camera looks from +Y/+Z toward origin):
 *   +X = Right (East)   | -X = Left (West)
 *   +Z = Bottom (South) | -Z = Top (North)
 *
 * Center Charkoni hub occupies [-0.75, +0.75] in X and Z (a 3x3 tile footprint).
 * All 4 arms begin at axialDistance = (row + 2) * TILE_STEP = 1.0, guaranteeing
 * ZERO overlapping tiles between adjacent arms and the Charkoni center.
 *
 * Counter-clockwise arm order:
 *   Arm 0 (Bottom, +Z) → Arm 1 (Right, +X) → Arm 2 (Top, -Z) → Arm 3 (Left, -X)
 */

import {
  TILE_STEP,
  ARM_ROWS,
  ARM_COLS,
  TILES_PER_ARM,
  TOTAL_TILES,
  PAWN_STACK_OFFSET,
} from './gameConfig';
import type { Tile } from '../types/game';

// ─── Indexing ───────────────────────────────────────────────────────────────

export function tileIndex(arm: number, row: number, col: number): number {
  return arm * TILES_PER_ARM + row * ARM_COLS + col;
}

/**
 * Compute world-space [x, y, z] for a tile in (arm, row, col).
 *   row 0 = nearest Charkoni (axialDistance = 2 * TILE_STEP = 1.0)
 *   row 7 = outer tip of arm (axialDistance = 9 * TILE_STEP = 4.5)
 *   col 0 = left edge when looking outward from center
 *   col 1 = middle home column
 *   col 2 = right edge when looking outward from center
 */
function computeTilePosition(
  arm: number,
  row: number,
  col: number,
): [number, number, number] {
  const axialDistance = (row + 2) * TILE_STEP;
  const lateralOffset = (col - 1) * TILE_STEP;

  switch (arm) {
    case 0: // Bottom (+Z)
      return [lateralOffset, 0, axialDistance];
    case 1: // Right (+X) — +90° CCW rotation of Arm 0
      return [axialDistance, 0, -lateralOffset];
    case 2: // Top (-Z) — +180° rotation of Arm 0
      return [-lateralOffset, 0, -axialDistance];
    case 3: // Left (-X) — +270° CCW rotation of Arm 0
      return [-axialDistance, 0, lateralOffset];
    default:
      return [0, 0, 0];
  }
}

export const TILE_POSITIONS: ReadonlyArray<[number, number, number]> = (() => {
  const positions: [number, number, number][] = [];

  for (let arm = 0; arm < 4; arm++) {
    for (let row = 0; row < ARM_ROWS; row++) {
      for (let col = 0; col < ARM_COLS; col++) {
        positions.push(computeTilePosition(arm, row, col));
      }
    }
  }

  // Index 96: Charkoni center hub
  positions.push([0, 0, 0]);
  return positions;
})();

// ─── Safe Zones (Ghar / Castles) ────────────────────────────────────────────

/**
 * 12 traditional castles (3 per arm: mid-home-column + both outer track castles)
 * plus the Charkoni center (96) = 13 total safe zones.
 */
export const SAFE_ZONE_INDICES: ReadonlySet<number> = new Set([
  // Arm 0
  tileIndex(0, 3, 1),
  tileIndex(0, 5, 0),
  tileIndex(0, 5, 2),
  // Arm 1
  tileIndex(1, 3, 1),
  tileIndex(1, 5, 0),
  tileIndex(1, 5, 2),
  // Arm 2
  tileIndex(2, 3, 1),
  tileIndex(2, 5, 0),
  tileIndex(2, 5, 2),
  // Arm 3
  tileIndex(3, 3, 1),
  tileIndex(3, 5, 0),
  tileIndex(3, 5, 2),
  // Charkoni center
  96,
]);

// ─── Player Paths (Counter-Clockwise Perimeter → Home Column → Charkoni) ────

/**
 * Each player's pawn:
 *   1. Enters at own arm's right-edge tip (col 2, row 7) and walks inward (7 → 0).
 *   2. Loops counter-clockwise around the other 3 arms:
 *      out along col 0 (0 → 7), U-turn at tip, back along col 2 (7 → 0).
 *   3. Walks out along own arm's left edge (col 0, row 0 → 7).
 *   4. Turns into own arm's middle home column (col 1, row 7 → 0) toward center.
 *   5. Finishes in Charkoni (tile 96).
 *
 * Total path length: 8 + 3×16 + 8 + 8 + 1 = 73 tiles (indices 0..72).
 */
function buildPlayerPath(playerArm: number): number[] {
  const path: number[] = [];
  const armOrder = [
    playerArm,
    (playerArm + 1) % 4,
    (playerArm + 2) % 4,
    (playerArm + 3) % 4,
  ];

  // Phase 1: Own arm right edge (tip → center)
  for (let row = ARM_ROWS - 1; row >= 0; row--) {
    path.push(tileIndex(armOrder[0], row, 2));
  }

  // Phase 2: Next 3 arms counter-clockwise (left edge out, right edge back)
  for (let a = 1; a <= 3; a++) {
    const arm = armOrder[a];
    for (let row = 0; row < ARM_ROWS; row++) {
      path.push(tileIndex(arm, row, 0));
    }
    for (let row = ARM_ROWS - 1; row >= 0; row--) {
      path.push(tileIndex(arm, row, 2));
    }
  }

  // Phase 3: Own arm left edge (center → tip)
  for (let row = 0; row < ARM_ROWS; row++) {
    path.push(tileIndex(armOrder[0], row, 0));
  }

  // Phase 4: Own arm middle home column (tip → center)
  for (let row = ARM_ROWS - 1; row >= 0; row--) {
    path.push(tileIndex(armOrder[0], row, 1));
  }

  // Phase 5: Charkoni center hub
  path.push(96);

  return path;
}

export const PLAYER_PATHS: ReadonlyArray<ReadonlyArray<number>> = [
  buildPlayerPath(0),
  buildPlayerPath(1),
  buildPlayerPath(2),
  buildPlayerPath(3),
];

export const PATH_LENGTH = PLAYER_PATHS[0].length; // 73

export const PLAYER_START_TILES: ReadonlyArray<number> = [
  tileIndex(0, 7, 2),
  tileIndex(1, 7, 2),
  tileIndex(2, 7, 2),
  tileIndex(3, 7, 2),
];

// ─── Home Yards (4 Diagonal Quadrants) ──────────────────────────────────────

/**
 * Center [x, 0, z] of each player's 2×2 starting Home Yard, nestled cleanly
 * in the diagonal quadrant next to their arm's entry edge.
 */
export const HOME_YARD_CENTERS: ReadonlyArray<[number, number, number]> = [
  [2.75, 0, 2.75],   // Player 0 (Bottom-Right, beside Arm 0 start)
  [2.75, 0, -2.75],  // Player 1 (Top-Right, beside Arm 1 start)
  [-2.75, 0, -2.75], // Player 2 (Top-Left, beside Arm 2 start)
  [-2.75, 0, 2.75],  // Player 3 (Bottom-Left, beside Arm 3 start)
];

const YARD_SLOT_OFFSETS: ReadonlyArray<[number, number]> = [
  [-0.32, -0.32],
  [0.32, -0.32],
  [-0.32, 0.32],
  [0.32, 0.32],
];

/**
 * Returns the exact 3D resting position for a pawn waiting in its Home Yard.
 */
export function getHomeYardSlotPosition(
  playerId: number,
  pawnIndex: number,
): [number, number, number] {
  const center = HOME_YARD_CENTERS[playerId] ?? [0, 0, 0];
  const offset = YARD_SLOT_OFFSETS[pawnIndex % 4];
  return [center[0] + offset[0], 0.08, center[2] + offset[1]];
}

/**
 * Returns the resting position for a finished pawn arranged neatly inside Charkoni.
 */
export function getFinishedPawnPosition(
  playerId: number,
  pawnIndex: number,
): [number, number, number] {
  const angle = (playerId * Math.PI) / 2 + (pawnIndex - 1.5) * 0.24 + Math.PI / 4;
  const radius = 0.34;
  return [Math.cos(angle) * radius, 0.14, Math.sin(angle) * radius];
}

// ─── Initial Board State ────────────────────────────────────────────────────

export function createInitialTiles(): Tile[] {
  const tiles: Tile[] = [];

  for (let i = 0; i < TOTAL_TILES; i++) {
    const isCharkoni = i === 96;
    const armIndex = isCharkoni ? -1 : Math.floor(i / TILES_PER_ARM);
    const localIdx = isCharkoni ? -1 : i % TILES_PER_ARM;
    const col = isCharkoni ? -1 : localIdx % ARM_COLS;

    tiles.push({
      nodeIndex: i,
      position: [...TILE_POSITIONS[i]] as [number, number, number],
      isSafeZone: SAFE_ZONE_INDICES.has(i),
      armIndex,
      isHomeColumn: !isCharkoni && col === 1,
      occupants: [],
    });
  }

  return tiles;
}

// ─── Position & Stacking Helpers ────────────────────────────────────────────

export function getTileAtPathIndex(playerId: number, pathIndex: number): number {
  const path = PLAYER_PATHS[playerId];
  if (!path || pathIndex < 0 || pathIndex >= path.length) return -1;
  return path[pathIndex];
}

/**
 * Computes a clean 2D sub-grid offset [dx, dz] when multiple pawns share a tile.
 */
export function getStackOffset2D(
  indexInStack: number,
  totalInStack: number,
): [number, number] {
  if (totalInStack <= 1) return [0, 0];

  const d = PAWN_STACK_OFFSET;
  if (totalInStack === 2) {
    return indexInStack === 0 ? [-d, 0] : [d, 0];
  }
  if (totalInStack === 3) {
    const coords: [number, number][] = [
      [0, -d],
      [-d, d * 0.8],
      [d, d * 0.8],
    ];
    return coords[indexInStack % 3];
  }
  // 4+ pawns arranged in a circle
  const angle = (indexInStack / totalInStack) * Math.PI * 2 + Math.PI / 4;
  return [Math.cos(angle) * d * 1.15, Math.sin(angle) * d * 1.15];
}

export function getPawnWorldPosition(
  playerId: number,
  pawnIndex: number,
  pathIndex: number,
  isFinished: boolean,
  stackOffset2D: [number, number] = [0, 0],
): [number, number, number] {
  if (isFinished) {
    return getFinishedPawnPosition(playerId, pawnIndex);
  }
  if (pathIndex < 0) {
    return getHomeYardSlotPosition(playerId, pawnIndex);
  }

  const tileIdx = getTileAtPathIndex(playerId, pathIndex);
  if (tileIdx < 0) return [0, 0.14, 0];

  const pos = TILE_POSITIONS[tileIdx];
  const tileSurfaceY = SAFE_ZONE_INDICES.has(tileIdx) ? 0.11 : 0.065;
  return [pos[0] + stackOffset2D[0], tileSurfaceY, pos[2] + stackOffset2D[1]];
}
