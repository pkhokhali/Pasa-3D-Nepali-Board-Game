/**
 * usePhysicsBody.ts — Syncs a cannon-es rigid body with a Three.js Group
 * and fires real collision impact callbacks for synchronized floor-clatter audio.
 */
import { useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { useFrame } from '@react-three/fiber/native';
import { usePhysicsWorld } from './usePhysicsWorld';
import {
  SHELL_LINEAR_DAMPING,
  SHELL_ANGULAR_DAMPING,
} from '../constants/gameConfig';

export interface PhysicsBodyOptions {
  shape: CANNON.Shape;
  mass: number;
  position?: [number, number, number];
  linearDamping?: number;
  angularDamping?: number;
  onImpact?: (impactSpeed: number) => void;
}

export interface PhysicsBodyResult {
  groupRef: React.RefObject<THREE.Group>;
  bodyRef: React.MutableRefObject<CANNON.Body | null>;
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

export const usePhysicsBody = (options: PhysicsBodyOptions): PhysicsBodyResult => {
  const { world, shellMaterial } = usePhysicsWorld();
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<CANNON.Body | null>(null);
  const onImpactRef = useRef(options.onImpact);
  onImpactRef.current = options.onImpact;

  const body = useMemo(() => {
    const newBody = new CANNON.Body({
      mass: options.mass,
      shape: options.shape,
      material: shellMaterial ?? undefined,
      linearDamping: options.linearDamping ?? SHELL_LINEAR_DAMPING,
      angularDamping: options.angularDamping ?? SHELL_ANGULAR_DAMPING,
    });

    if (options.position) {
      newBody.position.set(
        options.position[0],
        options.position[1],
        options.position[2],
      );
    }

    return newBody;
  }, [
    options.mass,
    options.shape,
    shellMaterial,
    options.linearDamping,
    options.angularDamping,
  ]);

  useEffect(() => {
    bodyRef.current = body;
    if (!world) return;

    const handleCollide = (event: { contact?: CANNON.ContactEquation }) => {
      if (!onImpactRef.current || !event.contact) return;
      const speed = Math.abs(event.contact.getImpactVelocityAlongNormal());
      if (speed > 0.65) {
        onImpactRef.current(speed);
      }
    };

    body.addEventListener('collide', handleCollide);
    world.addBody(body);

    return () => {
      body.removeEventListener('collide', handleCollide);
      world.removeBody(body);
    };
  }, [world, body]);

  useFrame(() => {
    if (groupRef.current && bodyRef.current) {
      groupRef.current.position.set(
        bodyRef.current.position.x,
        bodyRef.current.position.y,
        bodyRef.current.position.z,
      );
      groupRef.current.quaternion.set(
        bodyRef.current.quaternion.x,
        bodyRef.current.quaternion.y,
        bodyRef.current.quaternion.z,
        bodyRef.current.quaternion.w,
      );
    }
  });

  const launch = useCallback(
    (
      position: [number, number, number],
      velocity: [number, number, number],
      angularVelocity: [number, number, number],
      eulerRotation: [number, number, number],
    ) => {
      const b = bodyRef.current;
      if (!b) return;
      b.position.set(position[0], position[1], position[2]);
      b.velocity.set(velocity[0], velocity[1], velocity[2]);
      b.angularVelocity.set(
        angularVelocity[0],
        angularVelocity[1],
        angularVelocity[2],
      );
      b.quaternion.setFromEuler(
        eulerRotation[0],
        eulerRotation[1],
        eulerRotation[2],
      );
      b.force.set(0, 0, 0);
      b.torque.set(0, 0, 0);
    },
    [],
  );

  const resetPosition = useCallback((position: [number, number, number]) => {
    const b = bodyRef.current;
    if (!b) return;
    b.position.set(position[0], position[1], position[2]);
    b.velocity.set(0, 0, 0);
    b.angularVelocity.set(0, 0, 0);
    b.quaternion.set(0, 0, 0, 1);
  }, []);

  const getVelocity = useCallback(() => {
    return bodyRef.current?.velocity ?? new CANNON.Vec3();
  }, []);

  const getAngularVelocity = useCallback(() => {
    return bodyRef.current?.angularVelocity ?? new CANNON.Vec3();
  }, []);

  const getQuaternion = useCallback(() => {
    return bodyRef.current?.quaternion ?? new CANNON.Quaternion();
  }, []);

  return {
    groupRef,
    bodyRef,
    launch,
    resetPosition,
    getVelocity,
    getAngularVelocity,
    getQuaternion,
  };
};
