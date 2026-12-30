import { useState } from 'preact/hooks';

const PRESETS = [24, 30, 60, 90, 120, 144, 165, 240, 360, 480];

export default function FpsToMsCalculator() {
  const [fpsInput, setFpsInput] = useState('60');
  const [msInput, setMsInput] = useState('16.67');

  function handleFpsChange(val: string) {
    setFpsInput(val);
    const num = parseFloat(val);
    if (Number.isFinite(num) && num > 0) {
      setMsInput((1000 / num).toFixed(2));
    } else {
      setMsInput('');
    }
  }

  function handleMsChange(val: string) {
    setMsInput(val);
    const num = parseFloat(val);
    if (Number.isFinite(num) && num > 0) {
      setFpsInput((1000 / num).toFixed(2));
    } else {
      setFpsInput('');
    }
  }

  return (
    <div class="rounded-2xl border border-gray-800 bg-[#111827] p-5 shadow-2xl sm:p-8">
      <div class="grid gap-5 sm:grid-cols-2">
        <div>
          <label for="fps-input" class="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Frames Per Second (FPS)
          </label>
          <input
            id="fps-input"
            type="number"
            min="0.1"
            step="any"
            value={fpsInput}
            onInput={(e) => handleFpsChange((e.target as HTMLInputElement).value)}
            class="mt-2 w-full rounded-xl border border-gray-700 bg-[#090D14] px-4 py-3.5 font-mono text-2xl font-bold text-white focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div>
          <label for="ms-input" class="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Frame Time (Milliseconds)
          </label>
          <input
            id="ms-input"
            type="number"
            min="0.01"
            step="any"
            value={msInput}
            onInput={(e) => handleMsChange((e.target as HTMLInputElement).value)}
            class="mt-2 w-full rounded-xl border border-gray-700 bg-[#090D14] px-4 py-3.5 font-mono text-2xl font-bold text-cyan-300 focus:border-cyan-400 focus:outline-none"
          />
        </div>
      </div>

      <div class="mt-5">
        <div class="mb-2 text-xs text-slate-400">Quick Presets</div>
        <div class="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleFpsChange(String(p))}
              class="cursor-pointer rounded-lg border border-gray-800 bg-[#090D14] px-3 py-1.5 font-mono text-xs font-semibold text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
            >
              {p} FPS
            </button>
          ))}
        </div>
      </div>

      <div class="mt-6 rounded-xl border border-gray-800 bg-[#090D14] p-4 text-xs text-slate-400">
        Formula: <code class="font-mono text-cyan-300">Frame Time (ms) = 1000 ÷ FPS</code> ·{' '}
        <code class="font-mono text-cyan-300">FPS = 1000 ÷ Frame Time (ms)</code>
      </div>
    </div>
  );
}
