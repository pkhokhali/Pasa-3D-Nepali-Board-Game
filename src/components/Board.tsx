/**
 * Board.tsx — Carved walnut & aged-brass Nepali Pasa cross-board.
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
  [-0.34, -0.34],
  [0.34, -0.34],
  [-0.34, 0.34],
  [0.34, 0.34],
];

const Board: React.FC = React.memo(() => {
  const tiles = useGameStore((s) => s.tiles);
  const phase = useGameStore((s) => s.phase);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const players = useGameStore((s) => s.players);
  const pawnsPerPlayer = useGameStore((s) => s.pawnsPerPlayer);
  const lastRoll = useGameStore((s) => s.lastRoll);
  const getValidMoves = useGameStore((s) => s.getValidMoves);
  const selectPawn = useGameStore((s) => s.selectPawn);

  const currentPlayer = players[currentPlayerIndex];
  const isHumanSelecting =
    phase === GamePhase.SELECT_MOVE &&
    currentPlayer !== undefined &&
    !currentPlayer.isAI;

  /**
   * Map highlighted destination tileIndex → { pawnId, isCapture }
   */
  const destinationMeta = useMemo(() => {
    const map = new Map<number, { pawnId: PawnId; isCapture: boolean }>();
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
      if (tileIdx < 0) continue;

      const tile = tiles[tileIdx];
      const isCapture = Boolean(
        tile &&
          !tile.isSafeZone &&
          tile.occupants.some(
            (occId) => !currentPlayer.pawns.some((pw) => pw.id === occId),
          ),
      );

      if (!map.has(tileIdx) || isCapture) {
        map.set(tileIdx, { pawnId, isCapture });
      }
    }
    return map;
  }, [
    isHumanSelecting,
    lastRoll,
    currentPlayerIndex,
    currentPlayer,
    tiles,
    getValidMoves,
  ]);

  const handleTilePress = useCallback(
    (tileIdx: number) => {
      const info = destinationMeta.get(tileIdx);
      if (info) {
        selectPawn(info.pawnId);
      }
    },
    [destinationMeta, selectPawn],
  );

  const crossLength = (ARM_ROWS + 1.55) * TILE_STEP * 2;
  const crossWidth = TILE_STEP * 3.30;
  const trimHeight = 0.085;
  const charkoniHighlighted = destinationMeta.has(96);

  return (
    <group>
      {/* ── Bright Sunlit Courtyard Lighting ── */}
      <ambientLight intensity={AMBIENT_INTENSITY} color="#FFF8EB" />
      <hemisphereLight args={['#FFF6E5', '#8C5A3C', 0.85]} />
      <directionalLight
        position={SUN_POSITION}
        intensity={SUN_INTENSITY}
        color="#FFF9ED"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <pointLight position={[-5, 6, -5]} intensity={0.55} color="#FFE4B5" />
      <pointLight position={[5, 6, 5]} intensity={0.55} color="#FFE8C2" />

      {/* ── Warm Sunlit Sandalwood Tabletop ── */}
      <mesh
        position={[0, -0.15, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#593825" roughness={0.88} metalness={0.05} />
      </mesh>

      {/* ── Woven Nepali Dhaka Crimson & Gold Decorative Mat Under Board ── */}
      <mesh position={[0, -0.135, 0]} receiveShadow>
        <boxGeometry args={[10.1, 0.02, 10.1]} />
        <meshStandardMaterial color="#7A1F1F" roughness={0.92} metalness={0.04} />
      </mesh>
      <mesh position={[0, -0.128, 0]}>
        <boxGeometry args={[9.75, 0.015, 9.75]} />
        <meshStandardMaterial color={THEME.gold} roughness={0.55} metalness={0.45} />
      </mesh>
      <mesh position={[0, -0.122, 0]}>
        <boxGeometry args={[9.45, 0.014, 9.45]} />
        <meshStandardMaterial color="#4A2B1A" roughness={0.88} metalness={0.05} />
      </mesh>

      {/* ── Carved Dark-Walnut Cross Board Base ── */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[crossWidth, 0.12, crossLength]} />
        <meshStandardMaterial color={BOARD_COLOR} roughness={0.8} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[crossLength, 0.12, crossWidth]} />
        <meshStandardMaterial color={BOARD_COLOR} roughness={0.8} metalness={0.08} />
      </mesh>

      {/* ── Aged-Brass Trim Frame ── */}
      <mesh position={[0, -0.075, 0]}>
        <boxGeometry args={[crossWidth + 0.14, trimHeight, crossLength + 0.14]} />
        <meshStandardMaterial color={THEME.brass} roughness={0.35} metalness={0.65} />
      </mesh>
      <mesh position={[0, -0.075, 0]}>
        <boxGeometry args={[crossLength + 0.14, trimHeight, crossWidth + 0.14]} />
        <meshStandardMaterial color={THEME.brass} roughness={0.35} metalness={0.65} />
      </mesh>

      {/* ── Charkoni Center Hub ── */}
      <group
        position={[0, 0.02, 0]}
        onPointerDown={(e) => {
          if (!charkoniHighlighted) return;
          e.stopPropagation();
          handleTilePress(96);
        }}
      >
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[1.46, 0.09, 1.46]} />
          <meshStandardMaterial
            color={THEME.brass}
            roughness={0.34}
            metalness={0.64}
            emissive={charkoniHighlighted ? THEME.goldBright : '#000000'}
            emissiveIntensity={charkoniHighlighted ? 0.55 : 0}
          />
        </mesh>
        <mesh position={[0, 0.048, 0]}>
          <cylinderGeometry args={[0.63, 0.67, 0.075, 8]} />
          <meshStandardMaterial color={CHARKONI_COLOR} roughness={0.52} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0.088, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.29, 0.43, 8]} />
          <meshStandardMaterial color={THEME.gold} roughness={0.3} metalness={0.72} />
        </mesh>
        <mesh position={[0, 0.092, 0]}>
          <cylinderGeometry args={[0.17, 0.2, 0.026, 8]} />
          <meshStandardMaterial color={THEME.goldBright} roughness={0.26} metalness={0.76} />
        </mesh>
      </group>

      {/* ── 4 Ornate Corner Home Yards ── */}
      {HOME_YARD_CENTERS.map((center, playerIdx) => {
        const player = players[playerIdx];
        const isActiveSeat = player?.isActive ?? true;
        const isCurrentTurn = playerIdx === currentPlayerIndex && isActiveSeat;
        const playerColor = PLAYER_COLORS[playerIdx];

        return (
          <group
            key={`yard-${playerIdx}`}
            position={[center[0], -0.02, center[2]]}
            visible={isActiveSeat}
          >
            <mesh position={[0, -0.02, 0]}>
              <boxGeometry args={[1.64, 0.085, 1.64]} />
              <meshStandardMaterial
                color={isCurrentTurn ? THEME.goldBright : playerColor}
                roughness={0.38}
                metalness={isCurrentTurn ? 0.68 : 0.32}
                emissive={isCurrentTurn ? playerColor : '#000000'}
                emissiveIntensity={isCurrentTurn ? 0.38 : 0}
              />
            </mesh>
            <mesh position={[0, 0.015, 0]} receiveShadow>
              <boxGeometry args={[1.44, 0.075, 1.44]} />
              <meshStandardMaterial color="#EAD7B7" roughness={0.68} metalness={0.06} />
            </mesh>
            {YARD_SLOT_OFFSETS.slice(0, pawnsPerPlayer).map((off, slotIdx) => (
              <mesh
                key={`slot-${playerIdx}-${slotIdx}`}
                position={[off[0], 0.058, off[1]]}
              >
                <cylinderGeometry args={[0.20, 0.22, 0.022, 16]} />
                <meshStandardMaterial color={playerColor} roughness={0.48} metalness={0.32} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* ── 96 Arm Tiles ── */}
      {tiles.map((tile) => {
        if (tile.nodeIndex === 96) return null;
        const dest = destinationMeta.get(tile.nodeIndex);

        return (
          <Tile
            key={tile.nodeIndex}
            nodeIndex={tile.nodeIndex}
            position={tile.position}
            armIndex={tile.armIndex}
            isHomeColumn={tile.isHomeColumn}
            isSafeZone={tile.isSafeZone}
            isHighlighted={Boolean(dest)}
            isCaptureTarget={Boolean(dest?.isCapture)}
            onPress={() => handleTilePress(tile.nodeIndex)}
          />
        );
      })}
    </group>
  );
});

Board.displayName = 'Board';

export default Board;
