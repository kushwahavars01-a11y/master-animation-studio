/**
 * Starter Motion Primitives (master-animation-studio)
 * Zero-dependency damped harmonic oscillator spring solver, personality presets,
 * Vector Law direction helper, and JS-level prefers-reduced-motion watcher.
 */

export interface SpringPreset {
  name: string;
  stiffness: number;
  damping: number;
  mass?: number;
}

export const MOTION_PERSONALITIES: Record<string, SpringPreset> = {
  fluidOrganic: { name: "Fluid Organic", stiffness: 220, damping: 20, mass: 1 },
  snappyEditorial: { name: "Snappy Editorial", stiffness: 380, damping: 30, mass: 1 },
  kineticBold: { name: "Kinetic Bold", stiffness: 460, damping: 14, mass: 1 },
  minimalPrecision: { name: "Minimal Precision", stiffness: 290, damping: 34, mass: 1 },
};

export function prefersReducedMotionNow(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function vectorDirection(fromIndex: number, toIndex: number): 1 | -1 {
  return toIndex >= fromIndex ? 1 : -1;
}

export function createSpring(
  initial: number,
  onUpdate: (value: number) => void,
  preset: SpringPreset = MOTION_PERSONALITIES.fluidOrganic,
) {
  let value = initial;
  let target = initial;
  let velocity = 0;
  let config = { ...preset, mass: preset.mass ?? 1 };
  let rafId: number | null = null;
  let lastTs = 0;

  const stop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const snapToTarget = () => {
    stop();
    value = target;
    velocity = 0;
    onUpdate(value);
  };

  const step = (now: number) => {
    // Re-check reduced motion inside the loop so mid-flight toggles snap immediately
    if (prefersReducedMotionNow()) {
      snapToTarget();
      return;
    }
    const dt = Math.min(0.032, (now - lastTs) / 1000 || 0.016);
    lastTs = now;
    const accel = (-config.stiffness * (value - target) - config.damping * velocity) / config.mass;
    velocity += accel * dt;
    value += velocity * dt;

    if (Math.abs(value - target) < 0.002 && Math.abs(velocity) < 0.002) {
      snapToTarget();
      return;
    }
    onUpdate(value);
    rafId = requestAnimationFrame(step);
  };

  return {
    set(nextTarget: number, immediate = false) {
      target = nextTarget;
      if (immediate || prefersReducedMotionNow()) {
        snapToTarget();
        return;
      }
      if (rafId === null) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(step);
      }
    },
    configure(nextPreset: SpringPreset) {
      config = { ...nextPreset, mass: nextPreset.mass ?? 1 };
    },
    destroy: stop,
    get value() {
      return value;
    },
  };
}
