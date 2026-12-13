import gsap from 'gsap';
import { ChamberId } from '../data/types';

export interface TransitionState {
  active: boolean;
  progress: number; // 0 -> 1 overall
  dissolve: number; // 0 (solid) -> 1 (fully dissolved into particles) -> 0 (reformed)
  particleSurge: number; // 0 -> 1 -> 0 drives particle swarm velocity & expansion
  fovKick: number; // subtle cinematic acceleration FOV delta
  gateEnergy: number; // 0 -> 1 gate activation pulse
  fromChamber: ChamberId;
  toChamber: ChamberId;
}

export const transitionState: TransitionState = {
  active: false,
  progress: 0,
  dissolve: 0,
  particleSurge: 0,
  fovKick: 0,
  gateEnergy: 0,
  fromChamber: 'hub',
  toChamber: 'hub',
};

type Listener = (state: TransitionState) => void;

class TransitionDirector {
  private timeline: gsap.core.Timeline | null = null;
  private listeners = new Set<Listener>();
  private pendingSwap: (() => void) | null = null;
  private pendingComplete: (() => void) | null = null;
  private hasSwapped = false;

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    for (const fn of this.listeners) {
      fn(transitionState);
    }
  }

  start(options: {
    from: ChamberId;
    to: ChamberId;
    reducedMotion: boolean;
    onSwap: () => void;
    onComplete?: () => void;
  }) {
    // Cleanly cancel any overlapping timeline
    this.cancel(false);

    if (options.from === options.to) {
      options.onSwap();
      options.onComplete?.();
      return;
    }

    transitionState.active = true;
    transitionState.progress = 0;
    transitionState.dissolve = 0;
    transitionState.particleSurge = 0;
    transitionState.fovKick = 0;
    transitionState.gateEnergy = 0;
    transitionState.fromChamber = options.from;
    transitionState.toChamber = options.to;
    this.pendingSwap = options.onSwap;
    this.pendingComplete = options.onComplete ?? null;
    this.hasSwapped = false;
    this.emit();

    if (options.reducedMotion) {
      // 200ms reduced-motion crossfade
      const tl = gsap.timeline({
        onUpdate: () => this.emit(),
        onComplete: () => this.finish(),
      });
      tl.to(transitionState, {
        dissolve: 1,
        progress: 0.5,
        duration: 0.1,
        ease: 'power1.inOut',
        onComplete: () => this.runSwapOnce(),
      }).to(transitionState, {
        dissolve: 0,
        progress: 1,
        duration: 0.1,
        ease: 'power1.out',
      });
      this.timeline = tl;
      return;
    }

    // Full cinematic 1.85s particle dissolve & reform timeline
    const tl = gsap.timeline({
      onUpdate: () => this.emit(),
      onComplete: () => this.finish(),
    });

    // 1. Gate awakens & camera accelerates (0.0 -> 0.45s)
    tl.to(
      transitionState,
      {
        gateEnergy: 1,
        fovKick: 12,
        dissolve: 0.35,
        particleSurge: 0.45,
        progress: 0.25,
        duration: 0.45,
        ease: 'power2.in',
      },
      0,
    );

    // 2. Environment dissolves into particle stream (0.45 -> 0.92s)
    tl.to(
      transitionState,
      {
        dissolve: 1,
        particleSurge: 1,
        fovKick: 18,
        progress: 0.52,
        duration: 0.47,
        ease: 'power2.inOut',
        onComplete: () => this.runSwapOnce(),
      },
      0.45,
    );

    // 3. Particles converge & reform destination chamber (0.92 -> 1.55s)
    tl.to(
      transitionState,
      {
        dissolve: 0.18,
        particleSurge: 0.35,
        fovKick: 4,
        gateEnergy: 0.3,
        progress: 0.84,
        duration: 0.63,
        ease: 'power3.out',
      },
      0.92,
    );

    // 4. Camera settles gently into chamber (1.55 -> 1.85s)
    tl.to(
      transitionState,
      {
        dissolve: 0,
        particleSurge: 0,
        fovKick: 0,
        gateEnergy: 0,
        progress: 1,
        duration: 0.3,
        ease: 'power2.out',
      },
      1.55,
    );

    this.timeline = tl;
  }

  private runSwapOnce() {
    if (!this.hasSwapped) {
      this.hasSwapped = true;
      this.pendingSwap?.();
    }
  }

  private finish() {
    this.runSwapOnce();
    transitionState.active = false;
    transitionState.progress = 0;
    transitionState.dissolve = 0;
    transitionState.particleSurge = 0;
    transitionState.fovKick = 0;
    transitionState.gateEnergy = 0;
    const cb = this.pendingComplete;
    this.pendingSwap = null;
    this.pendingComplete = null;
    this.timeline = null;
    this.emit();
    cb?.();
  }

  skip() {
    if (!this.timeline) return;
    this.timeline.kill();
    this.timeline = null;
    this.finish();
  }

  cancel(resetToIdle = true) {
    if (this.timeline) {
      this.timeline.kill();
      this.timeline = null;
    }
    if (resetToIdle) {
      transitionState.active = false;
      transitionState.dissolve = 0;
      transitionState.particleSurge = 0;
      transitionState.fovKick = 0;
      transitionState.gateEnergy = 0;
      transitionState.progress = 0;
      this.pendingSwap = null;
      this.pendingComplete = null;
      this.emit();
    }
  }
}

export const transitionDirector = new TransitionDirector();
