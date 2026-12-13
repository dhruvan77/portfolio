import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UniverseMaterialSet } from '../../animation/materials';
import {
  OpticalGlowHalo,
  SanctuaryFloor,
  VolumetricLightShaft,
} from '../../animation/shaders';

interface ArchiveSceneProps {
  materials: UniverseMaterialSet;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
}

/**
 * CHAMBER 5 — ARCHIVE
 * Centered curved amphitheatre of floating architectural obsidian ledger plates
 * around a central copper-crowned index spire over reflective wet basalt.
 */
export function ArchiveScene({ materials, reducedMotion, isSoftwareGl }: ArchiveSceneProps) {
  const platesGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!platesGroupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    platesGroupRef.current.children.forEach((plate, idx) => {
      plate.position.y = 0.72 + (idx % 3) * 0.68 + Math.sin(t * 0.75 + idx * 0.8) * 0.06;
    });
  });

  const plates = Array.from({ length: 9 }, (_, idx) => {
    const angle = -1.05 + (idx / 8) * 2.1;
    const r = 4.9 + (idx % 2) * 0.9;
    return {
      idx,
      x: Math.sin(angle) * r,
      z: -Math.cos(angle) * r + 1.6,
      rotY: -angle,
      featured: idx === 3 || idx === 4 || idx === 5,
    };
  });

  return (
    <group>
      <SanctuaryFloor materials={materials} isSoftwareGl={isSoftwareGl} radius={26} y={-1.6} />

      <group position={[0, 0, -0.6]}>
        {/* Stepped Archive Dais */}
        <mesh position={[0, -1.4, -1.2]} material={materials.obsidian} receiveShadow castShadow>
          <cylinderGeometry args={[3.2, 3.65, 0.4, 48]} />
        </mesh>
        <mesh position={[0, -1.18, -1.2]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedCopper}>
          <torusGeometry args={[3.16, 0.028, 14, 64]} />
        </mesh>

        {/* Central Obsidian Ledger Spire */}
        <mesh position={[0, 1.45, -1.2]} material={materials.obsidian} castShadow>
          <cylinderGeometry args={[0.24, 0.48, 5.9, 8]} />
        </mesh>
        <mesh position={[0, 4.55, -1.2]} material={materials.copperEmissive}>
          <octahedronGeometry args={[0.3, 0]} />
        </mesh>
        <OpticalGlowHalo position={[0, 4.55, -1.2]} scale={3.2} innerColor="#FFF2DC" outerColor="#D07A3C" intensity={0.78} />

        <VolumetricLightShaft
          position={[0, 4.5, -1.2]}
          topRadius={0.85}
          bottomRadius={3.4}
          height={10.8}
          color="#E59858"
          opacity={0.12}
          reducedMotion={reducedMotion}
        />

        {/* Curved Amphitheatre of Floating Architectural Plates */}
        <group ref={platesGroupRef}>
          {plates.map((p) => (
            <group key={p.idx} position={[p.x, 1.0, p.z]} rotation={[0, p.rotY, 0]}>
              <mesh material={p.featured ? materials.umberStone : materials.obsidian} castShadow>
                <boxGeometry args={[1.28, 1.68, 0.09]} />
              </mesh>
              <mesh
                position={[0, 0.72, 0.055]}
                material={p.featured ? materials.copperEmissive : materials.brushedCopper}
              >
                <boxGeometry args={[1.0, 0.042, 0.025]} />
              </mesh>
              <mesh position={[0, 0.16, 0.055]} material={materials.warmBone}>
                <boxGeometry args={[0.84, 0.022, 0.02]} />
              </mesh>
              <mesh position={[-0.1, -0.06, 0.055]} material={materials.mutedSteel}>
                <boxGeometry args={[0.62, 0.018, 0.02]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
