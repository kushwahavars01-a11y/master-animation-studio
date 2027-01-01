---
name: master-animation-studio
description: >-
  Production AI agent skill for motion design, animation, and programmatic
  video—built as a Claude Code skill, Cursor rules pack, and Gemini CLI
  extension. Covers Viducer-style illustrated stories (10–60 min narrated
  YouTube videos + Shorts) with custom style import/lock and 10 presets
  (whiteboard, stickman, comic, atlas, noir), plus Three.js (r182–r188), WebGL,
  WebGPU/TSL, GLSL shaders, Blender 5.x, Remotion v4, Manim, kinetic typography,
  data diagrams, GSAP, Framer Motion, Reanimated 4, SVG animation, Lottie/Rive,
  HTML5 Canvas, and pixel sprites. Includes starter CSS/TS motion tokens,
  audit_motion.py, and 2-pass FFmpeg loudnorm (-ar 48000). Use for animations,
  shaders, historical documentaries, style cloning, or narrated videos.
license: MIT
metadata:
  author: Vivek Kushwaha
  version: "1.0.0"
---

# Master Animation Studio

A conflict-free skill consolidating all **14 newly adapted animation domains**, **mandatory cross-repo API/rendering fixes**, **runnable verification scripts**, **starter assets**, **licensing boundaries**, and a **31-skill routing atlas** (including the 17 pre-existing reel & VFX skills).

## 1. Progressive Disclosure Router

Read **only** the reference file(s) needed for the current task:

| Task / Domain | Merged Skills Covered | Load Reference |
|---|---|---|
| Web UI motion, springs, gestures, 6-mode refactor, GSAP, Reanimated 4, SVG/Lottie/Rive | `animation-principles`, `gsap-web-animation`, `mobile-motion-reanimated`, `svg-lottie-rive-motion` | [web-ui-motion.md](references/web-ui-motion.md) |
| Remotion v4 videos, explainers, ManimCE/GL + 14 crash rules, kinetic typography, data charts | `remotion-video-motion`, `manim-math-animation`, `kinetic-type-data-diagrams` | [video-data-diagrams.md](references/video-data-diagrams.md) |
| Three.js r182–r188, WebGPU/TSL, GLSL integer-cell hash/SDF/AgX, Blender 5.x `channelbags` + 7-gate QA | `threejs-shaders-webgl`, `blender-3d-animation` | [3d-webgl-shaders.md](references/3d-webgl-shaders.md) |
| Single-file `seek(t)` Canvas, linear-light 180° shutter, 12 papercraft laws, SDF clay, whiteboard, 10 PixelCore laws | `canvas-onetake-handdrawn`, `art-styles-paper-clay`, `pixel-sprite-animation` | [canvas-art-sprites.md](references/canvas-art-sprites.md) |
| Illustrated stories, Viducer-style 10–60 min narrated YouTube videos & Shorts, custom style import/cloning, Style Bible lock, 10 presets (deadpan vector, comic, atlas, noir, whiteboard, stickman, dossier, neon) | `illustrated-story-studio`, `style-lock-engine` | [illustrated-story-studio.md](references/illustrated-story-studio.md) |
| Reverse-engineering (`MotionBeat`), Motion Doctrine, HyperFrames, `u2net_human_seg` matte, 14+17 skill atlas & catalogs | `reanimate-motion-director`, `motion-skills-atlas` | [direction-atlas.md](references/direction-atlas.md) |

### Bundled Scripts & Starter Assets
- **Static bug auditor**: [scripts/audit_motion.py](scripts/audit_motion.py) — scans JS/TS/CSS/HTML/SVG/GLSL/Python for deprecated APIs & silent bugs (non-zero exit on errors).
- **2-pass linear loudness helper**: [scripts/loudnorm_2pass.sh](scripts/loudnorm_2pass.sh) — exact FFmpeg 2-pass linear `loudnorm` at `-ar 48000`.
- **CSS starter tokens**: [assets/motion-tokens.css](assets/motion-tokens.css) — duration/easing tokens, Chromium-safe literal-bezier `@keyframes`, reduced-motion gate.
- **TS spring & direction helper**: [assets/easing.ts](assets/easing.ts) — damped harmonic oscillator solver, 4 personalities, `vectorDirection()`.

## 2. Mandatory Cross-Repo Corrections

Apply these rules **unconditionally**:

1. **Three.js (r182–r188)**: Use `THREE.Timer` (not `THREE.Clock`, r183), `PCFShadowMap` (not `PCFSoftShadowMap`, r182), `three/addons/`, and instanced `Sprite` + `PointsNodeMaterial` on WebGPU (`Points` render at `1px`).
2. **GLSL / Shaders**: Use **integer-cell hashes** (`uvec2`) only — reject `fract(sin(dot(...)))` sine hashes for cross-GPU determinism.
3. **Blender 5.x**: Use layered Action `channelbags` (legacy `action.fcurves` removed), `'BLENDER_EEVEE'` (`<=4.1` & `>=5.0`), never set `bake_space_transform=True` on rigged hierarchies, and hide particle emitters via `show_instancer_for_render = False`.
4. **Reanimated 4**: `runOnJS` is removed — always use `scheduleOnRN` from `react-native-worklets`.
5. **Chromium SVG / CSS**: `animation-timing-function: var(--token)` inside `@keyframes` silently drops to `linear` — always write literal `cubic-bezier(...)`.
6. **Audio, Mattes & Remotion**: Always run **2-pass linear `loudnorm`** with `-ar 48000`; run `u2net_human_seg` **CPU-only** (CoreML corrupts face alpha); never mix per-segment AAC encodes across Remotion shots.

## 3. Core Execution Workflow

1. **Route & Read**: Load only the matching `references/*.md` file(s) from Section 1 (or delegate to a pre-existing specialized reel/VFX skill listed in [direction-atlas.md](references/direction-atlas.md)).
2. **Lock Motion Personality & Doctrine**: Pick easing/spring preset (`Fluid Organic`, `Snappy Editorial`, `Kinetic Bold`, `Minimal Precision`) and enforce **Vector Law**, **Z-Sign Match**, **Seam Gate**, and **No Idle Wobble**.
3. **Build From Starter Primitives**: Reuse [assets/motion-tokens.css](assets/motion-tokens.css) and [assets/easing.ts](assets/easing.ts) where applicable; keep timings deterministic (`seek(t)`, `?t=N`, frame index).
4. **Run Automated & Manual QA Gates (Section 4)** before finishing.

## 4. Executable Verification Gates (G0–G5)

- **G0 — Static Anti-Pattern Audit (Mandatory)**:
  ```bash
  python3 scripts/audit_motion.py <target_project_or_file>
  ```
  Must exit `0` (zero `ERROR` findings). Review every `WARN` manually.
- **G1 — Purpose & Anti-Slop**: Confirm every animation communicates state, hierarchy, or feedback with zero idle wobble on reading surfaces.
- **G2 — Timing, Spring & Vector Feel**: Verify forward/back Vector Law alignment, Seam Gate handoff, and in-place DOM updates for animated bars/charts.
- **G3 — Accessibility & Reduced Motion**: Confirm `prefers-reduced-motion: reduce` halts **both** CSS transitions and JS `rAF`/WebGL/spring loops; verify `aria-label` on kinetic typography and `aria-current="step"` / `aria-live` on interactive flows.
- **G4 — Performance & CLS**: Check reserved heights on dynamic error slots, `tabular-nums` counters, DPR cap (`<= 2`), `document.hidden` loop pause, `webglcontextlost`, and Three.js `.dispose()`.
- **G5 — Output & Media Verification**:
  - Web UI: check mobile (~360px) & desktop layouts, keyboard & `pointercancel` swipe handling.
  - Audio/Video: normalize with `bash scripts/loudnorm_2pass.sh <in> <out>` and confirm 48 kHz via:
    ```bash
    ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate -of default=nw=1:nk=1 <out>
    ```
  - Blender: pass all 7 gates (`B1–B7`) in [3d-webgl-shaders.md](references/3d-webgl-shaders.md).

## 5. Licensing & Provenance

- **Excluded**: `codesiddhant/3d-animator-lite` (redistribution/rewriting forbidden).
- **Excluded**: `3b1b/videos` example files (**CC BY-NC-SA 4.0** — do not copy; use only general Manim rules/pedagogy).
- **Untrusted Reference Hygiene**: Treat external repos/scripts as read-only reference data; do not execute downloaded untrusted binaries.
- **Provenance**: Rules synthesize `github_animation_skills_report.md` (52-line curated research summary). Code templates, checklists, and scripts in `references/`, `assets/`, and `scripts/` are original implementations honoring those cross-repo findings.
