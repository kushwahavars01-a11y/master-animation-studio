/**
 * Browser TypeScript port of scripts/audit_motion.py.
 * Mirrors every regex rule, comment stripper, keyframe var check, WebGPU Points check,
 * Blender emitter check, Remotion AAC check, and advisory prefers-reduced-motion check.
 */

export type AuditSeverity = 'ERROR' | 'WARN';

export interface AuditFinding {
  severity: AuditSeverity;
  code: string;
  line: number;
  message: string;
}

export interface AuditResult {
  filename: string;
  findings: AuditFinding[];
  errorCount: number;
  warnCount: number;
}

interface Rule {
  code: string;
  severity: AuditSeverity;
  pattern: RegExp;
  exts: Set<string>;
  message: string;
}

export const SUPPORTED_EXTENSIONS = [
  '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs',
  '.css', '.scss', '.html', '.svg',
  '.glsl', '.vert', '.frag', '.wgsl',
  '.py', '.sh',
] as const;

const RULES: Rule[] = [
  {
    code: 'THREE_CLOCK',
    severity: 'ERROR',
    pattern: /\b(?:THREE\.)?Clock\s*\(/,
    exts: new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.html']),
    message: 'Deprecated THREE.Clock (r183+). Use THREE.Timer instead.', // audit-ignore
  },
  {
    code: 'THREE_PCF_SOFT',
    severity: 'ERROR',
    pattern: /\bPCFSoftShadowMap\b/,
    exts: new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.html']),
    message: 'Deprecated PCFSoftShadowMap (r182+). Use PCFShadowMap instead.', // audit-ignore
  },
  {
    code: 'THREE_LEGACY_ADDON',
    severity: 'WARN',
    pattern: /three\/examples\/jsm\//,
    exts: new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.html']),
    message: "Legacy addon path. Import from 'three/addons/' instead.",
  },
  {
    code: 'GLSL_SINE_HASH',
    severity: 'ERROR',
    pattern: /fract\s*\(\s*sin\s*\(\s*dot\s*\(/,
    exts: new Set(['.glsl', '.vert', '.frag', '.js', '.jsx', '.ts', '.tsx', '.html']),
    message: 'Non-deterministic sine hash (diverges across GPUs). Use integer-cell hash (uvec2).',
  },
  {
    code: 'BLENDER_FCURVES',
    severity: 'ERROR',
    pattern: /\baction\.fcurves\b/,
    exts: new Set(['.py']),
    message: 'Legacy action.fcurves removed in Blender 5.x. Use layered Action channelbags.',
  },
  {
    code: 'BLENDER_EEVEE_NEXT',
    severity: 'WARN',
    pattern: /['"]BLENDER_EEVEE_NEXT['"]/,
    exts: new Set(['.py']),
    message: "Use 'BLENDER_EEVEE' on Blender <=4.1 and >=5.0.",
  },
  {
    code: 'BLENDER_BAKE_RIG',
    severity: 'ERROR',
    pattern: /bake_space_transform\s*=\s*True/,
    exts: new Set(['.py']),
    message: 'Never set bake_space_transform=True on rigged hierarchies.',
  },
  {
    code: 'REANIMATED_RUN_ON_JS',
    severity: 'ERROR',
    pattern: /\brunOnJS\s*\(/,
    exts: new Set(['.js', '.jsx', '.ts', '.tsx']),
    message: "runOnJS is removed in Reanimated 4. Use scheduleOnRN from 'react-native-worklets'.",
  },
  {
    code: 'MATTE_COREML',
    severity: 'WARN',
    pattern: /u2net_human_seg[^\n]{0,120}CoreML|CoreML[^\n]{0,120}u2net_human_seg/i, // audit-ignore
    exts: new Set(['.py', '.js', '.ts', '.mjs']),
    message: 'Run u2net_human_seg CPU-only (CoreML corrupts face alpha).', // audit-ignore
  },
];

const KEYFRAME_VAR_RE = /@keyframes\s+[\w-]+\s*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/gs;
const TIMING_VAR_RE = /animation-timing-function\s*:\s*var\s*\(/g;
const BLOCK_COMMENT_RE = /\/\*[\s\S]*?\*\//g;
const HTML_COMMENT_RE = /<!--[\s\S]*?-->/g;
const HTML_SCRIPT_RE = /(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi;
const LINE_COMMENT_SLASH_RE = /(?<!:)\/\/[^\n]*/g;
const LINE_COMMENT_HASH_RE = /(?:^|\s)#[^\n]*/gm;

function blankKeepNewlines(match: string): string {
  let out = '';
  for (let i = 0; i < match.length; i += 1) {
    out += match[i] === '\n' ? '\n' : ' ';
  }
  return out;
}

function stripPythonComments(text: string): string {
  // Simple state-machine stripping real # comments while preserving strings
  let out = '';
  let i = 0;
  let quote: string | null = null;
  while (i < text.length) {
    const ch = text[i];
    const tri = text.slice(i, i + 3);
    if (quote) {
      if (ch === '\\' && i + 1 < text.length) {
        out += ch + text[i + 1];
        i += 2;
        continue;
      }
      if (quote.length === 3 && tri === quote) {
        out += tri;
        i += 3;
        quote = null;
        continue;
      }
      if (quote.length === 1 && ch === quote) {
        out += ch;
        i += 1;
        quote = null;
        continue;
      }
      out += ch;
      i += 1;
      continue;
    }
    if (tri === '"""' || tri === "'''") {
      quote = tri;
      out += tri;
      i += 3;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '#') {
      while (i < text.length && text[i] !== '\n') {
        out += ' ';
        i += 1;
      }
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function stripComments(raw: string, ext: string): string {
  let text = raw;
  if (ext === '.py') {
    return stripPythonComments(text);
  }
  if (ext === '.html' || ext === '.svg') {
    text = text.replace(HTML_COMMENT_RE, blankKeepNewlines);
  }
  if (
    ['.css', '.scss', '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.glsl', '.vert', '.frag', '.wgsl', '.html', '.svg'].includes(
      ext,
    )
  ) {
    text = text.replace(BLOCK_COMMENT_RE, blankKeepNewlines);
  }
  if (ext === '.html') {
    text = text.replace(HTML_SCRIPT_RE, (_m, openTag: string, body: string, closeTag: string) => {
      return openTag + body.replace(LINE_COMMENT_SLASH_RE, blankKeepNewlines) + closeTag;
    });
  }
  if (['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.glsl', '.vert', '.frag', '.wgsl'].includes(ext)) {
    text = text.replace(LINE_COMMENT_SLASH_RE, blankKeepNewlines);
  }
  if (ext === '.sh') {
    text = text.replace(LINE_COMMENT_HASH_RE, blankKeepNewlines);
  }
  return text;
}

function getExtension(filename: string): string {
  const dot = filename.lastIndexOf('.');
  return dot >= 0 ? filename.slice(dot).toLowerCase() : '.ts';
}

function countNewlinesBefore(text: string, index: number): number {
  let count = 0;
  for (let i = 0; i < index; i += 1) {
    if (text[i] === '\n') count += 1;
  }
  return count;
}

function isIgnored(rawLines: string[], lineNo: number): boolean {
  return lineNo >= 1 && lineNo <= rawLines.length && rawLines[lineNo - 1].includes('audit-ignore');
}

export function auditCode(filename: string, rawText: string): AuditResult {
  const ext = getExtension(filename);
  const findings: AuditFinding[] = [];
  const rawLines = rawText.split(/\r?\n/);
  const cleaned = stripComments(rawText, ext);
  const lines = cleaned.split(/\r?\n/);

  for (const rule of RULES) {
    if (!rule.exts.has(ext)) continue;
    lines.forEach((line, idx) => {
      const lineNo = idx + 1;
      if (isIgnored(rawLines, lineNo)) return;
      if (rule.pattern.test(line)) {
        findings.push({
          severity: rule.severity,
          code: rule.code,
          line: lineNo,
          message: rule.message,
        });
      }
    });
  }

  // Chromium SVG/CSS @keyframes var(--token) silent linear fallback
  if (['.css', '.scss', '.html', '.svg'].includes(ext)) {
    KEYFRAME_VAR_RE.lastIndex = 0;
    let block: RegExpExecArray | null;
    while ((block = KEYFRAME_VAR_RE.exec(cleaned)) !== null) {
      TIMING_VAR_RE.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = TIMING_VAR_RE.exec(block[0])) !== null) {
        const lineNo = countNewlinesBefore(cleaned, block.index + m.index) + 1;
        if (!isIgnored(rawLines, lineNo)) {
          findings.push({
            severity: 'ERROR',
            code: 'CHROMIUM_KEYFRAME_VAR',
            line: lineNo,
            message:
              'animation-timing-function: var(--token) inside @keyframes drops to linear in Chromium; use literal cubic-bezier(...).',
          });
        }
      }
    }
  }

  // WebGPU Points render at 1px
  if (['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.html'].includes(ext)) {
    const hasWebGpu = /WebGPURenderer|three\/webgpu/.test(cleaned);
    const ptsMatch = /\b(?:THREE\.)?Points\s*\(/.exec(cleaned);
    if (hasWebGpu && ptsMatch) {
      const lineNo = countNewlinesBefore(cleaned, ptsMatch.index) + 1;
      if (!isIgnored(rawLines, lineNo)) {
        findings.push({
          severity: 'WARN',
          code: 'WEBGPU_POINTS_1PX',
          line: lineNo,
          message: 'THREE.Points renders at 1px on WebGPU. Use instanced Sprite + PointsNodeMaterial instead.',
        });
      }
    }
  }

  // Blender particle emitter visibility
  if (ext === '.py') {
    const psMatch = /PARTICLE_SYSTEM/.exec(cleaned);
    const hidesEmitter = /show_instancer_for_render\s*=\s*False/.test(cleaned);
    if (psMatch && !hidesEmitter) {
      const lineNo = countNewlinesBefore(cleaned, psMatch.index) + 1;
      if (!isIgnored(rawLines, lineNo)) {
        findings.push({
          severity: 'WARN',
          code: 'BLENDER_EMITTER_VISIBLE',
          line: lineNo,
          message: 'PARTICLE_SYSTEM detected without show_instancer_for_render = False (emitter may appear in renders).',
        });
      }
    }
  }

  // Remotion/FFmpeg per-segment AAC mixing
  if (['.js', '.ts', '.mjs', '.cjs', '.py', '.sh'].includes(ext)) {
    lines.forEach((line, idx) => {
      const lineNo = idx + 1;
      if (isIgnored(rawLines, lineNo)) return;
      if (/-c:a\s+aac/.test(line) && /seg(?:ment)?\d*|shot\d*|remotion/i.test(line)) {
        findings.push({
          severity: 'WARN',
          code: 'REMOTION_SEGMENT_AAC',
          line: lineNo,
          message:
            'Avoid mixing per-segment AAC encodes across shots; concat lossless/WAV first, then run 2-pass linear loudnorm at 48kHz.',
        });
      }
    });
  }

  // Advisory reduced-motion check
  if (['.css', '.html', '.tsx', '.jsx', '.js', '.ts', '.mjs', '.cjs'].includes(ext)) {
    const usesMotion = /@keyframes|\brequestAnimationFrame\s*\(|\buseGSAP\s*\(|\bScrollTrigger\b/.test(cleaned);
    const hasPrm = cleaned.includes('prefers-reduced-motion');
    if (usesMotion && !hasPrm) {
      findings.push({
        severity: 'WARN',
        code: 'MISSING_REDUCED_MOTION',
        line: 1,
        message: 'Motion detected without prefers-reduced-motion check in this file (verify it exists globally).',
      });
    }
  }

  const errorCount = findings.filter((f) => f.severity === 'ERROR').length;
  const warnCount = findings.filter((f) => f.severity === 'WARN').length;

  return { filename, findings, errorCount, warnCount };
}

export interface AuditSample {
  id: string;
  label: string;
  filename: string;
  code: string;
}

export { default as AUDIT_SAMPLES } from './auditSamples.json';
