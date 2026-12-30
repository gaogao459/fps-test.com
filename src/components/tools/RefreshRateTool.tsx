import { useEffect, useRef, useState } from 'preact/hooks';
import { FpsEngine, type FpsSnapshot } from '../../lib/fps-engine';
import {
  detectEnvironment,
  evaluateDiagnostics,
  type DiagnosticAlert,
  type EnvironmentInfo,
} from '../../lib/env-diagnostics';
import { buildTextReport } from '../../lib/share-report';

const COMMON_TIERS = [60, 75, 90, 120, 144, 165, 240, 360];

export default function RefreshRateTool() {
  const [snap, setSnap] = useState<FpsSnapshot | null>(null);
  const [env, setEnv] = useState<EnvironmentInfo>(() => detectEnvironment());
  const [alert, setAlert] = useState<DiagnosticAlert | null>(null);
  const [copied, setCopied] = useState(false);
  const engineRef = useRef<FpsEngine | null>(null);

  useEffect(() => {
    const detected = detectEnvironment();
    setEnv(detected);
    const engine = new FpsEngine((next) => {
      setSnap(next);
      setAlert(evaluateDiagnostics(next, detected));
    }, 200);
    engineRef.current = engine;
    engine.start();
    return () => engine.stop();
  }, []);

  async function handleCopy() {
    if (!snap) return;
    const text = buildTextReport(snap, env, 'Refresh Rate Test');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy report:', text);
    }
  }

  return (
    <div class="rounded-2xl border border-gray-800 bg-[#111827] p-5 shadow-2xl sm:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>Status: {snap?.status === 'stable' ? 'Stable browser estimate' : snap?.status === 'paused' ? 'Paused' : snap?.status === 'fluctuating' ? 'Unreliable cadence · close other apps and retry' : 'Sampling for at least 3 seconds...'}</span>
        <span>{env.browser} · {env.os} · {env.screenRes}</span>
      </div>

      <div class="my-6 text-center">
        <div class="font-mono text-6xl font-extrabold text-white tabular-nums sm:text-7xl">
          {snap && snap.estimatedHz > 0 ? `${snap.estimatedHz}` : '--'}
          <span class="ml-2 text-3xl text-cyan-400 sm:text-4xl">Hz</span>
        </div>
        <div class="mt-2 font-mono text-sm text-slate-400 tabular-nums">
          Browser cadence: {snap && snap.liveFps > 0 ? `${snap.liveFps.toFixed(2)} FPS` : '--'} · Interval:{' '}
          {snap && snap.frameTimeMs > 0 ? `${snap.frameTimeMs.toFixed(2)} ms` : '--'}
        </div>
      </div>

      {/* Refresh Rate Tier Bar */}
      <div class="mt-6">
        <div class="mb-2 text-xs font-medium text-slate-400">Common Monitor Refresh Rate Tiers</div>
        <div class="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {COMMON_TIERS.map((tier) => {
            const active = snap?.estimatedHz === tier;
            return (
              <div
                key={tier}
                class={`rounded-lg border px-2 py-2 text-center font-mono text-xs font-semibold ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-gray-800 bg-[#090D14] text-slate-500'
                }`}
              >
                {tier}Hz
              </div>
            );
          })}
        </div>
      </div>

      <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => engineRef.current?.reset()}
          class="cursor-pointer rounded-xl border border-gray-700 bg-gray-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-gray-700"
        >
          Re-measure
        </button>
        <button
          type="button"
          onClick={handleCopy}
          class="cursor-pointer rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
        >
          {copied ? '✓ Report Copied' : 'Copy Hz Report'}
        </button>
      </div>

      {alert && (
        <div class="mt-5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-100">
          <div class="font-semibold">{alert.title}</div>
          <p class="mt-1 text-xs opacity-90">{alert.message}</p>
          {alert.linkHref && (
            <a href={alert.linkHref} class="mt-2 inline-block text-xs font-semibold text-cyan-300 underline">
              {alert.linkLabel}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
