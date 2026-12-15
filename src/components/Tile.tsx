/**
 * Tile.tsx — Single carved wooden tile on the Pasa board.
 *
 * Features:
 *   - Home column royal color tinting
 *   - Elevated brass-inlaid Safe Zones (Ghar) with traditional cross motif
 *   - Pulsing golden highlight for valid move destinations with tap support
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
    onPress,
  }) => {
    const materialRef = useRef<THREE.MeshStandardMaterial>(null);

    useFrame(({ clock }) => {
      if (!materialRef.current) return;
      if (isHighlighted) {
        const pulse = 0.45 + 0.35 * Math.sin(clock.getElapsedTime() * 6);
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

    return (
      <group position={[position[0], yPos, position[2]]}>
        {/* Main carved tile block */}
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
            roughness={isSafeZone ? 0.45 : 0.78}
            metalness={isSafeZone ? 0.38 : 0.08}
            emissive={isHighlighted ? TILE_HIGHLIGHT_COLOR : '#000000'}
            emissiveIntensity={0}
          />
        </mesh>

        {/* Safe Zone (Ghar) traditional brass X / diamond inlay */}
        {isSafeZone && (
          <group position={[0, TILE_HEIGHT / 2 + 0.004, 0]}>
            <mesh rotation={[0, Math.PI / 4, 0]}>
              <boxGeometry args={[TILE_SIZE * 0.72, 0.008, 0.045]} />
              <meshStandardMaterial
                color={THEME.goldBright}
                metalness={0.65}
                roughness={0.28}
              />
            </mesh>
            <mesh rotation={[0, -Math.PI / 4, 0]}>
              <boxGeometry args={[TILE_SIZE * 0.72, 0.008, 0.045]} />
              <meshStandardMaterial
                color={THEME.goldBright}
                metalness={0.65}
                roughness={0.28}
              />
            </mesh>
          </group>
        )}
      </group>
    );
  },
);

Tile.displayName = 'Tile';

export default Tile;
