import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS } from '../../data/projects';
import { SKILL_LEVEL_META } from '../../data/skills';
import { ProjectSlug } from '../../data/types';
import { UniverseMaterialSet } from '../../animation/materials';
import {
  OpticalGlowHalo,
  SanctuaryFloor,
  VolumetricLightShaft,
} from '../../animation/shaders';
import { computeConstellationLayout, getHighlightedSets } from '../../utils/skillsGraph';

interface SkillsSceneProps {
  materials: UniverseMaterialSet;
  selectedSkillId: string | null;
  selectedProjectSlug: ProjectSlug | null;
  onSelectSkill: (id: string | null) => void;
  onSelectProject: (slug: ProjectSlug | null) => void;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
}

/**
 * CHAMBER 3 — SKILLS
 * Centered museum-scale interactive 3D technology constellation over reflective wet basalt.
 */
export function SkillsScene({
  materials,
  selectedSkillId,
  selectedProjectSlug,
  onSelectSkill,
  onSelectProject,
  reducedMotion,
  isSoftwareGl,
}: SkillsSceneProps) {
  const clusterRef = useRef<THREE.Group>(null);

  const layout = useMemo(() => computeConstellationLayout(), []);

  const { activeSkillIds, activeProjectSlugs } = useMemo(
    () => getHighlightedSets({ selectedSkillId, selectedProjectSlug }),
    [selectedSkillId, selectedProjectSlug],
  );

  const hasFilter = selectedSkillId !== null || selectedProjectSlug !== null;

  const { activeLineGeo, ambientLineGeo } = useMemo(() => {
    const activeCoords: number[] = [];
    const ambientCoords: number[] = [];
    const nodeMap = new Map(layout.nodes.map((n) => [n.skill.id, n.position]));

    for (const edge of layout.edges) {
      const a = nodeMap.get(edge.fromSkillId);
      const b = layout.projectAnchors[edge.toProjectSlug];
      if (!a || !b) continue;

      const isActive =
        hasFilter &&
        activeSkillIds.has(edge.fromSkillId) &&
        activeProjectSlugs.has(edge.toProjectSlug);

      const targetArr = isActive ? activeCoords : ambientCoords;
      targetArr.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    }

    const activeGeo = new THREE.BufferGeometry();
    activeGeo.setAttribute('position', new THREE.Float32BufferAttribute(activeCoords, 3));

    const ambientGeo = new THREE.BufferGeometry();
    ambientGeo.setAttribute('position', new THREE.Float32BufferAttribute(ambientCoords, 3));

    return { activeLineGeo: activeGeo, ambientLineGeo: ambientGeo };
  }, [layout, activeSkillIds, activeProjectSlugs, hasFilter]);

  useEffect(() => {
    return () => {
      activeLineGeo.dispose();
      ambientLineGeo.dispose();
    };
  }, [activeLineGeo, ambientLineGeo]);

  const levelMaterials = useMemo(() => {
    return {
      working: new THREE.MeshStandardMaterial({
        color: '#FFE5C4',
        emissive: '#E07F38',
        emissiveIntensity: 1.9,
        roughness: 0.2,
        metalness: 0.45,
        toneMapped: false,
      }),
      project: new THREE.MeshPhysicalMaterial({
        color: '#D88242',
        emissive: '#8E481A',
        emissiveIntensity: 0.85,
        roughness: 0.25,
        metalness: 0.82,
        clearcoat: 0.4,
      }),
      familiar: new THREE.MeshPhysicalMaterial({
        color: '#8C9AA8',
        emissive: '#3B4856',
        emissiveIntensity: 0.35,
        roughness: 0.32,
        metalness: 0.85,
      }),
      dimmed: new THREE.MeshStandardMaterial({
        color: '#2A2623',
        roughness: 0.72,
        metalness: 0.2,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      levelMaterials.working.dispose();
      levelMaterials.project.dispose();
      levelMaterials.familiar.dispose();
      levelMaterials.dimmed.dispose();
    };
  }, [levelMaterials]);

  useFrame((_, delta) => {
    if (!clusterRef.current || reducedMotion) return;
    clusterRef.current.rotation.y += Math.min(delta, 0.05) * 0.055;
  });

  return (
    <group>
      <SanctuaryFloor materials={materials} isSoftwareGl={isSoftwareGl} radius={26} y={-4.1} />

      <VolumetricLightShaft
        position={[0, 3.2, 0]}
        topRadius={1.6}
        bottomRadius={6.2}
        height={13.5}
        color="#E89A58"
        opacity={0.09}
        reducedMotion={reducedMotion}
      />

      {/* Centered Hero Orbital Constellation */}
      <group ref={clusterRef} position={[0, 0.65, 0]}>
        {/* Concentric Machined Orbital Reference Rings */}
        {[3.1, 5.0, 6.7].map((r, idx) => (
          <mesh
            key={r}
            rotation={[Math.PI / 2, 0, 0]}
            material={idx === 0 ? materials.brushedCopper : materials.mutedSteel}
          >
            <torusGeometry args={[r, idx === 0 ? 0.022 : 0.015, 12, 96]} />
          </mesh>
        ))}

        {/* Ambient Filaments */}
        <lineSegments geometry={ambientLineGeo}>
          <lineBasicMaterial
            color="#7A8896"
            transparent
            opacity={hasFilter ? 0.08 : 0.25}
          />
        </lineSegments>

        {/* Highlighted Relationship Filaments */}
        <lineSegments geometry={activeLineGeo}>
          <lineBasicMaterial color="#F2A463" transparent opacity={0.95} />
        </lineSegments>

        {/* Technology Nodes */}
        {layout.nodes.map(({ skill, position }) => {
          const meta = SKILL_LEVEL_META[skill.level];
          const isLit = !hasFilter || activeSkillIds.has(skill.id);
          const isExact = selectedSkillId === skill.id;
          const radius = meta.nodeRadius * (isExact ? 1.5 : isLit && hasFilter ? 1.2 : 1);

          return (
            <group key={skill.id} position={position}>
              <mesh
                material={isLit ? levelMaterials[skill.level] : levelMaterials.dimmed}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'auto';
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSkill(selectedSkillId === skill.id ? null : skill.id);
                }}
              >
                <icosahedronGeometry args={[radius, 2]} />
              </mesh>
              {isLit && (skill.level === 'working' || isExact) && (
                <OpticalGlowHalo
                  scale={radius * 4.5}
                  innerColor="#FFF0D8"
                  outerColor="#D07A3C"
                  intensity={isExact ? 0.85 : 0.35}
                />
              )}
            </group>
          );
        })}

        {/* Five Equatorial Project Anchor Monoliths */}
        {PROJECTS.map((project) => {
          const pos = layout.projectAnchors[project.slug];
          const isLit = !hasFilter || activeProjectSlugs.has(project.slug);
          const isExact = selectedProjectSlug === project.slug;

          return (
            <group
              key={project.slug}
              position={pos}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'auto';
              }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectProject(selectedProjectSlug === project.slug ? null : project.slug);
              }}
            >
              <mesh material={isExact || (hasFilter && isLit) ? materials.copperEmissive : materials.obsidian}>
                <octahedronGeometry args={[isExact ? 0.56 : 0.42, 0]} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={isLit ? materials.brushedCopper : materials.mutedSteel}>
                <torusGeometry args={[0.68, 0.025, 14, 48]} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}
