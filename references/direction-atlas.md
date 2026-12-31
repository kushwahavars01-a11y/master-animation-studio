# Motion Direction, Reverse-Engineering & 31-Skill Atlas

Covers: **`reanimate-motion-director`**, **`motion-skills-atlas`**, plus mappings to the **17 pre-existing animation skills** and **4 curated awesome-list catalogs**.

---

## 1. `reanimate-motion-director`
*Source focus: `NiazMorshed2007/reanimate`, `edenfunf/reelmimic`, `omnieditxstudio-IT/antigravity-animation-skill`, `Moh4696/cinematic-skill`.*

### Reverse-Engineering Spec (`easing.ts` Beat Sheet)
Before rebuilding a reference animation, capture each beat in a structured spec:
```ts
export interface MotionBeat {
  id: string;
  startSec: number;
  endSec: number;
  property: "transform" | "opacity" | "clipPath" | "camera" | "uniform";
  from: number | string;
  to: number | string;
  curve: [number, number, number, number]; // extracted cubic-bezier
  vectorSign: 1 | -1;                      // Vector Law check
  notes?: string;
}
```
- Extract GLSL uniform traces separately from DOM/SVG curves so shader timing locks cleanly to UI beats.

### Motion Doctrine
- **Vector Law**: Direction must match navigation/story intent (Forward enters right / exits left; Back reverses).
- **Z-Sign Match**: Depth zooms and parallax signs must agree across layers during any push/pull transition.
- **Seam Gate**: Outgoing state finishes exiting before competing incoming state occupies the same focal region.
- **No Idle Wobble**: Keep resting reading surfaces, data tables, and cards completely still unless responding to real input/data.

### HyperFrames & Embedded Captions Matte Doctrine (Critical Fix)
- **Dynamic Voiceover Carve**: Align pauses, emphasis zooms, and graphic reveals around actual spoken phrasing rather than fixed slide durations.
- **Foreground Matte Rule**: When extracting human mattes for text-behind-subject captions, run **`u2net_human_seg` on CPU only** (CoreML corrupts face alpha):
```python
# Force CPU execution provider explicitly (never CoreML for u2net_human_seg)
import onnxruntime as ort
session = ort.InferenceSession("u2net_human_seg.onnx", providers=["CPUExecutionProvider"])
```
- **Continuous-Board Documentary**: Place chapters on one connected spatial canvas and travel smoothly between nodes instead of hard-cutting unrelated cards.

---

## 2. `motion-skills-atlas` — Complete 31-Skill Routing Table

### Newly Adapted Skills Merged Into `master-animation-studio` (14)

| # | Original Adapted Skill | Location in This Package |
|---|---|---|
| 1 | `animation-principles` | [web-ui-motion.md](./web-ui-motion.md) + [motion-tokens.css](../assets/motion-tokens.css) + [easing.ts](../assets/easing.ts) |
| 2 | `gsap-web-animation` | [web-ui-motion.md](./web-ui-motion.md) |
| 3 | `mobile-motion-reanimated` | [web-ui-motion.md](./web-ui-motion.md) |
| 4 | `svg-lottie-rive-motion` | [web-ui-motion.md](./web-ui-motion.md) |
| 5 | `remotion-video-motion` | [video-data-diagrams.md](./video-data-diagrams.md) + [loudnorm_2pass.sh](../scripts/loudnorm_2pass.sh) |
| 6 | `manim-math-animation` | [video-data-diagrams.md](./video-data-diagrams.md) |
| 7 | `kinetic-type-data-diagrams` | [video-data-diagrams.md](./video-data-diagrams.md) |
| 8 | `threejs-shaders-webgl` | [3d-webgl-shaders.md](./3d-webgl-shaders.md) |
| 9 | `blender-3d-animation` | [3d-webgl-shaders.md](./3d-webgl-shaders.md) |
| 10 | `canvas-onetake-handdrawn` | [canvas-art-sprites.md](./canvas-art-sprites.md) |
| 11 | `art-styles-paper-clay` | [canvas-art-sprites.md](./canvas-art-sprites.md) |
| 12 | `pixel-sprite-animation` | [canvas-art-sprites.md](./canvas-art-sprites.md) |
| 13 | `reanimate-motion-director` | this file (Section 1) |
| 14 | `motion-skills-atlas` | this file (Section 2) |

### Pre-Existing Specialized Skills (Untouched — 17)

If installed in the user's environment, delegate directly rather than overriding:
- **16 Reel Style Skills (`artemnovitckii/claude-animation-skills`)**:
  `anthropic`, `breakdown`, `dan-koe`, `graph`, `kurzgesagt`, `low-poly`, `map-route`, `minecraft`, `minimalistic-graphics`, `ps2`, `roblox`, `sims`, `stick-figure`, `vox`, `zach-3d-films`, `zach-d-films`
- **1 VFX Pipeline Skill**:
  `universal-3d-vfx-studio`

### Curated Awesome-List Catalogs
- `https://github.com/zhuyansen/awesome-claude-video-skills` (794+ repos, security-graded)
- `https://github.com/romanticamaj/awesome-ui-motion-skills` (104 tools, JSON catalog)
- `https://github.com/iart-ai/awesome-motion-skills`
- `https://github.com/charetterat/awesome-agent-motion-skills`
