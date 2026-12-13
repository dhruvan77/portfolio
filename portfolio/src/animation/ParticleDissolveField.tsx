import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { transitionState } from './TransitionDirector';

interface ParticleDissolveFieldProps {
  liteTier: boolean;
  reducedMotion: boolean;
}

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uSurge;
  uniform float uDissolve;
  uniform float uPointScale;

  attribute float aPhase;
  attribute float aRadius;
  attribute float aSize;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    // Gentle orbital drift in calm state
    float angle = aPhase + uTime * (0.045 + uSurge * 0.55);
    vec3 pos = position;

    // Spiral inward/outward vortex surge during dissolve/reform transition
    float swirl = uSurge * (3.8 + sin(aPhase * 5.0 + uTime * 3.0) * 1.4);
    float radial = aRadius * (1.0 - uDissolve * 0.42);
    pos.x = mix(pos.x, cos(angle) * radial, 0.25 + uSurge * 0.75);
    pos.z = mix(pos.z, sin(angle) * radial, 0.25 + uSurge * 0.75);
    pos.y += sin(uTime * 0.35 + aPhase * 3.0) * 0.28 + uSurge * cos(aPhase * 7.0) * swirl;

    // Stream particles toward camera during peak dissolve
    pos.z += uSurge * sin(aPhase * 11.0) * 6.5;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float distScale = 240.0 / max(1.5, -mvPosition.z);
    gl_PointSize = clamp(aSize * uPointScale * (1.0 + uSurge * 1.45) * distScale, 1.2, 16.0);

    float depthFade = smoothstep(55.0, 6.0, -mvPosition.z);
    vAlpha = clamp((0.28 + uSurge * 0.65) * depthFade, 0.0, 0.95);
  }
`;

const FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float d = length(center);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.06, d);
    gl_FragColor = vec4(vColor, soft * vAlpha);
  }
`;

export function ParticleDissolveField({ liteTier, reducedMotion }: ParticleDissolveFieldProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const count = liteTier ? 750 : 2200;

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const radii = new Float32Array(count);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const copper = new THREE.Color('#D07A3C');
    const bone = new THREE.Color('#E9E2D3');
    const steel = new THREE.Color('#6F7A86');
    const tmp = new THREE.Color();

    let seed = 7331;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const radius = 5.5 + rand() * 24;
      const theta = rand() * Math.PI * 2;
      const y = (rand() - 0.5) * 18;

      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * radius;

      phases[i] = theta;
      radii[i] = radius;
      sizes[i] = 0.055 + rand() * 0.11;

      const pick = rand();
      if (pick < 0.35) tmp.copy(copper);
      else if (pick < 0.78) tmp.copy(bone);
      else tmp.copy(steel);

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSurge: { value: 0 },
      uDissolve: { value: 0 },
      uPointScale: { value: liteTier ? 0.9 : 1.0 },
    }),
    [liteTier],
  );

  useFrame((_, delta) => {
    if (!matRef.current) return;
    if (!reducedMotion) {
      matRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
    matRef.current.uniforms.uSurge.value = transitionState.particleSurge;
    matRef.current.uniforms.uDissolve.value = transitionState.dissolve;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
