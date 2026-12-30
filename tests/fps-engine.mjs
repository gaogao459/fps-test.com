import assert from 'node:assert/strict';
import { FpsEngine } from '../src/lib/fps-engine.ts';

let tick, visibility, result;
globalThis.document = {
  hidden: false,
  addEventListener(_, fn) { visibility = fn; },
  removeEventListener() {},
};
globalThis.requestAnimationFrame = fn => { tick = fn; return 1; };
const engine = new FpsEngine(snapshot => { result = snapshot; }, 200);
let time = 1;
function frames(count, hz) {
  for (let i = 0; i < count; i++) tick(time += 1000 / hz);
}
engine.start();
engine.reset(true);
tick(time);
frames(300, 60);
document.hidden = true;
visibility();
time += 26000;
document.hidden = false;
visibility();
tick(time);
assert.equal(Math.round(result.elapsedSec), 5);
assert.equal(result.totalFrames, 300);
assert.equal(result.estimatedHz, 60);
engine.reset(true);
tick(time);
frames(240, 120);
assert.equal(result.estimatedHz, 0);
frames(6720, 240);
frames(1, 240);
assert.equal(Math.round(result.avgFps), 232);
assert.equal(Math.round(result.onePercentLow), 120);
assert.equal(result.estimatedHz, 240);
tick(time += 500);
assert.equal(result.stutterCount, 1);
assert.equal(result.estimatedHz, 0);
const elapsed = result.elapsedSec;
tick(time += 6000);
assert.equal(result.elapsedSec, elapsed);
console.log('Timing, visibility, high-refresh statistics and stalls passed');
