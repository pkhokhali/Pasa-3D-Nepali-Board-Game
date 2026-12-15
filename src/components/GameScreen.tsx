/**
 * GameScreen.tsx — Main 3D viewport + responsive CameraRig + AI controller + UI HUD.
 */
import React, { Suspense, useRef, useEffect, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Canvas, useFrame, useThree } from '@react-three/fiber/native';
import * as THREE from 'three';
import { PhysicsProvider, usePhysicsWorld } from '../physics/usePhysicsWorld';
import Board from './Board';
import Shell, { ShellRef } from './Shell';
import ShellEvaluator from './ShellEvaluator';
import Pawn from './Pawn';
import ShellController, { useThrowStore } from './ShellController';
import { ScoreDisplay } from '../ui/ScoreDisplay';
import { TurnIndicator } from '../ui/TurnIndicator';
import { ThrowPrompt } from '../ui/ThrowPrompt';
import { RulesModal } from '../ui/RulesModal';
import { VictoryModal } from '../ui/VictoryModal';
import { useGameStore } from '../store/useGameStore';
import {
  CAMERA_FOV,
  SHELL_COUNT,
  THEME,
} from '../constants/gameConfig';
import {
  getTileAtPathIndex,
  getStackOffset2D,
} from '../constants/boardLayout';
import { GamePhase } from '../types/game';

// ─── Shell Spawn Cluster ────────────────────────────────────────────────────

const SHELL_INITIAL_POSITIONS: [number, number, number][] = [
  [-0.55, 2.2, -0.35],
  [0.0, 2.35, -0.45],
  [0.55, 2.2, -0.35],
  [-0.35, 2.1, 0.15],
  [0.35, 2.15, 0.15],
  [-0.15, 2.4, 0.55],
  [0.25, 2.3, 0.55],
];

// ─── Responsive Camera Rig ──────────────────────────────────────────────────

const TARGET_POS = new THREE.Vector3();
const LOOK_AT = new THREE.Vector3();

const CameraRig: React.FC = () => {
  const { camera, size } = useThree();
  const cameraMode = useGameStore((s) => s.cameraMode);

  useFrame(() => {
    const aspect = Math.max(0.35, size.width / Math.max(1, size.height));
    const vFovRad = (CAMERA_FOV * Math.PI) / 180;
    const tanHalfV = Math.tan(vFovRad / 2);
    const tanHalfH = tanHalfV * aspect;

    // Fit full 10.6-unit board width & depth comfortably between top/bottom HUD
    const halfSpan = 5.45;
    const distForWidth = halfSpan / tanHalfH;
    const distForHeight = (halfSpan * 1.18) / tanHalfV;
    const baseDist = Math.max(distForWidth, distForHeight);

    if (cameraMode === 'TOP_DOWN') {
      TARGET_POS.set(0, baseDist * 1.02, 0.01);
      LOOK_AT.set(0, 0, 0);
    } else {
      TARGET_POS.set(0, baseDist * 0.90, baseDist * 0.44);
      LOOK_AT.set(0, -0.15, 0.15);
    }

    camera.position.lerp(TARGET_POS, 0.12);
    camera.lookAt(LOOK_AT);
  });

  return null;
};

// ─── Shell Manager (inside Canvas) ──────────────────────────────────────────

const ShellManager: React.FC = () => {
  const shellRefs = useRef<(ShellRef | null)[]>(
    new Array(SHELL_COUNT).fill(null),
  );

  const phase = useGameStore((s) => s.phase);
  const shells = useGameStore((s) => s.shells);
  const lastRoll = useGameStore((s) => s.lastRoll);
  const { startSimulation } = usePhysicsWorld();
  const pendingCommand = useThrowStore((s) => s.pendingCommand);
  const markLaunched = useThrowStore((s) => s.markLaunched);

  useEffect(() => {
    if (!pendingCommand || phase !== GamePhase.SHELL_THROW) return;

    const { throwId, dirX, dirZ, power } = pendingCommand;

    // Launch all 7 cowries synchronously with real linear + angular velocities
    for (let i = 0; i < SHELL_COUNT; i++) {
      const ref = shellRefs.current[i];
      if (!ref) continue;

      const basePos = SHELL_INITIAL_POSITIONS[i];
      const spawnPos: [number, number, number] = [
        basePos[0] + (Math.random() - 0.5) * 0.15,
        basePos[1] + Math.random() * 0.25,
        basePos[2] + (Math.random() - 0.5) * 0.15,
      ];

      const vel: [number, number, number] = [
        (dirX * 1.6 + (Math.random() - 0.5) * 2.4) * power,
        (2.4 + Math.random() * 1.6) * power,
        (dirZ * 1.6 + (Math.random() - 0.5) * 2.4) * power,
      ];

      const angVel: [number, number, number] = [
        (Math.random() - 0.5) * 24,
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 24,
      ];

      const randEuler: [number, number, number] = [
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      ];

      ref.launch(spawnPos, vel, angVel, randEuler);
    }

    startSimulation();
    markLaunched(throwId);
  }, [pendingCommand, phase, startSimulation, markLaunched]);

  const showShells =
    phase === GamePhase.SHELL_THROW ||
    phase === GamePhase.SCORE_CHECK ||
    (phase === GamePhase.SELECT_MOVE && lastRoll !== null);

  return (
    <>
      {SHELL_INITIAL_POSITIONS.map((pos, i) => (
        <Shell
          key={`shell-${i}`}
          index={i}
          initialPosition={pos}
          visible={showShells}
          highlightMouthUp={Boolean(shells[i]?.settled && shells[i]?.mouthUp)}
          ref={(el) => {
            if (shellRefs.current) shellRefs.current[i] = el;
          }}
        />
      ))}

      <ShellEvaluator shellRefs={shellRefs} />
    </>
  );
};

// ─── Pawn Renderer (with cross-player Safe Zone stacking) ───────────────────

const PawnRenderer: React.FC = () => {
  const players = useGameStore((s) => s.players);
  const tiles = useGameStore((s) => s.tiles);
  const phase = useGameStore((s) => s.phase);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const lastRoll = useGameStore((s) => s.lastRoll);
  const getValidMoves = useGameStore((s) => s.getValidMoves);

  const currentPlayer = players[currentPlayerIndex];
  const movableSet = useMemo(() => {
    if (
      phase !== GamePhase.SELECT_MOVE ||
      !lastRoll ||
      !currentPlayer ||
      currentPlayer.isAI
    ) {
      return new Set<string>();
    }
    return new Set(getValidMoves());
  }, [phase, lastRoll, currentPlayer, getValidMoves]);

  return (
    <>
      {players.map((player) => {
        if (!player.isActive) return null;
        return player.pawns.map((pawn) => {
          let stackOffset2D: [number, number] = [0, 0];
          if (pawn.pathIndex >= 0 && !pawn.isFinished) {
            const tileIdx = getTileAtPathIndex(player.id, pawn.pathIndex);
            const tile = tileIdx >= 0 ? tiles[tileIdx] : undefined;
            if (tile && tile.occupants.length > 1) {
              const idxInStack = tile.occupants.indexOf(pawn.id);
              stackOffset2D = getStackOffset2D(
                Math.max(0, idxInStack),
                tile.occupants.length,
              );
            }
          }

          return (
            <Pawn
              key={pawn.id}
              pawnId={pawn.id}
              playerId={player.id}
              pawnIndex={pawn.pawnIndex}
              color={player.color}
              accentColor={player.accentColor}
              pathIndex={pawn.pathIndex}
              isFinished={pawn.isFinished}
              stackOffset2D={stackOffset2D}
              isMovable={movableSet.has(pawn.id)}
            />
          );
        });
      })}
    </>
  );
};

// ─── AI Turn Controller ─────────────────────────────────────────────────────

const AITurnController: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);
  const currentPlayer = useGameStore((s) => s.players[s.currentPlayerIndex]);
  const winner = useGameStore((s) => s.winner);
  const turnNumber = useGameStore((s) => s.turnNumber);
  const triggerThrow = useThrowStore((s) => s.triggerThrow);

  useEffect(() => {
    if (winner !== null) return;
    if (phase !== GamePhase.TURN_START) return;
    if (!currentPlayer?.isAI) return;

    const timer = setTimeout(() => {
      const dirX = (Math.random() - 0.5) * 0.7;
      const dirZ = (Math.random() - 0.5) * 0.7;
      const power = 0.95 + Math.random() * 0.35;
      triggerThrow(dirX, dirZ, power);
    }, 650);

    return () => clearTimeout(timer);
  }, [phase, currentPlayerIndex, currentPlayer?.isAI, winner, turnNumber, triggerThrow]);

  return null;
};

// ─── Main GameScreen ────────────────────────────────────────────────────────

export const GameScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <AITurnController />

      {/* 3D Viewport wrapped in smart swipe handler */}
      <ShellController>
        <Canvas
          style={styles.canvas}
          camera={{ position: [0, 18, 9], fov: CAMERA_FOV }}
          gl={{ preserveDrawingBuffer: true, alpha: false }}
        >
          <color attach="background" args={[THEME.bgDeep]} />
          <Suspense fallback={null}>
            <CameraRig />
            <PhysicsProvider>
              <Board />
              <ShellManager />
              <PawnRenderer />
            </PhysicsProvider>
          </Suspense>
        </Canvas>
      </ShellController>

      {/* Royal Nepali Heritage HUD Overlay */}
      <View style={styles.uiOverlay} pointerEvents="box-none">
        <TurnIndicator />
        <ScoreDisplay />
        <ThrowPrompt />
      </View>

      {/* Modals */}
      <RulesModal />
      <VictoryModal />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bgDeep,
  },
  canvas: {
    flex: 1,
  },
  uiOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
});
