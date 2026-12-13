import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UniverseMaterialSet } from '../../../animation/materials';
import { OpticalGlowHalo } from '../../../animation/shaders';

interface ExhibitProps {
  materials: UniverseMaterialSet;
  selected: boolean;
  hovered: boolean;
  reducedMotion: boolean;
}

/**
 * KESTREL — Precision Gyroscopic Chronometer with 10 sequential pipeline nodes,
 * travelling incandescent pulse, and orbiting task tokens.
 */
export function KestrelExhibit({ materials, selected, hovered, reducedMotion }: ExhibitProps) {
  const outerGimbalRef = useRef<THREE.Mesh>(null);
  const innerGimbalRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Group>(null);
  const tokensRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<Array<THREE.Mesh | null>>([]);

  const nodePositions = useMemo(() => {
    return Array.from({ length: 10 }, (_, idx) => {
      const a = (idx / 10) * Math.PI * 2;
      return [Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0] as [number, number, number];
    });
  }, []);

  const nodeMatActive = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFE6C4',
        emissive: '#E6833A',
        emissiveIntensity: 2.2,
        roughness: 0.2,
        metalness: 0.4,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => () => nodeMatActive.dispose(), [nodeMatActive]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const activeFactor = selected || hovered ? 1.45 : 1.0;

    if (!reducedMotion) {
      if (outerGimbalRef.current) outerGimbalRef.current.rotation.y += dt * 0.28 * activeFactor;
      if (innerGimbalRef.current) {
        innerGimbalRef.current.rotation.x += dt * 0.42 * activeFactor;
        innerGimbalRef.current.rotation.z += dt * 0.16;
      }
      if (tokensRef.current) {
        tokensRef.current.rotation.y -= dt * 0.52 * activeFactor;
        tokensRef.current.rotation.x = Math.sin(t * 0.6) * 0.22;
      }
    }

    const pulseAngle = reducedMotion ? 0 : (t * 0.85) % (Math.PI * 2);
    if (pulseRef.current) {
      pulseRef.current.position.set(Math.cos(pulseAngle) * 1.18, Math.sin(pulseAngle) * 1.18, 0);
    }

    const activeStep = Math.floor((pulseAngle / (Math.PI * 2)) * 10) % 10;
    nodesRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const isLit = idx === activeStep || idx === (activeStep + 9) % 10;
      const targetScale = isLit ? 1.38 : 0.92;
      mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.18);
      mesh.material = isLit ? nodeMatActive : materials.brushedCopper;
    });
  });

  return (
    <group position={[0, 1.25, 0]}>
      {/* Outer Obsidian Chronometer Bezel */}
      <mesh material={materials.obsidian} castShadow>
        <torusGeometry args={[1.44, 0.095, 24, 72]} />
      </mesh>
      <mesh material={materials.brushedCopper}>
        <torusGeometry args={[1.53, 0.018, 12, 72]} />
      </mesh>
      {/* Pipeline Track Ring */}
      <mesh material={materials.brushedCopper}>
        <torusGeometry args={[1.18, 0.026, 16, 72]} />
      </mesh>

      {/* Ten Pipeline Nodes */}
      {nodePositions.map((pos, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            nodesRef.current[idx] = el;
          }}
          position={pos}
          material={materials.brushedCopper}
        >
          <octahedronGeometry args={[0.095, 0]} />
        </mesh>
      ))}

      {/* Travelling Execution Pulse + Soft Optical Glow */}
      <group ref={pulseRef}>
        <mesh material={materials.copperEmissive}>
          <sphereGeometry args={[0.115, 20, 20]} />
        </mesh>
        <OpticalGlowHalo scale={0.95} innerColor="#FFF3DC" outerColor="#D67834" intensity={0.85} />
      </group>

      {/* Inner Machined Gyroscopic Gimbals */}
      <mesh ref={outerGimbalRef} material={materials.mutedSteel}>
        <torusGeometry args={[0.84, 0.036, 18, 60]} />
      </mesh>
      <mesh ref={innerGimbalRef} material={materials.brushedCopper}>
        <torusGeometry args={[0.56, 0.026, 16, 54]} />
      </mesh>

      {/* Central Memory Core + Glow */}
      <mesh material={selected ? materials.copperEmissive : materials.obsidian}>
        <icosahedronGeometry args={[0.27, 1]} />
      </mesh>
      <OpticalGlowHalo
        scale={selected ? 2.1 : 1.3}
        innerColor="#FFE4C2"
        outerColor="#D07A3C"
        intensity={selected ? 0.65 : 0.3}
      />

      {/* Orbiting Task Tokens */}
      <group ref={tokensRef}>
        {[0, 1, 2, 3, 4].map((idx) => {
          const a = (idx / 5) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.cos(a) * 1.68, (idx - 2) * 0.16, Math.sin(a) * 1.68]}
              material={idx % 2 === 0 ? materials.warmBone : materials.brushedCopper}
            >
              <boxGeometry args={[0.12, 0.05, 0.12]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
