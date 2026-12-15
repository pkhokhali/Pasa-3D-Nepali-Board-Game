/**
 * ShellEvaluator.tsx — Evaluates settled cowrie shells without frame-0 race conditions.
 *
 * Waits for:
 *   1. `activeThrowId` to match a newly launched throw (after velocities are applied).
 *   2. At least `MIN_THROW_SETTLE_SECONDS` (0.8s) of real flight/bounce time.
 *   3. All 7 shells below linear & angular velocity thresholds (or `MAX_THROW_SETTLE_SECONDS`).
 */
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';
import { usePhysicsWorld } from '../physics/usePhysicsWorld';
import { useThrowStore } from './ShellController';
import { GamePhase } from '../types/game';
import {
  VELOCITY_THRESHOLD,
  ANGULAR_VELOCITY_THRESHOLD,
  MOUTH_UP_DOT_THRESHOLD,
  MIN_THROW_SETTLE_SECONDS,
  MAX_THROW_SETTLE_SECONDS,
  SHELL_COUNT,
} from '../constants/gameConfig';
import type { ShellRef } from './Shell';

interface ShellEvaluatorProps {
  shellRefs: React.RefObject<(ShellRef | null)[]>;
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const TEMP_LOCAL_UP = new THREE.Vector3();
const TEMP_QUAT = new THREE.Quaternion();

const ShellEvaluator: React.FC<ShellEvaluatorProps> = ({ shellRefs }) => {
  const phase = useGameStore((s) => s.phase);
  const setRollResult = useGameStore((s) => s.setRollResult);
  const activeThrowId = useThrowStore((s) => s.activeThrowId);
  const { stopSimulation } = usePhysicsWorld();

  const trackedThrowIdRef = useRef<number>(0);
  const resolvedThrowIdRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);

  useFrame((_, delta) => {
    if (phase !== GamePhase.SHELL_THROW) return;
    if (activeThrowId === 0 || activeThrowId === resolvedThrowIdRef.current) return;
    if (!shellRefs.current) return;

    // New throw detected — reset elapsed timer
    if (trackedThrowIdRef.current !== activeThrowId) {
      trackedThrowIdRef.current = activeThrowId;
      elapsedRef.current = 0;
    }

    elapsedRef.current += Math.min(delta, 0.05);

    // Guarantee shells actually fly, tumble, and bounce before evaluating
    if (elapsedRef.current < MIN_THROW_SETTLE_SECONDS) return;

    const timedOut = elapsedRef.current >= MAX_THROW_SETTLE_SECONDS;
    let allSettled = true;
    let validBodies = 0;

    if (!timedOut) {
      for (const shellRef of shellRefs.current) {
        if (!shellRef) continue;
        validBodies++;

        const v = shellRef.getVelocity();
        const av = shellRef.getAngularVelocity();
        const linearMag = Math.hypot(v.x, v.y, v.z);
        const angularMag = Math.hypot(av.x, av.y, av.z);

        if (
          linearMag >= VELOCITY_THRESHOLD ||
          angularMag >= ANGULAR_VELOCITY_THRESHOLD
        ) {
          allSettled = false;
          break;
        }
      }
      if (!allSettled || validBodies < SHELL_COUNT) return;
    }

    // Mark resolved before dispatching
    resolvedThrowIdRef.current = activeThrowId;

    let mouthUpCount = 0;
    const shellOutcomes: boolean[] = [];

    for (let i = 0; i < SHELL_COUNT; i++) {
      const shellRef = shellRefs.current[i];
      if (!shellRef) {
        shellOutcomes.push(false);
        continue;
      }

      const cq = shellRef.getQuaternion();
      TEMP_QUAT.set(cq.x, cq.y, cq.z, cq.w);
      TEMP_LOCAL_UP.set(0, 1, 0).applyQuaternion(TEMP_QUAT);

      const isMouthUp = TEMP_LOCAL_UP.dot(WORLD_UP) > MOUTH_UP_DOT_THRESHOLD;
      shellOutcomes.push(isMouthUp);
      if (isMouthUp) mouthUpCount++;
    }

    stopSimulation();
    setRollResult(mouthUpCount, shellOutcomes);
  });

  return null;
};

export default ShellEvaluator;
