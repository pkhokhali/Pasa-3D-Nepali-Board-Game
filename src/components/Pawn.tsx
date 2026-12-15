/**
 * Pawn.tsx — Carved Nepali Goti with step-by-step tile hopping & selection glow.
 *
 * Uses a lightweight useFrame animation loop for smooth 60 FPS parabolic hops
 * along every tile of PLAYER_PATHS[playerId], calling completeMove() on landing.
 */
import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import {
  PAWN_RADIUS,
  PAWN_HEIGHT,
  PAWN_HOP_HEIGHT,
  PAWN_STEP_DURATION_MS,
  PAWN_FAST_STEP_DURATION_MS,
  THEME,
} from '../constants/gameConfig';
import { getPawnWorldPosition } from '../constants/boardLayout';
import { useGameStore } from '../store/useGameStore';
import { GamePhase } from '../types/game';

interface PawnProps {
  pawnId: string;
  playerId: number;
  pawnIndex: number;
  color: string;
  accentColor: string;
  pathIndex: number;
  isFinished: boolean;
  stackOffset2D: [number, number];
  isMovable: boolean;
}

interface HopAnimation {
  waypoints: [number, number, number][];
  stepDurationSec: number;
  elapsed: number;
  completed: boolean;
}

const Pawn: React.FC<PawnProps> = React.memo(
  ({
    pawnId,
    playerId,
    pawnIndex,
    color,
    accentColor,
    pathIndex,
    isFinished,
    stackOffset2D,
    isMovable,
  }) => {
    const groupRef = useRef<THREE.Group>(null);
    const haloRef = useRef<THREE.Mesh>(null);
    const animRef = useRef<HopAnimation | null>(null);

    const movingPawn = useGameStore((s) => s.movingPawn);
    const selectPawn = useGameStore((s) => s.selectPawn);
    const completeMove = useGameStore((s) => s.completeMove);

    const restPosition = useMemo(
      () =>
        getPawnWorldPosition(
          playerId,
          pawnIndex,
          pathIndex,
          isFinished,
          stackOffset2D,
        ),
      [playerId, pawnIndex, pathIndex, isFinished, stackOffset2D],
    );

    // Initialize or snap resting position when not hopping
    useEffect(() => {
      if (groupRef.current && !animRef.current) {
        groupRef.current.position.set(
          restPosition[0],
          restPosition[1],
          restPosition[2],
        );
      }
    }, [restPosition]);

    // Trigger step-by-step hop sequence when this pawn is the movingPawn
    const isMoving = movingPawn?.pawnId === pawnId;
    useEffect(() => {
      if (!isMoving || !movingPawn) {
        animRef.current = null;
        return;
      }

      const waypoints: [number, number, number][] = [];
      const startPos = getPawnWorldPosition(
        playerId,
        pawnIndex,
        movingPawn.fromPathIndex,
        false,
        stackOffset2D,
      );
      waypoints.push(startPos);

      const firstStep = Math.max(0, movingPawn.fromPathIndex + 1);
      for (let idx = firstStep; idx <= movingPawn.toPathIndex; idx++) {
        const isLast = idx === movingPawn.toPathIndex;
        const willFinish = isLast && idx >= 72;
        waypoints.push(
          getPawnWorldPosition(playerId, pawnIndex, idx, willFinish, [0, 0]),
        );
      }

      const totalHops = Math.max(1, waypoints.length - 1);
      const stepMs =
        totalHops > 10 ? PAWN_FAST_STEP_DURATION_MS : PAWN_STEP_DURATION_MS;

      animRef.current = {
        waypoints,
        stepDurationSec: stepMs / 1000,
        elapsed: 0,
        completed: false,
      };
    }, [isMoving, movingPawn, playerId, pawnIndex, stackOffset2D]);

    useFrame(({ clock }, delta) => {
      const group = groupRef.current;
      if (!group) return;

      const anim = animRef.current;
      if (anim && !anim.completed) {
        anim.elapsed += Math.min(delta, 0.05);
        const totalHops = anim.waypoints.length - 1;

        if (totalHops <= 0) {
          anim.completed = true;
          completeMove();
          return;
        }

        const rawProgress = anim.elapsed / anim.stepDurationSec;
        const hopIdx = Math.min(Math.floor(rawProgress), totalHops - 1);
        const t = Math.min(rawProgress - hopIdx, 1);

        const from = anim.waypoints[hopIdx];
        const to = anim.waypoints[hopIdx + 1];

        const x = from[0] + (to[0] - from[0]) * t;
        const z = from[2] + (to[2] - from[2]) * t;
        const baseY = from[1] + (to[1] - from[1]) * t;
        const arcY = Math.sin(t * Math.PI) * PAWN_HOP_HEIGHT;

        group.position.set(x, baseY + arcY, z);

        if (rawProgress >= totalHops) {
          const finalPos = anim.waypoints[totalHops];
          group.position.set(finalPos[0], finalPos[1], finalPos[2]);
          anim.completed = true;
          animRef.current = null;
          completeMove();
        }
        return;
      }

      // Idle smooth lerp to rest position + gentle bob when movable
      const targetY = isMovable
        ? restPosition[1] + 0.055 + Math.sin(clock.getElapsedTime() * 5.5) * 0.035
        : restPosition[1];

      group.position.x += (restPosition[0] - group.position.x) * 0.22;
      group.position.y += (targetY - group.position.y) * 0.22;
      group.position.z += (restPosition[2] - group.position.z) * 0.22;

      if (haloRef.current && isMovable) {
        const s = 1.0 + 0.16 * Math.sin(clock.getElapsedTime() * 6);
        haloRef.current.scale.set(s, s, 1);
      }
    });

    const handlePointerDown = (e: any) => {
      if (!isMovable) return;
      e.stopPropagation();
      const phase = useGameStore.getState().phase;
      if (phase === GamePhase.SELECT_MOVE) {
        selectPawn(pawnId);
      }
    };

    const scale = isFinished ? 0.82 : 1.0;

    return (
      <group
        ref={groupRef}
        scale={[scale, scale, scale]}
        onPointerDown={handlePointerDown}
      >
        {/* Pulsing golden selection halo beneath movable pawns */}
        {isMovable && (
          <mesh
            ref={haloRef}
            position={[0, 0.015, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[PAWN_RADIUS * 1.15, PAWN_RADIUS * 1.65, 20]} />
            <meshBasicMaterial color={THEME.goldBright} />
          </mesh>
        )}

        {/* Brass Base Plinth */}
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[PAWN_RADIUS * 0.95, PAWN_RADIUS * 1.08, 0.06, 16]} />
          <meshStandardMaterial
            color={THEME.gold}
            metalness={0.68}
            roughness={0.28}
          />
        </mesh>

        {/* Carved Lacquer Body (tapered goti silhouette) */}
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry
            args={[PAWN_RADIUS * 0.52, PAWN_RADIUS * 0.9, PAWN_HEIGHT * 0.65, 16]}
          />
          <meshStandardMaterial
            color={color}
            metalness={0.22}
            roughness={0.34}
            emissive={isMovable ? accentColor : '#000000'}
            emissiveIntensity={isMovable ? 0.3 : 0}
          />
        </mesh>

        {/* Gold Neck Collar */}
        <mesh position={[0, 0.305, 0]}>
          <cylinderGeometry args={[PAWN_RADIUS * 0.62, PAWN_RADIUS * 0.62, 0.03, 16]} />
          <meshStandardMaterial
            color={THEME.goldBright}
            metalness={0.72}
            roughness={0.25}
          />
        </mesh>

        {/* Rounded Crown Finial */}
        <mesh position={[0, 0.385, 0]} castShadow>
          <sphereGeometry args={[PAWN_RADIUS * 0.68, 16, 14]} />
          <meshStandardMaterial
            color={color}
            metalness={0.25}
            roughness={0.28}
            emissive={isMovable ? accentColor : '#000000'}
            emissiveIntensity={isMovable ? 0.35 : 0}
          />
        </mesh>
      </group>
    );
  },
);

Pawn.displayName = 'Pawn';

export default Pawn;
