# Illustrated Story Studio — Long-Form, Short-Form & Style-Lock Reference

Covers: **Viducer / Animatica-style narrated storytelling (10–60 min YouTube videos + 9:16 Shorts)**, **Custom Style Import & Style-Lock**, **10 Built-In Illustrated & Documentary Presets**, and **Remotion v4 Chaptered Production Pipelines**.

Pairs with: [video-data-diagrams.md](video-data-diagrams.md), [canvas-art-sprites.md](canvas-art-sprites.md), [direction-atlas.md](direction-atlas.md), [motion-tokens.css](../assets/motion-tokens.css), [easing.ts](../assets/easing.ts), and [loudnorm_2pass.sh](../scripts/loudnorm_2pass.sh).

---

## 1. Style-Import & Style-Lock Protocol (Mandatory Pre-Flight)

**Do NOT generate any scene, character SVG, Canvas frame, or Remotion chapter until a Style Bible is extracted, printed, and locked.** Visual drift between minute 1 and minute 60 destroys viewer trust.

### Accepted Style Import Modes

| Mode | User Input | Extraction Workflow |
|---|---|---|
| **(a) Reference Images** | 1–4 screenshots, stills, or frames | Sample dominant hex roles (bg/mid/fg/ink/accent), stroke weight relative to 1080p height, shadow hard/softness, paper/film grain density, lighting direction, aspect ratio, and character head-to-body ratio. |
| **(b) Channel / Aesthetic Brief** | e.g., *"Oversimplified meets Vox map essays"* | Map tone, pacing (cuts/min), palette warmth, outline thickness, texture feel, and caption typography into concrete numeric tokens—never leave adjectives unquantified. |
| **(c) Built-In Preset** | Preset ID from Section 2 (`deadpan-vector`, etc.) | Load exact preset defaults verbatim, then override only fields the user explicitly customizes (e.g., accent hex or font family). |

### Mandatory Style Bible Schema (`style-bible.json`)

Lock this JSON artifact at the project root **before writing Scene 1**. Every subsequent chapter imports it as a single immutable source of truth:

```json
{
  "style_id": "vintage-parchment-atlas",
  "source_mode": "preset",
  "resolution": { "width": 1920, "height": 1080, "fps": 30 },
  "palette": {
    "background": "#F2E2C4",
    "midground": "#E3CCA1",
    "foreground": "#5C432C",
    "ink": "#2A1D12",
    "accent": "#9E2A2B",
    "secondary_accent": "#2B5B6C",
    "shadow": "rgba(42, 29, 18, 0.22)",
    "highlight": "#FFF7E6",
    "caption_text": "#FFF7E6",
    "caption_active": "#F4C95D",
    "caption_bg": "rgba(28, 20, 14, 0.78)"
  },
  "linework": {
    "stroke_width_px": 2.5,
    "stroke_cap": "round",
    "stroke_join": "round",
    "wobble_amplitude_px": 1.1,
    "outline_mode": "dark-ink"
  },
  "texture_grain": {
    "type": "parchment-fibers",
    "opacity": 0.14,
    "seed_strategy": "uvec2-integer-cell"
  },
  "lighting": {
    "direction": "top-left-45deg",
    "contrast": "medium",
    "rim_light": false,
    "vignette_strength": 0.28,
    "atmosphere": "warm-dust"
  },
  "typography": {
    "display_font": "Georgia, serif",
    "label_font": "Inter, sans-serif",
    "caption_font": "Inter, sans-serif",
    "tabular_nums": true
  },
  "motion_grammar": {
    "personality": "Snappy Editorial",
    "ken_burns_scale_range": [1.0, 1.12],
    "max_pan_px_per_sec": 36,
    "chapter_transition": "cross-dissolve-18f",
    "idle_text_wobble": false
  },
  "characters": {
    "CHAR_01": {
      "role": "Narrator / Lead Figure",
      "proportions": "1:3.5 head-to-body",
      "silhouette": "rounded torso, pill limbs, dot eyes",
      "colors": { "coat": "#2B5B6C", "trim": "#F4C95D", "skin": "#E8C7A1" },
      "signature_prop": "brass telescope",
      "expressions": ["neutral", "skeptical", "shocked", "smug", "pointing"],
      "locked_features": ["same hat brim ratio", "no gradient skin shading"]
    }
  },
  "locations": {
    "LOC_01": {
      "name": "Mediterranean Strait Map",
      "horizon_ratio": 0.5,
      "depth_planes": ["sea_parchment", "coast_ink", "relief_hills", "troop_arrows", "compass_hud"],
      "color_temp": "warm-sepia"
    }
  }
}
```

### Style-Lock Enforcement Rules (Anti-Drift)

1. **Tag Everything**: Reference recurring cast and sets exclusively by immutable IDs (`CHAR_01`, `CHAR_02`, `LOC_01`, `PROP_01`). Never re-describe a character differently between chapters.
2. **Zero Ad-Hoc Hexes**: Scene components may read colors only from `styleBible.palette` and `styleBible.characters[id].colors`.
3. **Constant Stroke Scaling**: Keep stroke widths locked relative to 1080p reference space (`vector-effect="non-scaling-stroke"` when appropriate, or scale compensation under Ken Burns zoom).
4. **Deterministic Grain & Wobble**: Seed procedural noise with integer-cell hashes (`uvec2`) or deterministic PRNG keyed by `sceneId`—never `Math.random()` or `fract(sin(dot(...)))`.
5. **Short-Form Inheritance**: When generating 9:16 YouTube Shorts (`1080x1920`) from a 16:9 long-form video, **reuse the exact same `style-bible.json`** and only swap `resolution`, camera framing, and caption safe zones.
6. **Confirm With User on Custom Imports**: When extracting from reference images or a channel description, present the compact **Style Bible Card** (palette swatches, line weight, lighting, character tags) and lock it before building chapters.

---

## 2. Ten Built-In Illustrated & Documentary Presets

Select one preset directly or blend overrides into `style-bible.json`:

| # | Preset ID | Best For | Signature Palette (BG / Ink / Accent) | Linework, Grain & Lighting | Motion Grammar |
|---|---|---|---|---|---|
| 1 | `deadpan-vector` | History, geopolitics, educational humor (Oversimplified / Infographics feel) | `#DCE8F2` sky / `#1E242B` ink / `#D94E41` accent (`#F2B84B` highlight) | Crisp 2.5px rounded dark outlines, flat cel fills, faint 4% paper dust, even daylight | Snappy pops, deadpan 2-frame eye blinks, whip cuts, subtle zoom on punchlines |
| 2 | `epic-comic` | Mythology, ancient battles, legendary biographies | `#1D1821` shadow / `#0B090C` heavy ink / `#E65C2E` ember (`#F4C95D` gold) | Variable 4–6px bold ink contours, angled halftone shadow dots, hard rim light | Dramatic push-ins, speed-line wipes, impact hold frames (2–3f), slow embers |
| 3 | `chunky-cartoon` | Human biographies, pop culture, warm storytelling | `#FBF3E4` cream / `#26201D` warm ink / `#E07A5F` coral (`#3D405B` navy) | Thick 3.5–4.5px friendly curves, squash-and-stretch silhouettes, soft 6% canvas grain | Fluid Organic springs, bouncy character entrances, gentle parallax pan |
| 4 | `rough-doodle` | Deadpan comedy, survival stories, absurd explainers | `#E9E4D8` muted world / `#141414` scribble / `#C83E37` gag accent | Deliberately crude 2px jittered stick/doodle cast over richly textured layered backgrounds | Step-frame boil (8–12 fps on lines), crisp snap zooms, comedic freeze-frames |
| 5 | `vintage-parchment-atlas` | History documentaries, empires, trade routes, expeditions | `#F2E2C4` sepia paper / `#2A1D12` ink / `#9E2A2B` crimson (`#2B5B6C` sea) | Hand-inked coastlines, cross-hatch hills, 14% parchment fiber grain, warm corner vignette | Animated SVG troop arrows (`stroke-dashoffset`), rotating compass HUD, slow atlas pan |
| 6 | `dark-noir-horror` | True crime, mysteries, horror narration | `#0E0F12` charcoal / `#050507` black / `#B51D2A` crimson (`#C7CBD4` fog) | Heavy chiaroscuro shadows, ink-brush silhouettes, volumetric fog layers, 16% film grain | Unsettling slow push (`1.0 → 1.18`), hard silhouettes, rare flash-cut reveals |
| 7 | `whiteboard-sketch` | Concepts, science, finance, step-by-step tutorials | `#FAF9F6` textured board / `#1A1A1A` marker / `#2563EB` blue (`#DC2626` alert) | Consistent 3px chisel-marker strokes, subtle board grain, zero drop shadows | Progressive SVG path drawing synced to voiceover nouns, erase-wipe chapter resets |
| 8 | `2.5d-dark-fantasy-stickman` | Lore essays, boss fights, dramatic philosophical tales | `#0D111C` abyss / `#06070B` figure / `#38BDF8` cyan rim (`#F59E0B` rune) | Clean stickman silhouettes with strong directional rim-light glow, 4–5 atmospheric depth planes | Parallax horizontal tracking, mist drift, glowing eye/blade trails, slow-mo beats |
| 9 | `editorial-dossier` | Investigative journalism, corporate rises/falls, scandals | `#EAE6DC` archive paper / `#18181B` type / `#EAB308` highlighter (`#DC2626` string) | Halftone archival photos, torn-edge clippings, red-string evidence pins, typewriter callouts | Snap-on evidence drops, animated highlighter sweeps, string-draw connections |
| 10 | `neon-cyber-explainer` | Tech deep-dives, AI, systems architecture, data stories | `#090B14` dark mode / `#E2E8F0` vector / `#00E5FF` cyan (`#A855F7` violet) | Ultra-clean 1.5–2px vector strokes, faint grid backdrop, controlled bloom on focal nodes | Minimal Precision easing, live SVG graph traces, kinetic `tabular-nums` counters |

---

## 3. Long-Form (10–60 Min) & Short-Form Modular Production Pipeline

Never build a 30-minute video as one monolithic component. Split both narrative and rendering into deterministic, restartable units.

### A. Project Layout & Story/Style Separation

```text
project/
├── style-bible.json              # Locked palette, linework, CHAR_*, LOC_* tokens
├── story.json                    # Master timeline, chapter ranges, word timestamps
├── audio/
│   └── voiceover_48k.wav         # Lossless master narration (single continuous track)
├── chapters/
│   ├── Chapter01.tsx             # 3–5 min Remotion <Sequence> module
│   ├── Chapter02.tsx
│   └── ChapterNN.tsx
├── components/
│   ├── KenBurnsPlane.tsx         # Deterministic 2.5D pan/zoom wrapper
│   ├── CaptionTrack.tsx          # Word-timed burned-in captions (16:9 & 9:16)
│   └── CharacterRig.tsx          # Reusable CHAR_XX SVG/Canvas rig keyed by expression
└── out/
    ├── chapter_01_silent.mp4     # Rendered silent video chunks
    └── final_master.mp4          # Concatted + muxed + 2-pass loudnorm (-ar 48000)
```

### B. Splitting 10–60 Minute Scripts Into 3–5 Minute Chapters

1. **Chunk Size**: Target **3–5 minutes per chapter** (at 30 fps: `5400–9000` frames). A 60-minute documentary becomes 12–20 isolated chapters—easy to rerender one edited beat without touching the other 55 minutes.
2. **Absolute Scene Demotion**: Inside each chapter, unmount inactive scenes with `demoteAt` so Chromium never holds 60 minutes of live SVG/Canvas layers in memory:
   ```tsx
   import React from "react";
   import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

   interface KenBurnsProps {
     durationInFrames: number;
     scaleFrom?: number;
     scaleTo?: number;
     panXFrom?: number;
     panXTo?: number;
     panYFrom?: number;
     panYTo?: number;
     depthFactor?: number; // 0.35 = far bg, 1.0 = focal plane, 1.25 = foreground
     children: React.ReactNode;
   }

   export const KenBurnsPlane: React.FC<KenBurnsProps> = ({
     durationInFrames,
     scaleFrom = 1.0,
     scaleTo = 1.1,
     panXFrom = 0,
     panXTo = -24,
     panYFrom = 0,
     panYTo = -10,
     depthFactor = 1,
     children,
   }) => {
     const frame = useCurrentFrame();
     const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
       extrapolateLeft: "clamp",
       extrapolateRight: "clamp",
     });
     const eased = 1 - Math.pow(1 - progress, 2); // crisp ease-out, zero idle wobble
     const scale = scaleFrom + (scaleTo - scaleFrom) * eased * (0.6 + 0.4 * depthFactor);
     const tx = (panXFrom + (panXTo - panXFrom) * eased) * depthFactor;
     const ty = (panYFrom + (panYTo - panYFrom) * eased) * depthFactor;

     return (
       <AbsoluteFill
         style={{
           transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
           transformOrigin: "50% 50%",
         }}
       >
         {children}
       </AbsoluteFill>
     );
   };
   ```
3. **Chapter `<Sequence>` Assembly**:
   ```tsx
   <Sequence from={chapter.startFrame} durationInFrames={chapter.durationFrames} name={chapter.id}>
     <ChapterComponent styleBible={styleBible} beats={chapter.beats} />
   </Sequence>
   ```
4. **Pacing Target**: Change visual framing, prop state, map arrow, or character expression every **3–7 seconds** for long-form retention (every **1.5–3 seconds** for YouTube Shorts).
5. **Progressive SVG Drawing (`whiteboard-sketch` / `vintage-parchment-atlas`)**: Drive `strokeDashoffset` directly from `interpolate(frame, [start, end], [pathLength, 0])` in Remotion (or literal `cubic-bezier(...)` in CSS `@keyframes` — never `var(--token)`).

### C. Burned-In Word-Timed Captions

- Source word timestamps from Whisper / FireRedASR2 (`{ text, startSec, endSec }`).
- Group **3–6 words per cue** (long-form 16:9) or **1–3 high-impact words per cue** (Shorts 9:16).
- **Safe Margins**:
  - `1920x1080` (YouTube long-form): keep captions `>= 72px` from bottom and `>= 120px` from left/right edges.
  - `1080x1920` (Shorts / Reels): keep captions inside `y: 26%–72%` vertically and `>= 110px` from right edge (clear of platform buttons).
- Render active word highlight using `styleBible.palette.caption_active`; keep box height reserved so line count changes never jitter vertically.

### D. Batch Concatenate & Master Audio Pipeline

**Never encode AAC inside each individual chapter render** — encoder priming samples create drift and clicks at chapter seams over 10–60 minutes.

```bash
# 1. Render silent video chapters (one command per chapter)
npx remotion render src/index.ts Chapter01 out/ch01.mp4 --muted
npx remotion render src/index.ts Chapter02 out/ch02.mp4 --muted

# 2. Build FFmpeg concat list (exact chapter order)
printf "file 'ch01.mp4'\nfile 'ch02.mp4'\n" > out/chapters.txt

# 3. Stream-copy concat all silent video chapters into one timeline
ffmpeg -hide_banner -y -f concat -safe 0 -i out/chapters.txt -c copy out/video_silent.mp4

# 4. Mux the single continuous lossless WAV narration/music bed
ffmpeg -hide_banner -y -i out/video_silent.mp4 -i audio/voiceover_48k.wav \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a pcm_s16le -shortest out/raw_master.mkv

# 5. Apply mandatory 2-pass linear loudness normalization at 48 kHz
bash scripts/loudnorm_2pass.sh out/raw_master.mkv out/final_master.mp4 -16 -1.5 11

# 6. Verify final audio sample rate is exactly 48000 Hz
ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate -of default=nw=1:nk=1 out/final_master.mp4
```

*(For YouTube loudness targeting `-14 LUFS`, pass `-14 -1.0 11` to `scripts/loudnorm_2pass.sh`.)*

---

## 4. Style-Lock & Storytelling QA Gates (S1–S6)

- **S1 — Style Bible Locked First**: Verify `style-bible.json` exists with exact hex palette, linework, grain seed, and `CHAR_*` / `LOC_*` IDs before any chapter renders.
- **S2 — Zero Character/Palette Drift**: Spot-check frames from Chapter 1, the midpoint chapter, and the final chapter side-by-side (`CHAR_01` proportions, stroke weight, and colors must match identically).
- **S3 — Chapter Memory Discipline**: Confirm every scene unmounts via `demoteAt` and chapters stay within 3–5 minutes each.
- **S4 — Caption Readability & Safe Zones**: Verify WCAG contrast (`>= 4.5:1`), no clipping inside Shorts/Reels UI overlays, and steady vertical anchor.
- **S5 — Static Code Audit (G0)**: Run `python3 scripts/audit_motion.py ./src` and confirm exit code `0` (zero errors).
- **S6 — Audio Seam & Loudness (G5)**: Confirm single continuous audio master normalized via `scripts/loudnorm_2pass.sh` and `ffprobe` reports `48000`.
