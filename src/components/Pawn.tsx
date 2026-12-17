/**
 * Pawn.tsx — Bold, Easy-to-Tap Carved Nepali Goti with hop audio & enlarged touch hitbox.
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
import { useSettingsStore } from '../store/useSettingsStore';
import { soundManager } from '../utils/soundManager';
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
  lastHopSoundIdx: number;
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

    useEffect(() => {
      if (groupRef.current && !animRef.current) {
        groupRef.current.position.set(
          restPosition[0],
          restPosition[1],
          restPosition[2],
        );
      }
    }, [restPosition]);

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
      const fastMode = useSettingsStore.getState().fastMode;
      const baseMs =
        totalHops > 10 ? PAWN_FAST_STEP_DURATION_MS : PAWN_STEP_DURATION_MS;
      const stepMs = fastMode ? baseMs * 0.62 : baseMs;

      animRef.current = {
        waypoints,
        stepDurationSec: stepMs / 1000,
        elapsed: 0,
        lastHopSoundIdx: -1,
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

        // Play crisp wooden goti tap once per hop step
        if (hopIdx !== anim.lastHopSoundIdx) {
          anim.lastHopSoundIdx = hopIdx;
          soundManager.playPawnHop(hopIdx);
        }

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

      const targetY = isMovable
        ? restPosition[1] + 0.075 + Math.sin(clock.getElapsedTime() * 6) * 0.045
        : restPosition[1];

      group.position.x += (restPosition[0] - group.position.x) * 0.24;
      group.position.y += (targetY - group.position.y) * 0.24;
      group.position.z += (restPosition[2] - group.position.z) * 0.24;

      if (haloRef.current && isMovable) {
        const s = 1.0 + 0.2 * Math.sin(clock.getElapsedTime() * 6.5);
        haloRef.current.scale.set(s, s, 1);
      }
    });

    const handlePointerDown = (e: any) => {
      if (!isMovable) return;
      e.stopPropagation();
      const phase = useGameStore.getState().phase;
      if (phase === GamePhase.SELECT_MOVE) {
        soundManager.playPawnSelect();
        selectPawn(pawnId);
      }
    };

    const scale = isFinished ? 0.78 : isMovable ? 1.15 : 1.0;

    return (
      <group
        ref={groupRef}
        scale={[scale, scale, scale]}
        onPointerDown={handlePointerDown}
      >
        {/* Invisible enlarged thumb-friendly touch hitbox for movable tokens */}
        {isMovable && (
          <mesh position={[0, PAWN_HEIGHT * 0.55, 0]} onPointerDown={handlePointerDown}>
            <cylinderGeometry args={[0.36, 0.36, 0.92, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}

        {/* Pulsing golden selection halo beneath movable tokens */}
        {isMovable && (
          <mesh
            ref={haloRef}
            position={[0, 0.018, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[PAWN_RADIUS * 1.12, PAWN_RADIUS * 1.62, 22]} />
            <meshBasicMaterial color={THEME.goldBright} />
          </mesh>
        )}

        {/* Heavy Brass Pedestal Base */}
        <mesh position={[0, 0.045, 0]} castShadow>
          <cylinderGeometry
            args={[PAWN_RADIUS * 0.96, PAWN_RADIUS * 1.12, 0.09, 18]}
          />
          <meshStandardMaterial
            color={THEME.gold}
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>

        {/* Sculpted Glossy Lacquer Body */}
        <mesh position={[0, 0.255, 0]} castShadow>
          <cylinderGeometry
            args={[PAWN_RADIUS * 0.54, PAWN_RADIUS * 0.92, PAWN_HEIGHT * 0.62, 18]}
          />
          <meshStandardMaterial
            color={color}
            metalness={0.22}
            roughness={0.28}
            emissive={isMovable ? accentColor : '#000000'}
            emissiveIntensity={isMovable ? 0.36 : 0}
          />
        </mesh>

        {/* Gold Neck Ring */}
        <mesh position={[0, 0.435, 0]}>
          <cylinderGeometry
            args={[PAWN_RADIUS * 0.66, PAWN_RADIUS * 0.66, 0.042, 18]}
          />
          <meshStandardMaterial
            color={THEME.goldBright}
            metalness={0.76}
            roughness={0.22}
          />
        </mesh>

        {/* Glossy Rounded Crown Finial */}
        <mesh position={[0, 0.545, 0]} castShadow>
          <sphereGeometry args={[PAWN_RADIUS * 0.72, 18, 14]} />
          <meshStandardMaterial
            color={color}
            metalness={0.24}
            roughness={0.22}
            emissive={isMovable ? accentColor : '#000000'}
            emissiveIntensity={isMovable ? 0.4 : 0}
          />
        </mesh>
      </group>
    );
  },
);

Pawn.displayName = 'Pawn';

export default Pawn;
