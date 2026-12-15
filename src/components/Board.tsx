/**
 * Board.tsx — Carved walnut & aged-brass Nepali Pasa cross-board.
 *
 * Renders:
 *   - Warm 3-point lighting & deep mahogany table plane
 *   - Cross-shaped walnut board with raised brass border rails
 *   - Layered Charkoni (center temple lotus hub)
 *   - 4 diagonal Home Yards with player-colored trim and 4 recessed goti plinths
 *   - All 96 arm tiles with interactive destination highlights
 */
import React, { useMemo, useCallback } from 'react';
import { useGameStore } from '../store/useGameStore';
import {
  BOARD_COLOR,
  CHARKONI_COLOR,
  TILE_STEP,
  ARM_ROWS,
  SUN_POSITION,
  SUN_INTENSITY,
  AMBIENT_INTENSITY,
  PLAYER_COLORS,
  THEME,
} from '../constants/gameConfig';
import {
  getTileAtPathIndex,
  HOME_YARD_CENTERS,
} from '../constants/boardLayout';
import { GamePhase, PawnId } from '../types/game';
import Tile from './Tile';

const YARD_SLOT_OFFSETS: ReadonlyArray<[number, number]> = [
  [-0.32, -0.32],
  [0.32, -0.32],
  [-0.32, 0.32],
  [0.32, 0.32],
];

const Board: React.FC = React.memo(() => {
  const tiles = useGameStore((s) => s.tiles);
  const phase = useGameStore((s) => s.phase);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const players = useGameStore((s) => s.players);
  const lastRoll = useGameStore((s) => s.lastRoll);
  const getValidMoves = useGameStore((s) => s.getValidMoves);
  const selectPawn = useGameStore((s) => s.selectPawn);

  const currentPlayer = players[currentPlayerIndex];
  const isHumanSelecting =
    phase === GamePhase.SELECT_MOVE &&
    currentPlayer !== undefined &&
    !currentPlayer.isAI;

  /**
   * Map highlighted destination tileIndex → pawnId so tapping a glowing tile
   * moves the pawn that lands there.
   */
  const destinationTileToPawn = useMemo(() => {
    const map = new Map<number, PawnId>();
    if (!isHumanSelecting || !lastRoll) return map;

    const validPawnIds = getValidMoves();
    for (const pawnId of validPawnIds) {
      const pawn = currentPlayer.pawns.find((p) => p.id === pawnId);
      if (!pawn) continue;

      const newPathIndex =
        pawn.pathIndex === -1
          ? lastRoll.steps - 1
          : pawn.pathIndex + lastRoll.steps;

      const tileIdx = getTileAtPathIndex(currentPlayerIndex, newPathIndex);
      if (tileIdx >= 0 && !map.has(tileIdx)) {
        map.set(tileIdx, pawnId);
      }
    }
    return map;
  }, [isHumanSelecting, lastRoll, currentPlayerIndex, currentPlayer, getValidMoves]);

  const handleTilePress = useCallback(
    (tileIdx: number) => {
      const pawnId = destinationTileToPawn.get(tileIdx);
      if (pawnId) {
        selectPawn(pawnId);
      }
    },
    [destinationTileToPawn, selectPawn],
  );

  // Full span of each cross arm from center: (ARM_ROWS + 1.5) * TILE_STEP = 4.75
  const crossLength = (ARM_ROWS + 1.6) * TILE_STEP * 2; // 9.6
  const crossWidth = TILE_STEP * 3.32; // 1.66
  const trimHeight = 0.08;

  const charkoniHighlighted = destinationTileToPawn.has(96);

  return (
    <group>
      {/* ── Warm Temple Lighting ── */}
      <ambientLight intensity={AMBIENT_INTENSITY} color="#FFF3E0" />
      <directionalLight
        position={SUN_POSITION}
        intensity={SUN_INTENSITY}
        color="#FFF7E6"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <pointLight position={[-5, 5, -5]} intensity={0.45} color="#FFD7A3" />
      <pointLight position={[5, 5, 5]} intensity={0.45} color="#FFE2B8" />

      {/* ── Deep Mahogany Table Surface ── */}
      <mesh
        position={[0, -0.14, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[26, 26]} />
        <meshStandardMaterial color="#180E09" roughness={0.95} metalness={0.04} />
      </mesh>

      {/* ── Carved Dark-Walnut Cross Board Base ── */}
      {/* Vertical (North–South) cross slab */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[crossWidth, 0.11, crossLength]} />
        <meshStandardMaterial color={BOARD_COLOR} roughness={0.82} metalness={0.08} />
      </mesh>
      {/* Horizontal (East–West) cross slab */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[crossLength, 0.11, crossWidth]} />
        <meshStandardMaterial color={BOARD_COLOR} roughness={0.82} metalness={0.08} />
      </mesh>

      {/* ── Aged-Brass Trim Frame Around the Cross ── */}
      <mesh position={[0, -0.075, 0]}>
        <boxGeometry args={[crossWidth + 0.14, trimHeight, crossLength + 0.14]} />
        <meshStandardMaterial color={THEME.brass} roughness={0.38} metalness={0.62} />
      </mesh>
      <mesh position={[0, -0.075, 0]}>
        <boxGeometry args={[crossLength + 0.14, trimHeight, crossWidth + 0.14]} />
        <meshStandardMaterial color={THEME.brass} roughness={0.38} metalness={0.62} />
      </mesh>

      {/* ── Charkoni Center Hub (Layered Temple Lotus) ── */}
      <group
        position={[0, 0.02, 0]}
        onPointerDown={(e) => {
          if (!charkoniHighlighted) return;
          e.stopPropagation();
          handleTilePress(96);
        }}
      >
        {/* Outer brass plinth */}
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[1.44, 0.09, 1.44]} />
          <meshStandardMaterial
            color={THEME.brass}
            roughness={0.35}
            metalness={0.62}
            emissive={charkoniHighlighted ? THEME.goldBright : '#000000'}
            emissiveIntensity={charkoniHighlighted ? 0.5 : 0}
          />
        </mesh>
        {/* Deep crimson octagonal inner sanctuary */}
        <mesh position={[0, 0.045, 0]}>
          <cylinderGeometry args={[0.62, 0.66, 0.07, 8]} />
          <meshStandardMaterial
            color={CHARKONI_COLOR}
            roughness={0.55}
            metalness={0.22}
          />
        </mesh>
        {/* Golden mandala inner ring */}
        <mesh position={[0, 0.084, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.28, 0.42, 8]} />
          <meshStandardMaterial
            color={THEME.gold}
            roughness={0.32}
            metalness={0.7}
          />
        </mesh>
        {/* Center gold emblem */}
        <mesh position={[0, 0.088, 0]}>
          <cylinderGeometry args={[0.16, 0.19, 0.025, 8]} />
          <meshStandardMaterial
            color={THEME.goldBright}
            roughness={0.28}
            metalness={0.75}
          />
        </mesh>
      </group>

      {/* ── 4 Ornate Corner Home Yards ── */}
      {HOME_YARD_CENTERS.map((center, playerIdx) => {
        const player = players[playerIdx];
        const isActiveSeat = player?.isActive ?? true;
        const isCurrentTurn =
          playerIdx === currentPlayerIndex && isActiveSeat;
        const playerColor = PLAYER_COLORS[playerIdx];

        return (
          <group
            key={`yard-${playerIdx}`}
            position={[center[0], -0.02, center[2]]}
            visible={isActiveSeat}
          >
            {/* Outer brass/player-colored frame */}
            <mesh position={[0, -0.02, 0]}>
              <boxGeometry args={[1.56, 0.08, 1.56]} />
              <meshStandardMaterial
                color={isCurrentTurn ? THEME.goldBright : playerColor}
                roughness={0.42}
                metalness={isCurrentTurn ? 0.65 : 0.3}
                emissive={isCurrentTurn ? playerColor : '#000000'}
                emissiveIntensity={isCurrentTurn ? 0.35 : 0}
              />
            </mesh>
            {/* Dark carved inner pad */}
            <mesh position={[0, 0.015, 0]} receiveShadow>
              <boxGeometry args={[1.38, 0.07, 1.38]} />
              <meshStandardMaterial
                color="#26140D"
                roughness={0.8}
                metalness={0.1}
              />
            </mesh>
            {/* 4 circular resting plinths for the player's gotis */}
            {YARD_SLOT_OFFSETS.map((off, slotIdx) => (
              <mesh
                key={`slot-${playerIdx}-${slotIdx}`}
                position={[off[0], 0.055, off[1]]}
              >
                <cylinderGeometry args={[0.17, 0.19, 0.02, 16]} />
                <meshStandardMaterial
                  color={playerColor}
                  roughness={0.5}
                  metalness={0.3}
                />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* ── 96 Arm Tiles ── */}
      {tiles.map((tile) => {
        if (tile.nodeIndex === 96) return null;
        const isHighlighted = destinationTileToPawn.has(tile.nodeIndex);

        return (
          <Tile
            key={tile.nodeIndex}
            nodeIndex={tile.nodeIndex}
            position={tile.position}
            armIndex={tile.armIndex}
            isHomeColumn={tile.isHomeColumn}
            isSafeZone={tile.isSafeZone}
            isHighlighted={isHighlighted}
            onPress={() => handleTilePress(tile.nodeIndex)}
          />
        );
      })}
    </group>
  );
});

Board.displayName = 'Board';

export default Board;
