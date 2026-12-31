#!/usr/bin/env python3
"""Static motion-code auditor for master-animation-studio (v2.2).

Scans source files for deprecated APIs and silent cross-repo bugs documented
in SKILL.md (Three.js r182-r188, WebGPU Points, GLSL sine hashes, Blender 5.x,
Reanimated 4, Chromium SVG @keyframes CSS variables, Remotion per-segment AAC,
u2net_human_seg CoreML, and missing prefers-reduced-motion checks).

Comments are stripped cleanly while preserving line numbers (including // inside
HTML <script> blocks and real Python COMMENT tokens via stdlib tokenize).
Add `audit-ignore` on a line to suppress an intentional wrapper/migration hit.

Usage:
    python3 scripts/audit_motion.py <path> [<path> ...]
"""

from __future__ import annotations

import io
import pathlib
import re
import sys
import tokenize
from dataclasses import dataclass

EXTENSIONS = {
    ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs",
    ".css", ".scss", ".html", ".svg",
    ".glsl", ".vert", ".frag", ".wgsl",
    ".py", ".sh",
}
SKIP_DIRS = {"node_modules", ".git", "dist", "build", ".next", "__pycache__", ".venv"}


@dataclass(frozen=True)
class Rule:
    code: str
    severity: str  # "ERROR" | "WARN"
    pattern: re.Pattern[str]
    exts: set[str]
    message: str


RULES: list[Rule] = [
    Rule(
        "THREE_CLOCK",
        "ERROR",
        re.compile(r"\b(?:THREE\.)?Clock\s*\("),
        {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".html"},
        "Deprecated THREE.Clock (r183+). Use THREE.Timer instead.",
    ),
    Rule(
        "THREE_PCF_SOFT",
        "ERROR",
        re.compile(r"\bPCFSoftShadowMap\b"),
        {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".html"},
        "Deprecated PCFSoftShadowMap (r182+). Use PCFShadowMap instead.",
    ),
    Rule(
        "THREE_LEGACY_ADDON",
        "WARN",
        re.compile(r"three/examples/jsm/"),
        {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".html"},
        "Legacy addon path. Import from 'three/addons/' instead.",
    ),
    Rule(
        "GLSL_SINE_HASH",
        "ERROR",
        re.compile(r"fract\s*\(\s*sin\s*\(\s*dot\s*\("),
        {".glsl", ".vert", ".frag", ".js", ".jsx", ".ts", ".tsx", ".html"},
        "Non-deterministic sine hash (diverges across GPUs). Use integer-cell hash (uvec2).",
    ),
    Rule(
        "BLENDER_FCURVES",
        "ERROR",
        re.compile(r"\baction\.fcurves\b"),
        {".py"},
        "Legacy action.fcurves removed in Blender 5.x. Use layered Action channelbags.",
    ),
    Rule(
        "BLENDER_EEVEE_NEXT",
        "WARN",
        re.compile(r"['\"]BLENDER_EEVEE_NEXT['\"]"),
        {".py"},
        "Use 'BLENDER_EEVEE' on Blender <=4.1 and >=5.0.",
    ),
    Rule(
        "BLENDER_BAKE_RIG",
        "ERROR",
        re.compile(r"bake_space_transform\s*=\s*True"),
        {".py"},
        "Never set bake_space_transform=True on rigged hierarchies.",
    ),
    Rule(
        "REANIMATED_RUN_ON_JS",
        "ERROR",
        re.compile(r"\brunOnJS\s*\("),
        {".js", ".jsx", ".ts", ".tsx"},
        "runOnJS is removed in Reanimated 4. Use scheduleOnRN from 'react-native-worklets'.",
    ),
    Rule(
        "MATTE_COREML",
        "WARN",
        re.compile(r"u2net_human_seg[^\n]{0,120}CoreML|CoreML[^\n]{0,120}u2net_human_seg", re.I),
        {".py", ".js", ".ts", ".mjs"},
        "Run u2net_human_seg CPU-only (CoreML corrupts face alpha).",
    ),
]

KEYFRAME_VAR_RE = re.compile(
    r"@keyframes\s+[\w-]+\s*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}",
    re.S,
)
TIMING_VAR_RE = re.compile(r"animation-timing-function\s*:\s*var\s*\(")
BLOCK_COMMENT_RE = re.compile(r"/\*.*?\*/", re.S)
HTML_COMMENT_RE = re.compile(r"<!--.*?-->", re.S)
HTML_SCRIPT_RE = re.compile(r"(<script\b[^>]*>)(.*?)(</script>)", re.S | re.I)
LINE_COMMENT_SLASH_RE = re.compile(r"(?<!:)//[^\n]*")
LINE_COMMENT_HASH_RE = re.compile(r"(?m)(?:^|\s)#[^\n]*")


def _blank_keep_newlines(match: re.Match[str]) -> str:
    return "".join("\n" if ch == "\n" else " " for ch in match.group(0))


def _strip_python_comments(text: str) -> str:
    """Use stdlib tokenize to blank only real Python COMMENT tokens (strings stay intact)."""
    lines = text.splitlines(keepends=True)
    if not lines:
        return text
    try:
        tokens = list(tokenize.generate_tokens(io.StringIO(text).readline))
    except (tokenize.TokenError, IndentationError):
        return LINE_COMMENT_HASH_RE.sub(_blank_keep_newlines, text)

    chars = [list(line) for line in lines]
    for tok_type, tok_str, start, end, _ in tokens:
        if tok_type == tokenize.COMMENT:
            row = start[0] - 1
            for col in range(start[1], min(end[1], len(chars[row]))):
                if chars[row][col] != "\n":
                    chars[row][col] = " "
    return "".join("".join(row) for row in chars)


def _strip_html_script_slash_comments(text: str) -> str:
    def _repl(match: re.Match[str]) -> str:
        open_tag, body, close_tag = match.groups()
        body = LINE_COMMENT_SLASH_RE.sub(_blank_keep_newlines, body)
        return open_tag + body + close_tag

    return HTML_SCRIPT_RE.sub(_repl, text)


def strip_comments(text: str, ext: str) -> str:
    """Replace comments with spaces while preserving line numbers."""
    if ext == ".py":
        return _strip_python_comments(text)
    if ext in {".html", ".svg"}:
        text = HTML_COMMENT_RE.sub(_blank_keep_newlines, text)
    if ext in {".css", ".scss", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".glsl", ".vert", ".frag", ".wgsl", ".html", ".svg"}:
        text = BLOCK_COMMENT_RE.sub(_blank_keep_newlines, text)
    if ext == ".html":
        text = _strip_html_script_slash_comments(text)
    if ext in {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".glsl", ".vert", ".frag", ".wgsl"}:
        text = LINE_COMMENT_SLASH_RE.sub(_blank_keep_newlines, text)
    if ext == ".sh":
        text = LINE_COMMENT_HASH_RE.sub(_blank_keep_newlines, text)
    return text


def iter_files(targets: list[str]) -> list[pathlib.Path]:
    found: list[pathlib.Path] = []
    for raw in targets:
        p = pathlib.Path(raw)
        if p.is_file():
            if p.suffix.lower() in EXTENSIONS:
                found.append(p)
        elif p.is_dir():
            for child in p.rglob("*"):
                if not child.is_file():
                    continue
                if any(part in SKIP_DIRS for part in child.parts):
                    continue
                if child.suffix.lower() in EXTENSIONS:
                    found.append(child)
    return sorted(set(found))


def _is_ignored(raw_lines: list[str], line_no: int) -> bool:
    return 1 <= line_no <= len(raw_lines) and "audit-ignore" in raw_lines[line_no - 1]


def audit_file(path: pathlib.Path) -> list[tuple[str, str, int, str]]:
    findings: list[tuple[str, str, int, str]] = []
    try:
        raw_text = path.read_text(encoding="utf-8", errors="ignore")
    except OSError:
        return findings

    ext = path.suffix.lower()
    raw_lines = raw_text.splitlines()
    cleaned = strip_comments(raw_text, ext)
    lines = cleaned.splitlines()

    for rule in RULES:
        if ext not in rule.exts:
            continue
        for idx, line in enumerate(lines, start=1):
            if _is_ignored(raw_lines, idx):
                continue
            if rule.pattern.search(line):
                findings.append((rule.severity, rule.code, idx, rule.message))

    # Chromium SVG/CSS @keyframes var(--token) silent linear fallback check
    if ext in {".css", ".scss", ".html", ".svg"}:
        for block in KEYFRAME_VAR_RE.finditer(cleaned):
            for m in TIMING_VAR_RE.finditer(block.group(0)):
                abs_pos = block.start() + m.start()
                line_no = cleaned.count("\n", 0, abs_pos) + 1
                if _is_ignored(raw_lines, line_no):
                    continue
                findings.append((
                    "ERROR",
                    "CHROMIUM_KEYFRAME_VAR",
                    line_no,
                    "animation-timing-function: var(--token) inside @keyframes drops to linear in Chromium; use literal cubic-bezier(...).",
                ))

    # WebGPU Points render at 1px — prefer instanced Sprite + PointsNodeMaterial
    if ext in {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".html"}:
        has_webgpu = bool(re.search(r"WebGPURenderer|three/webgpu", cleaned))
        pts_match = re.search(r"\b(?:THREE\.)?Points\s*\(", cleaned)
        if has_webgpu and pts_match:
            line_no = cleaned.count("\n", 0, pts_match.start()) + 1
            if not _is_ignored(raw_lines, line_no):
                findings.append((
                    "WARN",
                    "WEBGPU_POINTS_1PX",
                    line_no,
                    "THREE.Points renders at 1px on WebGPU. Use instanced Sprite + PointsNodeMaterial instead.",
                ))

    # Blender particle emitter visibility check
    if ext == ".py":
        ps_match = re.search(r"PARTICLE_SYSTEM", cleaned)
        hides_emitter = bool(re.search(r"show_instancer_for_render\s*=\s*False", cleaned))
        if ps_match and not hides_emitter:
            line_no = cleaned.count("\n", 0, ps_match.start()) + 1
            if not _is_ignored(raw_lines, line_no):
                findings.append((
                    "WARN",
                    "BLENDER_EMITTER_VISIBLE",
                    line_no,
                    "PARTICLE_SYSTEM detected without show_instancer_for_render = False (emitter may appear in renders).",
                ))

    # Remotion/FFmpeg per-segment AAC mixing check
    if ext in {".js", ".ts", ".mjs", ".cjs", ".py", ".sh"}:
        for idx, line in enumerate(lines, start=1):
            if _is_ignored(raw_lines, idx):
                continue
            if re.search(r"-c:a\s+aac", line) and re.search(r"seg(?:ment)?\d*|shot\d*|remotion", line, re.I):
                findings.append((
                    "WARN",
                    "REMOTION_SEGMENT_AAC",
                    idx,
                    "Avoid mixing per-segment AAC encodes across shots; concat lossless/WAV first, then run 2-pass linear loudnorm at 48kHz.",
                ))

    # Advisory reduced-motion check across CSS, HTML, TSX/JSX, and plain JS/TS/MJS
    if ext in {".css", ".html", ".tsx", ".jsx", ".js", ".ts", ".mjs", ".cjs"}:
        uses_motion = bool(re.search(r"@keyframes|\brequestAnimationFrame\s*\(|\buseGSAP\s*\(|\bScrollTrigger\b", cleaned))
        has_prm = "prefers-reduced-motion" in cleaned
        if uses_motion and not has_prm:
            findings.append((
                "WARN",
                "MISSING_REDUCED_MOTION",
                1,
                "Motion detected without prefers-reduced-motion check in this file (verify it exists globally).",
            ))

    return findings


def main(argv: list[str]) -> int:
    if len(argv) < 2:
        print("Usage: python3 scripts/audit_motion.py <file-or-dir> [...]", file=sys.stderr)
        return 2

    files = iter_files(argv[1:])
    if not files:
        print("No matching source files found.")
        return 0

    errors = 0
    warns = 0
    for f in files:
        for sev, code, line_no, msg in audit_file(f):
            print(f"{sev:5s} {code:24s} {f}:{line_no} — {msg}")
            if sev == "ERROR":
                errors += 1
            else:
                warns += 1

    print(f"\nScanned {len(files)} file(s): {errors} error(s), {warns} warning(s).")
    return 1 if errors > 0 else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
