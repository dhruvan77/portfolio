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
 * LITTLE THINGS STUDIO — Luxury Atelier Lacquer & Porcelain Keepsake Box
 * inspired by Atelier Editorial Luxury (#FFF8F0 cream, #14130F ink, #566251 sage, #BD814E terracotta)
 * with smoked piano-lacquer framing, metallic terracotta ribbon, blooming bow, and hinged lid.
 */
export function LittleThingsExhibit({ materials, selected, hovered, reducedMotion }: ExhibitProps) {
  const lidGroupRef = useRef<THREE.Group>(null);
  const bowGroupRef = useRef<THREE.Group>(null);
  const ribbonBandRef = useRef<THREE.Group>(null);
  const innerGlowRef = useRef<THREE.Mesh>(null);

  const boxMaterials = useMemo(() => {
    const lacquer = new THREE.MeshPhysicalMaterial({
      color: '#191613',
      roughness: 0.22,
      metalness: 0.28,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
    });
    const creamPorcelain = new THREE.MeshPhysicalMaterial({
      color: '#DDD1C0',
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.55,
      clearcoatRoughness: 0.14,
    });
    const sage = new THREE.MeshPhysicalMaterial({
      color: '#3D483A',
      roughness: 0.52,
      metalness: 0.14,
      clearcoat: 0.25,
    });
    const terracottaSilk = new THREE.MeshPhysicalMaterial({
      color: '#C78048',
      roughness: 0.22,
      metalness: 0.84,
      clearcoat: 0.5,
      clearcoatRoughness: 0.14,
    });
    return { lacquer, creamPorcelain, sage, terracottaSilk };
  }, []);

  useEffect(() => {
    return () => {
      boxMaterials.lacquer.dispose();
      boxMaterials.creamPorcelain.dispose();
      boxMaterials.sage.dispose();
      boxMaterials.terracottaSilk.dispose();
    };
  }, [boxMaterials]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const cycle = reducedMotion ? 0.65 : (t * 0.14) % 1;

    const ribbonProgress = THREE.MathUtils.clamp(cycle / 0.32, 0.15, 1);
    if (ribbonBandRef.current) {
      ribbonBandRef.current.scale.set(1, ribbonProgress, 1);
    }

    const bowScale = THREE.MathUtils.smoothstep(cycle, 0.26, 0.5);
    if (bowGroupRef.current) {
      const s = 0.2 + bowScale * 0.85;
      bowGroupRef.current.scale.set(s, s, s);
    }

    const openAmount =
      selected || hovered
        ? 0.85
        : cycle < 0.52
          ? 0
          : cycle < 0.82
            ? THREE.MathUtils.smoothstep(cycle, 0.52, 0.74)
            : 1 - THREE.MathUtils.smoothstep(cycle, 0.84, 0.98);

    if (lidGroupRef.current) {
      lidGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        lidGroupRef.current.rotation.x,
        -openAmount * 0.82,
        0.1,
      );
    }

    if (innerGlowRef.current) {
      const mat = innerGlowRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.75 + openAmount * 1.65;
    }
  });

  return (
    <group position={[0, 0.12, 0]}>
      {/* Base Lacquer Vitrine Tray with Brass Fillet */}
      <mesh position={[0, 0.06, 0]} material={boxMaterials.lacquer} castShadow>
        <boxGeometry args={[1.68, 0.12, 1.68]} />
      </mesh>
      <mesh position={[0, 0.13, 0]} material={materials.brushedCopper}>
        <boxGeometry args={[1.58, 0.025, 1.58]} />
      </mesh>

      {/* Main Dark Lacquer Keepsake Case with Recessed Porcelain Inlay Panels */}
      <mesh position={[0, 0.66, 0]} material={boxMaterials.lacquer} castShadow>
        <boxGeometry args={[1.52, 1.04, 1.52]} />
      </mesh>
      <mesh position={[0, 0.66, 0]} material={boxMaterials.creamPorcelain}>
        <boxGeometry args={[1.54, 0.86, 1.32]} />
      </mesh>
      <mesh position={[0, 0.66, 0]} material={boxMaterials.creamPorcelain}>
        <boxGeometry args={[1.32, 0.86, 1.54]} />
      </mesh>

      {/* Sage Velvet Interior Cushion & Luminous Keepsake Jewel */}
      <mesh position={[0, 1.16, 0]} material={boxMaterials.sage}>
        <boxGeometry args={[1.34, 0.12, 1.34]} />
      </mesh>
      <mesh ref={innerGlowRef} position={[0, 1.28, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#FFF3DF"
          emissive="#E2843C"
          emissiveIntensity={1.2}
          roughness={0.18}
          metalness={0.4}
          toneMapped={false}
        />
      </mesh>
      <OpticalGlowHalo position={[0, 1.32, 0]} scale={1.35} innerColor="#FFF1D8" outerColor="#D07A3C" intensity={0.45} />

      {/* Metallic Terracotta Silk Ribbon Straps */}
      <group ref={ribbonBandRef} position={[0, 0.66, 0]}>
        <mesh material={boxMaterials.terracottaSilk}>
          <boxGeometry args={[1.58, 1.05, 0.18]} />
        </mesh>
        <mesh material={boxMaterials.terracottaSilk}>
          <boxGeometry args={[0.18, 1.05, 1.58]} />
        </mesh>
      </group>

      {/* Hinged Lacquer & Porcelain Lid Pivot at Back Edge */}
      <group ref={lidGroupRef} position={[0, 1.2, -0.78]}>
        <group position={[0, 0.12, 0.78]}>
          <mesh material={boxMaterials.lacquer} castShadow>
            <boxGeometry args={[1.64, 0.24, 1.64]} />
          </mesh>
          <mesh position={[0, 0.125, 0]} material={boxMaterials.creamPorcelain}>
            <boxGeometry args={[1.48, 0.03, 1.48]} />
          </mesh>
          <mesh position={[0, -0.1, 0]} material={materials.brushedCopper}>
            <boxGeometry args={[1.66, 0.035, 1.66]} />
          </mesh>
          <mesh position={[0, 0.02, 0]} material={boxMaterials.terracottaSilk}>
            <boxGeometry args={[1.68, 0.22, 0.18]} />
          </mesh>
          <mesh position={[0, 0.02, 0]} material={boxMaterials.terracottaSilk}>
            <boxGeometry args={[0.18, 0.22, 1.68]} />
          </mesh>

          {/* Sculpted Metallic Silk Bow */}
          <group ref={bowGroupRef} position={[0, 0.2, 0]}>
            <mesh position={[-0.22, 0.06, 0]} rotation={[0.25, 0.2, 0.45]} material={boxMaterials.terracottaSilk}>
              <torusGeometry args={[0.18, 0.052, 16, 36]} />
            </mesh>
            <mesh position={[0.22, 0.06, 0]} rotation={[0.25, -0.2, -0.45]} material={boxMaterials.terracottaSilk}>
              <torusGeometry args={[0.18, 0.052, 16, 36]} />
            </mesh>
            <mesh position={[0, 0.04, 0]} material={boxMaterials.terracottaSilk}>
              <sphereGeometry args={[0.09, 16, 16]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
