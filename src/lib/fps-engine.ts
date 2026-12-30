export interface FpsSnapshot {
  liveFps: number;
  avgFps: number;
  onePercentLow: number;
  frameTimeMs: number;
  jitterMs: number;
  estimatedHz: number;
  stutterCount: number;
  totalFrames: number;
  elapsedSec: number;
  status: 'measuring' | 'stable' | 'fluctuating' | 'paused';
  history: number[];
  deltaHistogram: number[];
}

const STANDARD_HZ = [30, 50, 60, 75, 90, 100, 120, 144, 165, 180, 200, 240, 280, 300, 360, 480];

function snapToStandardHz(rawHz: number): number {
  if (!Number.isFinite(rawHz) || rawHz <= 0) return 0;
  for (const std of STANDARD_HZ) {
    if (Math.abs(rawHz - std) / std <= 0.035) {
      return std;
    }
  }
  return Math.round(rawHz);
}

export class FpsEngine {
  private rafId: number | null = null;
  private running = false;
  private paused = false;
  private lastTimestamp = 0;
  private lastEmitTime = 0;
  private activeMs = 0;
  private timed = false;

  // Rolling window of recent frame deltas (ms)
  private recentDeltas: number[] = [];
  // All valid deltas for session stats (continuous mode capped at 4000 to bound memory)
  private sessionDeltas: number[] = [];
  private history: number[] = [];
  private totalFrames = 0;
  private stutterCount = 0;
  private emitIntervalMs: number;
  private onUpdate: (snapshot: FpsSnapshot) => void;
  private boundVisibilityHandler: () => void;

  constructor(onUpdate: (snapshot: FpsSnapshot) => void, emitIntervalMs = 200) {
    this.onUpdate = onUpdate;
    this.emitIntervalMs = emitIntervalMs;
    this.boundVisibilityHandler = this.handleVisibilityChange.bind(this);
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.paused = document.hidden;
    this.lastTimestamp = 0;
    this.lastEmitTime = 0;
    this.activeMs = 0;
    document.addEventListener('visibilitychange', this.boundVisibilityHandler);
    this.rafId = requestAnimationFrame(this.tick);
  }

  public stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    document.removeEventListener('visibilitychange', this.boundVisibilityHandler);
  }

  public reset(timed = false): void {
    this.timed = timed;
    this.recentDeltas = [];
    this.sessionDeltas = [];
    this.history = [];
    this.totalFrames = 0;
    this.stutterCount = 0;
    this.lastTimestamp = 0;
    this.lastEmitTime = 0;
    this.activeMs = 0;
    this.emitSnapshot();
  }

  private handleVisibilityChange(): void {
    this.paused = document.hidden;
    if (!this.paused) {
      // Reset timestamp so the background gap is not counted as a huge frame delta
      this.lastTimestamp = 0;
    } else {
      this.emitSnapshot();
    }
  }

  private tick = (timestamp: number): void => {
    if (!this.running) return;

    if (!this.paused) {
      if (this.lastTimestamp > 0) {
        const delta = timestamp - this.lastTimestamp;
        // Exclude likely sleep gaps.
        if (delta > 0 && delta < 5000) {
          this.activeMs += delta;
          this.totalFrames++;
          this.recentDeltas.push(delta);
          if (this.recentDeltas.length > 60) {
            this.recentDeltas.shift();
          }

          this.sessionDeltas.push(delta);
          if (!this.timed && this.sessionDeltas.length > 4000) {
            this.sessionDeltas.shift();
          }

          // Detect stutter relative to prior mean
          if (this.recentDeltas.length >= 15) {
            const recentAvg =
              (this.recentDeltas.reduce((a, b) => a + b, 0) - delta) / (this.recentDeltas.length - 1);
            if (delta > recentAvg * 1.6) {
              this.stutterCount++;
            }
          }
        }
      }
      this.lastTimestamp = timestamp;

      if ((this.timed && this.activeMs >= 30000) || this.lastEmitTime === 0 || timestamp - this.lastEmitTime >= this.emitIntervalMs) {
        this.lastEmitTime = timestamp;
        this.emitSnapshot();
      }
    }

    if (this.running) this.rafId = requestAnimationFrame(this.tick);
  };

  private emitSnapshot(): void {
    if (this.paused) {
      this.onUpdate(this.buildSnapshot('paused'));
      return;
    }
    this.onUpdate(this.buildSnapshot());
  }

  private buildSnapshot(forcedStatus?: FpsSnapshot['status']): FpsSnapshot {
    const recentCount = this.recentDeltas.length;
    const sessionCount = this.sessionDeltas.length;

    if (recentCount === 0 || sessionCount === 0) {
      return {
        liveFps: 0,
        avgFps: 0,
        onePercentLow: 0,
        frameTimeMs: 0,
        jitterMs: 0,
        estimatedHz: 0,
        stutterCount: 0,
        totalFrames: this.totalFrames,
        elapsedSec: this.activeMs / 1000,
        status: forcedStatus ?? 'measuring',
        history: [...this.history],
        deltaHistogram: [],
      };
    }

    const recentMean = this.recentDeltas.reduce((a, b) => a + b, 0) / recentCount;
    const liveFps = 1000 / recentMean;

    const sessionMean = this.sessionDeltas.reduce((a, b) => a + b, 0) / sessionCount;
    const avgFps = 1000 / sessionMean;

    // Sort a copy for median & 1% low
    const sorted = [...this.sessionDeltas].sort((a, b) => a - b);
    const recent = [...this.recentDeltas].sort((a,b)=>a-b);
    const medianDelta = recent[Math.floor(recent.length / 2)];
    const estimatedHz = snapToStandardHz(1000 / medianDelta);

    // 1% low = slowest 1% of frames (highest deltas)
    const slowCount = Math.max(1, Math.ceil(sorted.length * 0.01));
    const slowestSlice = sorted.slice(sorted.length - slowCount);
    const slowMean = slowestSlice.reduce((a, b) => a + b, 0) / slowestSlice.length;
    const onePercentLow = 1000 / slowMean;

    // Standard deviation (jitter) on recent deltas
    const variance =
      this.recentDeltas.reduce((acc, d) => acc + (d - recentMean) ** 2, 0) / recentCount;
    const jitterMs = Math.sqrt(variance);

    if (!forcedStatus) {
      this.history.push(Number(liveFps.toFixed(1)));
      if (this.history.length > 90) {
        this.history.shift();
      }
    }

    let status: FpsSnapshot['status'] = forcedStatus ?? 'measuring';
    if (!forcedStatus) {
      if (this.activeMs < 3000 || this.totalFrames < 30) {
        status = 'measuring';
      } else if (estimatedHz >= 24 && jitterMs <= medianDelta * 0.15 && Math.abs(liveFps / estimatedHz - 1) < 0.08) {
        status = 'stable';
      } else {
        status = 'fluctuating';
      }
    }

    return {
      liveFps,
      avgFps,
      onePercentLow,
      frameTimeMs: recentMean,
      jitterMs,
      estimatedHz: status === 'stable' ? estimatedHz : 0,
      stutterCount: this.stutterCount,
      totalFrames: this.totalFrames,
      elapsedSec: this.activeMs / 1000,
      status,
      history: [...this.history],
      deltaHistogram: sorted.slice(-120),
    };
  }
}
