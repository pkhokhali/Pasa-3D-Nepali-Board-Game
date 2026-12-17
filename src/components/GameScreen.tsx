/**
 * GameScreen.tsx — Edge-to-edge 3D board + dynamic throw-zoom CameraRig + natural floor-toss shells.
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
import { SettingsModal } from '../ui/SettingsModal';
import { TutorialModal } from '../ui/TutorialModal';
import { VictoryModal } from '../ui/VictoryModal';
import { useGameStore } from '../store/useGameStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { CAMERA_FOV, SHELL_COUNT, THEME } from '../constants/gameConfig';
import { getTileAtPathIndex, getStackOffset2D } from '../constants/boardLayout';
import { GamePhase } from '../types/game';

/**
 * Visible foreground Fling Tray cluster where all 7 cowries rest on your turn
 * so players immediately see the cowries and know exactly where to fling!
 */
const SHELL_FLING_TRAY_POSITIONS: [number, number, number][] = [
  [-0.68, 0.36, 2.72],
  [-0.22, 0.36, 2.66],
  [0.24, 0.36, 2.66],
  [0.68, 0.36, 2.72],
  [-0.44, 0.36, 3.16],
  [0.02, 0.36, 3.22],
  [0.46, 0.36, 3.16],
];

// ─── Responsive Edge-to-Edge CameraRig with Dynamic Throw-Zoom ──────────────

const TARGET_POS = new THREE.Vector3();
const LOOK_AT = new THREE.Vector3();

const CameraRig: React.FC = () => {
  const { camera, size } = useThree();
  const cameraMode = useGameStore((s) => s.cameraMode);
  const phase = useGameStore((s) => s.phase);

  useFrame(() => {
    const aspect = Math.max(0.35, size.width / Math.max(1, size.height));
    const vFovRad = (CAMERA_FOV * Math.PI) / 180;
    const tanHalfV = Math.tan(vFovRad / 2);
    const tanHalfH = tanHalfV * aspect;

    // Tight edge-to-edge framing so the 3D board fills ~95% of phone screen width!
    const halfSpan = 4.78;
    const distForWidth = halfSpan / tanHalfH;
    const distForHeight = (halfSpan * 1.06) / tanHalfV;
    let baseDist = Math.max(distForWidth, distForHeight);

    // Zoom smoothly closer during cowrie toss & reveal so shells feel big & dramatic!
    const isThrowFocus =
      phase === GamePhase.SHELL_THROW || phase === GamePhase.SCORE_CHECK;
    if (isThrowFocus) {
      baseDist *= 0.84;
    }

    if (cameraMode === 'TOP_DOWN') {
      TARGET_POS.set(0, baseDist * 0.98, 0.01);
      LOOK_AT.set(0, 0, 0);
    } else {
      TARGET_POS.set(0, baseDist * 0.86, baseDist * 0.44);
      LOOK_AT.set(0, -0.05, 0.08);
    }

    camera.position.lerp(TARGET_POS, 0.11);
    camera.lookAt(LOOK_AT);
  });

  return null;
};

// ─── Shell Manager (Natural Hand-Fling Floor Toss) ──────────────────────────

const ShellManager: React.FC = () => {
  const shellRefs = useRef<(ShellRef | null)[]>(
    new Array(SHELL_COUNT).fill(null),
  );

  const phase = useGameStore((s) => s.phase);
  const shells = useGameStore((s) => s.shells);
  const lastRoll = useGameStore((s) => s.lastRoll);
  const currentPlayer = useGameStore((s) => s.players[s.currentPlayerIndex]);
  const winner = useGameStore((s) => s.winner);
  const { startSimulation, stopSimulation } = usePhysicsWorld();
  const pendingCommand = useThrowStore((s) => s.pendingCommand);
  const markLaunched = useThrowStore((s) => s.markLaunched);

  const isHumanReadyToFling =
    phase === GamePhase.TURN_START &&
    winner === null &&
    currentPlayer !== undefined &&
    !currentPlayer.isAI;

  // Arrange all 7 cowries visibly inside the glowing Fling Tray on human TURN_START!
  useEffect(() => {
    if (!isHumanReadyToFling) return;
    stopSimulation();
    for (let i = 0; i < SHELL_COUNT; i++) {
      const ref = shellRefs.current[i];
      if (!ref) continue;
      ref.resetPosition(SHELL_FLING_TRAY_POSITIONS[i]);
    }
  }, [isHumanReadyToFling, stopSimulation]);

  useEffect(() => {
    if (!pendingCommand || phase !== GamePhase.SHELL_THROW) return;

    const { throwId, dirX, dirZ, power } = pendingCommand;

    for (let i = 0; i < SHELL_COUNT; i++) {
      const ref = shellRefs.current[i];
      if (!ref) continue;

      const basePos = SHELL_FLING_TRAY_POSITIONS[i];
      const spawnPos: [number, number, number] = [
        basePos[0] + (Math.random() - 0.5) * 0.14,
        1.15 + Math.random() * 0.2,
        2.15 + (Math.random() - 0.5) * 0.25,
      ];

      // Forward-arcing floor toss so shells hit the wooden board, bounce, and skitter!
      const vel: [number, number, number] = [
        (dirX * 1.45 + (Math.random() - 0.5) * 1.9) * power,
        (2.65 + Math.random() * 1.35) * power,
        (dirZ * 2.65 + (Math.random() - 0.5) * 1.2) * power,
      ];

      const angVel: [number, number, number] = [
        (Math.random() - 0.5) * 26,
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 26,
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
    isHumanReadyToFling ||
    phase === GamePhase.SHELL_THROW ||
    phase === GamePhase.SCORE_CHECK ||
    (phase === GamePhase.SELECT_MOVE && lastRoll !== null);

  return (
    <>
      {/* Glowing Carved Brass Fling Tray visible on human TURN_START */}
      {isHumanReadyToFling && (
        <group position={[0, 0.23, 2.92]}>
          <mesh>
            <cylinderGeometry args={[1.18, 1.24, 0.06, 28]} />
            <meshStandardMaterial
              color="#4A2414"
              roughness={0.55}
              metalness={0.2}
            />
          </mesh>
          <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.05, 1.22, 28]} />
            <meshBasicMaterial color={THEME.goldBright} />
          </mesh>
        </group>
      )}

      {SHELL_FLING_TRAY_POSITIONS.map((pos, i) => (
        <Shell
          key={`shell-${i}`}
          index={i}
          initialPosition={pos}
          visible={showShells}
          highlightMouthUp={
            isHumanReadyToFling ||
            Boolean(shells[i]?.settled && shells[i]?.mouthUp)
          }
          ref={(el) => {
            if (shellRefs.current) shellRefs.current[i] = el;
          }}
        />
      ))}

      <ShellEvaluator shellRefs={shellRefs} />
    </>
  );
};

// ─── Pawn Renderer ──────────────────────────────────────────────────────────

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

    const delay = useSettingsStore.getState().fastMode ? 350 : 620;
    const timer = setTimeout(() => {
      const dirX = (Math.random() - 0.5) * 0.7;
      const dirZ = -0.95 - Math.random() * 0.45;
      const power = 0.95 + Math.random() * 0.3;
      triggerThrow(dirX, dirZ, power);
    }, delay);

    return () => clearTimeout(timer);
  }, [phase, currentPlayerIndex, currentPlayer?.isAI, winner, turnNumber, triggerThrow]);

  return null;
};

// ─── Main GameScreen ────────────────────────────────────────────────────────

export const GameScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <AITurnController />

      <ShellController>
        <Canvas
          style={styles.canvas}
          camera={{ position: [0, 16, 8], fov: CAMERA_FOV }}
          gl={{ preserveDrawingBuffer: true, alpha: false }}
        >
          <color attach="background" args={[THEME.bgCanvas]} />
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

      <View style={styles.uiOverlay} pointerEvents="box-none">
        <TurnIndicator />
        <ScoreDisplay />
        <ThrowPrompt />
      </View>

      <RulesModal />
      <SettingsModal />
      <TutorialModal />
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
