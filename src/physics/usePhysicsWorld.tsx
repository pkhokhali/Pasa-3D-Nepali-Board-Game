/**
 * usePhysicsWorld.tsx — Cannon-es physics world with invisible arena boundaries.
 *
 * Includes a ground plane (resting just above the board tiles), 4 vertical
 * arena walls, and a ceiling so cowrie shells bounce naturally and NEVER fly
 * off-screen.
 */
import React, { createContext, useContext, useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as CANNON from 'cannon-es';
import { useFrame } from '@react-three/fiber/native';
import {
  GRAVITY,
  SHELL_ARENA_HALF_SIZE,
  SHELL_ARENA_CEILING,
  SHELL_RESTITUTION,
  SHELL_FRICTION,
} from '../constants/gameConfig';

interface PhysicsWorldContextValue {
  world: CANNON.World | null;
  shellMaterial: CANNON.Material | null;
  isSimulating: boolean;
  startSimulation: () => void;
  stopSimulation: () => void;
}

const PhysicsWorldContext = createContext<PhysicsWorldContextValue>({
  world: null,
  shellMaterial: null,
  isSimulating: false,
  startSimulation: () => {},
  stopSimulation: () => {},
});

interface PhysicsProviderProps {
  children: React.ReactNode;
}

export const PhysicsProvider: React.FC<PhysicsProviderProps> = ({ children }) => {
  const [world, setWorld] = useState<CANNON.World | null>(null);
  const [shellMaterial, setShellMaterial] = useState<CANNON.Material | null>(null);
  const isSimulatingRef = useRef<boolean>(false);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    const w = new CANNON.World();
    w.gravity.set(GRAVITY[0], GRAVITY[1], GRAVITY[2]);
    w.broadphase = new CANNON.NaiveBroadphase();
    (w.solver as CANNON.GSSolver).iterations = 6;
    w.allowSleep = false; // We manage settling explicitly in ShellEvaluator

    const surfaceMat = new CANNON.Material('surfaceMaterial');
    const shellMat = new CANNON.Material('shellMaterial');

    // Crisp wood-on-shell contact response
    const shellSurfaceContact = new CANNON.ContactMaterial(shellMat, surfaceMat, {
      friction: SHELL_FRICTION,
      restitution: SHELL_RESTITUTION,
    });
    const shellShellContact = new CANNON.ContactMaterial(shellMat, shellMat, {
      friction: 0.35,
      restitution: 0.4,
    });
    w.addContactMaterial(shellSurfaceContact);
    w.addContactMaterial(shellShellContact);

    // 1. Floor plane resting cleanly on top of the board tiles (y = 0.14)
    const groundBody = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Plane(),
      material: surfaceMat,
      position: new CANNON.Vec3(0, 0.14, 0),
    });
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    w.addBody(groundBody);

    // 2. Invisible 4-sided arena walls around the central throwing area
    const wallExtent = SHELL_ARENA_HALF_SIZE;
    const wallDefs: Array<{ pos: [number, number, number]; euler: [number, number, number] }> = [
      { pos: [0, 0, -wallExtent], euler: [0, 0, 0] },              // North wall (+Z normal)
      { pos: [0, 0, wallExtent], euler: [0, Math.PI, 0] },         // South wall (-Z normal)
      { pos: [-wallExtent, 0, 0], euler: [0, Math.PI / 2, 0] },    // West wall (+X normal)
      { pos: [wallExtent, 0, 0], euler: [0, -Math.PI / 2, 0] },    // East wall (-X normal)
      { pos: [0, SHELL_ARENA_CEILING, 0], euler: [Math.PI / 2, 0, 0] }, // Ceiling (-Y normal)
    ];

    for (const def of wallDefs) {
      const wall = new CANNON.Body({
        mass: 0,
        shape: new CANNON.Plane(),
        material: surfaceMat,
        position: new CANNON.Vec3(def.pos[0], def.pos[1], def.pos[2]),
      });
      wall.quaternion.setFromEuler(def.euler[0], def.euler[1], def.euler[2]);
      w.addBody(wall);
    }

    setWorld(w);
    setShellMaterial(shellMat);

    return () => {
      setWorld(null);
      setShellMaterial(null);
    };
  }, []);

  useFrame((_, delta) => {
    if (isSimulatingRef.current && world) {
      // Clamp delta to avoid physics tunneling on Android frame hiccups
      world.step(1 / 60, Math.min(delta, 0.05), 3);
    }
  });

  const startSimulation = useCallback(() => {
    isSimulatingRef.current = true;
    setIsSimulating(true);
  }, []);

  const stopSimulation = useCallback(() => {
    isSimulatingRef.current = false;
    setIsSimulating(false);
  }, []);

  const value = useMemo<PhysicsWorldContextValue>(
    () => ({
      world,
      shellMaterial,
      isSimulating,
      startSimulation,
      stopSimulation,
    }),
    [world, shellMaterial, isSimulating, startSimulation, stopSimulation],
  );

  return (
    <PhysicsWorldContext.Provider value={value}>
      {children}
    </PhysicsWorldContext.Provider>
  );
};

export const usePhysicsWorld = () => {
  return useContext(PhysicsWorldContext);
};
