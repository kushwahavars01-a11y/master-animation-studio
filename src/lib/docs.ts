import skillMd from '../../SKILL.md?raw';
import readmeMd from '../../README.md?raw';
import webUiMotionMd from '../../references/web-ui-motion.md?raw';
import videoDataDiagramsMd from '../../references/video-data-diagrams.md?raw';
import threeDWebglShadersMd from '../../references/3d-webgl-shaders.md?raw';
import canvasArtSpritesMd from '../../references/canvas-art-sprites.md?raw';
import directionAtlasMd from '../../references/direction-atlas.md?raw';
import easingTsRaw from '../../assets/easing.ts?raw';
import motionTokensCssRaw from '../../assets/motion-tokens.css?raw';
import auditMotionPyRaw from '../../scripts/audit_motion.py?raw';
import loudnormShRaw from '../../scripts/loudnorm_2pass.sh?raw';

export interface SkillDoc {
  id: string;
  title: string;
  path: string;
  domain: string;
  summary: string;
  content: string;
  kind: 'markdown' | 'code';
}

export const SKILL_DOCS: SkillDoc[] = [
  {
    id: 'skill',
    title: 'SKILL.md — Core Router',
    path: 'SKILL.md',
    domain: 'Core Entry',
    summary: 'Progressive disclosure router, 6 mandatory cross-repo rules, and G0–G5 QA gates.',
    content: skillMd,
    kind: 'markdown',
  },
  {
    id: 'web-ui-motion',
    title: 'Web UI, GSAP & Mobile Motion',
    path: 'references/web-ui-motion.md',
    domain: 'UI & Gestures',
    summary: 'Springs, 6-mode refactor, GSAP, Reanimated 4 (scheduleOnRN), and SVG/Lottie/Rive.',
    content: webUiMotionMd,
    kind: 'markdown',
  },
  {
    id: 'video-data-diagrams',
    title: 'Remotion, Manim & Data Diagrams',
    path: 'references/video-data-diagrams.md',
    domain: 'Video & Charts',
    summary: 'Remotion v4 timelines, ManimCE/GL crash rules, kinetic type, and animated charts.',
    content: videoDataDiagramsMd,
    kind: 'markdown',
  },
  {
    id: '3d-webgl-shaders',
    title: 'Three.js, WebGPU, GLSL & Blender',
    path: 'references/3d-webgl-shaders.md',
    domain: '3D & Shaders',
    summary: 'THREE.Timer, PCFShadowMap, integer-cell hashes, AgX tone mapping, and Blender 5.x gates.',
    content: threeDWebglShadersMd,
    kind: 'markdown',
  },
  {
    id: 'canvas-art-sprites',
    title: 'Canvas 2D, Paper, Clay & Sprites',
    path: 'references/canvas-art-sprites.md',
    domain: '2D & Craft',
    summary: 'Single-file seek(t) Canvas, linear-light shutter, 12 papercraft laws, and 10 PixelCore laws.',
    content: canvasArtSpritesMd,
    kind: 'markdown',
  },
  {
    id: 'direction-atlas',
    title: 'Direction Atlas & Motion Doctrine',
    path: 'references/direction-atlas.md',
    domain: 'Direction',
    summary: 'MotionBeat reverse-engineering, HyperFrames, u2net_human_seg CPU matte, and 31-skill atlas.',
    content: directionAtlasMd,
    kind: 'markdown',
  },
  {
    id: 'readme',
    title: 'Repository README',
    path: 'README.md',
    domain: 'Overview',
    summary: 'Installation guide, repository structure, and starter prompt recipes.',
    content: readmeMd,
    kind: 'markdown',
  },
];

export const REPO_ASSETS = {
  easingTs: easingTsRaw,
  motionTokensCss: motionTokensCssRaw,
  auditMotionPy: auditMotionPyRaw,
  loudnormSh: loudnormShRaw,
};

export interface CssToken {
  name: string;
  value: string;
  category: 'duration' | 'easing';
  usage: string;
}

export const MOTION_CSS_TOKENS: CssToken[] = [
  { name: '--dur-micro', value: '140ms', category: 'duration', usage: 'Hover, press, focus, chip toggle' },
  { name: '--dur-ui', value: '260ms', category: 'duration', usage: 'Tabs, drawers, popovers, panels' },
  { name: '--dur-macro', value: '440ms', category: 'duration', usage: 'Page/step transition, hero reveal' },
  { name: '--ease-out-expo', value: 'cubic-bezier(0.16, 1, 0.3, 1)', category: 'easing', usage: 'Decelerating entrances & snaps' },
  { name: '--ease-spring-ui', value: 'cubic-bezier(0.34, 1.56, 0.64, 1)', category: 'easing', usage: 'Overshoot pop & springy feedback' },
  { name: '--ease-in-out-quart', value: 'cubic-bezier(0.76, 0, 0.24, 1)', category: 'easing', usage: 'Symmetric panel swaps' },
  { name: '--ease-exit-tight', value: 'cubic-bezier(0.4, 0, 1, 1)', category: 'easing', usage: 'Crisp accelerating exits' },
];
