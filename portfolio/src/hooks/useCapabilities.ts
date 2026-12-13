import { useEffect, useState } from 'react';

export interface DeviceCapabilities {
  webglSupported: boolean;
  isSoftwareGl: boolean;
  isSmallScreen: boolean;
  isLowMemory: boolean;
  isTouchDevice: boolean;
  liteTier: boolean;
  maxDpr: number;
  shouldDefaultToIndex: boolean;
}

function probeWebGL(): { webglSupported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { webglSupported: true, isSoftwareGl: false };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { webglSupported: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { webglSupported: true, isSoftwareGl };
  } catch {
    return { webglSupported: false, isSoftwareGl: true };
  }
}

let cachedProbe: { webglSupported: boolean; isSoftwareGl: boolean } | null = null;

function getProbe() {
  if (!cachedProbe) {
    cachedProbe = probeWebGL();
  }
  return cachedProbe;
}

export function useCapabilities(reducedMotion: boolean): DeviceCapabilities {
  const [width, setWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { webglSupported, isSoftwareGl } = getProbe();
  const isSmallScreen = width < 768;
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : undefined;
  const isLowMemory = typeof nav?.deviceMemory === 'number' && nav.deviceMemory <= 2;
  const isTouchDevice =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || (navigator?.maxTouchPoints ?? 0) > 0);

  const liteTier = isSmallScreen || isLowMemory || isTouchDevice;
  const maxDpr = isSoftwareGl ? 1 : liteTier ? 1.5 : 2;
  const shouldDefaultToIndex = !webglSupported || reducedMotion || isLowMemory || isSmallScreen;

  return {
    webglSupported,
    isSoftwareGl,
    isSmallScreen,
    isLowMemory,
    isTouchDevice,
    liteTier,
    maxDpr,
    shouldDefaultToIndex,
  };
}
