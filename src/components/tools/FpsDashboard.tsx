import { useEffect, useRef, useState } from 'preact/hooks';
import { FpsEngine, type FpsSnapshot } from '../../lib/fps-engine';
import {
  detectEnvironment,
  evaluateDiagnostics,
  type DiagnosticAlert,
  type EnvironmentInfo,
} from '../../lib/env-diagnostics';
import { buildTextReport } from '../../lib/share-report';

const INITIAL_SNAPSHOT: FpsSnapshot = {
  liveFps: 0,
  avgFps: 0,
  onePercentLow: 0,
  frameTimeMs: 0,
  jitterMs: 0,
  estimatedHz: 0,
  stutterCount: 0,
  totalFrames: 0,
  elapsedSec: 0,
  status: 'measuring',
  history: [],
  deltaHistogram: [],
};

export default function FpsDashboard() {
  const [snap, setSnap] = useState<FpsSnapshot>(INITIAL_SNAPSHOT);
  const [env, setEnv] = useState<EnvironmentInfo>(() => detectEnvironment());
  const [alert, setAlert] = useState<DiagnosticAlert | null>(null);
  const [copied, setCopied] = useState(false);
  const [testMode, setTestMode] = useState<'continuous' | '30s' | 'done'>('continuous');
  const [countdown, setCountdown] = useState(30);

  const engineRef = useRef<FpsEngine | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const testModeRef = useRef(testMode);
  testModeRef.current = testMode;

  useEffect(() => {
    const detected = detectEnvironment();
    setEnv(detected);

    const engine = new FpsEngine((next) => {
      setSnap(next);
      setAlert(evaluateDiagnostics(next, detected));
      drawGraph(canvasRef.current, next.history, next.estimatedHz || 60);

      if (testModeRef.current === '30s') {
        const remaining = Math.max(0, Math.ceil(30 - next.elapsedSec));
        setCountdown(remaining);
        if (next.elapsedSec >= 30) {
          engine.stop();
          setTestMode('done');
        }
      }
    }, 200);

    engineRef.current = engine;
    engine.start();

    return () => {
      engine.stop();
    };
  }, []);

  useEffect(() => {
    if (testMode !== '30s') return;
    document.documentElement.dataset.fpsTesting = 'true';
    document.dispatchEvent(new Event('fps-testing'));
    return () => {
      delete document.documentElement.dataset.fpsTesting;
      document.dispatchEvent(new Event('fps-testing'));
    };
  }, [testMode]);

  function handleReset() {
    setTestMode('continuous');
    setCountdown(30);
    engineRef.current?.stop();
    engineRef.current?.reset();
    engineRef.current?.start();
  }

  function handleStart30s() {
    setTestMode('30s');
    setCountdown(30);
    engineRef.current?.stop();
    engineRef.current?.reset(true);
    engineRef.current?.start();
  }

  async function handleCopyReport() {
    const text = buildTextReport(snap, env, testMode === 'done' ? '30s Stability Test' : 'FPS Test');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
      window.prompt('Copy your FPS test report:', text);
    }
  }

  function handleFullscreen() {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  }

  const statusBadge =
    testMode === 'done'
      ? { label: '30s Test Complete', cls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' }
      : snap.status === 'stable'
        ? { label: 'Stable Frame Pacing', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' }
        : snap.status === 'fluctuating'
          ? { label: 'Fluctuating', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' }
          : snap.status === 'paused'
            ? { label: 'Paused (Tab Hidden)', cls: 'bg-slate-700/60 text-slate-300 border-slate-600' }
            : { label: 'Measuring...', cls: 'bg-slate-800 text-slate-300 border-slate-700' };

  return (
    <div
      ref={containerRef}
      class="rounded-2xl border border-gray-800 bg-[#111827] p-5 shadow-2xl sm:p-8"
    >
      {/* Top Status Row */}
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${statusBadge.cls}`}>
          <span class="h-2 w-2 rounded-full bg-current" />
          {statusBadge.label}
          {testMode === '30s' && <span class="font-mono">({countdown}s left)</span>}
        </div>
        <div class="text-xs text-slate-400">
          {env.browser} · {env.os} · {env.screenRes}
        </div>
      </div>

      {/* Hero FPS Readout */}
      <div class="my-6 text-center">
        <div class="font-mono text-6xl font-extrabold tracking-tight text-white tabular-nums sm:text-7xl">
          {snap.liveFps > 0 ? snap.liveFps.toFixed(1) : '--.-'}
        </div>
        <div class="mt-1 text-sm font-semibold uppercase tracking-widest text-cyan-400">
          Frames Per Second (FPS)
        </div>
      </div>

      {/* Secondary Metrics Grid */}
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="rounded-xl border border-gray-800/90 bg-[#090D14] p-3.5 text-center">
          <div class="text-xs text-slate-400">Browser Hz (est.)</div>
          <div class="mt-1 font-mono text-xl font-bold text-white tabular-nums">
            {snap.estimatedHz > 0 ? `${snap.estimatedHz} Hz` : snap.status === 'fluctuating' ? 'Uncertain' : '--'}
          </div>
        </div>
        <div class="rounded-xl border border-gray-800/90 bg-[#090D14] p-3.5 text-center">
          <div class="text-xs text-slate-400">Frame Time</div>
          <div class="mt-1 font-mono text-xl font-bold text-white tabular-nums">
            {snap.frameTimeMs > 0 ? `${snap.frameTimeMs.toFixed(2)} ms` : '--'}
          </div>
        </div>
        <div class="rounded-xl border border-gray-800/90 bg-[#090D14] p-3.5 text-center">
          <div class="text-xs text-slate-400">1% Low FPS</div>
          <div class="mt-1 font-mono text-xl font-bold text-cyan-300 tabular-nums">
            {snap.onePercentLow > 0 ? snap.onePercentLow.toFixed(1) : '--'}
          </div>
        </div>
        <div class="rounded-xl border border-gray-800/90 bg-[#090D14] p-3.5 text-center">
          <div class="text-xs text-slate-400">Jitter / Stutters</div>
          <div class="mt-1 font-mono text-xl font-bold text-white tabular-nums">
            {snap.totalFrames > 10 ? `±${snap.jitterMs.toFixed(1)}ms` : '--'}
            <span class="ml-1.5 text-xs font-normal text-slate-400">({snap.stutterCount})</span>
          </div>
        </div>
      </div>

      {/* Live Graph */}
      <div class="mt-5 rounded-xl border border-gray-800/90 bg-[#090D14] p-3">
        <div class="mb-2 flex items-center justify-between text-xs text-slate-400">
          <span>Live FPS Stability Graph</span>
          <span class="font-mono tabular-nums">
            Avg: {snap.avgFps > 0 ? `${snap.avgFps.toFixed(1)} FPS` : '--'} · Frames: {snap.totalFrames}
          </span>
        </div>
        <canvas
          ref={canvasRef}
          width={800}
          height={130}
          class="h-[110px] w-full touch-pan-y rounded-lg sm:h-[130px]"
          aria-label="Real-time FPS line graph"
        />
      </div>

      {/* Action Buttons */}
      <div class="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleStart30s}
          class="cursor-pointer rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          {testMode === '30s' ? `Testing (${countdown}s)...` : 'Run 30s Stability Test'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          class="cursor-pointer rounded-xl border border-gray-700 bg-gray-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-gray-700"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={handleCopyReport}
          class="cursor-pointer rounded-xl border border-gray-700 bg-gray-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
        >
          {copied ? '✓ Report Copied' : 'Copy Diagnostic Report'}
        </button>
        <button
          type="button"
          onClick={handleFullscreen}
          class="cursor-pointer rounded-xl border border-gray-700 bg-gray-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-gray-700"
        >
          Fullscreen
        </button>
      </div>

      {/* Smart Diagnostic Alert */}
      {alert && (
        <div
          class={`mt-5 rounded-xl border p-4 text-sm ${
            alert.severity === 'warn'
              ? 'border-amber-500/35 bg-amber-500/10 text-amber-100'
              : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-100'
          }`}
        >
          <div class="font-semibold">{alert.title}</div>
          <p class="mt-1 text-xs leading-relaxed opacity-90">{alert.message}</p>
          {alert.linkHref && (
            <a
              href={alert.linkHref}
              class="mt-2 inline-block text-xs font-semibold text-cyan-300 underline underline-offset-4 hover:text-cyan-200"
            >
              {alert.linkLabel}
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function drawGraph(canvas: HTMLCanvasElement | null, history: number[], targetHz: number) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Subtle horizontal grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    const y = (h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  if (history.length < 2) return;

  const maxVal = Math.max(targetHz * 1.15, ...history, 65);
  const stepX = w / (history.length - 1);

  // Area gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(34, 211, 238, 0.28)');
  grad.addColorStop(1, 'rgba(34, 211, 238, 0.0)');

  ctx.beginPath();
  history.forEach((val, i) => {
    const x = i * stepX;
    const y = h - Math.min(1, Math.max(0, val / maxVal)) * (h - 14) - 7;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
}
