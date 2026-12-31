# Canvas 2D, One-Take, Art Styles & Pixel Sprites Reference

Covers: **`canvas-onetake-handdrawn`**, **`art-styles-paper-clay`**, **`pixel-sprite-animation`**.

> **Note**: Exact checklists below synthesize the core rules cited in `github_animation_skills_report.md` into actionable production laws.

---

## 1. `canvas-onetake-handdrawn`
*Source focus: `bangtutorial/bang-motion`, `feitangyuan/onetake`, `alexgreensh/anidoodle`, `buildwithhanif/claude-animation-skill`, `JohnHeibel/ClaudeAnimationBase`, `iart-ai/javascript-animation-skills`, `edenfunf/reelmimic`.*

### Single-File Deterministic `seek(t)` Skeleton
```js
const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Pure function of time t (seconds) — safe for scrubbing, ?t=N, and frame capture
function renderAt(t) {
  const w = window.innerWidth, h = window.innerHeight;
  ctx.clearRect(0, 0, w, h);
  // Draw deterministically from t only (no accumulating velocity state!)
}

// Expose deterministic QA hook
window.seek = (t) => renderAt(t);

// Linear-light 180° shutter motion-blur accumulator (N sub-samples across shutter window)
function srgbToLinear(c) { return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
function linearToSrgb(c) { return c <= 0.0031308 ? c * 12.92 : 1.055 * (c ** (1 / 2.4)) - 0.055; }

function renderShutterBlur(t, fps = 24, samples = 5) {
  const w = canvas.width, h = canvas.height;
  const shutterDur = 0.5 / fps; // 180° shutter = half frame duration
  const accum = new Float32Array(w * h * 4); // premultiplied linear RGBA
  for (let s = 0; s < samples; s++) {
    const subT = t + ((s / Math.max(1, samples - 1)) - 0.5) * shutterDur;
    renderAt(subT);
    const data = ctx.getImageData(0, 0, w, h).data;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3] / 255;
      accum[i]     += srgbToLinear(data[i] / 255) * a;
      accum[i + 1] += srgbToLinear(data[i + 1] / 255) * a;
      accum[i + 2] += srgbToLinear(data[i + 2] / 255) * a;
      accum[i + 3] += a;
    }
  }
  const out = ctx.createImageData(w, h);
  for (let i = 0; i < out.data.length; i += 4) {
    const aSum = accum[i + 3];
    if (aSum > 1e-6) {
      const r = Math.min(1, Math.max(0, accum[i] / aSum));
      const g = Math.min(1, Math.max(0, accum[i + 1] / aSum));
      const b = Math.min(1, Math.max(0, accum[i + 2] / aSum));
      out.data[i]     = Math.round(linearToSrgb(r) * 255);
      out.data[i + 1] = Math.round(linearToSrgb(g) * 255);
      out.data[i + 2] = Math.round(linearToSrgb(b) * 255);
      out.data[i + 3] = Math.round(Math.min(1, aSum / samples) * 255);
    }
  }
  ctx.putImageData(out, 0, 0);
}
```

- **Anti-PPT & One-Take Carry Camera**: Never wipe to blank slides with bullet points — carry an existing line, shape, or camera pan directly into the next scene.
- **Hand-Drawn & Anime-Cel**: Apply deterministic low-frequency line boil (never random jitter on UI text); hold anime-cel character motion **on twos** (`12fps` inside `24fps` timeline).
- **Web Audio Cues**: Synthesize subtle procedural ticks/chimes with clean exponential gain ramps (`0.0001 -> peak -> 0.0001`) to avoid pops; keep web UI audio **muted by default**.

---

## 2. `art-styles-paper-clay`
*Source focus: `alchaincyf/huashu-art-motion`, `lemomo-ai/lemo-opuscar`, `xikhar/papercraft`, `fournarin/claymation`, `YangAgent/whiteboard-animation-skill`.*

### Treatment-First & 8 Parametric Style Controls
Lock these 8 parameters in a short treatment before writing code (reject incoherent glows/generic gradients):
1. **Palette & Value Contrast** (base, surface, ink, single focal accent).
2. **Surface Texture** (clean matte, paper fiber, grain, subtle clay roughness).
3. **Edge / Line Weight** (stroke width, corner radius, wobble amplitude).
4. **Light Direction & Shadow Softness** (one consistent light vector).
5. **Frame Cadence** (smooth 60fps UI, 24fps film, or stepped on-twos `12fps`).
6. **Camera Grammar** (static editorial, carry pan, subtle push-in).
7. **Depth Separation** (number of discrete planes / parallax ratio).
8. **Accent Restraint** (anti-AI-slop red-light gate: max 1–2 focal visual effects per shot).

### 12 Papercraft Laws (Tactile Cut-Paper Checklist)
1. Use a **single global light direction** across all layered shadows.
2. Separate artwork into discrete **physical elevation planes** (bg, midground, hero, foreground).
3. Keep edges **matte and crisp** — avoid neon glows or mirror-gloss highlights.
4. Overlay subtle **paper fiber / grain** (`feTurbulence` SVG or low-opacity tiled texture).
5. Derive shadow blur and offset directly from each layer's **height above the base plane**.
6. Prefer **warm/neutral off-white or tinted stock** over stark `#000`/`#fff` voids.
7. Slightly vary cutout angles (`±1–2°`) organically without hurting text alignment.
8. Animate pieces via **hinge/fold rotations** and restrained gravity/settle rather than rubbery warps.
9. Show paper thickness cues (tiny rim bevel or darkened edge cut) on close-ups.
10. Keep overlapping seams physically plausible (no Z-fighting inversions).
11. Limit palette to **3–5 cohesive cardstock hues** plus ink.
12. Pause texture wobble on small readable typography (`<= 14px`).

### Stop-Motion SDF Claymation & 2-Phase Whiteboard
- **Claymation**: Soft polynomial smooth-min (`smin`) blended SDF forms, matte roughness lighting, stepped **on-twos** time (`Math.floor(t * 12) / 12`):
```glsl
// Smooth minimum for clay-like organic merging (k = blend radius)
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
```
- **2-Phase Whiteboard Reveal** (outline first, fill second):
```js
function drawWhiteboardPhase(pathEl, progress01) {
  const len = pathEl.getTotalLength();
  const inkPhase = Math.min(1, progress01 / 0.65);               // 0.00 -> 0.65: draw ink
  const fillPhase = Math.max(0, (progress01 - 0.65) / 0.35);   // 0.65 -> 1.00: fill color
  pathEl.style.strokeDasharray = `${len}`;
  pathEl.style.strokeDashoffset = `${len * (1 - inkPhase)}`;
  pathEl.style.fillOpacity = `${fillPhase}`;
}
```

---

## 3. `pixel-sprite-animation`
*Source focus: `patch-gg/pixelfx`, `xikhar/pixelcore`, `charolettebradford1361985svo-bit/stable-sprite-animation`.*

### Dual-Buffer PixelFX Pipeline
- Render **albedo (`color`)** and **illumination (`light`)** into separate low-res buffers, then composite with quantized palette shading.
- Emphasize impact beats with brief **hit-stop** holds (2–4 frames) and crisp anticipation/recovery frames.

### 10 PixelCore Laws (Retro Cohesion Checklist)
1. Enforce **`image-rendering: pixelated`** (nearest-neighbor scaling only; zero bilinear blur).
2. Scale displays by **exact integer multiples** (`1x, 2x, 3x, 4x`).
3. Snap camera, sprites, and particles to **whole pixel coordinates**.
4. Cap global palettes at **`<= 256` colors** (smaller per-sprite ramps for crisp readability).
5. Cap material/lighting indices at **`<= 63` materials** in deferred 2D-lit scenes.
6. Keep consistent **pixel density** (never mix hi-res UI text or rotated sub-pixels into pixel art).
7. Avoid pure pillow-shading; light forms consistently from the scene key light.
8. Use **1px selective outlines** (tinted dark hues rather than harsh flat black when fitting).
9. Preserve **intact limbs & consistent head/torso proportions** across sprite-sheet frames.
10. Use **frozen-region refinement**: lock approved torso/silhouette pixels while iterating secondary motion (hair, cape, weapons).
