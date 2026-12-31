# 🎬 Master Animation Studio — AI Agent Skill

[![GitHub Stars](https://img.shields.io/github/stars/kushwahavars01-a11y/master-animation-studio?style=flat-square)](https://github.com/kushwahavars01-a11y/master-animation-studio/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)
[![AI Agent Skill](https://img.shields.io/badge/AI_Agent_Skill-Universal-blue?style=flat-square)](#-install-in-any-ai-tool)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](https://github.com/kushwahavars01-a11y/master-animation-studio/pulls)

**Master Animation Studio** is an all-in-one production AI Agent Skill built for **Claude Code, Gemini CLI, Cursor, Windsurf, Antigravity, and ChatGPT**. It transforms your AI coding assistant into a senior motion director, shader artist, and creative coder—complete with production-grade motion tokens, 5 specialized animation reference modules, and automated quality & audio auditing scripts.

---

## ✨ Key Features

- **5 Specialized Animation Domains:** Covers 3D WebGL/GLSL shaders, 2D Canvas sprites, Web UI micro-interactions, programmatic data diagrams, and cinematic camera/art direction.
- **Ready-to-Use Motion Tokens:** Pre-configured TypeScript easing curves (`assets/easing.ts`) and CSS custom properties (`assets/motion-tokens.css`) for consistent, 60fps-locked physics.
- **Automated Motion & Audio QA:** Built-in Python motion linter (`scripts/audit_motion.py`) and FFmpeg two-pass loudness normalization script (`scripts/loudnorm_2pass.sh`) for broadcast-ready exports.
- **Zero-Bloat Architecture:** Modular `SKILL.md` routing ensures your AI agent only loads the exact reference guide needed for your prompt.

---

## 📂 Repository Architecture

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

---

## 🤝 Contributing

Contributions, new shader presets, and motion modules are always welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/new-motion-module`)
3. Commit your changes (`git commit -m 'Add new shader module'`)
4. Push to the branch (`git push origin feature/new-motion-module`)
5. Open a Pull Request

---

## 👨‍💻 Author

Created and maintained by **Vivek Kushwaha** ([@kushwahavars01-a11y](https://github.com/kushwahavars01-a11y)).

If this skill helped level up your animations, please consider giving the repository a ⭐ **Star**!
