import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Copy, Check, XCircle } from 'lucide-react';
import { AUDIT_SAMPLES, auditCode } from '../lib/auditMotion';
import { REPO_ASSETS } from '../lib/docs';

const REPO_AUDIT_TARGETS = [
  { id: 'repo-easing', label: 'easing.ts (repo)', filename: 'easing.ts', code: REPO_ASSETS.easingTs },
  { id: 'repo-tokens', label: 'motion-tokens.css (repo)', filename: 'motion-tokens.css', code: REPO_ASSETS.motionTokensCss },
  { id: 'repo-loudnorm', label: 'loudnorm_2pass.sh (repo)', filename: 'loudnorm_2pass.sh', code: REPO_ASSETS.loudnormSh },
];

export function AuditorPanel() {
  const [filename, setFilename] = useState<string>(AUDIT_SAMPLES[0].filename);
  const [code, setCode] = useState<string>(AUDIT_SAMPLES[0].code);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => auditCode(filename, code), [filename, code]);

  const loadSample = (sampleFilename: string, sampleCode: string) => {
    setFilename(sampleFilename);
    setCode(sampleCode);
  };

  const copyReport = async () => {
    const lines = result.findings.map(
      (f) => `${f.severity.padEnd(5)} ${f.code.padEnd(24)} ${result.filename}:${f.line} — ${f.message}`,
    );
    lines.push(`\nScanned 1 file(s): ${result.errorCount} error(s), ${result.warnCount} warning(s).`);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked in iframe
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#252933] pb-6">
        <p className="text-xs font-medium tracking-wide text-[#98a0b0] uppercase">
          scripts/audit_motion.py · G0 Static Gate
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#f4f6fa]">
          Motion Anti-Pattern Auditor
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#98a0b0]">
          Browser port of the repository’s Python static analyzer. Checks Three.js r182–r188 deprecations, WebGPU 1px points, GLSL sine hashes, Blender 5.x APIs, Reanimated 4 worklets, Chromium keyframe variables, per-segment AAC, and reduced-motion safeguards.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-[#98a0b0]">Samples:</span>
        {AUDIT_SAMPLES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => loadSample(sample.filename, sample.code)}
            className="rounded-md border border-[#252933] bg-[#13151a] px-3 py-1.5 text-xs font-medium text-[#d6dae3] transition-colors hover:border-[#343947] hover:bg-[#1a1d24]"
          >
            {sample.label}
          </button>
        ))}
        <span className="mx-1 text-[#343947]" aria-hidden="true">·</span>
        {REPO_AUDIT_TARGETS.map((target) => (
          <button
            key={target.id}
            type="button"
            onClick={() => loadSample(target.filename, target.code)}
            className="rounded-md border border-[#252933] bg-[#0f1116] px-3 py-1.5 text-xs font-medium text-[#3fc1b0] transition-colors hover:border-[#3fc1b0]/50"
          >
            {target.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs text-[#98a0b0]">
              <span>Filename (sets rule extensions):</span>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-44 rounded border border-[#252933] bg-[#13151a] px-2.5 py-1.5 font-mono text-xs text-[#eceef2] focus:border-[#e8b84b] focus:outline-none"
                placeholder="scene.ts"
              />
            </label>
            <button
              type="button"
              onClick={() => setCode('')}
              className="text-xs text-[#98a0b0] hover:text-[#eceef2]"
            >
              Clear
            </button>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            rows={16}
            className="w-full rounded-lg border border-[#252933] bg-[#0f1116] p-4 font-mono text-xs leading-relaxed text-[#eceef2] focus:border-[#e8b84b] focus:outline-none"
            placeholder="Paste JS/TS/CSS/HTML/SVG/GLSL/Python/Shell code here..."
            aria-label="Source code to audit"
          />
        </div>

        <div className="flex flex-col rounded-lg border border-[#252933] bg-[#13151a] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#252933] px-4 py-3.5">
            <div className="flex items-center gap-2">
              {result.errorCount > 0 ? (
                <XCircle className="h-4 w-4 text-[#f06d6d]" aria-hidden="true" />
              ) : result.warnCount > 0 ? (
                <AlertTriangle className="h-4 w-4 text-[#e8b84b]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-[#3fc1b0]" aria-hidden="true" />
              )}
              <span className="font-mono text-xs font-medium text-[#f4f6fa] tabular-nums">
                {result.errorCount} error(s) · {result.warnCount} warning(s)
              </span>
            </div>
            <button
              type="button"
              onClick={copyReport}
              className="inline-flex items-center gap-1 text-xs text-[#e8b84b] hover:underline"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy report'}
            </button>
          </div>

          <div className="flex-1 divide-y divide-[#1f232c] overflow-y-auto p-2" role="log" aria-live="polite">
            {result.findings.length === 0 ? (
              <div className="flex h-full min-h-[200px] flex-col items-center justify-center px-6 text-center">
                <CheckCircle2 className="h-8 w-8 text-[#3fc1b0]" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-[#f4f6fa]">Clean scan</p>
                <p className="mt-1 text-xs text-[#98a0b0]">
                  Zero errors or warnings matched for <span className="font-mono text-[#d6dae3]">{result.filename}</span>.
                </p>
              </div>
            ) : (
              result.findings.map((finding, idx) => (
                <div key={`${finding.code}-${finding.line}-${idx}`} className="p-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-mono font-semibold ${
                        finding.severity === 'ERROR' ? 'text-[#f06d6d]' : 'text-[#e8b84b]'
                      }`}
                    >
                      {finding.severity} {finding.code}
                    </span>
                    <span className="font-mono tabular-nums text-[#98a0b0]">
                      line {finding.line}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#d6dae3]">{finding.message}</p>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-[#252933] bg-[#0f1116] px-4 py-2.5 font-mono text-[11px] text-[#98a0b0]">
            CLI: python3 scripts/audit_motion.py ./src
          </div>
        </div>
      </div>
    </div>
  );
}
