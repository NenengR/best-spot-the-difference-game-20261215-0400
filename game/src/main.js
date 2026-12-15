// Second Look: Postcard Pairs, a spot-the-difference campaign.
// Two procedurally painted postcards sit side by side; the right one carries
// a handful of quiet mutations. Mark them on either panel before time runs
// out, chain finds for combo points, and spend hints wisely: a hint only
// pulses the quadrant that hides a difference, never the exact spot.

import { LEVELS } from './scenes.js';
import { STAGE_W, STAGE_H, makeRng } from './paint.js';
import * as audio from './audio.js';

const $ = (id) => document.getElementById(id);
const els = {
  levelLabel: $('levelLabel'), remain: $('remainCount'), remainWord: $('remainWord'),
  foundLabel: $('foundLabel'), timeValue: $('timeValue'), timeFill: $('timeFill'),
  timeStat: $('timeStat'), scoreValue: $('scoreValue'), comboValue: $('comboValue'),
  comboStat: $('comboStat'), dots: $('dots'), hintBtn: $('hintBtn'), lensBtn: $('lensBtn'),
  pauseBtn: $('pauseBtn'), restartBtn: $('restartBtn'), muteBtn: $('muteBtn'),
  overlay: $('overlay'), sheet: $('sheet'), toast: $('toast'),
  panelLeft: $('panelLeft'), panelRight: $('panelRight'),
};
const canvases = [$('canvasLeft'), $('canvasRight')];
const ctxs = canvases.map((c) => c.getContext('2d'));
const SS = 2; // supersample: scenes paint at 1200 by 900, shown at 600 by 450

const COMBO_WINDOW = 7; // seconds to chain the next find before the combo resets

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const shotSeed = Number(params.get('seed') || 1);

const state = {
  mode: 'title', // title, playing, paused, won, lost, campaign
  levelIndex: 0,
  found: new Set(),
  score: 0,
  scoreAtLevelStart: 0,
  streak: 0,
  lastFindAt: -99,
  timeLeft: 0,
  timeTotal: 1,
  hintsLeft: 0,
  hintCooldownUntil: 0,
  hintPulse: null, // {x, y, w, h, until}
  hover: null, // {x, y, panel}
  reticle: { x: 300, y: 225, visible: false },
  lensToggled: false,
  shiftHeld: false,
  particles: [],
  ripples: [], // wrong-click marks {x, y, born}
  markerBorn: new Map(),
  wrongs: 0,
  hintsUsed: 0,
  clock: 0,
  unlocked: Number(localStorage.getItem('secondlook-unlocked') || 0),
  best: Number(localStorage.getItem('secondlook-best') || 0),
};

let sceneCanvases = [null, null];

function level() { return LEVELS[state.levelIndex]; }

function paintScenes() {
  const lv = level();
  sceneCanvases = [new Set(), new Set(lv.diffs.map((d) => d.id))].map((active) => {
    const c = document.createElement('canvas');
    c.width = STAGE_W * SS;
    c.height = STAGE_H * SS;
    const ctx = c.getContext('2d');
    ctx.setTransform(SS, 0, 0, SS, 0, 0);
    lv.paint(ctx, active);
    return c;
  });
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

let toastTimer = 0;
function toast(text, holdMs) {
  els.toast.textContent = text;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  if (!shot) toastTimer = setTimeout(() => els.toast.classList.remove('show'), holdMs || 1900);
}

function syncHud() {
  const lv = level();
  const total = lv.diffs.length;
  const found = state.found.size;
  els.levelLabel.innerHTML = '<b></b> · ' + lv.place;
  els.levelLabel.querySelector('b').textContent = lv.name;
  els.remain.textContent = String(total - found);
  els.remainWord.textContent = total - found === 1 ? 'remaining' : 'remaining';
  els.foundLabel.textContent = found + ' of ' + total + ' differences found';
  els.timeValue.textContent = fmtTime(state.timeLeft);
  const frac = Math.max(0, Math.min(1, state.timeLeft / state.timeTotal));
  els.timeFill.style.width = (frac * 100).toFixed(1) + '%';
  els.timeFill.className = 'fill' + (frac < 0.16 ? ' danger' : frac < 0.38 ? ' warn' : '');
  els.timeStat.classList.toggle('time-low', state.timeLeft <= 20 && state.mode === 'playing');
  els.scoreValue.textContent = state.score.toLocaleString('en-US');
  els.comboValue.textContent = 'x' + Math.max(1, state.streak);
  els.comboStat.classList.toggle('combo-hot', state.streak >= 3);
  els.hintBtn.textContent = 'Hint (' + state.hintsLeft + ')';
  els.hintBtn.disabled = state.mode !== 'playing' || state.hintsLeft <= 0;
  els.lensBtn.classList.toggle('toggled', state.lensToggled);
  els.pauseBtn.textContent = state.mode === 'paused' ? 'Resume' : 'Pause';
  els.muteBtn.textContent = audio.isMuted() ? 'Sound off' : 'Sound on';
  const dots = els.dots.querySelectorAll('.dot');
  dots.forEach((dot, i) => dot.classList.toggle('found', i < found));
}

function buildDots() {
  els.dots.querySelectorAll('.dot').forEach((d) => d.remove());
  const caption = els.dots.querySelector('.caption');
  for (let i = 0; i < level().diffs.length; i++) {
    const dot = document.createElement('span');
    dot.className = 'dot';
    els.dots.insertBefore(dot, caption);
  }
}

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.found = new Set();
  state.markerBorn = new Map();
  state.particles = [];
  state.ripples = [];
  state.streak = 0;
  state.lastFindAt = -99;
  state.wrongs = 0;
  state.hintsUsed = 0;
  state.hintPulse = null;
  state.hintCooldownUntil = 0;
  state.timeTotal = level().time;
  state.timeLeft = level().time;
  state.hintsLeft = level().hints;
  if (!keepScore) state.score = 0;
  state.scoreAtLevelStart = state.score;
  state.mode = 'playing';
  state.reticle = { x: 300, y: 225, visible: false };
  paintScenes();
  buildDots();
  hideOverlay();
  syncHud();
  toast('Find ' + level().diffs.length + ' differences in ' + level().name, 2400);
}

function showOverlay(html) {
  els.sheet.innerHTML = html;
  els.overlay.classList.add('show');
}
function hideOverlay() { els.overlay.classList.remove('show'); }

function showTitle() {
  state.mode = 'title';
  const picks = LEVELS.map((lv, i) =>
    '<button type="button" data-level="' + i + '"' + (i > state.unlocked ? ' disabled' : '') + '>' +
    (i + 1) + '. ' + lv.name + '</button>').join('');
  showOverlay(
    '<h2>Second <span class="look">Look</span></h2>' +
    '<p>Five postcards, each printed twice. The copy on the right hides a few ' +
    'quiet changes: a missing cat, a swapped colour, one lantern gone dark. ' +
    'Click either postcard to mark a difference before the clock runs out.</p>' +
    '<p>Chain quick finds to grow your combo. A wrong click costs 5 seconds. ' +
    'Hints only pulse the quadrant hiding a change, and the lens (hold Shift) ' +
    'magnifies fine detail.</p>' +
    (state.best > 0 ? '<p class="score-line">Best campaign score: ' + state.best.toLocaleString('en-US') + '</p>' : '') +
    '<div class="row"><button type="button" class="primary" id="startBtn">Start the hunt</button></div>' +
    '<div class="levelpick">' + picks + '</div>',
  );
  $('startBtn').addEventListener('click', () => { audio.uiClick(); startLevel(0, false); });
  els.sheet.querySelectorAll('[data-level]').forEach((btn) => {
    btn.addEventListener('click', () => { audio.uiClick(); startLevel(Number(btn.dataset.level), false); });
  });
  syncHud();
}

function showPause() {
  showOverlay(
    '<h2>Paused</h2><p>The postcards are waiting. ' + (level().diffs.length - state.found.size) +
    ' differences still hide in ' + level().name + '.</p>' +
    '<div class="row"><button type="button" class="primary" id="resumeBtn">Resume</button>' +
    '<button type="button" id="restartBtn2">Restart postcard</button>' +
    '<button type="button" id="titleBtn">Title</button></div>',
  );
  $('resumeBtn').addEventListener('click', togglePause);
  $('restartBtn2').addEventListener('click', () => { state.score = state.scoreAtLevelStart; startLevel(state.levelIndex, true); });
  $('titleBtn').addEventListener('click', showTitle);
}

function togglePause() {
  if (state.mode === 'playing') {
    state.mode = 'paused';
    showPause();
  } else if (state.mode === 'paused') {
    state.mode = 'playing';
    hideOverlay();
  }
  syncHud();
}

function levelWon() {
  const bonus = Math.ceil(state.timeLeft) * 10;
  state.score += bonus;
  const last = state.levelIndex === LEVELS.length - 1;
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.levelIndex + 1));
  localStorage.setItem('secondlook-unlocked', String(state.unlocked));
  if (last && state.score > state.best) {
    state.best = state.score;
    localStorage.setItem('secondlook-best', String(state.best));
  }
  state.mode = last ? 'campaign' : 'won';
  audio.winArpeggio();
  const stats = '<p>Time bonus +' + bonus.toLocaleString('en-US') + ' · Wrong clicks ' + state.wrongs +
    ' · Hints used ' + state.hintsUsed + '</p>' +
    '<p class="score-line">Score ' + state.score.toLocaleString('en-US') + '</p>';
  if (last) {
    showOverlay('<h2>Every postcard solved</h2><p>You caught every quiet change from the harbor ' +
      'to the neon alley. Sharp eyes.</p>' + stats +
      '<div class="row"><button type="button" class="primary" id="againBtn">Play again</button>' +
      '<button type="button" id="titleBtn">Title</button></div>');
    $('againBtn').addEventListener('click', () => startLevel(0, false));
  } else {
    showOverlay('<h2>Postcard solved</h2><p>All ' + level().diffs.length + ' differences found in ' +
      level().name + ' with ' + fmtTime(state.timeLeft) + ' to spare.</p>' + stats +
      '<div class="row"><button type="button" class="primary" id="nextBtn">Next: ' +
      LEVELS[state.levelIndex + 1].name + '</button>' +
      '<button type="button" id="titleBtn">Title</button></div>');
    $('nextBtn').addEventListener('click', () => startLevel(state.levelIndex + 1, true));
  }
  $('titleBtn').addEventListener('click', showTitle);
  syncHud();
}

function levelLost() {
  state.mode = 'lost';
  audio.loseTone();
  const left = level().diffs.length - state.found.size;
  showOverlay('<h2>Out of time</h2><p>' + left + (left === 1 ? ' difference' : ' differences') +
    ' still hide in ' + level().name + '. The postcard keeps its secrets, for now.</p>' +
    '<p class="score-line">Score ' + state.score.toLocaleString('en-US') + '</p>' +
    '<div class="row"><button type="button" class="primary" id="retryBtn">Try again</button>' +
    '<button type="button" id="titleBtn">Title</button></div>');
  $('retryBtn').addEventListener('click', () => {
    state.score = state.scoreAtLevelStart;
    startLevel(state.levelIndex, true);
  });
  $('titleBtn').addEventListener('click', showTitle);
  syncHud();
}

function burst(x, y) {
  const rng = makeRng(Math.floor(x * 7 + y * 13 + state.clock * 1000));
  const colors = ['#e4572e', '#e8b13c', '#17877b', '#fff3d6'];
  for (let panel = 0; panel < 2; panel++) {
    for (let i = 0; i < 16; i++) {
      const a = rng() * Math.PI * 2;
      const sp = 40 + rng() * 130;
      state.particles.push({
        panel, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        born: state.clock, life: 0.55 + rng() * 0.4,
        r: 2 + rng() * 3.4, color: colors[i % colors.length],
      });
    }
  }
}

function markAt(x, y, panel) {
  if (state.mode !== 'playing') return;
  const hit = level().diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    state.found.add(hit.id);
    state.markerBorn.set(hit.id, state.clock);
    state.streak = state.clock - state.lastFindAt <= COMBO_WINDOW ? state.streak + 1 : 1;
    state.lastFindAt = state.clock;
    const points = 100 + 25 * (state.streak - 1);
    state.score += points;
    burst(hit.x, hit.y);
    audio.findChime(state.streak - 1);
    const left = level().diffs.length - state.found.size;
    if (left > 0) {
      toast('Found: ' + hit.label + '  +' + points +
        (state.streak >= 3 ? '  ·  combo x' + state.streak : '') +
        '  ·  ' + left + ' to go');
    }
    if (left === 0) {
      syncHud();
      setTimeout(levelWon, shot ? 0 : 650);
      state.mode = 'won-pending';
    }
  } else {
    state.wrongs++;
    state.streak = 0;
    state.score = Math.max(0, state.score - 50);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.ripples.push({ x, y, born: state.clock });
    audio.wrongBuzz();
    const figure = panel === 0 ? els.panelLeft : els.panelRight;
    figure.classList.remove('shake');
    void figure.offsetWidth;
    figure.classList.add('shake');
    toast('Nothing there: -5 seconds');
    if (state.timeLeft <= 0) levelLost();
  }
  syncHud();
}

function useHint() {
  if (state.mode !== 'playing' || state.hintsLeft <= 0) return;
  if (state.clock < state.hintCooldownUntil) {
    toast('Hint recharging');
    return;
  }
  const remaining = level().diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft--;
  state.hintsUsed++;
  state.score = Math.max(0, state.score - 100);
  state.hintCooldownUntil = state.clock + 6;
  state.hintPulse = {
    x: pick.x < STAGE_W / 2 ? 0 : STAGE_W / 2,
    y: pick.y < STAGE_H / 2 ? 0 : STAGE_H / 2,
    w: STAGE_W / 2, h: STAGE_H / 2,
    until: state.clock + 2.6,
  };
  audio.hintPing();
  toast('A difference hides in the pulsing quadrant');
  syncHud();
}

// ---------------------------------------------------------------- drawing --
function drawMarker(ctx, d) {
  const age = state.clock - (state.markerBorn.get(d.id) ?? -9);
  const pop = age < 0.32 ? 0.55 + 0.45 * (age / 0.32) + Math.sin((age / 0.32) * Math.PI) * 0.22 : 1;
  const r = 27 * pop;
  ctx.beginPath();
  ctx.arc(d.x, d.y, r + 3.5, 0, Math.PI * 2);
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(255,250,240,0.92)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = '#e4572e';
  ctx.stroke();
  // Small check badge at the ring's shoulder.
  const bx = d.x + r * 0.72, by = d.y - r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 10.5, 0, Math.PI * 2);
  ctx.fillStyle = '#17877b';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(bx - 4.6, by + 0.4);
  ctx.lineTo(bx - 1.2, by + 4);
  ctx.lineTo(bx + 5, by - 4.2);
  ctx.stroke();
}

function drawPanel(panel) {
  const ctx = ctxs[panel];
  ctx.setTransform(SS, 0, 0, SS, 0, 0);
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  ctx.drawImage(sceneCanvases[panel], 0, 0, STAGE_W, STAGE_H);

  // Hint quadrant pulse with corner brackets.
  const hp = state.hintPulse;
  if (hp && state.clock < hp.until) {
    const phase = 0.5 + 0.5 * Math.sin(state.clock * 5.2);
    ctx.fillStyle = 'rgba(232,177,60,' + (0.1 + phase * 0.13).toFixed(3) + ')';
    ctx.fillRect(hp.x + 4, hp.y + 4, hp.w - 8, hp.h - 8);
    ctx.strokeStyle = 'rgba(232,145,30,' + (0.6 + phase * 0.4).toFixed(3) + ')';
    ctx.lineWidth = 3.6;
    ctx.setLineDash([13, 9]);
    ctx.beginPath();
    ctx.roundRect(hp.x + 7, hp.y + 7, hp.w - 14, hp.h - 14, 14);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (const d of level().diffs) {
    if (state.found.has(d.id)) drawMarker(ctx, d);
  }

  // Wrong-click ripples.
  for (const r of state.ripples) {
    const age = state.clock - r.born;
    if (age > 0.55) continue;
    const t = age / 0.55;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 8 + t * 26, 0, Math.PI * 2);
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = 'rgba(194,46,46,' + (0.9 * (1 - t)).toFixed(3) + ')';
    ctx.stroke();
    ctx.strokeStyle = 'rgba(194,46,46,' + (0.95 * (1 - t)).toFixed(3) + ')';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(r.x - 7, r.y - 7); ctx.lineTo(r.x + 7, r.y + 7);
    ctx.moveTo(r.x + 7, r.y - 7); ctx.lineTo(r.x - 7, r.y + 7);
    ctx.stroke();
  }

  // Particles.
  for (const p of state.particles) {
    if (p.panel !== panel) continue;
    const age = state.clock - p.born;
    if (age < 0 || age > p.life) continue;
    const px = p.x + p.vx * age;
    const py = p.y + p.vy * age + 240 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    ctx.beginPath();
    ctx.arc(px, py, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Twin hover rings: the same spot lights up on both postcards.
  const focus = state.hover || (state.reticle.visible ? { ...state.reticle, panel: 1 } : null);
  if (focus && state.mode === 'playing') {
    ctx.beginPath();
    ctx.arc(focus.x, focus.y, 17, 0, Math.PI * 2);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = panel === focus.panel ? 'rgba(35,41,70,0.9)' : 'rgba(35,41,70,0.45)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(focus.x, focus.y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(35,41,70,0.9)';
    ctx.fill();
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      ctx.beginPath();
      ctx.moveTo(focus.x + dx * 20, focus.y + dy * 20);
      ctx.lineTo(focus.x + dx * 27, focus.y + dy * 27);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = 'rgba(35,41,70,0.75)';
      ctx.stroke();
    }
  }

  // Magnifier lens on the active panel.
  const lensOn = (state.lensToggled || state.shiftHeld) && focus && state.mode === 'playing';
  if (lensOn && panel === focus.panel) {
    const R = 86, zoom = 2.15;
    const srcR = (R / zoom) * SS;
    ctx.save();
    ctx.beginPath();
    ctx.arc(focus.x, focus.y, R, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(sceneCanvases[panel],
      focus.x * SS - srcR, focus.y * SS - srcR, srcR * 2, srcR * 2,
      focus.x - R, focus.y - R, R * 2, R * 2);
    // Found markers stay visible inside the lens, magnified with the scene.
    for (const d of level().diffs) {
      if (!state.found.has(d.id)) continue;
      const mx = focus.x + (d.x - focus.x) * zoom;
      const my = focus.y + (d.y - focus.y) * zoom;
      if (Math.hypot(mx - focus.x, my - focus.y) < R + 40) {
        ctx.beginPath();
        ctx.arc(mx, my, 27 * zoom, 0, Math.PI * 2);
        ctx.lineWidth = 6;
        ctx.strokeStyle = 'rgba(228,87,46,0.9)';
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(focus.x, focus.y, R, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#232946';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(focus.x, focus.y, R - 5, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,250,240,0.85)';
    ctx.stroke();
    // Handle.
    const hx = focus.x + R * 0.72, hy = focus.y + R * 0.72;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + 30, hy + 30);
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#232946';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(focus.x, focus.y, 15, 0, Math.PI * 2);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = 'rgba(35,41,70,0.85)';
    ctx.stroke();
  }
}

// ------------------------------------------------------------------- loop --
const keys = new Set();
let lastNow = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (!shot) {
    state.clock += dt;
    if (state.mode === 'playing') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        levelLost();
      }
      // Keyboard reticle glide.
      const speed = 300 * dt;
      let moved = false;
      if (keys.has('arrowleft') || keys.has('a')) { state.reticle.x -= speed; moved = true; }
      if (keys.has('arrowright') || keys.has('d')) { state.reticle.x += speed; moved = true; }
      if (keys.has('arrowup') || keys.has('w')) { state.reticle.y -= speed; moved = true; }
      if (keys.has('arrowdown') || keys.has('s')) { state.reticle.y += speed; moved = true; }
      if (moved) {
        state.reticle.visible = true;
        state.hover = null;
        state.reticle.x = Math.max(8, Math.min(STAGE_W - 8, state.reticle.x));
        state.reticle.y = Math.max(8, Math.min(STAGE_H - 8, state.reticle.y));
      }
      syncHud();
    }
    state.particles = state.particles.filter((p) => state.clock - p.born < p.life + 0.1);
    state.ripples = state.ripples.filter((r) => state.clock - r.born < 0.7);
  }
  drawPanel(0);
  drawPanel(1);
  document.body.dataset.ready = '1';
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ input --
function panelPos(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

canvases.forEach((canvas, panel) => {
  canvas.addEventListener('pointermove', (event) => {
    const pos = panelPos(event, canvas);
    state.hover = { ...pos, panel };
    state.reticle.x = pos.x;
    state.reticle.y = pos.y;
  });
  canvas.addEventListener('pointerleave', () => { state.hover = null; });
  canvas.addEventListener('pointerdown', (event) => {
    const pos = panelPos(event, canvas);
    state.reticle.x = pos.x;
    state.reticle.y = pos.y;
    markAt(pos.x, pos.y, panel);
  });
});

els.hintBtn.addEventListener('click', useHint);
els.lensBtn.addEventListener('click', () => {
  state.lensToggled = !state.lensToggled;
  audio.uiClick();
  syncHud();
});
els.pauseBtn.addEventListener('click', togglePause);
els.restartBtn.addEventListener('click', () => {
  state.score = state.scoreAtLevelStart;
  startLevel(state.levelIndex, true);
});
els.muteBtn.addEventListener('click', () => {
  audio.setMuted(!audio.isMuted());
  syncHud();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (event.key === 'Shift') state.shiftHeld = true;
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  keys.add(key);
  if (event.repeat) return;
  if (key === 'enter' || key === ' ') {
    const focus = state.hover || state.reticle;
    markAt(focus.x, focus.y, state.hover ? state.hover.panel : 1);
  } else if (key === 'h') useHint();
  else if (key === 'p' || key === 'escape') togglePause();
  else if (key === 'r' && state.mode !== 'title') {
    state.score = state.scoreAtLevelStart;
    startLevel(state.levelIndex, true);
  } else if (key === 'l') {
    state.lensToggled = !state.lensToggled;
    syncHud();
  } else if (key === 'm') {
    audio.setMuted(!audio.isMuted());
    syncHud();
  } else if (key === 'n' && state.mode === 'won') {
    startLevel(state.levelIndex + 1, true);
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === 'Shift') state.shiftHeld = false;
  keys.delete(event.key.toLowerCase());
});

// ------------------------------------------------------- screenshot stage --
// ?shot=cover|alpine|lens|garden&seed=N stages a deterministic mid-hunt
// frame: markers found, differences still hiding, counter showing what is
// left. The clock is frozen so the frame never drifts.
function stageShot() {
  const stages = {
    cover: {
      level: 0, found: ['sail', 'lighthouse', 'bunting'], time: 107, score: 1250,
      streak: 3, hintsLeft: 2, reticle: { x: 474, y: 310 },
      hintFor: 'boatFlag', toastText: 'Found: one bunting flag  +150  ·  combo x3  ·  4 to go',
      burstAt: 'bunting',
    },
    alpine: {
      level: 1, found: ['scarf', 'clock', 'sled'], time: 98, score: 900,
      streak: 2, hintsLeft: 3, reticle: { x: 452, y: 292 },
      toastText: 'Found: the church clock  +125  ·  5 to go', burstAt: 'clock',
    },
    lens: {
      level: 4, found: ['neonSign', 'poster', 'drinks', 'scooter'], time: 132, score: 2100,
      streak: 4, hintsLeft: 3, hover: { x: 362, y: 320, panel: 1 }, lens: true,
      toastText: 'Lens on: the poster and arrow sign, up close', burstAt: 'poster',
    },
    garden: {
      level: 3, found: ['bird', 'pane', 'butterfly', 'topiary', 'flowers', 'can'], time: 74,
      score: 3200, streak: 5, hintsLeft: 1, reticle: { x: 300, y: 356 },
      hintFor: 'fountain', toastText: 'Combo x5: four differences still hiding', burstAt: 'flowers',
    },
    desert: {
      level: 2, found: ['awning', 'cat', 'saddle', 'finial'], time: 121, score: 1600,
      streak: 3, hintsLeft: 2, reticle: { x: 301, y: 290 },
      toastText: 'Found: the stall awning  +150  ·  5 to go', burstAt: 'awning',
    },
  };
  const st = stages[shot] || stages.cover;
  startLevel(st.level, false);
  state.clock = 12 + (shotSeed % 5) * 0.13;
  state.score = st.score;
  state.scoreAtLevelStart = st.score;
  state.streak = st.streak;
  state.timeLeft = st.time;
  state.hintsLeft = st.hintsLeft;
  for (const id of st.found) {
    state.found.add(id);
    state.markerBorn.set(id, state.clock - 2);
  }
  if (st.hintFor) {
    const target = level().diffs.find((d) => d.id === st.hintFor);
    state.hintPulse = {
      x: target.x < STAGE_W / 2 ? 0 : STAGE_W / 2,
      y: target.y < STAGE_H / 2 ? 0 : STAGE_H / 2,
      w: STAGE_W / 2, h: STAGE_H / 2,
      until: state.clock + 99,
    };
    // Freeze the pulse at a bright phase.
    state.clock = Math.PI / 10.4 + 12;
    state.hintPulse.until = state.clock + 99;
    for (const id of st.found) state.markerBorn.set(id, state.clock - 2);
  }
  if (st.reticle) state.reticle = { ...st.reticle, visible: true };
  if (st.hover) state.hover = st.hover;
  if (st.lens) state.lensToggled = true;
  if (st.burstAt) {
    const d = level().diffs.find((x) => x.id === st.burstAt);
    burst(d.x, d.y);
    for (const p of state.particles) p.born = state.clock - 0.22;
  }
  if (st.toastText) toast(st.toastText);
  syncHud();
}

if (shot) {
  stageShot();
} else {
  paintScenes();
  buildDots();
  state.timeTotal = level().time;
  state.timeLeft = level().time;
  state.hintsLeft = level().hints;
  showTitle();
  syncHud();
}
requestAnimationFrame(frame);
