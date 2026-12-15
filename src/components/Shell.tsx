/**
 * Shell.tsx — Realistic 3D Cowrie Shell (Kauda) with flattened box collider.
 *
 * Orientation convention:
 *   Local +Y = Mouth (flat side with dark toothed slit)
 *   Local -Y = Back (smooth ivory porcelain dome)
 *
 * Uses a CANNON.Box collider so shells tumble naturally and settle flat
 * either mouth-up or mouth-down. Pointer raycasting is disabled so settled
 * shells never block taps on pawns or tiles underneath.
 */
import React, { useImperativeHandle, forwardRef, useMemo } from 'react';
import * as CANNON from 'cannon-es';
import { usePhysicsBody } from '../physics/usePhysicsBody';
import {
  SHELL_MASS,
  SHELL_HALF_EXTENTS,
  SHELL_LINEAR_DAMPING,
  SHELL_ANGULAR_DAMPING,
} from '../constants/gameConfig';

export interface ShellRef {
  launch: (
    position: [number, number, number],
    velocity: [number, number, number],
    angularVelocity: [number, number, number],
    eulerRotation: [number, number, number],
  ) => void;
  resetPosition: (position: [number, number, number]) => void;
  getVelocity: () => CANNON.Vec3;
  getAngularVelocity: () => CANNON.Vec3;
  getQuaternion: () => CANNON.Quaternion;
}

export interface ShellProps {
  index: number;
  initialPosition: [number, number, number];
  visible: boolean;
  highlightMouthUp?: boolean;
}

const noopRaycast = () => null;

const Shell = React.memo(
  forwardRef<ShellRef, ShellProps>(
    ({ initialPosition, visible, highlightMouthUp = false }, ref) => {
      // Flattened box collider gives crisp flat landings (mouth-up vs mouth-down)
      const shape = useMemo(
        () =>
          new CANNON.Box(
            new CANNON.Vec3(
              SHELL_HALF_EXTENTS[0],
              SHELL_HALF_EXTENTS[1],
              SHELL_HALF_EXTENTS[2],
            ),
          ),
        [],
      );

      const physics = usePhysicsBody({
        shape,
        mass: SHELL_MASS,
        position: initialPosition,
        linearDamping: SHELL_LINEAR_DAMPING,
        angularDamping: SHELL_ANGULAR_DAMPING,
      });

      useImperativeHandle(
        ref,
        () => ({
          launch: physics.launch,
          resetPosition: physics.resetPosition,
          getVelocity: physics.getVelocity,
          getAngularVelocity: physics.getAngularVelocity,
          getQuaternion: physics.getQuaternion,
        }),
        [physics],
      );

      return (
        <group ref={physics.groupRef} visible={visible}>
          {/* Main ivory cowrie body */}
          <mesh scale={[0.165, 0.072, 0.23]} raycast={noopRaycast} castShadow>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial
              color={highlightMouthUp ? '#FFF6DF' : '#EFE3C8'}
              roughness={0.28}
              metalness={0.08}
              emissive={highlightMouthUp ? '#D4A138' : '#000000'}
              emissiveIntensity={highlightMouthUp ? 0.25 : 0}
            />
          </mesh>

          {/* Warm caramel back-ridge band on the -Y dome side */}
          <mesh
            position={[0, -0.055, 0]}
            scale={[0.09, 0.024, 0.16]}
            raycast={noopRaycast}
          >
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#C9A875" roughness={0.4} metalness={0.05} />
          </mesh>

          {/* Dark cowrie "mouth" slit on the +Y side (instantly readable!) */}
          <mesh position={[0, 0.064, 0]} raycast={noopRaycast}>
            <boxGeometry args={[0.048, 0.016, 0.30]} />
            <meshStandardMaterial color="#2D160B" roughness={0.85} metalness={0.05} />
          </mesh>

          {/* Raised ivory lip ridges flanking the mouth */}
          <mesh position={[-0.048, 0.06, 0]} raycast={noopRaycast}>
            <boxGeometry args={[0.032, 0.014, 0.26]} />
            <meshStandardMaterial color="#DFC9A1" roughness={0.35} />
          </mesh>
          <mesh position={[0.048, 0.06, 0]} raycast={noopRaycast}>
            <boxGeometry args={[0.032, 0.014, 0.26]} />
            <meshStandardMaterial color="#DFC9A1" roughness={0.35} />
          </mesh>
        </group>
      );
    },
  ),
);

Shell.displayName = 'Shell';

export default Shell;
