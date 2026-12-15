// Sanity checks for the level data, runnable with plain Node:
//   node tests/levels.test.mjs
// Every difference must sit on the 600 by 450 stage with a fair click radius,
// ids must be unique per level, and the campaign must get harder.

import { LEVELS } from '../game/src/scenes.js';

let failures = 0;
const check = (ok, message) => {
  if (!ok) { failures++; console.error('FAIL: ' + message); }
};

check(LEVELS.length === 5, 'campaign has five postcards');
let previousCount = 0;
for (const lv of LEVELS) {
  check(lv.diffs.length >= 7 && lv.diffs.length <= 12,
    lv.id + ' has 7 to 12 differences, got ' + lv.diffs.length);
  check(lv.diffs.length > previousCount, lv.id + ' is harder than the previous postcard');
  previousCount = lv.diffs.length;
  const ids = new Set();
  for (const d of lv.diffs) {
    check(!ids.has(d.id), lv.id + ' diff id unique: ' + d.id);
    ids.add(d.id);
    check(d.x >= 20 && d.x <= 580 && d.y >= 20 && d.y <= 430,
      lv.id + '/' + d.id + ' sits on stage at ' + d.x + ',' + d.y);
    check(d.r >= 34 && d.r <= 48, lv.id + '/' + d.id + ' click radius fair: ' + d.r);
    check(typeof d.label === 'string' && d.label.length > 3, lv.id + '/' + d.id + ' has a label');
  }
  // No two differences may share a click target.
  for (let i = 0; i < lv.diffs.length; i++) {
    for (let j = i + 1; j < lv.diffs.length; j++) {
      const a = lv.diffs[i], b = lv.diffs[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      check(dist > Math.min(a.r, b.r),
        lv.id + ': ' + a.id + ' and ' + b.id + ' targets overlap (' + Math.round(dist) + 'px apart)');
    }
  }
  check(lv.time >= 120 && lv.hints >= 3, lv.id + ' time and hints are generous');
  check(typeof lv.paint === 'function', lv.id + ' has a painter');
}

const total = LEVELS.reduce((sum, lv) => sum + lv.diffs.length, 0);
if (failures) {
  console.error(failures + ' check(s) failed');
  process.exit(1);
}
console.log('levels ok: 5 postcards, ' + total + ' differences, counts ' +
  LEVELS.map((lv) => lv.diffs.length).join(', '));
