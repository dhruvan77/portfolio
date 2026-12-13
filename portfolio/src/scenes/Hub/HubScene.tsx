import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAMBERS } from '../../data/profile';
import { GateChamberId } from '../../data/types';
import { UniverseMaterialSet } from '../../animation/materials';
import {
  BlackbodySingularityCore,
  OpticalGlowHalo,
  SanctuaryFloor,
  VolumetricLightShaft,
} from '../../animation/shaders';
import { transitionState } from '../../animation/TransitionDirector';

interface HubSceneProps {
  materials: UniverseMaterialSet;
  focusedGateIndex: number;
  hoveredGate: GateChamberId | null;
  onHoverGate: (id: GateChamberId | null) => void;
  onSelectGate: (id: GateChamberId) => void;
  reducedMotion: boolean;
  liteTier: boolean;
  isSoftwareGl: boolean;
}

const HUB_RADIUS = 11.4;

/**
 * Builds a precision chamfered rectangular-section machined architectural ring
 * using ExtrudeGeometry + circular hole so rings look like heavy forged metalwork
 * instead of simple smooth pipes.
 */
function createMachinedRingGeometry(
  outerRadius: number,
  innerRadius: number,
  depth: number,
  bevelSize = 0.025,
  segments = 72,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize,
    bevelThickness: bevelSize,
    curveSegments: segments,
  });
  geo.center();
  return geo;
}

/**
 * Cohesive monumental obsidian & brushed-copper architectural portal archway.
 * Each portal shares a unified cyclopean cathedral language with a refined
 * suspended kinetic crest unique to its chamber.
 */
function PortalArchway({
  id,
  materials,
  active,
  reducedMotion,
}: {
  id: GateChamberId;
  materials: UniverseMaterialSet;
  active: boolean;
  reducedMotion: boolean;
}) {
  const crestRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (reducedMotion || !crestRef.current) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    crestRef.current.rotation.y += dt * (active ? 0.55 : 0.18);
    crestRef.current.position.y = 2.15 + Math.sin(t * 1.1 + id.length) * 0.06;
  });

  const trimMat = active ? materials.copperEmissive : materials.brushedCopper;

  return (
    <group>
      {/* Stepped Honed Basalt Threshold */}
      <mesh position={[0, 0.1, 0]} material={materials.obsidian} castShadow receiveShadow>
        <boxGeometry args={[2.9, 0.2, 1.35]} />
      </mesh>
      <mesh position={[0, 0.23, 0]} material={materials.umberStone} receiveShadow>
        <boxGeometry args={[2.35, 0.08, 1.05]} />
      </mesh>

      {/* Twin Monumental Chamfered Monolith Piers */}
      {[-1.12, 1.12].map((px, i) => (
        <group key={i} position={[px, 0, 0]}>
          {/* Main Basalt Pier */}
          <mesh position={[0, 2.2, 0]} material={materials.obsidian} castShadow receiveShadow>
            <boxGeometry args={[0.38, 4.15, 0.58]} />
          </mesh>
          {/* Outer Fluted Buttress Rib */}
          <mesh
            position={[i === 0 ? -0.22 : 0.22, 1.85, 0]}
            material={materials.obsidianDark}
            castShadow
          >
            <boxGeometry args={[0.14, 3.45, 0.42]} />
          </mesh>
          {/* Recessed Inner Copper Light Channel */}
          <mesh position={[i === 0 ? 0.195 : -0.195, 2.2, 0.06]} material={trimMat}>
            <boxGeometry args={[0.028, 3.75, 0.045]} />
          </mesh>
          {/* Brass Capital Collar */}
          <mesh position={[0, 4.28, 0]} material={materials.brushedCopper}>
            <boxGeometry args={[0.46, 0.08, 0.66]} />
          </mesh>
        </group>
      ))}

      {/* Cantilevered Monumental Lintel */}
      <mesh position={[0, 4.46, 0]} material={materials.obsidian} castShadow>
        <boxGeometry args={[3.15, 0.3, 0.74]} />
      </mesh>
      <mesh position={[0, 4.65, 0]} material={materials.obsidianDark}>
        <boxGeometry args={[2.75, 0.12, 0.56]} />
      </mesh>
      {/* Incandescent Keystone Accent */}
      <mesh position={[0, 4.46, 0.38]} material={trimMat}>
        <boxGeometry args={[0.48, 0.05, 0.04]} />
      </mesh>

      {/* Subtle Threshold Mist Plane when Active */}
      {active && (
        <OpticalGlowHalo
          position={[0, 2.15, 0]}
          scale={3.6}
          innerColor="#FFE4C2"
          outerColor="#D07A3C"
          intensity={0.42}
        />
      )}

      {/* Refined Suspended Chamber Crest */}
      <group ref={crestRef} position={[0, 2.15, 0]}>
        {id === 'about' && (
          <>
            <mesh material={materials.obsidianDark}>
              <sphereGeometry args={[0.44, 32, 32]} />
            </mesh>
            <mesh material={trimMat}>
              <torusGeometry args={[0.56, 0.025, 16, 48]} />
            </mesh>
          </>
        )}
        {id === 'projects' && (
          <>
            <mesh material={materials.mutedSteel}>
              <torusGeometry args={[0.62, 0.028, 16, 48]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={trimMat}>
              <torusGeometry args={[0.42, 0.022, 16, 42]} />
            </mesh>
            <mesh material={materials.obsidian}>
              <icosahedronGeometry args={[0.22, 0]} />
            </mesh>
          </>
        )}
        {id === 'skills' && (
          <>
            <mesh material={materials.mutedSteel}>
              <torusGeometry args={[0.58, 0.02, 12, 48]} />
            </mesh>
            <mesh rotation={[1.05, 0.4, 0]} material={trimMat}>
              <torusGeometry args={[0.44, 0.018, 12, 42]} />
            </mesh>
            <mesh material={materials.warmBone}>
              <octahedronGeometry args={[0.16, 0]} />
            </mesh>
          </>
        )}
        {id === 'lab' && (
          <>
            <mesh material={materials.opticalGlass} renderOrder={2}>
              <octahedronGeometry args={[0.46, 0]} />
            </mesh>
            <mesh material={trimMat}>
              <octahedronGeometry args={[0.16, 0]} />
            </mesh>
          </>
        )}
        {id === 'archive' && (
          <>
            {[-0.28, 0, 0.28].map((py, idx) => (
              <mesh
                key={idx}
                position={[0, py, 0]}
                material={idx === 1 ? trimMat : materials.obsidian}
              >
                <boxGeometry args={[0.78 - Math.abs(idx - 1) * 0.14, 0.055, 0.48]} />
              </mesh>
            ))}
          </>
        )}
        {id === 'contact' && (
          <>
            <mesh material={trimMat}>
              <octahedronGeometry args={[0.26, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.brushedCopper}>
              <torusGeometry args={[0.52, 0.02, 14, 42]} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

export function HubScene({
  materials,
  focusedGateIndex,
  hoveredGate,
  onHoverGate,
  onSelectGate,
  reducedMotion,
  liteTier,
  isSoftwareGl,
}: HubSceneProps) {
  const outerRingRef = useRef<THREE.Group>(null);
  const midRingRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Group>(null);
  const accretionRef = useRef<THREE.Mesh>(null);
  const ticksRef = useRef<THREE.InstancedMesh>(null);
  const studsRef = useRef<THREE.InstancedMesh>(null);
  const monolithsRef = useRef<THREE.InstancedMesh>(null);
  const worldGroupRef = useRef<THREE.Group>(null);

  // Precision machined beveled geometries for the colossal central astrolabe
  const outerRingGeo = useMemo(() => createMachinedRingGeometry(4.18, 3.86, 0.22, 0.03, 84), []);
  const midRingGeo = useMemo(() => createMachinedRingGeometry(3.36, 3.12, 0.15, 0.024, 72), []);
  const innerRingGeo = useMemo(() => createMachinedRingGeometry(2.48, 2.31, 0.11, 0.02, 64), []);
  const cradleRingGeo = useMemo(() => createMachinedRingGeometry(4.65, 4.42, 0.18, 0.025, 72), []);

  const tickCount = 60;
  const studCount = 24;
  const monolithCount = 28;

  const tickGeo = useMemo(() => new THREE.BoxGeometry(0.035, 0.2, 0.05), []);
  const studGeo = useMemo(() => new THREE.CylinderGeometry(0.045, 0.045, 0.29, 10), []);
  const monolithGeo = useMemo(() => new THREE.BoxGeometry(1.45, 1, 1.15), []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (ticksRef.current) {
      for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2;
        const r = 3.74;
        dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.scale.set(1, i % 5 === 0 ? 1.55 : 0.72, 1);
        dummy.updateMatrix();
        ticksRef.current.setMatrixAt(i, dummy.matrix);
      }
      ticksRef.current.instanceMatrix.needsUpdate = true;
      ticksRef.current.computeBoundingSphere();
    }

    if (studsRef.current) {
      for (let i = 0; i < studCount; i++) {
        const a = (i / studCount) * Math.PI * 2;
        const r = 4.02;
        dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
        dummy.rotation.set(Math.PI / 2, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        studsRef.current.setMatrixAt(i, dummy.matrix);
      }
      studsRef.current.instanceMatrix.needsUpdate = true;
      studsRef.current.computeBoundingSphere();
    }

    if (monolithsRef.current) {
      let placed = 0;
      for (let i = 0; i < monolithCount; i++) {
        const angle = (i / monolithCount) * Math.PI * 2 + 0.11;
        const dist = 23.5 + (i % 3) * 2.8;
        const mx = Math.cos(angle) * dist;
        const mz = Math.sin(angle) * dist;
        // Keep front ceremonial viewing corridor completely open
        if (mz > 11.5 && Math.abs(mx) < 13.5) {
          dummy.position.set(0, -60, 0);
          dummy.scale.set(0.001, 0.001, 0.001);
        } else {
          const h = 8.5 + ((placed * 7) % 5) * 2.4;
          dummy.position.set(mx, h / 2 - 1.55, mz);
          dummy.rotation.set(0, -angle + Math.PI / 2, 0);
          dummy.scale.set(0.9 + (placed % 3) * 0.25, h, 0.85 + (placed % 2) * 0.25);
          placed++;
        }
        dummy.updateMatrix();
        monolithsRef.current.setMatrixAt(i, dummy.matrix);
      }
      monolithsRef.current.instanceMatrix.needsUpdate = true;
      monolithsRef.current.computeBoundingSphere();
    }

    return () => {
      outerRingGeo.dispose();
      midRingGeo.dispose();
      innerRingGeo.dispose();
      cradleRingGeo.dispose();
      tickGeo.dispose();
      studGeo.dispose();
      monolithGeo.dispose();
    };
  }, [outerRingGeo, midRingGeo, innerRingGeo, cradleRingGeo, tickGeo, studGeo, monolithGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const speedBoost = 1 + transitionState.gateEnergy * 3.8;

    if (!reducedMotion) {
      if (outerRingRef.current) {
        outerRingRef.current.rotation.y += dt * 0.055 * speedBoost;
      }
      if (midRingRef.current) {
        midRingRef.current.rotation.x += dt * 0.088 * speedBoost;
        midRingRef.current.rotation.z += dt * 0.032 * speedBoost;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.y -= dt * 0.145 * speedBoost;
        innerRingRef.current.rotation.x += dt * 0.048 * speedBoost;
      }
      if (accretionRef.current) {
        accretionRef.current.rotation.z += dt * 0.35 * speedBoost;
      }
    }

    if (worldGroupRef.current) {
      const s = 1 - transitionState.dissolve * 0.1;
      worldGroupRef.current.scale.setScalar(s);
    }
  });

  return (
    <group ref={worldGroupRef}>
      {/* Photorealistic Reflective Wet-Basalt Architectural Floor */}
      <SanctuaryFloor
        materials={materials}
        isSoftwareGl={isSoftwareGl}
        radius={28}
        y={-1.52}
      />

      {/* Monumental Stepped Sanctuary Dais */}
      <group position={[0, -1.52, 0]}>
        <mesh position={[0, 0.18, 0]} material={materials.obsidian} receiveShadow castShadow>
          <cylinderGeometry args={[5.35, 5.85, 0.36, 64]} />
        </mesh>
        <mesh position={[0, 0.44, 0]} material={materials.obsidianDark} receiveShadow castShadow>
          <cylinderGeometry args={[4.35, 4.75, 0.24, 64]} />
        </mesh>
        <mesh position={[0, 0.61, 0]} material={materials.umberStone} receiveShadow>
          <cylinderGeometry args={[3.55, 3.85, 0.12, 64]} />
        </mesh>

        {/* Machined Brass Floor Collar + Recessed Ember Ring */}
        <mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={cradleRingGeo} material={materials.brushedCopper} />
        <mesh position={[0, 0.68, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.copperEmissive}>
          <torusGeometry args={[3.55, 0.022, 12, 84]} />
        </mesh>

        {/* Four Sculpted Obsidian Buttress Anchor Piers */}
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <mesh position={[4.55, 0.55, 0]} material={materials.obsidian} castShadow>
                <boxGeometry args={[0.92, 0.85, 0.42]} />
              </mesh>
              <mesh position={[4.55, 1.0, 0]} material={materials.brushedCopper}>
                <boxGeometry args={[0.68, 0.05, 0.46]} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* COLOSSAL PRECISION ASTROLABE & CONVECTING SINGULARITY CORE */}
      <group position={[0, 2.35, 0]}>
        {/* Outer Chamfered Obsidian Meridian Ring + Instanced Degree Ticks & Brass Rivets */}
        <group ref={outerRingRef}>
          <mesh geometry={outerRingGeo} material={materials.obsidian} castShadow />
          <instancedMesh ref={ticksRef} args={[tickGeo, materials.brushedCopper, tickCount]} />
          <instancedMesh ref={studsRef} args={[studGeo, materials.brushedCopper, studCount]} />
          {/* Cardinal Brass Caliper Clamps */}
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 4.02, Math.sin(a) * 4.02, 0]}
                rotation={[0, 0, a]}
                material={materials.brushedCopper}
              >
                <boxGeometry args={[0.42, 0.16, 0.34]} />
              </mesh>
            );
          })}
        </group>

        {/* Secondary Forged-Copper Ecliptic Gimbal Ring */}
        <group ref={midRingRef} rotation={[0.42, 0.24, 0]}>
          <mesh geometry={midRingGeo} material={materials.brushedCopper} castShadow />
          <mesh material={materials.copperEmissive}>
            <torusGeometry args={[3.24, 0.016, 10, 72]} />
          </mesh>
        </group>

        {/* Inner Machined Titanium Orbital Ring */}
        <group ref={innerRingRef} rotation={[1.08, 0.38, 0.22]}>
          <mesh geometry={innerRingGeo} material={materials.mutedSteel} castShadow />
          {[-2.4, 2.4].map((x, idx) => (
            <mesh key={idx} position={[x, 0, 0]} material={materials.brushedCopper}>
              <sphereGeometry args={[0.085, 16, 16]} />
            </mesh>
          ))}
        </group>

        {/* Tilted Machined Celestial Axis Spire */}
        <group rotation={[0, 0, 0.22]}>
          <mesh material={materials.mutedSteel}>
            <cylinderGeometry args={[0.038, 0.038, 8.6, 16]} />
          </mesh>
          {[-4.25, 4.25].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0]} material={materials.brushedCopper}>
              <cylinderGeometry args={[0.09, 0.09, 0.22, 16]} />
            </mesh>
          ))}
        </group>

        {/* Convecting Blackbody Singularity Core + Fine Accretion Halo */}
        <BlackbodySingularityCore radius={0.68} reducedMotion={reducedMotion} />
        <mesh ref={accretionRef} rotation={[Math.PI / 2.25, 0.18, 0]} material={materials.brushedCopper}>
          <torusGeometry args={[1.28, 0.022, 16, 64]} />
        </mesh>

        {/* Overhead Suspended Oculus Crown Ring */}
        <mesh position={[0, 8.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.obsidianDark}>
          <torusGeometry args={[2.3, 0.35, 14, 48]} />
        </mesh>

        {/* Silky Fresnel-Attenuated Volumetric Light Shaft */}
        {!liteTier && (
          <VolumetricLightShaft
            position={[0, 3.1, 0]}
            topRadius={1.45}
            bottomRadius={5.2}
            height={11.5}
            color="#E89A58"
            opacity={0.14}
            reducedMotion={reducedMotion}
          />
        )}
      </group>

      {/* SIX DISTANT MONUMENTAL ARCHITECTURAL PORTALS (Spacious Perimeter Radius = 11.4) */}
      {CHAMBERS.map((gate, idx) => {
        const angle = gate.angleRad - Math.PI / 2 + Math.PI / 6;
        const x = Math.cos(angle) * HUB_RADIUS;
        const z = Math.sin(angle) * HUB_RADIUS;
        const isFocused = idx === focusedGateIndex;
        const isHovered = hoveredGate === gate.id;
        const isActive = isFocused || isHovered;

        return (
          <group
            key={gate.id}
            position={[x, -1.5, z]}
            rotation={[0, -angle + Math.PI / 2, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              onHoverGate(gate.id);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'auto';
              onHoverGate(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectGate(gate.id);
            }}
          >
            <PortalArchway
              id={gate.id}
              materials={materials}
              active={isActive}
              reducedMotion={reducedMotion}
            />

            {/* Recessed Floor Light Conduit Connecting Portal to Central Dais */}
            <mesh
              position={[0, 0.025, 3.15]}
              material={isActive ? materials.copperEmissive : materials.brushedCopper}
            >
              <boxGeometry args={[0.045, 0.018, 5.2]} />
            </mesh>
          </group>
        );
      })}

      {/* Distant Cyclopean Cathedral Perimeter Monoliths */}
      <instancedMesh
        ref={monolithsRef}
        args={[monolithGeo, materials.obsidianDark, monolithCount]}
      />
    </group>
  );
}
