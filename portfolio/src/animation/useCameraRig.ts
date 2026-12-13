import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ChamberId, ProjectSlug } from '../data/types';
import { CHAMBERS } from '../data/profile';
import { transitionState } from './TransitionDirector';

export interface CameraTargetPreset {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

export const PROJECT_EXHIBIT_POSITIONS: Record<ProjectSlug, [number, number, number]> = {
  kestrel: [0, 0.85, 0],
  'room-in-the-box': [-6.2, 0.85, 2.0],
  'little-things-studio': [6.2, 0.85, 2.0],
  'finwise-ai': [-4.4, 0.85, -5.2],
  'green-ai': [4.4, 0.85, -5.2],
};

export function getCameraPreset(
  introActive: boolean,
  chamber: ChamberId,
  focusedGateIndex: number,
  selectedProject: ProjectSlug | null,
): CameraTargetPreset {
  if (introActive) {
    return {
      position: [0, 2.6, 20.5],
      lookAt: [0, 1.8, 0],
      fov: 42,
    };
  }

  switch (chamber) {
    case 'hub': {
      const gate = CHAMBERS[focusedGateIndex] ?? CHAMBERS[1];
      // Heroic architectural framing showing central astrolabe and flanking monumental portals
      const angle = gate.angleRad - Math.PI / 2 + Math.PI / 6;
      const offsetX = Math.cos(angle) * 2.3;
      const offsetZ = Math.sin(angle) * 0.7;
      return {
        position: [offsetX, 3.25, 19.2 + offsetZ * 0.35],
        lookAt: [offsetX * 0.28, 1.5, 0],
        fov: 43,
      };
    }
    case 'about':
      return {
        position: [0, 2.25, 11.4],
        lookAt: [0, 1.75, -1.2],
        fov: 42,
      };
    case 'projects': {
      if (selectedProject) {
        const [px, py, pz] = PROJECT_EXHIBIT_POSITIONS[selectedProject];
        return {
          position: [px + 1.35, py + 1.25, pz + 5.2],
          lookAt: [px + 1.15, py + 0.35, pz],
          fov: 41,
        };
      }
      return {
        position: [0, 3.85, 13.6],
        lookAt: [0, 0.95, -1.4],
        fov: 44,
      };
    }
    case 'skills':
      return {
        position: [0, 2.8, 15.2],
        lookAt: [0, 0.55, 0],
        fov: 44,
      };
    case 'lab':
      return {
        position: [0, 2.5, 12.6],
        lookAt: [0, 1.35, -0.6],
        fov: 43,
      };
    case 'archive':
      return {
        position: [0, 2.75, 13.4],
        lookAt: [0, 1.3, -0.8],
        fov: 43,
      };
    case 'contact':
      return {
        position: [0, 2.4, 11.8],
        lookAt: [0, 1.6, -1.2],
        fov: 42,
      };
  }
}

const _desiredPos = new THREE.Vector3();
const _desiredLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 1.5, 0);

interface CameraRigProps {
  introActive: boolean;
  chamber: ChamberId;
  focusedGateIndex: number;
  selectedProject: ProjectSlug | null;
  reducedMotion: boolean;
  liteTier: boolean;
}

export function CameraRig({
  introActive,
  chamber,
  focusedGateIndex,
  selectedProject,
  reducedMotion,
}: CameraRigProps) {
  const { camera } = useThree();
  const pointerRef = useRef({ x: 0, y: 0 });
  const orbitRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    yaw: 0,
    pitch: 0,
  });

  // Reset user drag orbit smoothly when switching chambers
  useEffect(() => {
    orbitRef.current.yaw = 0;
    orbitRef.current.pitch = 0;
  }, [chamber, selectedProject]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const target = e.target as HTMLElement | null;
      if (target && target.tagName !== 'CANVAS') return;
      orbitRef.current.dragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.current.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);

      if (orbitRef.current.dragging) {
        const dx = (e.clientX - orbitRef.current.lastX) / Math.max(1, window.innerWidth);
        const dy = (e.clientY - orbitRef.current.lastY) / Math.max(1, window.innerHeight);
        orbitRef.current.lastX = e.clientX;
        orbitRef.current.lastY = e.clientY;
        orbitRef.current.yaw = THREE.MathUtils.clamp(orbitRef.current.yaw - dx * 2.4, -0.78, 0.78);
        orbitRef.current.pitch = THREE.MathUtils.clamp(orbitRef.current.pitch + dy * 1.1, -0.22, 0.32);
      }
    };

    const onPointerUp = () => {
      orbitRef.current.dragging = false;
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [reducedMotion]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const preset = getCameraPreset(introActive, chamber, focusedGateIndex, selectedProject);

    // Gentle drift back toward hero framing only very slowly when not dragging
    if (!orbitRef.current.dragging) {
      orbitRef.current.yaw = THREE.MathUtils.lerp(orbitRef.current.yaw, 0, dt * 0.25);
      orbitRef.current.pitch = THREE.MathUtils.lerp(orbitRef.current.pitch, 0, dt * 0.25);
    }

    const px = reducedMotion ? 0 : pointerRef.current.x;
    const py = reducedMotion ? 0 : pointerRef.current.y;

    // Orbital offset around lookAt target
    const lookX = preset.lookAt[0];
    const lookY = preset.lookAt[1];
    const lookZ = preset.lookAt[2];

    const baseRelX = preset.position[0] - lookX;
    const baseRelY = preset.position[1] - lookY;
    const baseRelZ = preset.position[2] - lookZ;

    const totalYaw = orbitRef.current.yaw + px * 0.075;
    const cosY = Math.cos(totalYaw);
    const sinY = Math.sin(totalYaw);

    const rotX = baseRelX * cosY + baseRelZ * sinY;
    const rotZ = -baseRelX * sinY + baseRelZ * cosY;
    const surgeZ = -transitionState.particleSurge * 2.6;

    _desiredPos.set(
      lookX + rotX,
      lookY + baseRelY + orbitRef.current.pitch * 4.5 + py * 0.35,
      lookZ + rotZ + surgeZ,
    );

    _desiredLook.set(lookX, lookY, lookZ);

    const lambda = reducedMotion ? 24 : 4.2;
    const t = 1 - Math.exp(-lambda * dt);

    camera.position.lerp(_desiredPos, t);
    _currentLook.lerp(_desiredLook, t);
    camera.lookAt(_currentLook);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = preset.fov + transitionState.fovKick;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, t);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
