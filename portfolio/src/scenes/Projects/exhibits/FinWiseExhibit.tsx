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
 * FINWISE AI — Deterministic forecast ribbon, confidence envelope,
 * diverging what-if branches, and highlighted anomaly markers.
 */
export function FinWiseExhibit({ materials, selected, hovered, reducedMotion }: ExhibitProps) {
  const tracerRef = useRef<THREE.Mesh>(null);
  const anomaliesRef = useRef<Array<THREE.Mesh | null>>([]);

  const { mainCurve, mainGeo, upperBandGeo, lowerBandGeo, branchGeos, anomalyPoints } = useMemo(() => {
    const mainPts = [
      new THREE.Vector3(-1.35, 0.52, 0.2),
      new THREE.Vector3(-0.75, 0.78, 0.08),
      new THREE.Vector3(-0.2, 0.65, -0.05),
      new THREE.Vector3(0.32, 1.15, 0.0),
      new THREE.Vector3(0.85, 1.32, 0.06),
      new THREE.Vector3(1.38, 1.62, 0.0),
    ];
    const mainCurve = new THREE.CatmullRomCurve3(mainPts);
    const mainGeo = new THREE.TubeGeometry(mainCurve, 48, 0.042, 10, false);

    // Confidence band upper & lower envelopes
    const upperCurve = new THREE.CatmullRomCurve3(
      mainPts.map((p, i) => new THREE.Vector3(p.x, p.y + 0.12 + i * 0.045, p.z - 0.14)),
    );
    const lowerCurve = new THREE.CatmullRomCurve3(
      mainPts.map((p, i) => new THREE.Vector3(p.x, p.y - 0.1 - i * 0.04, p.z + 0.14)),
    );
    const upperBandGeo = new THREE.TubeGeometry(upperCurve, 36, 0.018, 8, false);
    const lowerBandGeo = new THREE.TubeGeometry(lowerCurve, 36, 0.018, 8, false);

    // What-if diverging future branches starting at x = 0.32
    const origin = mainPts[3];
    const branches = [
      new THREE.CatmullRomCurve3([
        origin,
        new THREE.Vector3(0.82, 1.68, -0.35),
        new THREE.Vector3(1.42, 2.08, -0.58),
      ]),
      new THREE.CatmullRomCurve3([
        origin,
        new THREE.Vector3(0.85, 0.92, 0.36),
        new THREE.Vector3(1.42, 0.62, 0.62),
      ]),
    ];
    const branchGeos = branches.map((c) => new THREE.TubeGeometry(c, 28, 0.024, 8, false));

    const anomalyPoints = [mainPts[1], mainPts[2], new THREE.Vector3(0.85, 0.92, 0.36)];

    return { mainCurve, mainGeo, upperBandGeo, lowerBandGeo, branchGeos, anomalyPoints };
  }, []);

  const branchMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#5E9C76',
        emissive: '#006948',
        emissiveIntensity: 0.7,
        roughness: 0.32,
        metalness: 0.45,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      mainGeo.dispose();
      upperBandGeo.dispose();
      lowerBandGeo.dispose();
      branchGeos.forEach((g) => g.dispose());
      branchMat.dispose();
    };
  }, [mainGeo, upperBandGeo, lowerBandGeo, branchGeos, branchMat]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const progress = reducedMotion ? 0.68 : (t * 0.24) % 1;
    if (tracerRef.current) {
      const pt = mainCurve.getPointAt(progress);
      tracerRef.current.position.copy(pt);
    }

    anomaliesRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const pulse = reducedMotion ? 1 : 1 + Math.sin(t * 2.8 + idx * 1.4) * 0.22;
      mesh.scale.setScalar(pulse * (selected || hovered ? 1.15 : 1));
    });
  });

  return (
    <group position={[0, 0.14, 0]}>
      {/* Analytical Obsidian Base Grid Frame */}
      <mesh position={[0, 0.08, 0]} material={materials.obsidian}>
        <boxGeometry args={[2.9, 0.16, 1.3]} />
      </mesh>
      <mesh position={[0, 1.05, -0.58]} material={materials.opticalGlass} renderOrder={1}>
        <planeGeometry args={[2.8, 1.9]} />
      </mesh>
      {/* Vertical Axis Markers */}
      {[-1.2, -0.4, 0.4, 1.2].map((x, idx) => (
        <mesh key={idx} position={[x, 1.05, -0.56]} material={materials.mutedSteel}>
          <boxGeometry args={[0.018, 1.82, 0.018]} />
        </mesh>
      ))}

      {/* Main Deterministic Forecast Ribbon */}
      <mesh geometry={mainGeo} material={materials.brushedCopper} />

      {/* Confidence Band Envelopes */}
      <mesh geometry={upperBandGeo} material={materials.mutedSteel} />
      <mesh geometry={lowerBandGeo} material={materials.mutedSteel} />

      {/* What-if Diverging Scenario Branches */}
      {branchGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo} material={idx === 0 ? branchMat : materials.warmBone} />
      ))}

      {/* Progressive Tracer Sphere */}
      <mesh ref={tracerRef} material={materials.copperEmissive}>
        <sphereGeometry args={[0.09, 16, 16]} />
      </mesh>

      {/* Highlighted Anomaly Markers */}
      {anomalyPoints.map((pt, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            anomaliesRef.current[idx] = el;
          }}
          position={[pt.x, pt.y, pt.z]}
          material={materials.copperEmissive}
        >
          <octahedronGeometry args={[0.095, 0]} />
        </mesh>
      ))}
    </group>
  );
}
