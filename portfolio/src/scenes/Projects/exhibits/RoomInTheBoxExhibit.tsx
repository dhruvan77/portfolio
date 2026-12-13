import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UniverseMaterialSet } from '../../../animation/materials';

interface ExhibitProps {
  materials: UniverseMaterialSet;
  selected: boolean;
  hovered: boolean;
  reducedMotion: boolean;
}

const SPECIALIST_COUNT = 7;

/**
 * ROOM IN THE BOX — Glass enclosure containing specialist orbs around a discussion table,
 * a central Manager AI orb beaming light toward the active speaker, and a floating Concluder above.
 */
export function RoomInTheBoxExhibit({ materials, selected, hovered, reducedMotion }: ExhibitProps) {
  const beamRef = useRef<THREE.Mesh>(null);
  const concluderRef = useRef<THREE.Group>(null);
  const specialistRefs = useRef<Array<THREE.Mesh | null>>([]);

  const specialists = useMemo(() => {
    return Array.from({ length: SPECIALIST_COUNT }, (_, idx) => {
      const a = (idx / SPECIALIST_COUNT) * Math.PI * 2;
      return {
        angle: a,
        pos: [Math.cos(a) * 0.68, 0.66, Math.sin(a) * 0.68] as [number, number, number],
      };
    });
  }, []);

  const litMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#E9E2D3',
        emissive: '#D07A3C',
        emissiveIntensity: 1.75,
        roughness: 0.2,
        metalness: 0.3,
      }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const activeSpeaker = reducedMotion ? 0 : Math.floor(t * 0.65) % SPECIALIST_COUNT;

    // Rotate light beam from Manager orb to selected specialist
    if (beamRef.current) {
      const targetAngle = specialists[activeSpeaker].angle;
      beamRef.current.rotation.y = -targetAngle;
    }

    // Highlight active specialist orb
    specialistRefs.current.forEach((orb, idx) => {
      if (!orb) return;
      const isSpeaking = idx === activeSpeaker;
      const targetY = isSpeaking ? 0.8 : 0.66;
      orb.position.y = THREE.MathUtils.lerp(orb.position.y, targetY, 0.14);
      orb.material = isSpeaking ? litMat : materials.mutedSteel;
    });

    // Subtle Concluder levitation
    if (concluderRef.current && !reducedMotion) {
      concluderRef.current.rotation.y += dt * (selected || hovered ? 0.55 : 0.25);
      concluderRef.current.position.y = 2.18 + Math.sin(t * 1.4) * 0.06;
    }
  });

  const strutPositions: Array<[number, number, number]> = [
    [-0.98, 0.98, -0.98],
    [0.98, 0.98, -0.98],
    [-0.98, 0.98, 0.98],
    [0.98, 0.98, 0.98],
  ];

  return (
    <group position={[0, 0.12, 0]}>
      {/* Architectural Glass Cube Enclosure */}
      <mesh position={[0, 0.98, 0]} material={materials.opticalGlass} renderOrder={2}>
        <boxGeometry args={[1.92, 1.88, 1.92]} />
      </mesh>
      {/* Brushed Copper Frame Struts */}
      {strutPositions.map((pos, idx) => (
        <mesh key={idx} position={pos} material={materials.brushedCopper}>
          <boxGeometry args={[0.05, 1.92, 0.05]} />
        </mesh>
      ))}
      <mesh position={[0, 1.94, 0]} material={materials.brushedCopper}>
        <boxGeometry args={[2.0, 0.05, 2.0]} />
      </mesh>
      <mesh position={[0, 0.04, 0]} material={materials.obsidian}>
        <boxGeometry args={[2.02, 0.09, 2.02]} />
      </mesh>

      {/* Interior Discussion Table */}
      <mesh position={[0, 0.42, 0]} material={materials.umberStone}>
        <cylinderGeometry args={[0.78, 0.66, 0.12, 28]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} material={materials.obsidian}>
        <cylinderGeometry args={[0.22, 0.34, 0.32, 16]} />
      </mesh>

      {/* Central Manager AI Orb */}
      <mesh position={[0, 0.72, 0]} material={materials.copperEmissive}>
        <sphereGeometry args={[0.15, 20, 20]} />
      </mesh>

      {/* Manager-to-Speaker Light Beam */}
      <group ref={beamRef} position={[0, 0.72, 0]}>
        <mesh position={[0.34, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.032, 0.64, 10]} />
          <meshBasicMaterial color="#E49456" transparent opacity={0.85} />
        </mesh>
      </group>

      {/* Seven Specialist Orbs */}
      {specialists.map((spec, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            specialistRefs.current[idx] = el;
          }}
          position={spec.pos}
          material={materials.mutedSteel}
        >
          <sphereGeometry args={[0.095, 16, 16]} />
        </mesh>
      ))}

      {/* Floating Concluder Synthesis Crown above Cube */}
      <group ref={concluderRef} position={[0, 2.18, 0]}>
        <mesh material={materials.warmBone}>
          <octahedronGeometry args={[0.2, 0]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.brushedCopper}>
          <torusGeometry args={[0.42, 0.024, 12, 36]} />
        </mesh>
      </group>
    </group>
  );
}
