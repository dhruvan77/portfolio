import { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { ChamberId, GateChamberId, ProjectSlug } from '../data/types';
import { DeviceCapabilities } from '../hooks/useCapabilities';
import { createUniverseMaterials } from '../animation/materials';
import { FramePacer } from '../animation/FramePacer';
import { CameraRig } from '../animation/useCameraRig';
import { ParticleDissolveField } from '../animation/ParticleDissolveField';
import { CinemaPostProcess } from '../animation/CinemaPostProcess';
import {
  AtmosphericEmbers,
  CathedralVaultArches,
  CosmicSkyDome,
} from '../animation/shaders';
import { HubScene } from './Hub/HubScene';
import { AboutScene } from './About/AboutScene';
import { ProjectsScene } from './Projects/ProjectsScene';
import { SkillsScene } from './Skills/SkillsScene';
import { LabScene } from './Lab/LabScene';
import { ArchiveScene } from './Archive/ArchiveScene';
import { ContactScene } from './Contact/ContactScene';

export interface UniverseCanvasProps {
  introActive: boolean;
  chamber: ChamberId;
  focusedGateIndex: number;
  hoveredGate: GateChamberId | null;
  onHoverGate: (id: GateChamberId | null) => void;
  onSelectGate: (id: GateChamberId) => void;
  selectedProject: ProjectSlug | null;
  hoveredProject: ProjectSlug | null;
  onHoverProject: (slug: ProjectSlug | null) => void;
  onSelectProject: (slug: ProjectSlug) => void;
  selectedSkillId: string | null;
  selectedSkillProject: ProjectSlug | null;
  onSelectSkill: (id: string | null) => void;
  onSelectSkillProject: (slug: ProjectSlug | null) => void;
  labTab: 'systems' | 'diagrams';
  capabilities: DeviceCapabilities;
  reducedMotion: boolean;
  paused: boolean;
  onContextLost: () => void;
}

function UniverseWorld(props: UniverseCanvasProps) {
  const materials = useMemo(
    () => createUniverseMaterials(props.capabilities.isSoftwareGl),
    [props.capabilities.isSoftwareGl],
  );

  useEffect(() => {
    return () => {
      materials.dispose();
    };
  }, [materials]);

  const renderKey = `${props.introActive}-${props.chamber}-${props.focusedGateIndex}-${props.hoveredGate}-${props.selectedProject}-${props.hoveredProject}-${props.selectedSkillId}-${props.selectedSkillProject}-${props.labTab}`;

  return (
    <>
      <color attach="background" args={['#050404']} />
      <fogExp2 attach="fog" args={['#060505', 0.021]} />

      {/* Deep Procedural Starfield & Cosmic Nebula Sky Dome */}
      <CosmicSkyDome reducedMotion={props.reducedMotion} />

      {/* Soaring Architectural Cathedral Vault Ribs framing every chamber */}
      <CathedralVaultArches materials={materials} radius={20.5} height={18.0} yOffset={-1.6} />

      {/* Drifting Volumetric Dust & Ember Motes */}
      {!props.capabilities.liteTier && (
        <AtmosphericEmbers count={140} reducedMotion={props.reducedMotion} />
      )}

      {/* Dramatic Chiaroscuro Cinema Lighting Rig */}
      <hemisphereLight args={['#6E7F94', '#18100B', 0.42]} />

      {/* Overhead Warm Oculus Key Light */}
      <directionalLight
        position={[8, 16, 7]}
        intensity={2.95}
        color="#FFE2C4"
        castShadow={!props.capabilities.isSoftwareGl && !props.capabilities.liteTier}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />

      {/* Crisp Cool Slate Rim Backlight for Monumental Edge Separation */}
      <directionalLight position={[-12, 8, -10]} intensity={1.4} color="#8EA8C4" />

      {/* Warm Central Ember Core Bounce */}
      <pointLight
        position={[0, 2.35, 0.4]}
        intensity={26}
        distance={28}
        decay={1.8}
        color="#E6863E"
      />

      {/* Low Subtle Front Grazing Fill so Obsidian Chamfers Catch Specular Highlights */}
      <pointLight
        position={[0, 1.2, 11.5]}
        intensity={6.8}
        distance={24}
        decay={2}
        color="#C9B7A2"
      />

      <FramePacer
        isSoftwareGl={props.capabilities.isSoftwareGl}
        paused={props.paused}
        reducedMotion={props.reducedMotion}
        renderKey={renderKey}
      />

      <CameraRig
        introActive={props.introActive}
        chamber={props.chamber}
        focusedGateIndex={props.focusedGateIndex}
        selectedProject={props.selectedProject}
        reducedMotion={props.reducedMotion}
        liteTier={props.capabilities.liteTier}
      />

      {/* Shared Celestial & Dissolve/Reform Particle System */}
      <ParticleDissolveField
        liteTier={props.capabilities.liteTier}
        reducedMotion={props.reducedMotion}
      />

      {/* Active Chamber Geometry */}
      {(props.introActive || props.chamber === 'hub') && (
        <HubScene
          materials={materials}
          focusedGateIndex={props.focusedGateIndex}
          hoveredGate={props.hoveredGate}
          onHoverGate={props.onHoverGate}
          onSelectGate={props.onSelectGate}
          reducedMotion={props.reducedMotion}
          liteTier={props.capabilities.liteTier}
          isSoftwareGl={props.capabilities.isSoftwareGl}
        />
      )}

      {!props.introActive && props.chamber === 'about' && (
        <AboutScene
          materials={materials}
          reducedMotion={props.reducedMotion}
          isSoftwareGl={props.capabilities.isSoftwareGl}
        />
      )}

      {!props.introActive && props.chamber === 'projects' && (
        <ProjectsScene
          materials={materials}
          selectedProject={props.selectedProject}
          hoveredProject={props.hoveredProject}
          onHoverProject={props.onHoverProject}
          onSelectProject={props.onSelectProject}
          reducedMotion={props.reducedMotion}
          isSoftwareGl={props.capabilities.isSoftwareGl}
        />
      )}

      {!props.introActive && props.chamber === 'skills' && (
        <SkillsScene
          materials={materials}
          selectedSkillId={props.selectedSkillId}
          selectedProjectSlug={props.selectedSkillProject}
          onSelectSkill={props.onSelectSkill}
          onSelectProject={props.onSelectSkillProject}
          reducedMotion={props.reducedMotion}
          isSoftwareGl={props.capabilities.isSoftwareGl}
        />
      )}

      {!props.introActive && props.chamber === 'lab' && (
        <LabScene
          materials={materials}
          activeTab={props.labTab}
          reducedMotion={props.reducedMotion}
          isSoftwareGl={props.capabilities.isSoftwareGl}
        />
      )}

      {!props.introActive && props.chamber === 'archive' && (
        <ArchiveScene
          materials={materials}
          reducedMotion={props.reducedMotion}
          isSoftwareGl={props.capabilities.isSoftwareGl}
        />
      )}

      {!props.introActive && props.chamber === 'contact' && (
        <ContactScene
          materials={materials}
          reducedMotion={props.reducedMotion}
          isSoftwareGl={props.capabilities.isSoftwareGl}
        />
      )}

      {/* Selective HDR Cinema Bloom (Hardware GPUs) */}
      <CinemaPostProcess
        enabled={!props.capabilities.isSoftwareGl && !props.capabilities.liteTier}
      />
    </>
  );
}

export default function UniverseCanvas(props: UniverseCanvasProps) {
  return (
    <div
      className="fixed inset-0 z-0 h-full w-full cursor-grab active:cursor-grabbing"
      data-testid="universe-canvas-wrapper"
      aria-hidden="true"
    >
      <Canvas
        frameloop="demand"
        shadows={!props.capabilities.isSoftwareGl && !props.capabilities.liteTier}
        dpr={[1, props.capabilities.maxDpr]}
        camera={{ fov: 43, near: 0.1, far: 150, position: [0, 3.25, 19.2] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            props.onContextLost();
          };
          dom.addEventListener('webglcontextlost', handleLost, false);
        }}
      >
        <UniverseWorld {...props} />
      </Canvas>
      {/* Subtle cinematic optical vignette */}
      <div className="pointer-events-none fixed inset-0 universe-vignette" />
    </div>
  );
}
