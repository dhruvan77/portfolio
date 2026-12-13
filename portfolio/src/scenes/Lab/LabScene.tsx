import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UniverseMaterialSet } from '../../animation/materials';
import {
  OpticalGlowHalo,
  SanctuaryFloor,
  VolumetricLightShaft,
} from '../../animation/shaders';

interface LabSceneProps {
  materials: UniverseMaterialSet;
  activeTab: 'systems' | 'diagrams';
  reducedMotion: boolean;
  isSoftwareGl: boolean;
}

/**
 * CHAMBER 4 — THE LAB
 * Centered optical prism sanctuary with spectral colour beams and six floating architectural drafting frames.
 */
export function LabScene({ materials, activeTab, reducedMotion, isSoftwareGl }: LabSceneProps) {
  const prismRef = useRef<THREE.Group>(null);
  const framesRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (prismRef.current) {
      prismRef.current.rotation.y += dt * 0.22;
    }
    if (framesRef.current) {
      framesRef.current.rotation.y -= dt * (activeTab === 'diagrams' ? 0.12 : 0.05);
    }
  });

  const paletteAccents = ['#006948', '#BD814E', '#4F46E5'];

  return (
    <group>
      <SanctuaryFloor materials={materials} isSoftwareGl={isSoftwareGl} radius={26} y={-1.6} />

      <group position={[0, 0, -0.6]}>
        {/* Stepped Hexagonal Obsidian Pedestal */}
        <mesh position={[0, -1.32, 0]} material={materials.obsidianDark} receiveShadow castShadow>
          <cylinderGeometry args={[2.9, 3.25, 0.56, 6]} />
        </mesh>
        <mesh position={[0, -0.98, 0]} material={materials.obsidian} receiveShadow castShadow>
          <cylinderGeometry args={[2.3, 2.55, 0.24, 6]} />
        </mesh>
        <mesh position={[0, -0.84, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedCopper}>
          <torusGeometry args={[2.28, 0.032, 16, 64]} />
        </mesh>

        {/* Central Refracting Smoked-Crystal Prism */}
        <group ref={prismRef} position={[0, 1.45, 0]}>
          <mesh material={materials.opticalGlass} renderOrder={2}>
            <cylinderGeometry args={[0.0, 1.4, 2.55, 3]} />
          </mesh>
          <mesh material={materials.copperEmissive}>
            <octahedronGeometry args={[0.34, 0]} />
          </mesh>
          <OpticalGlowHalo scale={3.6} innerColor="#FFF1D8" outerColor="#D07A3C" intensity={0.72} />
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.brushedCopper}>
            <torusGeometry args={[1.85, 0.028, 16, 72]} />
          </mesh>
          <mesh rotation={[Math.PI / 2.6, 0.4, 0]} material={materials.mutedSteel}>
            <torusGeometry args={[2.15, 0.02, 14, 72]} />
          </mesh>
        </group>

        <VolumetricLightShaft
          position={[0, 3.8, 0]}
          topRadius={1.1}
          bottomRadius={4.0}
          height={10.5}
          color="#E59858"
          opacity={0.12}
          reducedMotion={reducedMotion}
        />

        {/* Three Design-System Spectral Swatch Beams */}
        {paletteAccents.map((hex, idx) => {
          const angle = -0.55 + idx * 1.15;
          return (
            <group key={hex} rotation={[0, angle, 0]} position={[0, 1.25, 0]}>
              <mesh position={[2.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.018, 0.028, 2.6, 12]} />
                <meshStandardMaterial color={hex} emissive={hex} emissiveIntensity={1.6} toneMapped={false} />
              </mesh>
              <mesh position={[3.5, 0, 0]}>
                <boxGeometry args={[0.12, 0.92, 0.62]} />
                <meshPhysicalMaterial color={hex} roughness={0.25} metalness={0.35} clearcoat={0.6} />
              </mesh>
            </group>
          );
        })}

        {/* Six Radial Technical Schematic Drafting Frames */}
        <group ref={framesRef} position={[0, 1.45, 0]}>
          {Array.from({ length: 6 }, (_, idx) => {
            const a = (idx / 6) * Math.PI * 2;
            const r = 5.1;
            return (
              <group key={idx} position={[Math.cos(a) * r, 0, Math.sin(a) * r]} rotation={[0, -a + Math.PI / 2, 0]}>
                <mesh material={materials.obsidian} castShadow>
                  <boxGeometry args={[1.55, 2.05, 0.09]} />
                </mesh>
                <mesh position={[0, 0, 0.055]} material={materials.brushedCopper}>
                  <boxGeometry args={[1.32, 0.028, 0.02]} />
                </mesh>
                <mesh position={[0, 0.52, 0.055]} material={materials.mutedSteel}>
                  <boxGeometry args={[1.1, 0.02, 0.02]} />
                </mesh>
                <mesh position={[0, -0.52, 0.055]} material={materials.mutedSteel}>
                  <boxGeometry args={[1.1, 0.02, 0.02]} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );
}
