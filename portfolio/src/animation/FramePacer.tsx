import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface FramePacerProps {
  isSoftwareGl: boolean;
  paused: boolean;
  reducedMotion: boolean;
  renderKey: string;
}

/**
 * Builds a high-contrast architectural studio/cathedral HDR Lightbox environment
 * for PMREMGenerator so obsidian stays inky-deep while brushed copper, titanium,
 * and wet basalt catch crisp cinematic specular reflections.
 */
function createCathedralLightboxScene(): THREE.Scene {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#040303');

  // Overhead warm oculus softbox ring
  const oculusMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FFE0B8').multiplyScalar(4.8),
    side: THREE.DoubleSide,
  });
  const oculus = new THREE.Mesh(new THREE.RingGeometry(1.4, 3.8, 32), oculusMat);
  oculus.position.set(0, 11, 0);
  oculus.rotation.x = Math.PI / 2;
  envScene.add(oculus);

  // Grazing right warm copper-gold architectural light strip
  const warmStripMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#E89048').multiplyScalar(4.2),
    side: THREE.DoubleSide,
  });
  const warmStrip = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.8), warmStripMat);
  warmStrip.position.set(11, 4.5, 5);
  warmStrip.lookAt(0, 1, 0);
  envScene.add(warmStrip);

  // Opposite cool slate-silver rim strip for dramatic chiaroscuro edge separation
  const coolStripMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#8BA4BF').multiplyScalar(3.2),
    side: THREE.DoubleSide,
  });
  const coolStrip = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.2), coolStripMat);
  coolStrip.position.set(-11, 5.2, -5);
  coolStrip.lookAt(0, 1, 0);
  envScene.add(coolStrip);

  // Low warm ember horizon ribbon (bounces subtle copper sheen across dark obsidian bevels)
  const horizonMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#C46A2B').multiplyScalar(2.0),
    side: THREE.DoubleSide,
  });
  const horizonRing = new THREE.Mesh(
    new THREE.CylinderGeometry(14, 14, 1.4, 32, 1, true),
    horizonMat,
  );
  horizonRing.position.set(0, -2.5, 0);
  envScene.add(horizonRing);

  // Crisp overhead zenith accent strip for sharp specular glints on metal rings
  const zenithAccentMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FFF3E0').multiplyScalar(5.5),
    side: THREE.DoubleSide,
  });
  const zenithStrip = new THREE.Mesh(new THREE.PlaneGeometry(16, 0.9), zenithAccentMat);
  zenithStrip.position.set(0, 9.5, -8);
  zenithStrip.lookAt(0, 0, 0);
  envScene.add(zenithStrip);

  return envScene;
}

/**
 * Configures high-contrast procedural HDR environment reflections and paces R3F frameloop="demand"
 * safely across both hardware GPUs (60fps rAF) and software WebGL (fenceSync + afterDraw rest).
 */
export function FramePacer({ isSoftwareGl, paused, reducedMotion, renderKey }: FramePacerProps) {
  const { gl, scene, invalidate } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const envScene = createCathedralLightboxScene();
    const envRT = pmrem.fromScene(envScene, 0.035);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.15;

    // Clean up temporary lightbox geometries/materials
    envScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envRT.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    invalidate();
  }, [renderKey, invalidate]);

  useEffect(() => {
    if (paused) return;

    let cancelled = false;
    let rafId = 0;
    let timerId = 0;

    const scheduleAfterDraw = (cb: () => void) => {
      const context = gl.getContext();
      if (typeof WebGL2RenderingContext !== 'undefined' && context instanceof WebGL2RenderingContext) {
        const sync = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
        context.flush();
        const poll = () => {
          if (cancelled) {
            if (sync) context.deleteSync(sync);
            return;
          }
          const status = sync ? context.getSyncParameter(sync, context.SYNC_STATUS) : context.SIGNALED;
          if (status === context.UNSIGNALED) {
            timerId = window.setTimeout(poll, 8);
          } else {
            if (sync) context.deleteSync(sync);
            timerId = window.setTimeout(cb, 95);
          }
        };
        timerId = window.setTimeout(poll, 8);
      } else {
        timerId = window.setTimeout(cb, 110);
      }
    };

    if (reducedMotion) {
      invalidate();
      return;
    }

    const tick = () => {
      if (cancelled || document.hidden) return;
      invalidate();
      if (isSoftwareGl) {
        scheduleAfterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !cancelled) {
        invalidate();
        if (!isSoftwareGl) {
          cancelAnimationFrame(rafId);
          rafId = window.requestAnimationFrame(tick);
        }
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    tick();

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [gl, isSoftwareGl, paused, reducedMotion, invalidate]);

  return null;
}
