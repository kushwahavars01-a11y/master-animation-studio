# 🎬 Master Animation Studio — AI Agent Skill for Animation, Three.js Shaders & Remotion Video

[![GitHub Stars](https://img.shields.io/github/stars/kushwahavars01-a11y/master-animation-studio?style=flat-square)](https://github.com/kushwahavars01-a11y/master-animation-studio/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)
[![AI Agent Skill](https://img.shields.io/badge/AI_Agent_Skill-Universal-blue?style=flat-square)](#-install-in-any-ai-tool)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](https://github.com/kushwahavars01-a11y/master-animation-studio/pulls)

**Master Animation Studio** is an open-source, production-grade **AI agent skill for animation** built for **Claude Code, Gemini CLI, Cursor, Windsurf, Antigravity, and ChatGPT**. Whether you need a deterministic **Three.js GLSL shader skill**, repeatable **Remotion video automation**, or 60fps **web UI motion tokens**, this modular skill turns your coding assistant into a senior motion director, shader artist, and creative coder.

Instead of bloating context windows with giant rule files, `SKILL.md` routes prompts to only the reference guide required—covering GSAP, Framer Motion, Reanimated 4, SVG animation, HTML5 Canvas sprites, Manim explainers, Blender 5.x, and broadcast FFmpeg loudnorm audio mastering—backed by automated QA checks.

---

## All-in-One Motion Design Skill for Claude Code, Cursor, Gemini CLI & Remotion

- **6 Specialized Animation Modules (14+ Domains):** Covers **illustrated long-form storytelling (10–60 min YouTube videos + Shorts) with 10 presets & custom style import**, 3D WebGL/GLSL shaders, Three.js r182–r188, Blender 5.x, 2D HTML5 Canvas & pixel sprites, Web UI micro-interactions (GSAP, Framer Motion, Reanimated 4), programmatic data diagrams, and cinematic camera/art direction.
- **Ready-to-Use Web UI Motion Tokens:** Pre-configured TypeScript spring presets and easing curves (`assets/easing.ts`) alongside CSS custom properties and Chromium-safe keyframes (`assets/motion-tokens.css`) for 60fps-locked physics.
- **Automated Motion & Audio QA:** Built-in Python static motion linter (`scripts/audit_motion.py`) and two-pass FFmpeg loudnorm script (`scripts/loudnorm_2pass.sh`) for broadcast-ready YouTube Shorts, Reels, and explainer exports.
- **Zero-Bloat Architecture:** Modular `SKILL.md` routing ensures your AI agent only loads the exact reference guide needed for your prompt.

---

## 3D WebGL Shaders, Three.js, GSAP & Programmatic Video Modules

```text
.
├── SKILL.md                         # Core AI agent instructions & routing rules
├── README.md                        # Installation & usage documentation
├── LICENSE                          # MIT License
├── assets/
│   ├── easing.ts                    # TypeScript cubic-bezier & spring easing library
│   └── motion-tokens.css            # Standardized CSS duration & timing variables
├── references/
│   ├── 3d-webgl-shaders.md          # Three.js, WebGPU/TSL, GLSL & Blender 5.x
│   ├── canvas-art-sprites.md        # HTML5 2D Canvas, paper, clay & pixel sprites
│   ├── direction-atlas.md           # Storyboarding, camera framing, pacing & skill atlas
│   ├── illustrated-story-studio.md  # 10 illustrated looks, custom style import & 10–60 min pipelines
│   ├── video-data-diagrams.md       # Remotion v4, Manim, SVG charts & explainers
│   └── web-ui-motion.md             # Springs, GSAP, Reanimated 4 & SVG/Lottie/Rive
└── scripts/
    ├── audit_motion.py              # Automated performance & anti-pattern auditor
    └── loudnorm_2pass.sh            # Broadcast-standard two-pass audio normalizer
```

---

## 🚀 Install in Any AI Tool

### Universal CLI (`npx skills add`)

Install automatically into supported coding agents with one command:

```bash
npx skills add kushwahavars01-a11y/master-animation-studio
```

### Claude Code

Install globally so the skill is available across all projects:

```bash
mkdir -p ~/.claude/skills
git clone https://github.com/kushwahavars01-a11y/master-animation-studio.git ~/.claude/skills/master-animation-studio
```

Or copy into a single project's `.claude/skills/master-animation-studio/` directory:

```bash
mkdir -p .claude/skills
git clone https://github.com/kushwahavars01-a11y/master-animation-studio.git .claude/skills/master-animation-studio
```

### Gemini CLI

Install directly from GitHub:

```bash
gemini skills install https://github.com/kushwahavars01-a11y/master-animation-studio.git
```

### Cursor / Windsurf

Clone the repository into your workspace (or copy `SKILL.md`, `assets/`, `references/`, and `scripts/` into your project root):

```bash
git clone https://github.com/kushwahavars01-a11y/master-animation-studio.git
```

Then reference `@SKILL.md` in your `.cursorrules` or `.windsurfrules` file:

```text
Follow @SKILL.md for all animation, motion design, shader, canvas, video, and UI transition tasks. Load only the matching file from references/ before writing code.
```

### Antigravity / Custom Agents

Clone this repository directly into your agent's active `skills/` directory:

```bash
git clone https://github.com/kushwahavars01-a11y/master-animation-studio.git <your-skills-dir>/master-animation-studio
```

### ChatGPT (Custom GPT / Projects)

1. Go to the repository's **Releases** page on GitHub and download the latest source `.zip` (or use **Code → Download ZIP** from the main page).
2. Open your **Custom GPT** configuration (or **ChatGPT Project**).
3. Upload the `.zip` archive (or individual `SKILL.md` and `references/*.md` files) to **Knowledge**.
4. Add this instruction: *"Use `SKILL.md` as your routing guide and consult the matching file in `references/` for all animation, shader, canvas, video, and motion-design tasks."*

---

## 🛠️ Built-in Scripts & Assets

### Automated Motion Audit (`scripts/audit_motion.py`)

Scan your animation code for deprecated APIs, GLSL sine hashes, Chromium keyframe variable bugs, and missing `prefers-reduced-motion` checks:

```bash
python3 scripts/audit_motion.py ./src
```

### Broadcast Audio Normalization (`scripts/loudnorm_2pass.sh`)

Normalize voiceovers and sound effects for YouTube, Shorts, and Reels using two-pass linear EBU R128 loudness at 48 kHz:

```bash
bash scripts/loudnorm_2pass.sh input_audio.mp4 output_normalized.mp4
```

### Motion Tokens (`assets/easing.ts` & `assets/motion-tokens.css`)

Import standardized spring presets and CSS tokens directly into your frontend or Remotion project:

```css
@import "./assets/motion-tokens.css";
```

---

## 🎯 Popular Use Cases

- **Programmatic YouTube Shorts & Reels:** Automate vertical 9:16 video pipelines in Remotion v4 with kinetic typography, frame-accurate pacing, and broadcast-normalized 48 kHz audio via `scripts/loudnorm_2pass.sh`.
- **Vox-Style Explainer Videos:** Combine `references/video-data-diagrams.md` and `references/direction-atlas.md` to direct animated SVG charts, map callouts, Manim math sequences, and storyboarded camera moves.
- **Interactive 3D SaaS Hero Sections:** Build performant Three.js r188 and WebGPU hero experiences featuring deterministic integer-cell GLSL shaders, AgX tone mapping, and reduced-motion fallbacks.
- **60fps Canvas Games & Sprites:** Create single-file `seek(t)` HTML5 Canvas animations, hand-drawn paper/clay/whiteboard aesthetics, and crisp pixel-art sprite cycles grounded in the 10 PixelCore laws.

---

## 💬 Example Prompts to Try

Once installed, trigger the skill in your AI editor with prompts like:

1. **3D WebGL & Shaders:**
   > *"Using `master-animation-studio`, create an interactive Three.js hero scene with a custom GLSL iridescent liquid shader and smooth mouse-parallax camera damping."*
2. **Programmatic Explainer Video:**
   > *"Use `references/video-data-diagrams.md` and `references/direction-atlas.md` to build an animated 60fps SVG data flow visualization with staggered spring entrances."*
3. **High-Craft Web UI Motion:**
   > *"Build a SaaS pricing toggle and card layout using `references/web-ui-motion.md` and `assets/motion-tokens.css`, then run `scripts/audit_motion.py` to verify zero errors."*
4. **2D Canvas & Particle Physics:**
   > *"Create a 2D HTML5 Canvas generative particle field with spatial grid collision and sprite-sheet character animation."*
5. **Illustrated Long-Form Storytelling & Custom Style Import:**
   > *"Use `references/illustrated-story-studio.md` to extract and lock a Style Bible from these 2 reference screenshots (keeping `CHAR_01` and the ink grain identical), then generate a 12-minute narrated history video split into 3-minute Remotion chapters with `vintage-parchment-atlas` map arrows, 2.5D Ken Burns pans, burned-in word-timed captions, and `scripts/loudnorm_2pass.sh` mastering."*

---

## 🤝 Contributing

Contributions, new shader presets, and motion modules are always welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/new-motion-module`)
3. Commit your changes (`git commit -m 'Add new shader module'`)
4. Push to the branch (`git push origin feature/new-motion-module`)
5. Open a Pull Request

---

## ❓ Frequently Asked Questions (FAQ)

### How do I generate Remotion or programmatic videos with Claude Code and Cursor?
Install this skill via `npx skills add kushwahavars01-a11y/master-animation-studio` (or copy it into `.claude/skills/` / reference `@SKILL.md` in `.cursorrules`). When you prompt for a Remotion video, explainer, or YouTube Short, your agent automatically loads `references/video-data-diagrams.md` and `references/direction-atlas.md` for frame-accurate timelines, safe transitions, and `scripts/loudnorm_2pass.sh` for 48 kHz audio mastering.

### What is the best AI agent skill for Three.js, WebGL, and GLSL shaders?
Master Animation Studio includes a dedicated `references/3d-webgl-shaders.md` module covering modern Three.js r182–r188 APIs (`THREE.Timer`, `PCFShadowMap`, `three/addons/`), WebGPU/TSL particles, cross-GPU-deterministic integer-cell (`uvec2`) GLSL hashes, AgX tone mapping, and Blender 5.x `channelbags` validation—preventing the deprecated API mistakes AI models commonly generate.

### How does `audit_motion.py` improve web animation performance and accessibility?
Running `python3 scripts/audit_motion.py ./src` statically scans JS/TS/CSS/HTML/SVG/GLSL/Python files for silent bugs—including deprecated Three.js APIs, non-deterministic GLSL sine hashes, `runOnJS` calls removed in Reanimated 4, Chromium `@keyframes` CSS variable fallbacks that silently degrade to `linear`, per-segment AAC mixing, and missing `prefers-reduced-motion` safeguards.

### Can I use Master Animation Studio with Gemini CLI, Windsurf, or ChatGPT?
Yes. It uses the universal root-level `SKILL.md` Agent Skills standard: run `gemini skills install https://github.com/kushwahavars01-a11y/master-animation-studio.git` for Gemini CLI, reference `@SKILL.md` inside `.windsurfrules` for Windsurf, or upload the repository ZIP (`SKILL.md` and `references/*.md`) to Knowledge in a ChatGPT Custom GPT or Project.

---

## 👨‍💻 Author

Created and maintained by **Vivek Kushwaha** ([@kushwahavars01-a11y](https://github.com/kushwahavars01-a11y)).

If this skill helped level up your animations, please consider giving the repository a ⭐ **Star**!
