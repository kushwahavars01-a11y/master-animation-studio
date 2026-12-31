# 🎬 Master Animation Studio — AI Agent Skill

[![GitHub Stars](https://shields.io)](https://github.com)
[![License: MIT](https://shields.io)](https://github.com)
[![AI Agent Skill](https://shields.io)](https://github.com)
[![PRs Welcome](https://shields.io)](https://github.com)

**Master Animation Studio** is an all-in-one production AI Agent Skill built for **Claude Code, Cursor, Antigravity, and Windsurf**. It transforms your AI coding assistant into a senior motion director, shader artist, and creative coder—complete with production-grade motion tokens, 5 specialized animation reference modules, and automated quality & audio auditing scripts.

> 💡 **Tip:** Add a 5–10 second demo GIF or MP4 preview here (`![Demo](./demo.gif)`) to showcase your generated animations!

---

## ✨ Key Features

- **5 Specialized Animation Domains:** Covers 3D WebGL/GLSL shaders, 2D Canvas sprites, Web UI micro-interactions, programmatic data diagrams, and cinematic camera/art direction.
- **Ready-to-Use Motion Tokens:** Pre-configured TypeScript easing curves (`easing.ts`) and CSS custom properties (`motion-tokens.css`) for consistent, 60fps-locked physics.
- **Automated Motion & Audio QA:** Built-in Python motion linter (`audit_motion.py`) and FFmpeg two-pass loudness normalization script (`loudnorm_2pass.sh`) for broadcast-ready exports.
- **Zero-Bloat Architecture:** Modular `SKILL.md` routing ensures your AI agent only loads the exact reference guide needed for your prompt.

---

## 📂 Repository Architecture

```text
master-animation-studio/
├── SKILL.md                         # Core AI agent instructions & routing rules
├── assets/
│   ├── easing.ts                    # TypeScript cubic-bezier & spring easing library
│   └── motion-tokens.css            # Standardized CSS duration & timing variables
├── references/
│   ├── 3d-webgl-shaders.md          # Three.js, React Three Fiber & custom GLSL shaders
│   ├── canvas-art-sprites.md        # HTML5 2D Canvas particle systems, physics & sprites
│   ├── direction-atlas.md           # Storyboarding, camera framing, pacing & scene staging
│   ├── video-data-diagrams.md       # Remotion, SVG charts & programmatic explainer visuals
│   └── web-ui-motion.md             # Framer Motion, GSAP & CSS hardware-accelerated UI transitions
└── scripts/
    ├── audit_motion.py              # Automated performance, frame-budget & accessibility auditor
    └── loudnorm_2pass.sh            # Broadcast-standard two-pass audio loudness normalizer
```

---

## 🚀 Quick Installation

### 1. Clone the Repository
```bash
git clone https://github.com
```

### 2. Add to Your AI Coding Agent

* **Claude Code (Global or Project-level):**
  ```bash
  # Copy into your project's skill directory
  mkdir -p .claude/skills
  cp -r master-animation-studio/master-animation-studio .claude/skills/
  ```
* **Cursor / Windsurf:**
  Move the `master-animation-studio/` folder into your project root and reference `@master-animation-studio/SKILL.md` in your `.cursorrules` or `.windsurfrules`.
* **Antigravity / Custom Agents:**
  Place `master-animation-studio/` inside your agent's active `skills/` directory.

---

## 🛠️ Built-in Scripts & Assets

### Automated Motion Audit (`audit_motion.py`)
Scan your animation code for layout-thrashing properties, missing `prefers-reduced-motion` fallbacks, and dropped-frame risks:
```bash
python master-animation-studio/scripts/audit_motion.py ./src
```

### Broadcast Audio Normalization (`loudnorm_2pass.sh`)
Normalize voiceovers and sound effects for YouTube, Shorts, and Reels using two-pass EBU R128 loudness standards:
```bash
bash master-animation-studio/scripts/loudnorm_2pass.sh input_audio.mp4 output_normalized.mp4
```

### Motion Tokens (`easing.ts` & `motion-tokens.css`)
Import standardized spring and cubic-bezier curves directly into your frontend or Remotion project:
```css
@import "./master-animation-studio/assets/motion-tokens.css";
```

---

## 💬 Example Prompts to Try

Once installed, trigger the skill in your AI editor with prompts like:

1. **3D WebGL & Shaders:**
   > *"Using `master-animation-studio`, create an interactive Three.js hero scene with a custom GLSL iridescent liquid shader and smooth mouse-parallax camera damping."*
2. **Programmatic Explainer Video:**
   > *"Use the `video-data-diagrams` and `direction-atlas` modules to build an animated 60fps SVG data flow visualization with staggered spring entrances."*
3. **High-Craft Web UI Motion:**
   > *"Build a SaaS pricing toggle and card layout using `web-ui-motion` and `motion-tokens.css`, then run `audit_motion.py` to verify zero layout shifts."*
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

Created and maintained by **Vivek Kushwaha** ([@kushwahavars01-a11y](https://github.com)).

If this skill helped level up your animations, please consider giving the repository a ⭐ **Star**!
