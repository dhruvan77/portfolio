import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'infinite-universe-audio-enabled';

export function useAudio() {
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const ctxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const startedRef = useRef(false);

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const startAmbientBed = useCallback(() => {
    if (startedRef.current) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0;
    masterGain.connect(ctx.destination);
    ambientGainRef.current = masterGain;

    // Subtle deep harmonic architectural drone (D2 + A2 + F#3 very softly filtered)
    const freqs = [73.42, 110.0, 185.0];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    filter.connect(masterGain);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.14 : 0.04;
      osc.connect(g);
      g.connect(filter);
      osc.start();
    });

    startedRef.current = true;
  }, [ensureContext]);

  useEffect(() => {
    if (!ambientGainRef.current || !ctxRef.current) return;
    const now = ctxRef.current.currentTime;
    ambientGainRef.current.gain.cancelScheduledValues(now);
    ambientGainRef.current.gain.setTargetAtTime(enabled ? 0.08 : 0.0, now, 0.25);
  }, [enabled]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      if (next) {
        startAmbientBed();
        const ctx = ensureContext();
        if (ctx && ambientGainRef.current) {
          ambientGainRef.current.gain.setTargetAtTime(0.08, ctx.currentTime, 0.25);
        }
      }
      return next;
    });
  }, [ensureContext, startAmbientBed]);

  const playTone = useCallback(
    (kind: 'hover' | 'select' | 'transition' | 'back') => {
      if (!enabled) return;
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';

      if (kind === 'hover') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(330, now);
        osc.frequency.exponentialRampToValueAtTime(392, now + 0.08);
        filter.frequency.value = 800;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.025, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (kind === 'select') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.18);
        filter.frequency.value = 1100;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.38);
      } else if (kind === 'transition') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(98, now);
        osc.frequency.exponentialRampToValueAtTime(196, now + 0.65);
        osc.frequency.exponentialRampToValueAtTime(130.81, now + 1.4);
        filter.frequency.value = 480;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.06, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.55);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(329.63, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.16);
        filter.frequency.value = 700;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.03, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      }
    },
    [enabled, ensureContext],
  );

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  return { enabled, toggle, playTone };
}
