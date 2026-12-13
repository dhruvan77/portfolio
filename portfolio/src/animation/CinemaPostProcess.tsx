import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

interface CinemaPostProcessProps {
  enabled: boolean;
}

/**
 * Hardware-GPU selective HDR bloom & ACES filmic output pipeline.
 * Runs only on hardware GPUs (disabled on software WebGL / lite tier so SwiftShader stays fast & crisp).
 */
export function CinemaPostProcess({ enabled }: CinemaPostProcessProps) {
  const { gl, scene, camera, size } = useThree();

  const composer = useMemo(() => {
    if (!enabled) return null;

    const target = new THREE.WebGLRenderTarget(size.width, size.height, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    const eff = new EffectComposer(gl, target);
    eff.setPixelRatio(gl.getPixelRatio());
    eff.setSize(size.width, size.height);

    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, size.width / 2), Math.max(1, size.height / 2)),
      0.42, // refined cinema strength
      0.55, // soft optical radius
      0.88, // high threshold: only emissive cores & hot glints bloom
    );
    const outputPass = new OutputPass();

    eff.addPass(renderPass);
    eff.addPass(bloomPass);
    eff.addPass(outputPass);
    return eff;
  }, [enabled, gl, scene, camera, size.width, size.height]);

  useEffect(() => {
    if (!composer) return;
    composer.setSize(size.width, size.height);
    composer.setPixelRatio(gl.getPixelRatio());
  }, [composer, size.width, size.height, gl]);

  useEffect(() => {
    return () => {
      composer?.dispose();
    };
  }, [composer]);

  useFrame(() => {
    if (composer) {
      composer.render();
    }
  }, enabled ? 1 : 0);

  return null;
}
