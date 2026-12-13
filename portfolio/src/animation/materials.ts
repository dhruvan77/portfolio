import * as THREE from 'three';

export interface UniverseMaterialSet {
  obsidian: THREE.MeshPhysicalMaterial;
  obsidianDark: THREE.MeshPhysicalMaterial;
  umberStone: THREE.MeshPhysicalMaterial;
  brushedCopper: THREE.MeshPhysicalMaterial;
  copperEmissive: THREE.MeshStandardMaterial;
  warmBone: THREE.MeshPhysicalMaterial;
  mutedSteel: THREE.MeshPhysicalMaterial;
  opticalGlass: THREE.MeshPhysicalMaterial;
  floorStone: THREE.MeshPhysicalMaterial;
  floorNormalMap: THREE.CanvasTexture;
  floorRoughnessMap: THREE.CanvasTexture;
  floorAlbedoMap: THREE.CanvasTexture;
  dispose: () => void;
}

/* -------------------------------------------------------------------------- */
/* DETERMINISTIC VALUE NOISE + FBM + SOBEL NORMAL GENERATOR                   */
/* -------------------------------------------------------------------------- */

function hash2D(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function valueNoiseTileable(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const x0 = ((xi % period) + period) % period;
  const y0 = ((yi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;

  const a = hash2D(x0, y0, seed);
  const b = hash2D(x1, y0, seed);
  const c = hash2D(x0, y1, seed);
  const d = hash2D(x1, y1, seed);

  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function fbmTileable(u: number, v: number, basePeriod: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let period = basePeriod;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoiseTileable(u * period, v * period, period, seed + o * 31);
    norm += amp;
    amp *= 0.5;
    period *= 2;
  }
  return sum / norm;
}

function heightToNormalCanvas(heights: Float32Array, size: number, strength: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heights[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Generates seamless volcanic basalt / honed obsidian normal + roughness maps
 */
function createStonePbrMaps(size = 256): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const heights = new Float32Array(size * size);
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Macro mineral strata + fine volcanic micro-pitting
      const macro = fbmTileable(u, v, 6, 4, 17);
      const fine = fbmTileable(u * 2, v * 2, 16, 3, 93);
      const vein = Math.abs(fbmTileable(u, v * 0.5, 4, 3, 211) - 0.5);
      const crack = vein < 0.032 ? (0.032 - vein) * 18 : 0;

      const h = macro * 0.62 + fine * 0.38 - crack * 0.45;
      heights[y * size + x] = h;

      // Wet/honed variation: smoother polished stone faces, rougher recessed crevices
      const rough = Math.min(255, Math.max(40, Math.round((0.26 + (1 - macro) * 0.34 + crack * 0.35) * 255)));
      const idx = (y * size + x) * 4;
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }
  rCtx.putImageData(rImg, 0, 0);

  const normalCanvas = heightToNormalCanvas(heights, size, 2.4);

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(3, 3);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.needsUpdate = true;

  return { normalMap, roughnessMap };
}

/**
 * Generates directional lathe-brushed metal normal + roughness maps for copper & titanium
 */
function createBrushedMetalPbrMaps(size = 256): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const heights = new Float32Array(size * size);
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const rowStreak = fbmTileable(0.25, v, 32, 3, 509);
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const micro = fbmTileable(u, v * 4, 8, 3, 733);
      const streak = rowStreak * 0.72 + micro * 0.28;
      heights[y * size + x] = streak;

      // Tight metallic gloss breakup (0.14 - 0.36)
      const rough = Math.round((0.15 + (1 - streak) * 0.24) * 255);
      const idx = (y * size + x) * 4;
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }
  rCtx.putImageData(rImg, 0, 0);

  const normalCanvas = heightToNormalCanvas(heights, size, 1.35);

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(4, 2);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 2);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.needsUpdate = true;

  return { normalMap, roughnessMap };
}

/**
 * Generates honed wet-basalt architectural astrolabe floor maps (Albedo + Normal + Roughness)
 */
function createSanctuaryFloorMaps(size = 1024): {
  albedoMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const heights = new Float32Array(size * size);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  const half = size / 2;

  for (let y = 0; y < size; y++) {
    const dy = (y - half) / half;
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const r = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);

      const u = x / size;
      const v = y / size;
      const stoneNoise = fbmTileable(u, v, 10, 4, 307);
      const fineNoise = fbmTileable(u * 2, v * 2, 20, 2, 613);

      // Concentric architectural basalt masonry joints
      const ringSpacing = 0.145;
      const ringMod = Math.abs(((r % ringSpacing) + ringSpacing) % ringSpacing - ringSpacing * 0.5);
      const isRingGroove = r > 0.12 && r < 0.96 && ringMod > ringSpacing * 0.486;

      const sectorCount = 12;
      const sectorAngle = (Math.PI * 2) / sectorCount;
      const angMod = Math.abs((((angle + Math.PI) % sectorAngle) + sectorAngle) % sectorAngle - sectorAngle * 0.5);
      const arcDist = angMod * Math.max(r, 0.15);
      const isRadialGroove = r > 0.16 && r < 0.96 && arcDist > (sectorAngle * 0.5 * Math.max(r, 0.15) - 0.0024);

      // Razor-sharp hairline brass astrolabe inlays
      const isBrassInlay =
        Math.abs(r - 0.25) < 0.0019 ||
        Math.abs(r - 0.51) < 0.0018 ||
        Math.abs(r - 0.78) < 0.0021;

      const grooveDepth = isRingGroove || isRadialGroove ? -0.28 : 0;
      heights[y * size + x] = stoneNoise * 0.52 + fineNoise * 0.28 + grooveDepth;

      const idx = (y * size + x) * 4;
      if (isBrassInlay) {
        aImg.data[idx] = 166;
        aImg.data[idx + 1] = 102;
        aImg.data[idx + 2] = 52;
        aImg.data[idx + 3] = 255;

        const rVal = 46;
        rImg.data[idx] = rVal;
        rImg.data[idx + 1] = rVal;
        rImg.data[idx + 2] = rVal;
        rImg.data[idx + 3] = 255;
      } else {
        const base = 10 + stoneNoise * 11 + fineNoise * 5 + (isRingGroove || isRadialGroove ? -6 : 0);
        aImg.data[idx] = Math.max(4, Math.round(base * 1.04));
        aImg.data[idx + 1] = Math.max(4, Math.round(base * 0.98));
        aImg.data[idx + 2] = Math.max(4, Math.round(base * 0.95));
        aImg.data[idx + 3] = 255;

        const wetRough = isRingGroove || isRadialGroove
          ? 0.64
          : 0.15 + (1 - stoneNoise) * 0.28;
        const rVal = Math.min(255, Math.max(26, Math.round(wetRough * 255)));
        rImg.data[idx] = rVal;
        rImg.data[idx + 1] = rVal;
        rImg.data[idx + 2] = rVal;
        rImg.data[idx + 3] = 255;
      }
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalCanvas = heightToNormalCanvas(heights, size, 1.85);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 8;
  albedoMap.needsUpdate = true;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.anisotropy = 8;
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.anisotropy = 8;
  roughnessMap.needsUpdate = true;

  return { albedoMap, normalMap, roughnessMap };
}

export function createUniverseMaterials(isSoftwareGl: boolean): UniverseMaterialSet {
  const stone = createStonePbrMaps(256);
  const brushed = createBrushedMetalPbrMaps(256);
  const floor = createSanctuaryFloorMaps(1024);

  const obsidian = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#131110'),
    roughness: 0.72,
    roughnessMap: stone.roughnessMap,
    metalness: 0.36,
    clearcoat: 0.68,
    clearcoatRoughness: 0.16,
    normalMap: stone.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    envMapIntensity: 1.35,
  });

  const obsidianDark = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0A0908'),
    roughness: 0.85,
    roughnessMap: stone.roughnessMap,
    metalness: 0.24,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    normalMap: stone.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    envMapIntensity: 1.15,
  });

  const umberStone = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1F1813'),
    roughness: 0.82,
    roughnessMap: stone.roughnessMap,
    metalness: 0.22,
    clearcoat: 0.25,
    clearcoatRoughness: 0.34,
    normalMap: stone.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    envMapIntensity: 1.15,
  });

  const brushedCopper = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DF8A46'),
    roughness: 0.85,
    roughnessMap: brushed.roughnessMap,
    metalness: 0.96,
    clearcoat: 0.42,
    clearcoatRoughness: 0.14,
    normalMap: brushed.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    envMapIntensity: 1.65,
  });

  const copperEmissive = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFE0B8'),
    emissive: new THREE.Color('#E88238'),
    emissiveIntensity: 2.35,
    roughness: 0.18,
    metalness: 0.35,
    toneMapped: false,
  });

  const warmBone = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EFE7D8'),
    roughness: 0.36,
    metalness: 0.38,
    clearcoat: 0.4,
    clearcoatRoughness: 0.2,
    emissive: new THREE.Color('#E9D7BC'),
    emissiveIntensity: 0.12,
    envMapIntensity: 1.3,
  });

  const mutedSteel = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#7C8998'),
    roughness: 0.88,
    roughnessMap: brushed.roughnessMap,
    metalness: 0.92,
    clearcoat: 0.3,
    clearcoatRoughness: 0.18,
    normalMap: brushed.normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    envMapIntensity: 1.55,
  });

  const opticalGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#D4DCE6'),
    roughness: 0.05,
    metalness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.34 : 0.96,
    ior: 1.56,
    thickness: 1.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 2.0,
    depthWrite: false,
  });

  const floorStone = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    map: floor.albedoMap,
    roughness: 0.95,
    roughnessMap: floor.roughnessMap,
    metalness: 0.32,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
    normalMap: floor.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    envMapIntensity: 1.55,
  });

  return {
    obsidian,
    obsidianDark,
    umberStone,
    brushedCopper,
    copperEmissive,
    warmBone,
    mutedSteel,
    opticalGlass,
    floorStone,
    floorNormalMap: floor.normalMap,
    floorRoughnessMap: floor.roughnessMap,
    floorAlbedoMap: floor.albedoMap,
    dispose: () => {
      stone.normalMap.dispose();
      stone.roughnessMap.dispose();
      brushed.normalMap.dispose();
      brushed.roughnessMap.dispose();
      floor.albedoMap.dispose();
      floor.normalMap.dispose();
      floor.roughnessMap.dispose();
      obsidian.dispose();
      obsidianDark.dispose();
      umberStone.dispose();
      brushedCopper.dispose();
      copperEmissive.dispose();
      warmBone.dispose();
      mutedSteel.dispose();
      opticalGlass.dispose();
      floorStone.dispose();
    },
  };
}
