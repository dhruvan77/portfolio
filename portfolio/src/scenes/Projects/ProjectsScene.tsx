import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS } from '../../data/projects';
import { ProjectSlug } from '../../data/types';
import { UniverseMaterialSet } from '../../animation/materials';
import {
  OpticalGlowHalo,
  SanctuaryFloor,
  VolumetricLightShaft,
} from '../../animation/shaders';
import { PROJECT_EXHIBIT_POSITIONS } from '../../animation/useCameraRig';
import { KestrelExhibit } from './exhibits/KestrelExhibit';
import { RoomInTheBoxExhibit } from './exhibits/RoomInTheBoxExhibit';
import { LittleThingsExhibit } from './exhibits/LittleThingsExhibit';
import { FinWiseExhibit } from './exhibits/FinWiseExhibit';
import { GreenAiExhibit } from './exhibits/GreenAiExhibit';

interface ProjectsSceneProps {
  materials: UniverseMaterialSet;
  selectedProject: ProjectSlug | null;
  hoveredProject: ProjectSlug | null;
  onHoverProject: (slug: ProjectSlug | null) => void;
  onSelectProject: (slug: ProjectSlug) => void;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
}

export function ProjectsScene({
  materials,
  selectedProject,
  hoveredProject,
  onHoverProject,
  onSelectProject,
  reducedMotion,
  isSoftwareGl,
}: ProjectsSceneProps) {
  const lineagePulseRef = useRef<THREE.Group>(null);

  // Thin animated light filament connecting FinWise AI -> Kestrel (evolution lineage)
  const { lineageCurve, lineageGeo } = useMemo(() => {
    const start = new THREE.Vector3(...PROJECT_EXHIBIT_POSITIONS['finwise-ai']).add(
      new THREE.Vector3(0.4, 1.45, 0.4),
    );
    const end = new THREE.Vector3(...PROJECT_EXHIBIT_POSITIONS['kestrel']).add(
      new THREE.Vector3(-0.6, 1.45, -0.5),
    );
    const mid = start.clone().lerp(end, 0.5).add(new THREE.Vector3(-0.8, 1.85, -0.4));
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const geo = new THREE.TubeGeometry(curve, 52, 0.02, 10, false);
    return { lineageCurve: curve, lineageGeo: geo };
  }, []);

  useEffect(() => {
    return () => {
      lineageGeo.dispose();
    };
  }, [lineageGeo]);

  useFrame((state) => {
    if (!lineagePulseRef.current) return;
    const t = reducedMotion ? 0.55 : (state.clock.elapsedTime * 0.28) % 1;
    lineagePulseRef.current.position.copy(lineageCurve.getPointAt(t));
  });

  return (
    <group>
      {/* Reflective Honed Basalt Gallery Floor */}
      <SanctuaryFloor materials={materials} isSoftwareGl={isSoftwareGl} radius={26} y={-0.75} />

      {/* Overhead Museum Volumetric Light Shaft Over Kestrel Flagship */}
      <VolumetricLightShaft
        position={[0, 4.4, 0]}
        topRadius={1.0}
        bottomRadius={3.8}
        height={10.5}
        color="#E89A58"
        opacity={0.11}
        reducedMotion={reducedMotion}
      />

      {/* Monumental Gallery Framing Monoliths */}
      {[-10.5, -5.8, 5.8, 10.5].map((x, idx) => (
        <group key={idx} position={[x, -0.75, -10.2]}>
          <mesh position={[0, 4.5, 0]} material={materials.obsidianDark} castShadow>
            <boxGeometry args={[0.68, 9.0, 0.68]} />
          </mesh>
          <mesh position={[0, 9.04, 0]} material={materials.brushedCopper}>
            <boxGeometry args={[0.78, 0.1, 0.78]} />
          </mesh>
        </group>
      ))}

      {/* FinWise AI -> Kestrel Animated Lineage Filament */}
      <mesh geometry={lineageGeo} material={materials.copperEmissive} />
      <group ref={lineagePulseRef}>
        <mesh material={materials.warmBone}>
          <sphereGeometry args={[0.08, 16, 16]} />
        </mesh>
        <OpticalGlowHalo scale={1.1} innerColor="#FFF2DC" outerColor="#D07A3C" intensity={0.8} />
      </group>

      {/* Five Project Exhibits on Precision Sculpted Plinths */}
      {PROJECTS.map((project) => {
        const pos = PROJECT_EXHIBIT_POSITIONS[project.slug];
        const isSelected = selectedProject === project.slug;
        const isHovered = hoveredProject === project.slug;
        const isActive = isSelected || isHovered;

        return (
          <group
            key={project.slug}
            position={[pos[0], -0.74, pos[2]]}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              onHoverProject(project.slug);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'auto';
              onHoverProject(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectProject(project.slug);
            }}
          >
            {/* Multi-Tiered Chamfered Obsidian Plinth */}
            <mesh position={[0, 0.14, 0]} material={materials.obsidianDark} receiveShadow castShadow>
              <cylinderGeometry args={[1.92, 2.08, 0.28, 48]} />
            </mesh>
            <mesh position={[0, 0.44, 0]} material={isActive ? materials.umberStone : materials.obsidian} receiveShadow castShadow>
              <cylinderGeometry args={[1.64, 1.78, 0.34, 48]} />
            </mesh>
            <mesh
              position={[0, 0.63, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={isActive ? materials.copperEmissive : materials.brushedCopper}
            >
              <torusGeometry args={[1.63, isActive ? 0.038 : 0.022, 14, 64]} />
            </mesh>

            {/* Unique Procedural Sculpture per Project */}
            <group position={[0, 0.64, 0]}>
              {project.slug === 'kestrel' && (
                <KestrelExhibit
                  materials={materials}
                  selected={isSelected}
                  hovered={isHovered}
                  reducedMotion={reducedMotion}
                />
              )}
              {project.slug === 'room-in-the-box' && (
                <RoomInTheBoxExhibit
                  materials={materials}
                  selected={isSelected}
                  hovered={isHovered}
                  reducedMotion={reducedMotion}
                />
              )}
              {project.slug === 'little-things-studio' && (
                <LittleThingsExhibit
                  materials={materials}
                  selected={isSelected}
                  hovered={isHovered}
                  reducedMotion={reducedMotion}
                />
              )}
              {project.slug === 'finwise-ai' && (
                <FinWiseExhibit
                  materials={materials}
                  selected={isSelected}
                  hovered={isHovered}
                  reducedMotion={reducedMotion}
                />
              )}
              {project.slug === 'green-ai' && (
                <GreenAiExhibit
                  materials={materials}
                  selected={isSelected}
                  hovered={isHovered}
                  reducedMotion={reducedMotion}
                />
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
}
