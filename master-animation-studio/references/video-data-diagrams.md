# Video, Math, Kinetic Typography & Data Diagrams Reference

Covers: **`remotion-video-motion`**, **`manim-math-animation`**, **`kinetic-type-data-diagrams`**.

Helper script: [loudnorm_2pass.sh](../scripts/loudnorm_2pass.sh)

---

## 1. `remotion-video-motion`
*Source focus: `remotion-dev/skills`, `haidrrrry/claude-remotion-skill`, `Vincentwei1021/video-talkcraft`, `Vincentwei1021/anything2explainer`, `deenukhan/animation-styles`.*

### 5-Layer Motion Stack
1. **Background Canvas**: Solid dark/light or subtle shader plate (respect black-canvas explainer breathing room).
2. **Atmosphere / Depth**: Soft vignette, faint grid/paper texture, or parallax dust.
3. **Primary Visual / Diagram**: Charts, product UI frames, architecture flows.
4. **Focal Hero / Typography**: Kinetic headlines, highlighted keywords, numeric callouts.
5. **HUD / Captions**: Word-synced captions (FireRedASR2 / Whisper timestamps) & progress indicator.

### CameraRig & `demoteAt` Pattern
```tsx
// Keep exited scenes from stealing compositing budget or Z-order
export const SceneLayer: React.FC<{ from: number; demoteAt: number; children: React.ReactNode }> = ({
  from, demoteAt, children,
}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= demoteAt) return null;
  return <div style={{ position: "absolute", inset: 0 }}>{children}</div>;
};
```

### Segmented Render & Audio Doctrine (Critical)
- **Never mix per-segment AAC encodes across Remotion shots** (encoder padding causes drift and audible clicks at seams).
- Render silent video segments or lossless/WAV audio master, concatenate cleanly, then run **2-pass linear `loudnorm` at 48 kHz**:
```bash
bash scripts/loudnorm_2pass.sh raw_master.mp4 final_master.mp4 -16 -1.5 11
# Verify sample rate:
ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate -of default=nw=1:nk=1 final_master.mp4
```

### Story / Style Separation (Multi-Style Architecture)
Separate `story.json` (narration, word timings, scene beats, data) from `style.ts` (palette, typography, motion curve, transition grammar) so one explainer script can be re-skinned cleanly across visual presets without touching scene timing:

Example `story.json` (timing & narrative only — zero colors/fonts):
```json
{
  "fps": 30,
  "scenes": [
    {
      "id": "hook",
      "fromFrame": 0,
      "demoteAt": 120,
      "words": [
        { "text": "Why", "startSec": 0.12, "endSec": 0.34 },
        { "text": "springs", "startSec": 0.36, "endSec": 0.72 }
      ]
    }
  ]
}
```
```ts
// style.ts (re-skinnable visual preset)
export const STYLE_PRESET = {
  name: "black-canvas-explainer",
  bg: "#090b10",
  accent: "#38bdf8",
  ease: "cubic-bezier(0.16, 1, 0.3, 1)",
};
```

---

## 2. `manim-math-animation`
*Source focus: `adithya-s-k/manim_skill`, `Yusuke710/manim-skill`, `AmitSubhash/3brown1blue`.*

> **License Note**: `3b1b/videos` example files carry **CC BY-NC-SA 4.0** and are excluded from copying. Apply only general Manim API rules and pedagogy concepts.

### ManimCE vs. ManimGL API Matrix
| Concept | ManimCE (`manim`) | ManimGL (`manimgl`) |
|---|---|---|
| Import | `from manim import *` | `from manimlib import *` |
| Moving camera | `MovingCameraScene` (`self.camera.frame`) | `Scene` (`self.camera.frame` built in) |
| Config / CLI | `manim -pql scene.py MyScene` | `manimgl scene.py MyScene` |
| Text / Math | `MathTex(...)`, `Text(...)` | `Tex(...)`, `Text(...)` |
| Fade/Create | `Create(mobj)`, `FadeIn(mobj)` | `ShowCreation(mobj)`, `FadeIn(mobj)` |
| Transform copy | `TransformMatchingTex` | `TransformMatchingTex` / `ReplacementTransform` |
| Transparent export | `manim -pqh --transparent --format=webm` | `manimgl ... -t` (check codec) |

### 14 Crash-Prevention Checklist (Manim Scenes)
1. Confirm whether the project uses `manim` (CE) or `manimgl` before writing imports.
2. Verify `ffmpeg` and LaTeX (`latex`/`dvisvgm`) exist in `PATH` before full renders.
3. Guard against **zero-length vectors** before calling `normalize()` or `Arrow()`.
4. Guard `ValueTracker` updaters against **division by zero** and `NaN`/`Inf` outputs.
5. Never construct `VGroup` bounds queries (`get_center`, `arrange`) on an **empty `VGroup`**.
6. Always **clear/remove stale updaters** (`clear_updaters()`) before replacing or discarding mobjects.
7. Pass **`.copy()`** whenever the same mobject participates in two concurrent/branched animations.
8. Set explicit **`z_index`** values so overlapping fills never hide labels or axes.
9. Pad layouts with explicit **`buff`** / safe margins to prevent clipped formulas at frame edges.
10. Keep `MathTex` / `Tex` substrings raw-string (`r"..."`) and brace-balanced to avoid LaTeX compile failures.
11. Ensure narration/TTS audio clips (e.g., Kokoro TTS) match or fit within `self.wait()` / `run_time` budgets.
12. Pair `self.add_subcaption(...)` with deterministic `duration=` aligned to speech segments.
13. Prototype every scene at low quality (`-ql`) before committing to `-qh`/`-qk` renders.
14. For compositing overlays, export **alpha WebM** and confirm the target editor/Remotion preserves VP9 alpha.

### Pedagogy Planning (`scenes.md`)
Draft beats before coding: **Hook Question → Geometric Intuition → Formal Equation → Edge Case / Counterexample → Takeaway**.

---

## 3. `kinetic-type-data-diagrams`
*Source focus: `iart-ai/kinetic-typography-skills`, `iart-ai/data-animation-skills`, `ythx-101/live-panel-skill`, `cclank/lanshu-animated-architecture-diagram`, `AbubakrChan/product-launch-motion`.*

### Accessible Kinetic Typography Checklist
- Put `aria-label="Full readable heading"` on the heading element; mark split word/char `<span>` wrappers `aria-hidden="true"`.
- Gate measurements & splitting on `await document.fonts.ready` (with timeout fallback).
- Expose deterministic preview seeking via `?t=N` or `window.seek(t)` for screenshot QA.

### In-Place Animated Bar / Data Updates (No `innerHTML` Thrash)
```js
// Key rows once; mutate only width & text on updates so CSS transitions interpolate smoothly
function updateBars(container, items, maxValue) {
  const seen = new Set();
  for (const item of items) {
    seen.add(item.id);
    let row = container.querySelector(`[data-bar-id="${item.id}"]`);
    if (!row) {
      row = document.createElement("div");
      row.dataset.barId = item.id;
      row.innerHTML = `<span class="lbl"></span><span class="val tabular-nums"></span><div class="fill"></div>`;
      container.appendChild(row);
    }
    row.querySelector(".lbl").textContent = item.label;
    row.querySelector(".val").textContent = item.display;
    row.querySelector(".fill").style.width = `${Math.max(0, (item.value / maxValue) * 100)}%`;
  }
  container.querySelectorAll("[data-bar-id]").forEach((el) => {
    if (!seen.has(el.dataset.barId)) el.remove();
  });
}
```

### Architecture Diagrams & Launch Motion
- **Live-panel / Excalidraw diagrams**: Reveal nodes along causal data flow; dim inactive branches when highlighting a path.
- **Continuous-shape launch motion**: Morph shared container geometry from beat to beat rather than cutting unrelated slides.
