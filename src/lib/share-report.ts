import type { FpsSnapshot } from './fps-engine';
import type { EnvironmentInfo } from './env-diagnostics';

export function buildTextReport(
  snapshot: FpsSnapshot,
  env: EnvironmentInfo,
  testLabel = 'FPS Test'
): string {
  const lines = [
    `[${testLabel} Result — fps-test.com]`,
    `Average FPS:   ${snapshot.avgFps.toFixed(1)} FPS`,
    `Estimated Hz:  ${snapshot.estimatedHz ? snapshot.estimatedHz + ' Hz' : 'unavailable'}`,
    `1% Low FPS:    ${snapshot.onePercentLow.toFixed(1)} FPS`,
    `Frame Time:    ${snapshot.frameTimeMs.toFixed(2)} ms (Jitter: ±${snapshot.jitterMs.toFixed(2)} ms)`,
    `Stutters:      ${snapshot.stutterCount} (${snapshot.totalFrames} frames sampled)`,
    `Environment:   ${env.browser} on ${env.os} (${env.screenRes})`,
    `Tested at:     https://fps-test.com/`,
  ];
  return lines.join('\n');
}
