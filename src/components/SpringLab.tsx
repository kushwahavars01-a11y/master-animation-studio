import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Play, RotateCcw } from 'lucide-react';
import {
  MOTION_PERSONALITIES,
  createSpring,
  prefersReducedMotionNow,
  vectorDirection,
  type SpringPreset,
} from '../../assets/easing';
import { MOTION_CSS_TOKENS, REPO_ASSETS } from '../lib/docs';

const PERSONALITY_KEYS = Object.keys(MOTION_PERSONALITIES);

const VECTOR_STEPS = [
  {
    index: 0,
    title: 'Vector Law',
    detail: 'Forward transitions translate in from +24px; backward transitions enter from -24px so spatial direction matches user intent.',
  },
  {
    index: 1,
    title: 'Seam Gate',
    detail: 'Incoming and outgoing surfaces overlap along the same easing curve with zero dead frame gaps between panel swaps.',
  },
  {
    index: 2,
    title: 'No Idle Wobble',
    detail: 'Motion settles completely on reading surfaces. Springs snap to rest once displacement and velocity drop below 0.002.',
  },
];

function sampleSpringCurve(stiffness: number, damping: number, mass: number, duration = 1.4): number[] {
  const points: number[] = [];
  const dt = 1 / 120;
  const steps = Math.round(duration / dt);
  let value = 0;
  let velocity = 0;
  const target = 1;

  for (let i = 0; i <= steps; i += 1) {
    if (i % 2 === 0) points.push(value);
    const accel = (-stiffness * (value - target) - damping * velocity) / mass;
    velocity += accel * dt;
    value += velocity * dt;
  }
  return points;
}

function dampingRatio(stiffness: number, damping: number, mass: number): number {
  return damping / (2 * Math.sqrt(stiffness * mass));
}

export function SpringLab() {
  const [presetKey, setPresetKey] = useState<string>('fluidOrganic');
  const [stiffness, setStiffness] = useState<number>(MOTION_PERSONALITIES.fluidOrganic.stiffness);
  const [damping, setDamping] = useState<number>(MOTION_PERSONALITIES.fluidOrganic.damping);
  const [mass, setMass] = useState<number>(MOTION_PERSONALITIES.fluidOrganic.mass ?? 1);
  const [target, setTarget] = useState<number>(0);
  const [value, setValue] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => prefersReducedMotionNow());

  const springRef = useRef<ReturnType<typeof createSpring> | null>(null);

  useEffect(() => {
    const spring = createSpring(0, (v) => setValue(v), {
      name: 'Custom',
      stiffness,
      damping,
      mass,
    });
    springRef.current = spring;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(Boolean(mq?.matches));
    mq?.addEventListener?.('change', onChange);

    return () => {
      mq?.removeEventListener?.('change', onChange);
      spring.destroy();
      springRef.current = null;
    };
  }, []);

  useEffect(() => {
    springRef.current?.configure({
      name: MOTION_PERSONALITIES[presetKey]?.name ?? 'Custom',
      stiffness,
      damping,
      mass,
    });
  }, [presetKey, stiffness, damping, mass]);

  const applyPreset = (key: string) => {
    const preset: SpringPreset = MOTION_PERSONALITIES[key];
    if (!preset) return;
    setPresetKey(key);
    setStiffness(preset.stiffness);
    setDamping(preset.damping);
    setMass(preset.mass ?? 1);
    const next = target > 0.5 ? 0 : 1;
    setTarget(next);
    springRef.current?.configure(preset);
    springRef.current?.set(next);
  };

  const triggerToggle = () => {
    const next = target > 0.5 ? 0 : 1;
    setTarget(next);
    springRef.current?.set(next);
  };

  const resetSpring = () => {
    setTarget(0);
    springRef.current?.set(0, true);
  };

  const goToStep = (nextIndex: number) => {
    if (nextIndex === activeStep) return;
    setStepDirection(vectorDirection(activeStep, nextIndex));
    setActiveStep(nextIndex);
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      // Clipboard API may be blocked inside strict iframe permissions
    }
  };

  const curvePoints = useMemo(() => sampleSpringCurve(stiffness, damping, mass), [stiffness, damping, mass]);
  const zeta = useMemo(() => dampingRatio(stiffness, damping, mass), [stiffness, damping, mass]);
  const regime = zeta < 0.98 ? 'Underdamped' : zeta > 1.02 ? 'Overdamped' : 'Critically damped';

  const svgWidth = 520;
  const svgHeight = 160;
  const padX = 16;
  const padTop = 26;
  const padBottom = 20;
  const plotW = svgWidth - padX * 2;
  const plotH = svgHeight - padTop - padBottom;
  const targetY = padTop + plotH * 0.25;
  const startY = padTop + plotH * 0.92;

  const polyline = curvePoints
    .map((p, i) => {
      const x = padX + (i / (curvePoints.length - 1)) * plotW;
      const y = startY - p * (startY - targetY);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const clampedTrackPct = Math.max(-8, Math.min(108, value * 100));

  return (
    <div className="space-y-8">
      <div className="border-b border-[#252933] pb-6">
        <p className="text-xs font-medium tracking-wide text-[#98a0b0] uppercase">
          assets/easing.ts · assets/motion-tokens.css
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#f4f6fa]">
          Motion Tokens & Spring Physics
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#98a0b0]">
          Live sandbox running directly on the repository’s zero-dependency damped harmonic oscillator solver.
          {reducedMotion ? ' System reduced-motion is active — springs snap directly to target.' : ''}
        </p>
      </div>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 rounded-lg border border-[#252933] bg-[#13151a] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-md bg-[#0c0d10] p-1">
              {PERSONALITY_KEYS.map((key) => {
                const preset = MOTION_PERSONALITIES[key];
                const active = presetKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#e8b84b] text-[#0c0d10]'
                        : 'text-[#98a0b0] hover:text-[#eceef2]'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={triggerToggle}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#eceef2] px-3.5 py-2 text-xs font-semibold text-[#0c0d10] transition-opacity hover:opacity-90"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Impulse
              </button>
              <button
                type="button"
                onClick={resetSpring}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#343947] px-3 py-2 text-xs font-medium text-[#d6dae3] transition-colors hover:bg-[#1a1d24]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <div className="rounded-md border border-[#222630] bg-[#0c0d10] p-4">
            <div className="mb-3 flex items-center justify-between text-xs text-[#98a0b0]">
              <span>Live spring track</span>
              <span className="font-mono tabular-nums text-[#f5d88e]">
                x = {value.toFixed(3)} · target = {target.toFixed(1)}
              </span>
            </div>
            <div className="relative h-12 overflow-hidden rounded bg-[#13151a]">
              <div className="absolute inset-y-0 left-[6%] w-px bg-[#252933]" />
              <div className="absolute inset-y-0 right-[6%] w-px bg-[#e8b84b]/40" />
              <div
                className="absolute top-1/2 h-7 w-7 -translate-y-1/2 rounded-md bg-[#e8b84b] shadow-lg shadow-[#e8b84b]/20"
                style={{
                  left: `calc(6% + ${clampedTrackPct * 0.88}% - 14px)`,
                }}
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="rounded-md border border-[#222630] bg-[#0c0d10] p-4">
            <div className="mb-2 flex items-center justify-between text-xs text-[#98a0b0]">
              <span>Step response (0 → 1 over 1.4s)</span>
              <span className="font-mono tabular-nums text-[#d6dae3]">
                ζ = {zeta.toFixed(2)} · {regime}
              </span>
            </div>
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="h-auto w-full"
              role="img"
              aria-label={`Damped spring step response curve with damping ratio ${zeta.toFixed(2)} (${regime})`}
            >
              <line
                x1={padX}
                x2={svgWidth - padX}
                y1={targetY}
                y2={targetY}
                stroke="#e8b84b"
                strokeOpacity="0.35"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <line
                x1={padX}
                x2={svgWidth - padX}
                y1={startY}
                y2={startY}
                stroke="#252933"
                strokeWidth="1"
              />
              <polyline
                fill="none"
                stroke="#3fc1b0"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyline}
              />
            </svg>
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-6 rounded-lg border border-[#252933] bg-[#13151a] p-5 lg:col-span-5">
          <div className="space-y-5">
            <h3 className="font-display text-base font-semibold text-[#f4f6fa]">Oscillator Parameters</h3>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#98a0b0]">Stiffness (k)</span>
                <span className="font-mono tabular-nums text-[#f4f6fa]">{stiffness}</span>
              </div>
              <input
                type="range"
                min={80}
                max={650}
                step={10}
                value={stiffness}
                onChange={(e) => {
                  setPresetKey('custom');
                  setStiffness(Number(e.target.value));
                }}
                className="h-1.5 w-full accent-[#e8b84b]"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#98a0b0]">Damping (c)</span>
                <span className="font-mono tabular-nums text-[#f4f6fa]">{damping}</span>
              </div>
              <input
                type="range"
                min={6}
                max={60}
                step={1}
                value={damping}
                onChange={(e) => {
                  setPresetKey('custom');
                  setDamping(Number(e.target.value));
                }}
                className="h-1.5 w-full accent-[#e8b84b]"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#98a0b0]">Mass (m)</span>
                <span className="font-mono tabular-nums text-[#f4f6fa]">{mass.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.1}
                value={mass}
                onChange={(e) => {
                  setPresetKey('custom');
                  setMass(Number(e.target.value));
                }}
                className="h-1.5 w-full accent-[#e8b84b]"
              />
            </label>
          </div>

          <div className="rounded-md border border-[#222630] bg-[#0c0d10] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[#98a0b0]">Preset config</span>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    'spring-snippet',
                    `const spring = createSpring(0, onUpdate, { name: "Custom", stiffness: ${stiffness}, damping: ${damping}, mass: ${mass} });`,
                  )
                }
                className="inline-flex items-center gap-1 text-xs text-[#e8b84b] hover:underline"
              >
                {copiedId === 'spring-snippet' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId === 'spring-snippet' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[#d6dae3]">
{`createSpring(0, onUpdate, {
  name: "${MOTION_PERSONALITIES[presetKey]?.name ?? 'Custom'}",
  stiffness: ${stiffness},
  damping: ${damping},
  mass: ${mass},
});`}
            </pre>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#252933] bg-[#13151a] p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#f4f6fa]">Vector Law Demo</h3>
            <span className="text-xs text-[#98a0b0]">
              direction = {stepDirection === 1 ? '+1 (forward)' : '-1 (backward)'}
            </span>
          </div>

          <div className="mb-4 flex items-center gap-1 rounded-md bg-[#0c0d10] p-1">
            {VECTOR_STEPS.map((step) => (
              <button
                key={step.index}
                type="button"
                onClick={() => goToStep(step.index)}
                aria-current={activeStep === step.index ? 'step' : undefined}
                className={`flex-1 rounded px-2.5 py-2 text-xs font-medium transition-colors ${
                  activeStep === step.index
                    ? 'bg-[#1a1d24] text-[#f4f6fa]'
                    : 'text-[#98a0b0] hover:text-[#d6dae3]'
                }`}
              >
                0{step.index + 1}. {step.title.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="min-h-[104px] overflow-hidden rounded-md border border-[#222630] bg-[#0c0d10] p-4">
            <div
              key={activeStep}
              className={stepDirection === 1 ? 'mas-enter-fwd' : 'mas-enter-bwd'}
            >
              <h4 className="font-display text-sm font-semibold text-[#e8b84b]">
                {VECTOR_STEPS[activeStep].title}
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[#d6dae3]">
                {VECTOR_STEPS[activeStep].detail}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-[#252933] bg-[#13151a] p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#f4f6fa]">CSS Motion Tokens</h3>
            <button
              type="button"
              onClick={() => copyText('css-all', REPO_ASSETS.motionTokensCss)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#e8b84b] hover:underline"
            >
              {copiedId === 'css-all' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedId === 'css-all' ? 'Copied CSS' : 'Copy motion-tokens.css'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#252933] text-[#98a0b0]">
                  <th className="py-2 pr-4 font-medium">Token</th>
                  <th className="py-2 pr-4 font-medium">Value</th>
                  <th className="py-2 font-medium">Usage</th>
                </tr>
              </thead>
              <tbody>
                {MOTION_CSS_TOKENS.map((tok) => (
                  <tr key={tok.name} className="border-b border-[#1d2028] last:border-0">
                    <td className="py-2.5 pr-4 font-mono text-[#f5d88e]">{tok.name}</td>
                    <td className="py-2.5 pr-4 font-mono text-[#d6dae3]">{tok.value}</td>
                    <td className="py-2.5 text-[#98a0b0]">{tok.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
