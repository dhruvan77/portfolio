import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UniverseMaterialSet } from '../../../animation/materials';

interface ExhibitProps {
  materials: UniverseMaterialSet;
  selected: boolean;
  hovered: boolean;
  reducedMotion: boolean;
}

/**
 * GREEN AI — Refracting prism routing an incoming prompt beam into three
 * complexity-tiered model representations (Low, Medium, High).
 */
export function GreenAiExhibit({ materials, selected, hovered, reducedMotion }: ExhibitProps) {
  const prismRef = useRef<THREE.Mesh>(null);
  const pulsesRef = useRef<Array<THREE.Mesh | null>>([]);

  const { inputCurve, outputCurves, inputGeo, outputGeos, targets } = useMemo(() => {
    const prismCenter = new THREE.Vector3(-0.15, 1.15, 0);
    const inputCurve = new THREE.LineCurve3(new THREE.Vector3(-1.45, 1.15, 0), prismCenter);
    const inputGeo = new THREE.TubeGeometry(inputCurve, 12, 0.036, 8, false);

    const targets: Array<{ pos: THREE.Vector3; tier: 'low' | 'medium' | 'high'; height: number }> = [
      { pos: new THREE.Vector3(1.25, 1.72, -0.35), tier: 'low', height: 0.34 },
      { pos: new THREE.Vector3(1.3, 1.15, 0.02), tier: 'medium', height: 0.62 },
      { pos: new THREE.Vector3(1.25, 0.56, 0.38), tier: 'high', height: 0.94 },
    ];

    const outputCurves = targets.map(
      (t) =>
        new THREE.QuadraticBezierCurve3(
          prismCenter,
          new THREE.Vector3(0.55, (prismCenter.y + t.pos.y) / 2, t.pos.z * 0.5),
          t.pos,
        ),
    );
    const outputGeos = outputCurves.map((c) => new THREE.TubeGeometry(c, 22, 0.024, 8, false));

    return { inputCurve, outputCurves, inputGeo, outputGeos, targets };
  }, []);

  const tierMaterials = useMemo(
    () => ({
      low: new THREE.MeshStandardMaterial({
        color: '#5E9C76',
        emissive: '#3C7552',
        emissiveIntensity: 0.9,
        roughness: 0.3,
        metalness: 0.4,
      }),
      medium: new THREE.MeshStandardMaterial({
        color: '#D07A3C',
        emissive: '#B46025',
        emissiveIntensity: 0.85,
        roughness: 0.28,
        metalness: 0.5,
      }),
      high: new THREE.MeshStandardMaterial({
        color: '#E9E2D3',
        emissive: '#9B8F7C',
        emissiveIntensity: 0.65,
        roughness: 0.32,
        metalness: 0.35,
      }),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      inputGeo.dispose();
      outputGeos.forEach((g) => g.dispose());
      tierMaterials.low.dispose();
      tierMaterials.medium.dispose();
      tierMaterials.high.dispose();
    };
  }, [inputGeo, outputGeos, tierMaterials]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (prismRef.current && !reducedMotion) {
      prismRef.current.rotation.y += dt * (selected || hovered ? 0.55 : 0.22);
    }

    // Animate routing packets along incident beam & refracted complexity paths
    outputCurves.forEach((curve, idx) => {
      const pulse = pulsesRef.current[idx];
      if (!pulse) return;
      const p = reducedMotion ? 0.55 : ((t * (0.48 - idx * 0.08) + idx * 0.33) % 1);
      const pt = curve.getPointAt(p);
      pulse.position.copy(pt);
    });
  });

  return (
    <group position={[0, 0.14, 0]}>
      {/* Base Optical Bench */}
      <mesh position={[0, 0.08, 0]} material={materials.obsidian}>
        <boxGeometry args={[2.95, 0.16, 1.32]} />
      </mesh>

      {/* Prompt Emitter Node */}
      <mesh position={[-1.42, 1.15, 0]} material={materials.warmBone}>
        <octahedronGeometry args={[0.14, 0]} />
      </mesh>
      <mesh position={[-1.42, 0.62, 0]} material={materials.mutedSteel}>
        <cylinderGeometry args={[0.04, 0.06, 0.95, 10]} />
      </mesh>

      {/* Incident Prompt Beam */}
      <mesh geometry={inputGeo} material={materials.warmBone} />

      {/* Central Refracting Optical Prism */}
      <mesh ref={prismRef} position={[-0.15, 1.15, 0]} material={materials.opticalGlass} renderOrder={2}>
        <cylinderGeometry args={[0.0, 0.52, 0.95, 3]} />
      </mesh>
      <mesh position={[-0.15, 0.42, 0]} material={materials.brushedCopper}>
        <cylinderGeometry args={[0.14, 0.22, 0.52, 6]} />
      </mesh>

      {/* Three Complexity-Routed Model Paths & Monoliths */}
      {outputGeos.map((geo, idx) => {
        const target = targets[idx];
        const mat = tierMaterials[target.tier];
        return (
          <group key={target.tier}>
            <mesh geometry={geo} material={mat} />
            <mesh
              ref={(el) => {
                pulsesRef.current[idx] = el;
              }}
              material={mat}
            >
              <sphereGeometry args={[0.075, 12, 12]} />
            </mesh>
            {/* Destination Model Representation (scaled by complexity tier) */}
            <mesh position={[target.pos.x, target.pos.y, target.pos.z]} material={materials.obsidian}>
              <boxGeometry args={[0.28 + idx * 0.08, target.height * 0.55, 0.28 + idx * 0.08]} />
            </mesh>
            <mesh
              position={[target.pos.x, target.pos.y + target.height * 0.3, target.pos.z]}
              material={mat}
            >
              <boxGeometry args={[0.3 + idx * 0.08, 0.045, 0.3 + idx * 0.08]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
