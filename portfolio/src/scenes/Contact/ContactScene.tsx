import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UniverseMaterialSet } from '../../animation/materials';
import {
  BlackbodySingularityCore,
  SanctuaryFloor,
  VolumetricLightShaft,
} from '../../animation/shaders';

interface ContactSceneProps {
  materials: UniverseMaterialSet;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
}

/**
 * CHAMBER 6 — CONTACT
 * Monumental communication beacon spire emitting periodic measured copper pulses
 * above a reflective wet-basalt sanctuary floor.
 */
export function ContactScene({ materials, reducedMotion, isSoftwareGl }: ContactSceneProps) {
  const waveRefs = useRef<Array<THREE.Mesh | null>>([]);
  const coreRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (coreRef.current && !reducedMotion) {
      coreRef.current.rotation.y += dt * 0.35;
      coreRef.current.position.y = 3.25 + Math.sin(t * 1.4) * 0.08;
    }

    waveRefs.current.forEach((ring, idx) => {
      if (!ring) return;
      const cycle = reducedMotion ? 0.35 + idx * 0.25 : (t * 0.3 + idx * 0.33) % 1;
      const scale = 0.65 + cycle * 4.8;
      ring.scale.set(scale, scale, 1);
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - cycle) * 0.58;
    });
  });

  return (
    <group>
      <SanctuaryFloor materials={materials} isSoftwareGl={isSoftwareGl} radius={24} y={-1.6} />

      <group position={[0, -1.58, -1.2]}>
        {/* Stepped Concentric Transmitter Base */}
        <mesh position={[0, 0.22, 0]} material={materials.obsidian} receiveShadow castShadow>
          <cylinderGeometry args={[2.65, 3.15, 0.44, 48]} />
        </mesh>
        <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedCopper}>
          <torusGeometry args={[2.6, 0.036, 14, 64]} />
        </mesh>

        {/* Tapered Octagonal Obsidian Beacon Obelisk */}
        <mesh position={[0, 1.65, 0]} material={materials.obsidian} castShadow>
          <cylinderGeometry args={[0.26, 0.92, 2.55, 8]} />
        </mesh>

        {/* Precision Brass Emitter Collars */}
        {[1.15, 1.82, 2.45].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedCopper}>
            <torusGeometry args={[0.76 - idx * 0.16, 0.032, 14, 48]} />
          </mesh>
        ))}

        {/* Floating Incandescent Beacon Core */}
        <group ref={coreRef} position={[0, 3.25, 0]}>
          <BlackbodySingularityCore radius={0.38} reducedMotion={reducedMotion} />
        </group>

        {/* Subtle Vertical Signal Shaft */}
        <VolumetricLightShaft
          position={[0, 5.2, 0]}
          topRadius={0.45}
          bottomRadius={1.45}
          height={8.2}
          color="#E89A58"
          opacity={0.14}
          reducedMotion={reducedMotion}
        />

        {/* Periodic Expanding Signal Waves */}
        {[0, 1, 2].map((idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              waveRefs.current[idx] = el;
            }}
            position={[0, 3.25, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.92, 0.96, 64]} />
            <meshBasicMaterial
              color="#E49456"
              transparent
              opacity={0.48}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
