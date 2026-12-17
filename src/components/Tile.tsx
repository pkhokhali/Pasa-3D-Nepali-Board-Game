/**
 * Tile.tsx — Carved wooden tile with Safe Zone brass X and crimson capture target highlight.
 */
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import {
  TILE_SIZE,
  TILE_HEIGHT,
  SAFE_ZONE_ELEVATION,
  SAFE_ZONE_COLOR,
  TILE_COLOR,
  TILE_ALT_COLOR,
  TILE_HIGHLIGHT_COLOR,
  TILE_CAPTURE_COLOR,
  PLAYER_HOME_TILE_COLORS,
  THEME,
} from '../constants/gameConfig';

interface TileProps {
  nodeIndex: number;
  position: [number, number, number];
  armIndex: number;
  isHomeColumn: boolean;
  isSafeZone: boolean;
  isHighlighted: boolean;
  isCaptureTarget?: boolean;
  onPress?: () => void;
}

const Tile: React.FC<TileProps> = React.memo(
  ({
    nodeIndex,
    position,
    armIndex,
    isHomeColumn,
    isSafeZone,
    isHighlighted,
    isCaptureTarget = false,
    onPress,
  }) => {
    const materialRef = useRef<THREE.MeshStandardMaterial>(null);

    useFrame(({ clock }) => {
      if (!materialRef.current) return;
      if (isHighlighted) {
        const pulse = 0.5 + 0.35 * Math.sin(clock.getElapsedTime() * 6.5);
        materialRef.current.emissiveIntensity = pulse;
      } else if (materialRef.current.emissiveIntensity !== 0) {
        materialRef.current.emissiveIntensity = 0;
      }
    });

    let baseColor = nodeIndex % 2 === 0 ? TILE_COLOR : TILE_ALT_COLOR;
    if (isSafeZone) {
      baseColor = SAFE_ZONE_COLOR;
    } else if (isHomeColumn && armIndex >= 0 && armIndex < 4) {
      baseColor = PLAYER_HOME_TILE_COLORS[armIndex];
    }

    const yPos = position[1] + (isSafeZone ? SAFE_ZONE_ELEVATION : 0);
    const emissiveHex = isCaptureTarget
      ? TILE_CAPTURE_COLOR
      : isHighlighted
        ? TILE_HIGHLIGHT_COLOR
        : '#000000';

    return (
      <group position={[position[0], yPos, position[2]]}>
        <mesh
          receiveShadow
          onPointerDown={(e) => {
            if (!isHighlighted || !onPress) return;
            e.stopPropagation();
            onPress();
          }}
        >
          <boxGeometry args={[TILE_SIZE, TILE_HEIGHT, TILE_SIZE]} />
          <meshStandardMaterial
            ref={materialRef}
            color={baseColor}
            roughness={isSafeZone ? 0.42 : 0.76}
            metalness={isSafeZone ? 0.4 : 0.08}
            emissive={emissiveHex}
            emissiveIntensity={0}
          />
        </mesh>

        {/* Safe Zone (Ghar) crisp crimson-and-gold X inlay */}
        {isSafeZone && (
          <group position={[0, TILE_HEIGHT / 2 + 0.005, 0]}>
            <mesh rotation={[0, Math.PI / 4, 0]}>
              <boxGeometry args={[TILE_SIZE * 0.74, 0.009, 0.055]} />
              <meshStandardMaterial
                color="#8E2424"
                metalness={0.25}
                roughness={0.35}
              />
            </mesh>
            <mesh rotation={[0, -Math.PI / 4, 0]}>
              <boxGeometry args={[TILE_SIZE * 0.74, 0.009, 0.055]} />
              <meshStandardMaterial
                color="#8E2424"
                metalness={0.25}
                roughness={0.35}
              />
            </mesh>
            <mesh position={[0, 0.005, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.008, 8]} />
              <meshStandardMaterial
                color={THEME.goldBright}
                metalness={0.7}
                roughness={0.24}
              />
            </mesh>
          </group>
        )}

        {/* Crimson target ring when landing here captures an opponent */}
        {isHighlighted && isCaptureTarget && (
          <mesh position={[0, TILE_HEIGHT / 2 + 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[TILE_SIZE * 0.34, TILE_SIZE * 0.46, 20]} />
            <meshBasicMaterial color={TILE_CAPTURE_COLOR} />
          </mesh>
        )}
      </group>
    );
  },
);

Tile.displayName = 'Tile';

export default Tile;
