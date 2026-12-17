/**
 * Shell.tsx — Sculpted Pearlescent Cowrie Shell (Kauda) with real impact audio.
 *
 * Orientation convention:
 *   Local +Y = Flat serrated mouth side (dark recessed slit + ivory teeth ridges)
 *   Local -Y = Glossy domed ivory-and-amber porcelain back
 */
import React, { useImperativeHandle, forwardRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { usePhysicsBody } from '../physics/usePhysicsBody';
import { soundManager } from '../utils/soundManager';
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

/**
 * Procedurally sculpts a genuine Monetaria cowrie shell silhouette:
 *   - Pinched almond/teardrop nose & tail along Z
 *   - Flattened +Y mouth plane with a subtle central furrow
 *   - Smooth, rounded pearlescent dome on the -Y back
 */
let cachedCowrieGeo: THREE.BufferGeometry | null = null;
function getCowrieGeometry(): THREE.BufferGeometry {
  if (cachedCowrieGeo) return cachedCowrieGeo;

  const geo = new THREE.SphereGeometry(1, 22, 16);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Taper smoothly toward both ends (almond/cowrie profile)
    const endFactor = 1.0 - 0.24 * z * z;
    x *= 0.205 * endFactor;
    z *= 0.285;

    if (y > 0) {
      // Flatten the mouth (+Y) side and carve a subtle central groove along x≈0
      const groove = Math.exp(-(x * x) / 0.0028) * 0.022;
      y = y * 0.068 - groove;
    } else {
      // Plump domed porcelain back (-Y)
      y = y * 0.115;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  cachedCowrieGeo = geo;
  return geo;
}

const TEETH_Z_POSITIONS = [-0.15, -0.09, -0.03, 0.03, 0.09, 0.15];

const Shell = React.memo(
  forwardRef<ShellRef, ShellProps>(
    ({ initialPosition, visible, highlightMouthUp = false }, ref) => {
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

      const cowrieGeo = useMemo(() => getCowrieGeometry(), []);

      const handleImpact = useCallback((impactSpeed: number) => {
        soundManager.playCowrieClack(impactSpeed);
      }, []);

      const physics = usePhysicsBody({
        shape,
        mass: SHELL_MASS,
        position: initialPosition,
        linearDamping: SHELL_LINEAR_DAMPING,
        angularDamping: SHELL_ANGULAR_DAMPING,
        onImpact: handleImpact,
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
          {/* Sculpted pearlescent ivory cowrie body */}
          <mesh geometry={cowrieGeo} raycast={noopRaycast} castShadow>
            <meshStandardMaterial
              color={highlightMouthUp ? '#FFF9EA' : '#F4E9D2'}
              roughness={0.16}
              metalness={0.1}
              emissive={highlightMouthUp ? '#E6B84C' : '#000000'}
              emissiveIntensity={highlightMouthUp ? 0.28 : 0}
            />
          </mesh>

          {/* Warm golden-amber natural shell crown band on the domed back (-Y) */}
          <mesh
            position={[0, -0.095, 0]}
            scale={[0.12, 0.025, 0.19]}
            raycast={noopRaycast}
          >
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial
              color="#D4AE6E"
              roughness={0.22}
              metalness={0.08}
            />
          </mesh>

          {/* Recessed curved dark-espresso cowrie mouth slit (+Y) */}
          <mesh position={[0, 0.056, 0]} scale={[0.032, 0.015, 0.21]} raycast={noopRaycast}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#231007" roughness={0.9} metalness={0.02} />
          </mesh>

          {/* Fine serrated ivory "teeth" ridges flanking the cowrie mouth */}
          {TEETH_Z_POSITIONS.map((zPos, i) => (
            <group key={i} position={[0, 0.062, zPos]}>
              <mesh position={[-0.042, 0, 0]} raycast={noopRaycast}>
                <boxGeometry args={[0.038, 0.012, 0.022]} />
                <meshStandardMaterial color="#E7D4B1" roughness={0.25} />
              </mesh>
              <mesh position={[0.042, 0, 0]} raycast={noopRaycast}>
                <boxGeometry args={[0.038, 0.012, 0.022]} />
                <meshStandardMaterial color="#E7D4B1" roughness={0.25} />
              </mesh>
            </group>
          ))}
        </group>
      );
    },
  ),
);

Shell.displayName = 'Shell';

export default Shell;
