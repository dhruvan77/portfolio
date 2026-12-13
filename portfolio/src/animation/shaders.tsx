import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { UniverseMaterialSet } from './materials';

/* -------------------------------------------------------------------------- */
/* 1. PROCEDURAL DEEP-COSMOS SANCTUARY SKY DOME                               */
/* -------------------------------------------------------------------------- */

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec3(13.1, 7.7, 5.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float elev = clamp(dir.y, -1.0, 1.0);

    // Rich obsidian zenith -> deep smoked umber horizon glow
    vec3 zenith = vec3(0.015, 0.014, 0.018);
    vec3 horizon = vec3(0.058, 0.036, 0.024);
    vec3 abyss = vec3(0.010, 0.009, 0.008);

    float horizonBand = exp(-abs(elev + 0.02) * 5.2);
    vec3 col = mix(zenith, horizon, horizonBand * 0.85);
    col = mix(abyss, col, smoothstep(-0.35, 0.04, elev));

    // Faint warm cosmic dust nebula ribbon arcing across upper dome
    vec3 nebulaCoord = dir * 3.4 + vec3(uTime * 0.008, -uTime * 0.004, 0.0);
    float dust = fbm(nebulaCoord);
    float bandMask = exp(-pow(dir.y * 1.8 - dir.x * 0.45 - 0.32, 2.0) * 6.5);
    vec3 emberDust = vec3(0.32, 0.16, 0.07) * smoothstep(0.38, 0.82, dust) * bandMask * 0.48;
    vec3 steelDust = vec3(0.11, 0.15, 0.21) * smoothstep(0.45, 0.85, fbm(nebulaCoord * 1.4 + 4.1)) * bandMask * 0.35;
    col += (emberDust + steelDust) * smoothstep(-0.05, 0.2, elev);

    // Crisp multi-scale pinprick stars in upper hemisphere
    if (elev > -0.02) {
      vec3 cell = floor(dir * 165.0);
      float h = hash(cell);
      if (h > 0.986) {
        vec3 center = (cell + 0.5) / 165.0;
        float dist = length(dir - normalize(center)) * 165.0;
        float twinkle = 0.72 + 0.28 * sin(uTime * (1.2 + fract(h * 71.0) * 2.4) + h * 100.0);
        float star = smoothstep(0.28, 0.02, dist) * twinkle * smoothstep(-0.02, 0.14, elev);
        vec3 starCol = mix(vec3(0.95, 0.84, 0.72), vec3(0.78, 0.86, 0.96), fract(h * 19.3));
        col += starCol * star * 0.92;
      }
    }

    // Subtle overhead oculus shaft glow at zenith
    float oculus = pow(max(0.0, dir.y), 14.0);
    col += vec3(0.26, 0.15, 0.07) * oculus;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function CosmicSkyDome({ reducedMotion }: { reducedMotion: boolean }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: SKY_VERTEX,
        fragmentShader: SKY_FRAGMENT,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state) => {
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh material={mat} renderOrder={-10}>
      <sphereGeometry args={[78, 40, 28]} />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. VOLUMETRIC FRESNEL-SOFTENED LIGHT SHAFT (ZERO HARD GEOMETRIC EDGES)     */
/* -------------------------------------------------------------------------- */

const SHAFT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SHAFT_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    // Soft Fresnel edge fade so cone silhouettes dissolve seamlessly into air
    float ndotv = abs(dot(normalize(vNormalWorld), viewDir));
    float edgeSoft = pow(ndotv, 2.4);

    // Smooth fade at top oculus and floor contact
    float verticalFade = smoothstep(0.0, 0.34, vUv.y) * smoothstep(1.0, 0.56, vUv.y);

    // Subtle slow-drifting volumetric dust striations inside the shaft
    float rays = 0.72
      + 0.16 * sin(vUv.x * 25.132 + uTime * 0.18)
      + 0.12 * sin(vUv.x * 50.265 - uTime * 0.12 + vUv.y * 4.0);

    float alpha = edgeSoft * verticalFade * rays * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function VolumetricLightShaft({
  position = [0, 5.2, 0],
  topRadius = 1.1,
  bottomRadius = 5.4,
  height = 14.5,
  color = '#E59B5C',
  opacity = 0.16,
  reducedMotion = false,
}: {
  position?: [number, number, number];
  topRadius?: number;
  bottomRadius?: number;
  height?: number;
  color?: string;
  opacity?: number;
  reducedMotion?: boolean;
}) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uOpacity: { value: opacity },
        },
        vertexShader: SHAFT_VERTEX,
        fragmentShader: SHAFT_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [color, opacity],
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state) => {
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh position={position} material={mat} renderOrder={4}>
      <cylinderGeometry args={[topRadius, bottomRadius, height, 48, 1, true]} />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. OPTICAL RADIAL GLOW HALO SPRITE (BLOOM EQUIVALENT EVEN ON SWIFTSHADER)  */
/* -------------------------------------------------------------------------- */

const HALO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Camera-facing billboard matrix
    vec4 mvPos = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vec2 scale = vec2(
      length(modelMatrix[0].xyz),
      length(modelMatrix[1].xyz)
    );
    mvPos.xy += position.xy * scale;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HALO_FRAGMENT = /* glsl */ `
  uniform vec3 uInnerColor;
  uniform vec3 uOuterColor;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    if (d > 1.0) discard;

    // Physically inspired inverse-square atmospheric scattering profile
    float core = exp(-d * d * 18.0);
    float mid = exp(-d * 3.8) * 0.52;
    float outer = pow(max(0.0, 1.0 - d), 3.2) * 0.24;

    vec3 col = uInnerColor * core + mix(uOuterColor, uInnerColor, 0.45) * mid + uOuterColor * outer;
    float alpha = clamp((core + mid + outer) * uIntensity, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function OpticalGlowHalo({
  position = [0, 0, 0],
  scale = 3.2,
  innerColor = '#FFF1DC',
  outerColor = '#D67834',
  intensity = 0.85,
}: {
  position?: [number, number, number];
  scale?: number;
  innerColor?: string;
  outerColor?: string;
  intensity?: number;
}) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uInnerColor: { value: new THREE.Color(innerColor) },
          uOuterColor: { value: new THREE.Color(outerColor) },
          uIntensity: { value: intensity },
        },
        vertexShader: HALO_VERTEX,
        fragmentShader: HALO_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [innerColor, outerColor, intensity],
  );

  useEffect(() => () => mat.dispose(), [mat]);

  return (
    <mesh position={position} scale={[scale, scale, 1]} material={mat} renderOrder={5}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. CONVECTING BLACKBODY SINGULARITY CORE (HYPER-DETAILED SOLAR SPHERE)     */
/* -------------------------------------------------------------------------- */

const CORE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CORE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.15 + vec3(3.2, -2.1, 4.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float ndotv = clamp(dot(n, viewDir), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.4);

    // Animated convective molten solar granulation
    vec3 q = normalize(vLocalPos) * 3.4;
    float n1 = fbm(q + vec3(uTime * 0.18, -uTime * 0.11, uTime * 0.09));
    float n2 = fbm(q * 2.1 + vec3(-uTime * 0.14, uTime * 0.22, n1 * 1.4));
    float heat = clamp(n2 * 1.25 + fresnel * 0.65, 0.0, 1.0);

    vec3 darkCrust = vec3(0.08, 0.03, 0.015);
    vec3 moltenCopper = vec3(0.88, 0.44, 0.15);
    vec3 incandescence = vec3(1.0, 0.91, 0.74);

    vec3 col = mix(darkCrust, moltenCopper, smoothstep(0.24, 0.66, heat));
    col = mix(col, incandescence, smoothstep(0.62, 0.96, heat));
    col += vec3(1.0, 0.78, 0.48) * fresnel * 1.15;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function BlackbodySingularityCore({
  radius = 0.62,
  reducedMotion = false,
}: {
  radius?: number;
  reducedMotion?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: CORE_VERTEX,
        fragmentShader: CORE_FRAGMENT,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state, delta) => {
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
      if (meshRef.current) {
        meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.12;
      }
    }
  });

  return (
    <group>
      <mesh ref={meshRef} material={mat}>
        <sphereGeometry args={[radius, 48, 48]} />
      </mesh>
      <OpticalGlowHalo
        scale={radius * 8.2}
        innerColor="#FFF3DE"
        outerColor="#D4742E"
        intensity={0.95}
      />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. TOTAL SOLAR ECLIPSE CORONA SHADER (ABOUT CHAMBER)                       */
/* -------------------------------------------------------------------------- */

const CORONA_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CORONA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ang = atan(p.y, p.x);
    float innerRadius = 0.44;

    // Asymmetric solar corona streamers
    float ray1 = noise(vec2(ang * 5.0 + uTime * 0.08, r * 3.0 - uTime * 0.12));
    float ray2 = noise(vec2(ang * 13.0 - uTime * 0.05, r * 6.0));
    float streamers = 0.65 + 0.55 * ray1 + 0.3 * ray2;

    // Diamond-ring hot spot at upper-right limb
    float diamondAng = abs(atan(sin(ang - 0.72), cos(ang - 0.72)));
    float diamond = exp(-diamondAng * 4.5) * exp(-abs(r - innerRadius) * 26.0) * 1.45;

    float edge = smoothstep(innerRadius - 0.015, innerRadius + 0.012, r);
    float falloff = exp(-(max(r - innerRadius, 0.0)) * (5.8 / streamers));
    float outerCut = smoothstep(1.0, 0.68, r);

    float intensity = edge * falloff * outerCut;
    vec3 ember = vec3(0.92, 0.48, 0.18);
    vec3 whiteHot = vec3(1.0, 0.94, 0.84);
    vec3 col = mix(ember, whiteHot, pow(intensity, 2.2)) * intensity * 1.5 + whiteHot * diamond;

    float alpha = clamp(intensity * 1.25 + diamond, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function EclipseCoronaPlane({
  scale = 8.4,
  reducedMotion = false,
}: {
  scale?: number;
  reducedMotion?: boolean;
}) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: CORONA_VERTEX,
        fragmentShader: CORONA_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state) => {
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh scale={[scale, scale, 1]} material={mat} renderOrder={3}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. PHOTOREALISTIC WET-BASALT REFLECTIVE ARCHITECTURAL FLOOR                */
/* -------------------------------------------------------------------------- */

export function SanctuaryFloor({
  materials,
  isSoftwareGl,
  radius = 28,
  y = -1.52,
}: {
  materials: UniverseMaterialSet;
  isSoftwareGl: boolean;
  radius?: number;
  y?: number;
}) {
  if (isSoftwareGl) {
    // Software WebGL: glossy normal-mapped wet obsidian floor + soft bounced ember reflection pool
    return (
      <group position={[0, y, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={materials.floorStone} receiveShadow>
          <circleGeometry args={[radius, 96]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <circleGeometry args={[8.5, 64]} />
          <meshBasicMaterial
            color="#D07A3C"
            transparent
            opacity={0.09}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    );
  }

  // Hardware GPU: real-time planar mirror reflections across honed wet basalt stone
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
      <circleGeometry args={[radius, 96]} />
      <MeshReflectorMaterial
        blur={[360, 120]}
        resolution={512}
        mixBlur={0.9}
        mixStrength={1.75}
        roughness={0.85}
        roughnessMap={materials.floorRoughnessMap}
        map={materials.floorAlbedoMap}
        normalMap={materials.floorNormalMap}
        normalScale={new THREE.Vector2(0.45, 0.45)}
        depthScale={0.8}
        minDepthThreshold={0.45}
        maxDepthThreshold={1.35}
        color="#2a241f"
        metalness={0.42}
        mirror={0.74}
      />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. MONUMENTAL SWEEPING CATHEDRAL VAULT RIBS (ARCHITECTURAL GRAND SCALE)    */
/* -------------------------------------------------------------------------- */

export function CathedralVaultArches({
  materials,
  radius = 19.5,
  height = 17.5,
  yOffset = -1.55,
}: {
  materials: UniverseMaterialSet;
  radius?: number;
  height?: number;
  yOffset?: number;
}) {
  const { archGeo, trimGeo } = useMemo(() => {
    // Sweeping parabolic rib rising from perimeter floor toward the overhead oculus
    const pts: THREE.Vector3[] = [];
    const trimPts: THREE.Vector3[] = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = THREE.MathUtils.lerp(radius, 3.2, Math.pow(t, 1.35));
      const y = Math.sin(t * Math.PI * 0.5) * height;
      pts.push(new THREE.Vector3(r, y, 0));
      trimPts.push(new THREE.Vector3(r - 0.34, y - 0.14, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const trimCurve = new THREE.CatmullRomCurve3(trimPts);
    return {
      archGeo: new THREE.TubeGeometry(curve, 36, 0.34, 8, false),
      trimGeo: new THREE.TubeGeometry(trimCurve, 36, 0.028, 6, false),
    };
  }, [radius, height]);

  useEffect(() => {
    return () => {
      archGeo.dispose();
      trimGeo.dispose();
    };
  }, [archGeo, trimGeo]);

  // 8 soaring vault ribs leaving the front viewing avenue open
  const angles = [-2.55, -1.95, -1.35, -0.75, 0.75, 1.35, 1.95, 2.55];

  return (
    <group position={[0, yOffset, 0]}>
      {angles.map((a, idx) => (
        <group key={idx} rotation={[0, a + Math.PI / 2, 0]}>
          <mesh geometry={archGeo} material={materials.obsidianDark} />
          <mesh geometry={trimGeo} material={materials.brushedCopper} />
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. DRIFTING VOLUMETRIC COSMIC DUST / EMBER MOTES                           */
/* -------------------------------------------------------------------------- */

const EMBER_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float rise = mod(p.y + uTime * (0.09 + aScale * 0.05) + aPhase * 6.0, 12.0) - 1.5;
    p.y = rise;
    p.x += sin(uTime * 0.25 + aPhase * 12.0) * 0.28;
    p.z += cos(uTime * 0.21 + aPhase * 9.0) * 0.28;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((28.0 * aScale) / max(1.5, -mvPos.z), 1.5, 9.0);

    float fadeY = smoothstep(-1.5, 0.8, rise) * smoothstep(10.5, 7.0, rise);
    vAlpha = fadeY * (0.35 + 0.45 * sin(uTime * 1.1 + aPhase * 20.0));
  }
`;

const EMBER_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    if (d > 1.0) discard;
    float glow = exp(-d * d * 4.5);
    vec3 col = mix(vec3(0.86, 0.49, 0.24), vec3(1.0, 0.93, 0.82), glow);
    gl_FragColor = vec4(col, glow * vAlpha * 0.72);
  }
`;

export function AtmosphericEmbers({
  count = 160,
  reducedMotion = false,
}: {
  count?: number;
  reducedMotion?: boolean;
}) {
  const { geo, mat } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    let seed = 8831;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.sqrt(rand()) * 11.5;
      const a = rand() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = rand() * 12.0 - 1.5;
      positions[i * 3 + 2] = Math.sin(a) * r;
      scales[i] = 0.55 + rand() * 1.15;
      phases[i] = rand();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: EMBER_VERTEX,
      fragmentShader: EMBER_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geo: geometry, mat: material };
  }, [count]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame((state) => {
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return <points geometry={geo} material={mat} renderOrder={6} />;
}

