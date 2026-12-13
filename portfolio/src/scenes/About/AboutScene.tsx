import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UniverseMaterialSet } from '../../animation/materials';
import {
  EclipseCoronaPlane,
  SanctuaryFloor,
  VolumetricLightShaft,
} from '../../animation/shaders';

interface AboutSceneProps {
  materials: UniverseMaterialSet;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
}

/**
 * CHAMBER 1 — ABOUT
 * Centered total solar eclipse sanctuary with streaming GLSL coronal plasma,
 * pitch-black volcanic sphere, and machined brass caliper rings over wet basalt.
 */
export function AboutScene({ materials, reducedMotion, isSoftwareGl }: AboutSceneProps) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (outerRingRef.current) outerRingRef.current.rotation.z += dt * 0.06;
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y += dt * 0.12;
      innerRingRef.current.rotation.x += dt * 0.04;
    }
  });

  return (
    <group>
      <SanctuaryFloor materials={materials} isSoftwareGl={isSoftwareGl} radius={26} y={-1.6} />

      {/* Centered Stepped Sanctuary Dais */}
      <mesh position={[0, -1.42, -1.2]} material={materials.obsidian} receiveShadow castShadow>
        <cylinderGeometry args={[4.6, 5.2, 0.36, 72]} />
      </mesh>
      <mesh position={[0, -1.22, -1.2]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedCopper}>
        <torusGeometry args={[4.56, 0.028, 16, 84]} />
      </mesh>

      {/* Hero Centered Total Solar Eclipse Monument */}
      <group position={[0, 1.95, -1.2]}>
        <group position={[0, 0, -0.35]}>
          <EclipseCoronaPlane scale={9.4} reducedMotion={reducedMotion} />
        </group>

        {/* Pitch-Black Volcanic Eclipse Sphere */}
        <mesh material={materials.obsidianDark} castShadow>
          <sphereGeometry args={[1.98, 64, 64]} />
        </mesh>

        {/* Precision Brass Caliper Rings */}
        <mesh ref={outerRingRef} material={materials.brushedCopper}>
          <torusGeometry args={[2.82, 0.032, 16, 96]} />
        </mesh>
        <mesh ref={innerRingRef} rotation={[0.62, 0.28, 0]} material={materials.mutedSteel}>
          <torusGeometry args={[2.32, 0.024, 14, 84]} />
        </mesh>
        <mesh material={materials.brushedCopper}>
          <cylinderGeometry args={[0.022, 0.022, 7.2, 12]} />
        </mesh>

        <VolumetricLightShaft
          position={[0, 2.2, 0]}
          topRadius={1.2}
          bottomRadius={4.4}
          height={10.2}
          color="#E59858"
          opacity={0.12}
          reducedMotion={reducedMotion}
        />
      </group>

      {/* Symmetrical Architectural Monolith Flanking */}
      {[-7.2, -4.6, 4.6, 7.2].map((x, idx) => (
        <group key={idx} position={[x, -1.6, -5.8 - (idx % 2) * 2.2]}>
          <mesh position={[0, 4.2, 0]} material={materials.obsidianDark} castShadow>
            <boxGeometry args={[0.82, 8.4, 0.82]} />
          </mesh>
          <mesh position={[0, 8.44, 0]} material={materials.brushedCopper}>
            <boxGeometry args={[0.9, 0.08, 0.9]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
