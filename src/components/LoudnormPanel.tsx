import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { REPO_ASSETS } from '../lib/docs';

export function LoudnormPanel() {
  const [inputFile, setInputFile] = useState('input.mp4');
  const [outputFile, setOutputFile] = useState('output_normalized.mp4');
  const [targetI, setTargetI] = useState('-16');
  const [targetTP, setTargetTP] = useState('-1.5');
  const [targetLRA, setTargetLRA] = useState('11');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const command = `bash scripts/loudnorm_2pass.sh "${inputFile || 'input.mp4'}" "${outputFile || 'output.mp4'}" ${targetI} ${targetTP} ${targetLRA}`;
  const verifyCommand = `ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate -of default=nw=1:nk=1 "${outputFile || 'output.mp4'}"`;

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      // Clipboard blocked in iframe
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#252933] pb-6">
        <p className="text-xs font-medium tracking-wide text-[#98a0b0] uppercase">
          scripts/loudnorm_2pass.sh · G5 Audio Verification
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#f4f6fa]">
          2-Pass Linear Loudness Helper
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#98a0b0]">
          Generates the exact CLI command for broadcast-ready EBU R128 2-pass linear normalization at 48 kHz. Running FFmpeg requires a local shell environment with <span className="font-mono text-[#d6dae3]">ffmpeg</span>, <span className="font-mono text-[#d6dae3]">ffprobe</span>, and <span className="font-mono text-[#d6dae3]">python3</span>.
        </p>
      </div>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-lg border border-[#252933] bg-[#13151a] p-5 lg:col-span-5">
          <h3 className="font-display text-base font-semibold text-[#f4f6fa]">Export Parameters</h3>

          <label className="block space-y-1.5">
            <span className="text-xs text-[#98a0b0]">Input media path</span>
            <input
              type="text"
              value={inputFile}
              onChange={(e) => setInputFile(e.target.value)}
              className="w-full rounded border border-[#252933] bg-[#0c0d10] px-3 py-2 font-mono text-xs text-[#eceef2] focus:border-[#e8b84b] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs text-[#98a0b0]">Output media path</span>
            <input
              type="text"
              value={outputFile}
              onChange={(e) => setOutputFile(e.target.value)}
              className="w-full rounded border border-[#252933] bg-[#0c0d10] px-3 py-2 font-mono text-xs text-[#eceef2] focus:border-[#e8b84b] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-3 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs text-[#98a0b0]">Target I (LUFS)</span>
              <input
                type="text"
                value={targetI}
                onChange={(e) => setTargetI(e.target.value)}
                className="w-full rounded border border-[#252933] bg-[#0c0d10] px-2.5 py-2 font-mono text-xs tabular-nums text-[#eceef2] focus:border-[#e8b84b] focus:outline-none"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-[#98a0b0]">TP (dBTP)</span>
              <input
                type="text"
                value={targetTP}
                onChange={(e) => setTargetTP(e.target.value)}
                className="w-full rounded border border-[#252933] bg-[#0c0d10] px-2.5 py-2 font-mono text-xs tabular-nums text-[#eceef2] focus:border-[#e8b84b] focus:outline-none"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-[#98a0b0]">LRA</span>
              <input
                type="text"
                value={targetLRA}
                onChange={(e) => setTargetLRA(e.target.value)}
                className="w-full rounded border border-[#252933] bg-[#0c0d10] px-2.5 py-2 font-mono text-xs tabular-nums text-[#eceef2] focus:border-[#e8b84b] focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { label: 'Web / Shorts (-16)', i: '-16', tp: '-1.5', lra: '11' },
              { label: 'YouTube (-14)', i: '-14', tp: '-1.0', lra: '11' },
              { label: 'Broadcast (-23)', i: '-23', tp: '-2.0', lra: '7' },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setTargetI(p.i);
                  setTargetTP(p.tp);
                  setTargetLRA(p.lra);
                }}
                className="rounded border border-[#252933] bg-[#0c0d10] px-2.5 py-1.5 text-xs text-[#d6dae3] transition-colors hover:border-[#343947] hover:bg-[#1a1d24]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-lg border border-[#252933] bg-[#13151a] p-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[#98a0b0]">1. Run 2-pass linear normalization</span>
              <button
                type="button"
                onClick={() => copy('cmd', command)}
                className="inline-flex items-center gap-1 text-xs text-[#e8b84b] hover:underline"
              >
                {copiedId === 'cmd' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId === 'cmd' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded border border-[#222630] bg-[#0c0d10] p-3 font-mono text-xs text-[#f5d88e]">
              {command}
            </pre>

            <div className="mt-4 mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[#98a0b0]">2. Verify 48000 Hz sample rate</span>
              <button
                type="button"
                onClick={() => copy('verify', verifyCommand)}
                className="inline-flex items-center gap-1 text-xs text-[#e8b84b] hover:underline"
              >
                {copiedId === 'verify' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId === 'verify' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded border border-[#222630] bg-[#0c0d10] p-3 font-mono text-xs text-[#3fc1b0]">
              {verifyCommand}
            </pre>
          </div>

          <div className="rounded-lg border border-[#252933] bg-[#13151a] p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs text-[#98a0b0]">scripts/loudnorm_2pass.sh</span>
              <button
                type="button"
                onClick={() => copy('script', REPO_ASSETS.loudnormSh)}
                className="inline-flex items-center gap-1 text-xs text-[#e8b84b] hover:underline"
              >
                {copiedId === 'script' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId === 'script' ? 'Copied' : 'Copy script'}
              </button>
            </div>
            <pre className="max-h-72 overflow-auto rounded border border-[#222630] bg-[#0c0d10] p-3 font-mono text-[11px] leading-relaxed text-[#d6dae3]">
              {REPO_ASSETS.loudnormSh}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
