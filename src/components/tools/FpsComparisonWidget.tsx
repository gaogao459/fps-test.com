import { useEffect, useRef, useState } from 'preact/hooks';

interface Props {
  compact?: boolean;
  initialPresets?: number[];
}

const AVAILABLE_FPS = [15, 24, 30, 60, 90, 120, 144, 165, 240, 360];

export default function FpsComparisonWidget({
  compact = false,
  initialPresets = [30, 60, 120, 144],
}: Props) {
  const [lanes, setLanes] = useState<number[]>(initialPresets);
  const [speed, setSpeed] = useState<number>(420); // px/sec
  const [paused, setPaused] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [detectedHz, setDetectedHz] = useState<number>(0);

  const [background, setBackground] = useState('#090D14');
  const [shape, setShape] = useState('Circle');
  const [testing, setTesting] = useState(false);
  useEffect(() => {
    const sync = () => setTesting(document.documentElement.dataset.fpsTesting === 'true');
    sync();
    document.addEventListener('fps-testing', sync);
    return () => document.removeEventListener('fps-testing', sync);
  }, []);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Read URL query presets when not compact (e.g. ?presets=30,60,120)
  useEffect(() => {
    if (compact || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('presets');
    if (raw) {
      const parsed = raw
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n >= 10 && n <= 480)
        .slice(0, 5);
      if (parsed.length >= 2) {
        setLanes(parsed);
      }
    }
  }, [compact]);

  // Strict viewport visibility observer so off-screen animations never burn CPU/FPS
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Animation loop
  useEffect(() => {
    if (!isVisible || paused || testing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let startTime = 0;
    let frameCount = 0;
    let hzSampleStart = 0;

    const rowHeight = 64;
    canvas.height = lanes.length * rowHeight;

    const render = (now: number) => {
      if (startTime === 0) {
        startTime = now;
        hzSampleStart = now;
      }

      // Estimate current screen Hz from rAF cadence
      frameCount++;
      if (now - hzSampleStart >= 1000) {
        const est = Math.round(((frameCount - 1) * 1000) / (now - hzSampleStart));
        setDetectedHz(est);
        frameCount = 1;
        hzSampleStart = now;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);

      const elapsedSec = (now - startTime) / 1000;
      const trackWidth = w - 120;

      lanes.forEach((fps, idx) => {
        const y = idx * rowHeight;
        // Quantize absolute time so fractional intervals never accumulate drift.
        const frame = Math.round(elapsedSec * fps);
        const x = ((frame * speed / fps) % trackWidth) + 96;

        // Divider
        if (idx > 0) {
          ctx.strokeStyle = 'rgba(31, 41, 55, 0.9)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        // Lane label
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${fps} FPS`, 14, y + rowHeight / 2);

        // Track line
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(96, y + rowHeight / 2);
        ctx.lineTo(w - 20, y + rowHeight / 2);
        ctx.stroke();

        // Moving object

        ctx.fillStyle = fps >= 120 ? '#22D3EE' : fps >= 60 ? '#22C55E' : '#F59E0B';
        ctx.beginPath();
        if (shape === "Square") ctx.rect(x - 12, y + 20, 24, 24);
        else if (shape === "Bar") ctx.rect(x - 5, y + 10, 10, 44);
        else ctx.arc(x, y + rowHeight / 2, 12, 0, Math.PI * 2);
        ctx.fill();

        // Inner crisp dot for motion clarity
        ctx.fillStyle = '#090D14';
        ctx.beginPath();
        ctx.arc(x, y + rowHeight / 2, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, paused, lanes, speed, background, shape, testing]);

  function updateLane(index: number, value: number) {
    setLanes((prev) => prev.map((v, i) => (i === index ? value : v)));
  }

  function handleFullscreen() {
    const el = wrapperRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  }

  const maxLane = Math.max(...lanes);
  const exceedsScreen = detectedHz > 0 && maxLane > detectedHz + 5;

  return (
    <div ref={wrapperRef} class="rounded-2xl border border-gray-800 bg-[#111827] p-5 sm:p-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-bold text-white">
            {compact ? 'Visual FPS Comparison' : 'Interactive Frame Rate Comparison'}
          </h2>
          <p class="text-xs text-slate-400">
            {testing ? 'Animation paused during the stability test.' : 'Tracks show target FPS. Visible motion depends on browser cadence.'}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={testing}
            onClick={() => setPaused((p) => !p)}
            class="cursor-pointer rounded-lg border border-gray-700 bg-gray-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-gray-700"
          >
            {testing ? 'Paused' : paused ? 'Resume' : 'Pause'}
          </button>
          {!compact && (
            <button
              type="button"
              onClick={handleFullscreen}
              class="cursor-pointer rounded-lg border border-gray-700 bg-gray-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-gray-700"
            >
              Fullscreen
            </button>
          )}
          {compact && (
            <a
              href="/fps-comparison/"
              class="rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
            >
              Customize Comparison →
            </a>
          )}
        </div>
      </div>

      {!compact && (
        <div class="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-gray-800 bg-[#090D14] p-3 text-xs">
          {lanes.map((fps, idx) => (
            <label key={idx} class="flex items-center gap-1.5 text-slate-300">
              <span>Track {idx + 1}:</span>
              <select
                value={fps}
                onChange={(e) => updateLane(idx, Number((e.target as HTMLSelectElement).value))}
                class="rounded-md border border-gray-700 bg-gray-900 px-2 py-1 font-mono text-white"
              >
                {!AVAILABLE_FPS.includes(fps) && <option value={fps}>{fps} FPS</option>}
                {AVAILABLE_FPS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt} FPS
                  </option>
                ))}
              </select>
            </label>
          ))}

          <label>Background <select class="rounded bg-gray-800 p-2" value={background} onChange={e => setBackground(e.currentTarget.value)}><option value="#090D14">Night</option><option value="#374151">Slate</option><option value="#000000">Black</option></select></label>
          <label>Object <select class="rounded bg-gray-800 p-2" value={shape} onChange={e => setShape(e.currentTarget.value)}><option>Circle</option><option>Square</option><option>Bar</option></select></label>
          <button disabled={lanes.length >= 4} class="disabled:opacity-40" onClick={() => setLanes([...lanes, 60])}>+ Track</button>
          <button disabled={lanes.length <= 2} class="disabled:opacity-40" onClick={() => setLanes(lanes.slice(0,-1))}>− Track</button>
          <label class="ml-auto flex items-center gap-2 text-slate-300">
            <span>Speed:</span>
            <input
              type="range"
              min={180}
              max={900}
              step={60}
              value={speed}
              onInput={(e) => setSpeed(Number((e.target as HTMLInputElement).value))}
              class="accent-cyan-400"
            />
            <span class="font-mono text-slate-400">{speed}px/s</span>
          </label>
        </div>
      )}

      <div class="overflow-hidden rounded-xl border border-gray-800">
        <canvas
          ref={canvasRef}
          width={900}
          height={lanes.length * 64}
          class="block w-full touch-pan-y"
          aria-label="Side by side FPS motion comparison"
        />
      </div>

      {exceedsScreen && (
        <p class="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Note: Your browser currently refreshes around <strong>~{detectedHz} Hz</strong>. Tracks above {detectedHz} FPS cannot display distinct physical frames on this screen.
        </p>
      )}
    </div>
  );
}
