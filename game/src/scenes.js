// The five postcard scenes. Each painter draws the same picture twice:
// once plain, once with the level's difference ids switched on. A difference
// is therefore a data mutation (a flag removed, a colour swapped, a count
// changed), never a second hand-drawn picture that could drift apart.

import {
  STAGE_W, STAGE_H, makeRng, skyGradient, rect, rrect, circle, ring, ellipse,
  poly, line, glow, cloud, bird, star, sparkle, windowGrid, pine, roundTree,
  lampPost, speckle, awning, bunting,
} from './paint.js';

// ---------------------------------------------------------------- harbor ---
function paintHarbor(ctx, d) {
  const rng = makeRng(1101);
  skyGradient(ctx, [[0, '#7fb2dd'], [0.42, '#c9d9e8'], [0.62, '#f6cf9e'], [0.72, '#f9e3bb'], [1, '#f9e3bb']]);
  glow(ctx, 462, 128, 130, 'rgba(255,190,110,0.55)');
  circle(ctx, 462, 128, 34, '#ffd98c');
  circle(ctx, 462, 128, 27, '#ffe9b0');
  cloud(ctx, 108, 66, 1.05, 'rgba(255,244,230,0.92)');
  cloud(ctx, 300, 44, 0.8, 'rgba(255,240,224,0.85)');
  cloud(ctx, 540, 58, 0.7, 'rgba(255,244,230,0.8)');
  bird(ctx, 180, 92, 1, '#4a5a6a');
  bird(ctx, 222, 76, 0.8, '#4a5a6a');
  if (!d.has('gull')) bird(ctx, 392, 88, 1.1, '#3d4c5c');
  bird(ctx, 352, 116, 0.75, '#5a6a7a');

  // Far headland and the shore line of houses.
  poly(ctx, [[0, 262], [120, 208], [238, 246], [330, 262], [330, 300], [0, 300]], '#7d94a8');
  poly(ctx, [[0, 262], [120, 208], [190, 232], [120, 252], [0, 282]], '#93aabd');
  const houses = [
    [18, 216, 62, 84, '#e8b4a0', '#a34a3c'], [84, 202, 56, 98, '#f2d492', '#8c4a34'],
    [144, 224, 66, 76, '#a8c8b8', '#5d7263'], [214, 208, 58, 92, '#f0e0c0', '#9c5a40'],
    [276, 220, 64, 80, '#d99a8c', '#7c4438'], [344, 204, 56, 96, '#b8cce0', '#54687e'],
    [404, 222, 62, 78, '#ecd9a8', '#8c5a34'],
  ];
  for (const [x, y, w, h, wall, roof] of houses) {
    rect(ctx, x, y, w, h, wall);
    poly(ctx, [[x - 5, y], [x + w + 5, y], [x + w / 2, y - 26]], roof);
    rect(ctx, x + w - 14, y - 22, 8, 16, '#8a6a58');
    const lit = new Set(['0,0', '1,1', '0,2']);
    if (x === 144 && d.has('window')) lit.delete('1,1');
    if (x === 344) { lit.add('1,0'); lit.delete('0,2'); }
    windowGrid(ctx, x + 9, y + 14, 2, 3, w - 30, 24, 13, 16, '#ffd98c', '#5a6a78', lit);
    rrect(ctx, x + w / 2 - 8, y + h - 26, 16, 26, 3, '#6a4a3a');
  }

  // Lighthouse on its pier, right edge.
  poly(ctx, [[496, 300], [600, 300], [600, 322], [520, 322]], '#8a7a6a');
  const stripe = d.has('lighthouse') ? '#3f7d8c' : '#c84a3c';
  poly(ctx, [[540, 300], [578, 300], [572, 196], [546, 196]], '#f4ead8');
  poly(ctx, [[543, 262], [575, 262], [573, 232], [545, 232]], stripe);
  poly(ctx, [[546, 208], [572, 208], [572, 196], [546, 196]], stripe);
  rect(ctx, 542, 184, 34, 12, '#3d4c5c');
  rrect(ctx, 548, 162, 22, 22, 3, '#ffd98c');
  glow(ctx, 559, 173, 40, 'rgba(255,214,130,0.4)');
  poly(ctx, [[544, 162], [574, 162], [559, 146]], '#c84a3c');
  rrect(ctx, 552, 272, 13, 28, 5, '#5a4636');

  // Sea with dawn reflections.
  const sea = ctx.createLinearGradient(0, 300, 0, 450);
  sea.addColorStop(0, '#5d94b8');
  sea.addColorStop(0.5, '#48799e');
  sea.addColorStop(1, '#35617f');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, STAGE_W, 150);
  for (let i = 0; i < 90; i++) {
    const y = 308 + rng() * 128;
    const w = 14 + rng() * 46;
    const nearSun = Math.abs(rng() * STAGE_W - 462) < 90;
    ctx.fillStyle = nearSun ? 'rgba(255,205,130,0.5)' : 'rgba(210,232,246,0.35)';
    ctx.fillRect(rng() * (STAGE_W - w), y, w, 2.4);
  }
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = 'rgba(255,205,130,0.55)';
    ctx.fillRect(430 + rng() * 70, 306 + i * 5.2, 10 + rng() * 34, 2.6);
  }

  // Sailboat, centre left. Its sail band changes colour.
  ellipse(ctx, 212, 372, 52, 7, 'rgba(20,40,60,0.3)');
  line(ctx, 212, 368, 212, 282, 4, '#6a4a34');
  poly(ctx, [[218, 288], [218, 360], [262, 360]], '#f6efe0');
  poly(ctx, [[206, 296], [206, 360], [172, 360]], '#efe3cc');
  poly(ctx, [[218, 322], [218, 340], [244, 340]], d.has('sail') ? '#3f8c7d' : '#d96a4a');
  poly(ctx, [[212, 282], [234, 288], [212, 295]], '#d96a4a');
  poly(ctx, [[164, 362], [264, 362], [246, 380], [182, 380]], '#8c4a34');
  rect(ctx, 164, 362, 100, 5, '#a85f42');

  // Fishing boat, right. Its stern flag can vanish.
  ellipse(ctx, 428, 376, 58, 7, 'rgba(20,40,60,0.3)');
  poly(ctx, [[372, 354], [488, 354], [468, 376], [392, 376]], '#3f6d7d');
  rect(ctx, 372, 354, 116, 6, '#d9a05a');
  rrect(ctx, 404, 326, 44, 28, 4, '#f0e6d2');
  rrect(ctx, 412, 332, 12, 12, 2, '#ffd98c');
  rrect(ctx, 430, 332, 12, 12, 2, '#5a7a8c');
  line(ctx, 462, 354, 462, 302, 3.5, '#6a4a34');
  if (!d.has('boatFlag')) poly(ctx, [[462, 302], [486, 309], [462, 317]], '#e8b13c');
  circle(ctx, 392, 364, 7, '#e8e0d0');
  ring(ctx, 392, 364, 7, 3, '#c84a3c');

  // Small rowboat, far left.
  ellipse(ctx, 86, 398, 40, 6, 'rgba(20,40,60,0.3)');
  poly(ctx, [[50, 384], [124, 384], [110, 400], [64, 400]], '#7d5a3c');
  rect(ctx, 50, 384, 74, 5, '#9c7448');
  line(ctx, 92, 384, 118, 366, 3.5, '#6a4a34');

  // Quay foreground: crates, barrels, lamps and bunting.
  rect(ctx, 0, 414, STAGE_W, 36, '#9a8874');
  rect(ctx, 0, 414, STAGE_W, 6, '#b3a189');
  speckle(ctx, rng, 0, 420, STAGE_W, 28, 130, ['#7d6c58', '#c2b096'], 3);
  for (const [x, y] of [[36, 386], [66, 386], [51, 360]]) {
    rect(ctx, x, y, 28, 28, '#b07d4a');
    rect(ctx, x, y, 28, 5, '#96683a');
    line(ctx, x + 2, y + 26, x + 26, y + 2, 3, '#96683a');
  }
  const barrel = (x, color) => {
    rrect(ctx, x, 384, 24, 32, 7, color);
    rect(ctx, x, 392, 24, 4, 'rgba(0,0,0,0.25)');
    rect(ctx, x, 404, 24, 4, 'rgba(0,0,0,0.25)');
  };
  barrel(112, '#7d5a8c');
  barrel(140, d.has('barrel') ? '#c86a3c' : '#4a7d8c');
  lampPost(ctx, 300, 420, 64, '#3d4c5c', '#ffd98c', true);
  lampPost(ctx, 512, 420, 64, '#3d4c5c', '#ffd98c', true);
  bunting(ctx, 300, 362, 512, 362, 16, ['#d96a4a', '#e8b13c', '#4a8c7d', '#5a7db8'],
    d.has('bunting') ? 4 : -1, '#8c4a7d');
}

// ---------------------------------------------------------------- alpine ---
function paintAlpine(ctx, d) {
  const rng = makeRng(2202);
  skyGradient(ctx, [[0, '#8fc3e8'], [0.5, '#cfe6f4'], [0.75, '#eef6fb'], [1, '#eef6fb']]);
  glow(ctx, 92, 74, 90, 'rgba(255,240,200,0.6)');
  circle(ctx, 92, 74, 26, '#fff3c8');
  cloud(ctx, 330, 58, 0.9, 'rgba(255,255,255,0.95)');
  cloud(ctx, 510, 92, 0.75, 'rgba(255,255,255,0.9)');
  bird(ctx, 430, 70, 0.9, '#5a7086');
  bird(ctx, 466, 88, 0.7, '#5a7086');

  // Peaks with snow caps.
  const peak = (x, base, h, w, rock) => {
    poly(ctx, [[x - w, base], [x + w, base], [x, base - h]], rock);
    poly(ctx, [[x - w * 0.34, base - h * 0.66], [x + w * 0.34, base - h * 0.66], [x, base - h]], '#ffffff');
    poly(ctx, [[x, base - h], [x + w * 0.34, base - h * 0.66], [x + w * 0.1, base - h * 0.6], [x - w * 0.08, base - h * 0.72]], '#dcecf6');
  };
  peak(90, 300, 210, 150, '#7d97b0');
  peak(300, 306, 248, 180, '#6d89a4');
  peak(520, 300, 196, 150, '#86a2ba');

  // Forested slopes.
  poly(ctx, [[0, 450], [0, 300], [220, 268], [420, 292], [600, 272], [600, 450]], '#e8f2f8');
  poly(ctx, [[0, 330], [200, 296], [420, 318], [600, 300], [600, 450], [0, 450]], '#f4fafe');
  const slopePines = [[26, 322, 54], [62, 308, 44], [540, 314, 58], [572, 330, 46], [500, 300, 40], [108, 300, 38]];
  for (const [x, y, h] of slopePines) pine(ctx, x, y, h, '#2f5d4a', 'rgba(255,255,255,0.75)');
  if (!d.has('pine')) pine(ctx, 452, 322, 62, '#2f5d4a', 'rgba(255,255,255,0.75)');
  pine(ctx, 150, 330, 48, '#356850', 'rgba(255,255,255,0.7)');

  // Chalets.
  const chalet = (x, y, w, wall, roof, litExtra) => {
    rect(ctx, x, y, w, 64, wall);
    for (let i = 0; i < 4; i++) rect(ctx, x, y + 10 + i * 15, w, 3, 'rgba(0,0,0,0.14)');
    poly(ctx, [[x - 12, y + 4], [x + w + 12, y + 4], [x + w / 2, y - 40]], roof);
    poly(ctx, [[x - 12, y + 4], [x + w + 12, y + 4], [x + w / 2, y - 40], [x + w / 2, y - 30], [x + w + 2, y - 2], [x - 2, y - 2]], '#ffffff');
    const lit = new Set(['0,0', '1,1']);
    if (litExtra) lit.add('1,0');
    windowGrid(ctx, x + 12, y + 12, 2, 2, w - 40, 28, 16, 18, '#ffd98c', '#4a5a68', lit);
    rrect(ctx, x + w / 2 - 9, y + 34, 18, 30, 3, '#5a3d2c');
    rect(ctx, x + w - 24, y - 44, 12, 26, '#8a6a58');
  };
  chalet(52, 330, 118, '#9c6a48', '#6a4430', false);
  chalet(428, 336, 122, '#a8744e', '#5d3c2a', !d.has('chaletWindow'));

  // Chimney smoke over the left chalet.
  if (!d.has('smoke')) {
    circle(ctx, 152, 272, 9, 'rgba(255,255,255,0.9)');
    circle(ctx, 164, 254, 12, 'rgba(255,255,255,0.8)');
    circle(ctx, 180, 234, 15, 'rgba(255,255,255,0.65)');
  }

  // Church with clock tower, centre.
  rect(ctx, 238, 330, 124, 72, '#f2ead8');
  poly(ctx, [[228, 332], [372, 332], [300, 288]], '#7d4a3c');
  poly(ctx, [[228, 332], [372, 332], [300, 288], [300, 298], [356, 330], [244, 330]], '#ffffff');
  rect(ctx, 282, 232, 36, 104, '#efe4cc');
  poly(ctx, [[276, 234], [324, 234], [300, 188]], '#4a6a7d');
  if (!d.has('towerStar')) star(ctx, 300, 180, 9, '#e8b13c');
  line(ctx, 300, 196, 300, 188, 3, '#4a6a7d');
  circle(ctx, 300, 258, 15, '#ffffff');
  ring(ctx, 300, 258, 15, 3, '#5a4636');
  const hourAngle = d.has('clock') ? -0.6 : 2.2;
  line(ctx, 300, 258, 300 + Math.cos(hourAngle) * 8, 258 + Math.sin(hourAngle) * 8, 3, '#3d3428');
  line(ctx, 300, 258, 300, 247, 2.4, '#3d3428');
  rrect(ctx, 290, 356, 20, 46, 9, '#6a4a34');
  windowGrid(ctx, 252, 348, 1, 1, 0, 0, 15, 24, '#ffd98c', '#4a5a68', new Set(['0,0']));
  windowGrid(ctx, 332, 348, 1, 1, 0, 0, 15, 24, '#ffd98c', '#4a5a68', new Set(['0,0']));

  // Frozen pond, path and foreground life.
  ellipse(ctx, 300, 428, 150, 20, '#cfe6f2');
  ellipse(ctx, 300, 426, 128, 15, '#e2f2fa');
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(190 + rng() * 220, 416 + rng() * 20, 8 + rng() * 20, 2);
  }
  speckle(ctx, rng, 0, 398, STAGE_W, 50, 120, ['#ffffff', '#d8e8f2'], 3);

  // Snowman, left foreground. Scarf colour is a difference.
  ellipse(ctx, 96, 438, 34, 7, 'rgba(90,120,150,0.3)');
  circle(ctx, 96, 418, 24, '#ffffff');
  circle(ctx, 96, 386, 17, '#ffffff');
  circle(ctx, 96, 362, 12, '#ffffff');
  rect(ctx, 84, 340, 24, 6, '#3d3428');
  rect(ctx, 88, 322, 16, 20, '#3d3428');
  circle(ctx, 92, 360, 2, '#2c2620');
  circle(ctx, 101, 360, 2, '#2c2620');
  poly(ctx, [[96, 364], [112, 367], [96, 369]], '#e07d2c');
  const scarf = d.has('scarf') ? '#3f8c7d' : '#c84a3c';
  rrect(ctx, 82, 372, 28, 8, 4, scarf);
  rrect(ctx, 102, 378, 9, 22, 3, scarf);
  line(ctx, 80, 388, 56, 372, 4, '#6a4a34');
  line(ctx, 112, 388, 134, 368, 4, '#6a4a34');
  circle(ctx, 96, 390, 2.6, '#3d3428');
  circle(ctx, 96, 402, 2.6, '#3d3428');

  // Sled, right foreground. Runner colour is a difference.
  ellipse(ctx, 492, 434, 46, 6, 'rgba(90,120,150,0.3)');
  const sled = d.has('sled') ? '#4a7db8' : '#c84a3c';
  for (let i = 0; i < 4; i++) rrect(ctx, 456, 402 + i * 7, 72, 5, 2, i % 2 ? '#a85f42' : '#b8744e');
  line(ctx, 452, 430, 532, 430, 5, sled);
  line(ctx, 452, 430, 442, 418, 5, sled);
  line(ctx, 466, 430, 466, 418, 4, '#6a4a34');
  line(ctx, 516, 430, 516, 418, 4, '#6a4a34');
  rrect(ctx, 478, 384, 34, 20, 4, '#e8b13c');
  rect(ctx, 492, 384, 6, 20, '#c84a3c');

  for (const fx of [150, 176, 424, 450]) {
    rect(ctx, fx, 398, 5, 26, '#8a6a4c');
  }
  rect(ctx, 146, 404, 40, 4.5, '#9c7a56');
  rect(ctx, 420, 404, 40, 4.5, '#9c7a56');
  for (let i = 0; i < 5; i++) ellipse(ctx, 252 + i * 24, 440 - (i % 2) * 5, 10, 4, '#d4e4ee');
  lampPost(ctx, 196, 424, 58, '#3d4c5c', d.has('lantern') ? '#9fd8e8' : '#ffd98c', true);
  lampPost(ctx, 404, 424, 58, '#3d4c5c', '#ffd98c', true);
}

// ---------------------------------------------------------------- desert ---
function paintDesert(ctx, d) {
  const rng = makeRng(3303);
  skyGradient(ctx, [[0, '#f2b879'], [0.45, '#f8d29a'], [0.7, '#fce8c0'], [1, '#fce8c0']]);
  glow(ctx, 516, 82, 110, 'rgba(255,190,110,0.6)');
  circle(ctx, 516, 82, 30, '#ffe3a0');
  cloud(ctx, 130, 62, 0.85, 'rgba(255,240,220,0.85)');
  cloud(ctx, 330, 42, 0.65, 'rgba(255,240,220,0.75)');
  bird(ctx, 230, 84, 0.9, '#8a5f43');
  bird(ctx, 268, 66, 0.7, '#8a5f43');

  // Dunes behind the town.
  poly(ctx, [[0, 250], [150, 186], [330, 232], [480, 196], [600, 238], [600, 320], [0, 320]], '#e8b57d');
  poly(ctx, [[0, 282], [190, 228], [400, 268], [600, 240], [600, 330], [0, 330]], '#dfa868');

  // Adobe buildings with domes and a minaret.
  const adobe = (x, y, w, h, wall) => {
    rect(ctx, x, y, w, h, wall);
    rect(ctx, x, y, w, 7, 'rgba(120,70,30,0.25)');
    windowGrid(ctx, x + 12, y + 20, 2, 2, w - 42, 34, 15, 20, '#7a4a2c', '#5d3a24', new Set(['0,1']));
    rrect(ctx, x + w / 2 - 10, y + h - 36, 20, 36, 9, '#2f7d74');
  };
  adobe(24, 222, 104, 104, '#e5bd8d');
  ctx.beginPath(); ctx.arc(76, 222, 40, Math.PI, 0); ctx.fillStyle = '#d9a86e'; ctx.fill();
  rect(ctx, 34, 214, 84, 7, '#2f7d74');
  adobe(392, 214, 112, 112, '#eac49a');
  ctx.beginPath(); ctx.arc(448, 214, 44, Math.PI, 0); ctx.fillStyle = '#dda96f'; ctx.fill();
  rect(ctx, 402, 206, 92, 7, '#b85a3c');
  if (!d.has('finial')) {
    line(ctx, 448, 170, 448, 150, 3.5, '#8a5f2c');
    ctx.beginPath(); ctx.arc(448, 142, 9, Math.PI * 0.35, Math.PI * 1.65);
    ctx.lineWidth = 4; ctx.strokeStyle = '#c8922c'; ctx.stroke();
  }
  rect(ctx, 540, 150, 30, 176, '#e2b888');
  poly(ctx, [[534, 152], [576, 152], [555, 112]], '#b87a4a');
  rrect(ctx, 548, 176, 14, 24, 7, '#5d3a24');
  rrect(ctx, 548, 224, 14, 24, 7, '#5d3a24');
  rect(ctx, 534, 206, 42, 7, '#c8925a');

  // Palms.
  const palm = (x, y, h, coconuts) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 8, y - h * 0.6, x + 18, y - h);
    ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.strokeStyle = '#8a6238'; ctx.stroke();
    const tx = x + 18, ty = y - h;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * 44, ty - Math.sin(a) * 34 - 8,
        tx + Math.cos(a) * 62, ty - Math.sin(a) * 26 + 18);
      ctx.lineWidth = 5; ctx.strokeStyle = i % 2 ? '#4a8c5a' : '#3c7a4c'; ctx.stroke();
    }
    for (let i = 0; i < coconuts; i++) circle(ctx, tx - 8 + i * 9, ty + 8, 5.5, '#7a5a2c');
  };
  palm(140, 330, 118, 3);
  palm(512, 336, 96, d.has('coconuts') ? 1 : 4);

  // Market stalls with striped awnings.
  const stall = (x, awnA, awnB) => {
    rect(ctx, x, 336, 118, 58, '#a8744e');
    rect(ctx, x, 336, 118, 8, '#8a5f3c');
    for (let i = 0; i < 6; i++) rect(ctx, x + 8 + i * 19, 352, 10, 34, i % 2 ? 'rgba(246,234,210,0.5)' : 'rgba(120,70,35,0.35)');
    line(ctx, x + 6, 394, x + 6, 300, 5, '#7a5230');
    line(ctx, x + 112, 394, x + 112, 300, 5, '#7a5230');
    awning(ctx, x - 6, 292, 130, 20, awnA, awnB);
  };
  stall(176, d.has('awning') ? '#3f8c7d' : '#c84a3c', '#f6ead2');
  stall(316, '#4a6a9c', '#f6ead2');

  // Goods: oranges, spice pyramids, pots.
  const orangeCount = d.has('oranges') ? 10 : 14;
  for (let i = 0; i < orangeCount; i++) {
    circle(ctx, 192 + (i % 7) * 15, 326 - Math.floor(i / 7) * 13, 7.5, i % 3 ? '#e8872c' : '#f09a3c');
  }
  rect(ctx, 184, 332, 104, 10, '#8a5f3c');
  const spice = (x, color) => poly(ctx, [[x - 15, 334], [x + 15, 334], [x, 308]], color);
  spice(338, '#c84a3c'); spice(370, '#e8b13c'); spice(402, '#7d9c3c');
  const pot = (x, y, color) => {
    ellipse(ctx, x, y, 13, 15, color);
    rect(ctx, x - 6, y - 20, 12, 8, color);
    rect(ctx, x - 13, y - 4, 26, 4, 'rgba(255,240,210,0.5)');
  };
  pot(66, 392, '#b85a3c');
  pot(98, 396, '#4a7d8c');
  if (!d.has('pot')) pot(130, 392, '#c8922c');

  // Hanging rug between the stalls: its centre diamond can vanish.
  rect(ctx, 300, 300, 4, 66, '#7a5230');
  rrect(ctx, 268, 306, 34, 58, 3, '#8c3c4a');
  rect(ctx, 268, 306, 34, 6, '#e8b13c');
  rect(ctx, 268, 352, 34, 6, '#e8b13c');
  if (!d.has('rug')) poly(ctx, [[285, 320], [297, 335], [285, 350], [273, 335]], '#f2d492');
  poly(ctx, [[285, 328], [291, 335], [285, 342], [279, 335]], '#4a8c7d');

  // Lantern string over the square; one lantern can go missing.
  ctx.beginPath();
  ctx.moveTo(150, 252);
  ctx.quadraticCurveTo(300, 292, 452, 252);
  ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(90,55,30,0.6)'; ctx.stroke();
  const lanternColors = ['#e8872c', '#c84a3c', '#e8b13c', '#4a8c7d', '#e8872c', '#c84a3c', '#e8b13c'];
  for (let i = 0; i < 7; i++) {
    if (i === 3 && d.has('lantern')) continue;
    const t = (i + 0.5) / 7;
    const px = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 300 + t * t * 452;
    const py = (1 - t) * (1 - t) * 252 + 2 * (1 - t) * t * 292 + t * t * 252;
    line(ctx, px, py, px, py + 8, 2, '#7a5230');
    ellipse(ctx, px, py + 19, 9, 12, lanternColors[i]);
    glow(ctx, px, py + 19, 24, 'rgba(255,190,110,0.3)');
  }

  // Camel resting at the right, saddle blanket colour is a difference.
  ellipse(ctx, 510, 436, 58, 7, 'rgba(120,75,35,0.35)');
  for (const lx of [472, 490, 528, 544]) {
    line(ctx, lx, 398, lx - 3, 432, 9, '#b8874a');
    line(ctx, lx - 3, 432, lx + 5, 432, 6, '#a87a42');
  }
  ellipse(ctx, 508, 384, 50, 25, '#c89858');
  circle(ctx, 488, 364, 16, '#c89858');
  circle(ctx, 524, 362, 15, '#c89858');
  ctx.beginPath();
  ctx.moveTo(548, 376);
  ctx.quadraticCurveTo(570, 344, 564, 316);
  ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.strokeStyle = '#c89858'; ctx.stroke();
  ellipse(ctx, 566, 310, 13, 9, '#c89858');
  circle(ctx, 572, 306, 2.2, '#3d2c1c');
  poly(ctx, [[556, 302], [562, 290], [568, 302]], '#b8874a');
  line(ctx, 460, 380, 448, 408, 6, '#b8874a');
  rrect(ctx, 486, 352, 46, 25, 5, d.has('saddle') ? '#4a6a9c' : '#c84a5a');
  rect(ctx, 486, 370, 46, 5, '#e8b13c');

  // Cat on the low wall, left. It can be gone entirely.
  rect(ctx, 0, 404, 180, 12, '#c89868');
  if (!d.has('cat')) {
    ellipse(ctx, 52, 394, 17, 10, '#4a4038');
    circle(ctx, 68, 386, 8.5, '#4a4038');
    poly(ctx, [[62, 380], [64, 371], [69, 379]], '#4a4038');
    poly(ctx, [[70, 379], [75, 371], [76, 380]], '#4a4038');
    ctx.beginPath();
    ctx.moveTo(36, 392);
    ctx.quadraticCurveTo(22, 384, 26, 368);
    ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.strokeStyle = '#4a4038'; ctx.stroke();
    circle(ctx, 70, 385, 1.6, '#e8d98c');
  }

  // Sandy foreground.
  rect(ctx, 0, 416, STAGE_W, 34, '#eec088');
  speckle(ctx, rng, 0, 416, STAGE_W, 32, 150, ['#d9a868', '#f8dcb0'], 3);
  ellipse(ctx, 250, 434, 90, 9, 'rgba(190,135,75,0.4)');
}

// ---------------------------------------------------------------- garden ---
function paintGarden(ctx, d) {
  const rng = makeRng(4404);
  skyGradient(ctx, [[0, '#a8d8e8'], [0.5, '#d8f0e2'], [0.78, '#eef8e8'], [1, '#eef8e8']]);
  glow(ctx, 536, 66, 92, 'rgba(255,244,190,0.65)');
  circle(ctx, 536, 66, 25, '#fff3c0');
  cloud(ctx, 110, 56, 0.9, 'rgba(255,255,255,0.95)');
  cloud(ctx, 400, 40, 0.7, 'rgba(255,255,255,0.9)');
  bird(ctx, 210, 78, 0.85, '#5a7a68');
  if (!d.has('bird')) bird(ctx, 452, 104, 0.95, '#4a6a58');

  // Glasshouse dome behind the beds.
  ctx.beginPath(); ctx.arc(300, 300, 168, Math.PI, 0);
  ctx.fillStyle = 'rgba(190,228,236,0.75)'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#5d8a7a'; ctx.stroke();
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(300, 300, Math.abs(i) * 44 + 6, 168, 0, Math.PI, Math.PI * 2);
    ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(93,138,122,0.65)'; ctx.stroke();
  }
  for (const r of [56, 104, 142]) {
    ctx.beginPath(); ctx.arc(300, 300, r, Math.PI, 0);
    ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(93,138,122,0.55)'; ctx.stroke();
  }
  // Palms silhouetted inside the glass.
  for (const [x, h] of [[226, 92], [300, 118], [374, 88]]) {
    ctx.beginPath();
    ctx.moveTo(x, 300);
    ctx.quadraticCurveTo(x + 2, 300 - h * 0.6, x + 8, 300 - h);
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(90,110,70,0.85)'; ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.06 + i * 0.145);
      const tx = x + 8, ty = 300 - h;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * 30, ty - Math.sin(a) * 30 - 6,
        tx + Math.cos(a) * 48, ty - Math.sin(a) * 22 + 16);
      ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(70,140,95,0.88)'; ctx.stroke();
    }
  }
  for (let i = 0; i < 9; i++) {
    circle(ctx, 158 + i * 36, 302, 17, i % 2 ? '#4a9c5a' : '#3c8a4e');
  }
  // One glass pane can catch the light.
  if (d.has('pane')) {
    poly(ctx, [[356, 196], [396, 224], [380, 258], [344, 232]], 'rgba(255,240,170,0.75)');
  }
  rrect(ctx, 282, 252, 36, 48, 16, 'rgba(240,252,246,0.9)');
  ring(ctx, 300, 252, 18, 3, '#5d8a7a');

  // Trees framing the garden.
  roundTree(ctx, 62, 330, 52, '#6a4a34', ['#4a9c5a', '#5cb06a', '#3c8a4e'], rng);
  roundTree(ctx, 542, 334, 56, '#6a4a34', ['#5cb06a', '#4a9c5a', '#6cbc78'], rng);
  pine(ctx, 128, 326, 92, '#2f6d4a');
  pine(ctx, 478, 322, 84, '#357554');

  // Lawn, path and flower beds.
  rect(ctx, 0, 300, STAGE_W, 150, '#7cc47a');
  rect(ctx, 0, 300, STAGE_W, 26, '#8fd08a');
  poly(ctx, [[268, 450], [332, 450], [314, 330], [286, 330]], '#e8dcc0');
  for (let i = 0; i < 5; i++) ellipse(ctx, 300, 344 + i * 24, 17 + i * 3, 6, '#dccca8');
  speckle(ctx, rng, 0, 310, STAGE_W, 138, 260, ['#5da85e', '#9cd89a', '#4c9850'], 3);

  const bed = (x, y, w, colors, flip) => {
    ellipse(ctx, x + w / 2, y + 17, w / 2, 21, '#6a4a34');
    ellipse(ctx, x + w / 2, y + 14, w / 2 - 4, 18, '#5d9c54');
    for (let i = 0; i < 34; i++) {
      const fx = x + 8 + rng() * (w - 16);
      const fy = y + rng() * 30;
      const color = flip && fx > x + w * 0.55 && fy < y + 16 ? '#f6f0f8' : colors[i % colors.length];
      circle(ctx, fx, fy, 4.6, color);
      circle(ctx, fx, fy, 1.8, '#f8dc6a');
    }
  };
  bed(28, 356, 190, ['#e86a8c', '#f29ab4', '#d94a72'], false);
  bed(382, 356, 190, ['#e8872c', '#f2b04a', '#d96a3c'], d.has('flowers'));
  bed(52, 404, 150, ['#8c6ac8', '#b49ae0', '#6a4ab0'], false);
  bed(398, 404, 150, ['#e86a8c', '#f6f0f8', '#e8872c'], false);

  // Topiary cones and balls.
  const topiary = (x, y, balls) => {
    rrect(ctx, x - 16, y - 18, 32, 20, 4, '#b87a52');
    for (let i = 0; i < balls; i++) {
      circle(ctx, x, y - 34 - i * 30, 19 - i * 3.5, i % 2 ? '#3c8a4e' : '#357a44');
      circle(ctx, x - 6, y - 40 - i * 30, 6, 'rgba(160,220,150,0.6)');
    }
  };
  topiary(238, 392, 3);
  topiary(366, 392, d.has('topiary') ? 2 : 3);

  // Fountain, centre foreground. The jet height is a difference.
  ellipse(ctx, 300, 434, 82, 16, '#8a9a94');
  ellipse(ctx, 300, 429, 73, 13, '#b8e2f0');
  rect(ctx, 291, 388, 18, 40, '#aab8b2');
  ellipse(ctx, 300, 388, 34, 9, '#9aa8a2');
  ellipse(ctx, 300, 386, 27, 7, '#c8ecf6');
  const jet = d.has('fountain') ? 24 : 44;
  for (const dx of [-16, -8, 0, 8, 16]) {
    ctx.beginPath();
    ctx.moveTo(300, 384);
    ctx.quadraticCurveTo(300 + dx * 0.7, 384 - jet, 300 + dx * 1.9, 426);
    ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(190,232,248,0.95)'; ctx.stroke();
  }
  circle(ctx, 300, 382 - jet * 0.55, 5.5, 'rgba(220,246,252,0.95)');
  if (!d.has('fountainBird')) {
    ellipse(ctx, 258, 420, 10, 7, '#5a7db8');
    circle(ctx, 266, 414, 5.5, '#5a7db8');
    poly(ctx, [[271, 414], [278, 416], [271, 418]], '#e8b13c');
    poly(ctx, [[249, 418], [240, 412], [248, 424]], '#4a6a9c');
  }

  // Bench with a book, watering can, signpost.
  const bench = (x, y) => {
    for (let i = 0; i < 3; i++) rrect(ctx, x, y + i * 9, 76, 6, 3, '#9c6a48');
    rrect(ctx, x, y + 30, 76, 7, 3, '#a8744e');
    rect(ctx, x + 6, y + 37, 6, 16, '#4a4038');
    rect(ctx, x + 64, y + 37, 6, 16, '#4a4038');
  };
  bench(96, 318);
  if (!d.has('book')) {
    rrect(ctx, 128, 342, 24, 7, 2, '#c84a5a');
    rect(ctx, 138, 342, 3, 7, '#f6ead2');
  }
  const can = d.has('can') ? '#e8872c' : '#4a8c7d';
  rrect(ctx, 452, 414, 30, 24, 5, can);
  line(ctx, 452, 422, 430, 408, 6, can);
  circle(ctx, 428, 406, 6, can);
  ctx.beginPath(); ctx.arc(467, 414, 11, Math.PI, 0);
  ctx.lineWidth = 4; ctx.strokeStyle = can; ctx.stroke();

  rect(ctx, 168, 300, 6, 52, '#7a5a3c');
  const arrowDir = d.has('sign') ? -1 : 1;
  poly(ctx, [[171, 302], [171 + arrowDir * 34, 302], [171 + arrowDir * 44, 310], [171 + arrowDir * 34, 318], [171, 318]], '#f2e4c4');
  poly(ctx, [[171, 324], [171 - arrowDir * 30, 324], [171 - arrowDir * 40, 331], [171 - arrowDir * 30, 338], [171, 338]], '#e8d4a8');

  // Butterflies and a bee.
  const butterfly = (x, y, color) => {
    ellipse(ctx, x - 8, y - 4, 9, 6, color);
    ellipse(ctx, x + 8, y - 4, 9, 6, color);
    ellipse(ctx, x - 7, y + 5, 7, 5, color);
    ellipse(ctx, x + 7, y + 5, 7, 5, color);
    ellipse(ctx, x, y, 2.6, 8, '#3d3428');
  };
  butterfly(150, 268, d.has('butterfly') ? '#4a9cd8' : '#e8872c');
  butterfly(468, 248, '#b49ae0');
  ellipse(ctx, 356, 330, 7, 5.5, '#f2c84a');
  rect(ctx, 352, 325, 3.4, 10, '#3d3428');
  rect(ctx, 358, 325, 3.4, 10, '#3d3428');
  ellipse(ctx, 356, 320, 6, 3.4, 'rgba(255,255,255,0.75)');
}

// ------------------------------------------------------------------ neon ---
function paintNeon(ctx, d) {
  const rng = makeRng(5505);
  skyGradient(ctx, [[0, '#141a38'], [0.55, '#232a52'], [0.8, '#34295c'], [1, '#34295c']]);
  for (let i = 0; i < 110; i++) {
    const x = rng() * STAGE_W, y = rng() * 210;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + rng() * 0.7).toFixed(2) + ')';
    ctx.fillRect(x, y, rng() > 0.85 ? 2.4 : 1.5, rng() > 0.85 ? 2.4 : 1.5);
  }
  if (!d.has('brightStar')) sparkle(ctx, 300, 52, 9, '#ffe9a8');
  sparkle(ctx, 128, 88, 6, '#cfe0ff');
  sparkle(ctx, 462, 40, 6, '#ffd0e8');
  glow(ctx, 84, 70, 70, 'rgba(220,230,255,0.35)');
  circle(ctx, 84, 70, 24, '#f2ecd8');
  circle(ctx, 76, 63, 5, '#ddd2b8');
  circle(ctx, 92, 78, 4, '#ddd2b8');
  circle(ctx, 88, 60, 3, '#e6dcc2');
  if (d.has('moon')) circle(ctx, 97, 63, 12.5, '#1a2145');

  // Back skyline silhouettes.
  const back = [[0, 150, 90], [96, 118, 70], [172, 164, 84], [262, 128, 66], [334, 158, 80], [420, 122, 72], [498, 152, 102]];
  for (const [x, y, w] of back) {
    rect(ctx, x, y, w, 330 - y, '#1d2447');
    windowGrid(ctx, x + 10, y + 14, Math.floor((w - 16) / 22), 5, 22, 30, 11, 15,
      'rgba(255,214,140,0.85)', 'rgba(90,110,170,0.5)',
      new Set(['0,0', '1,2', '2,1', '0,3', '2,4']));
  }

  // Left tower with the big vertical sign.
  rect(ctx, 18, 128, 128, 252, '#2c3358');
  rect(ctx, 18, 128, 128, 8, '#3a4270');
  windowGrid(ctx, 32, 150, 3, 6, 38, 36, 22, 24, '#ffd98c', '#46508a',
    new Set(['0,0', '2,1', '1,3', '0,4', '2,5']));
  const signColor = d.has('neonSign') ? '#3cd8c8' : '#ff5a8c';
  rrect(ctx, 152, 140, 40, 168, 9, '#1a1f3d');
  ctx.lineWidth = 3; ctx.strokeStyle = signColor;
  ctx.beginPath(); ctx.roundRect(152, 140, 40, 168, 9); ctx.stroke();
  glow(ctx, 172, 224, 86, d.has('neonSign') ? 'rgba(60,216,200,0.28)' : 'rgba(255,90,140,0.3)');
  ctx.fillStyle = signColor;
  ctx.font = 'bold 25px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const [i, ch] of [...'RAMEN'].entries()) ctx.fillText(ch, 172, 178 + i * 30);
  // Steam bowl glyph under the letters.
  ctx.beginPath(); ctx.arc(172, 316, 13, 0, Math.PI);
  ctx.lineWidth = 3.4; ctx.strokeStyle = '#ffd98c'; ctx.stroke();
  line(ctx, 164, 300, 164, 290, 2.6, 'rgba(255,240,210,0.8)');
  line(ctx, 174, 300, 174, 288, 2.6, 'rgba(255,240,210,0.8)');

  // Right tower, hotel sign and a round sign.
  rect(ctx, 452, 118, 130, 262, '#2a3054');
  rect(ctx, 452, 118, 130, 8, '#39426e');
  const hotelLit = new Set(['0,1', '2,0', '1,2', '2,4', '0,5']);
  if (d.has('hotelWindow')) hotelLit.delete('1,2');
  windowGrid(ctx, 466, 140, 3, 6, 38, 36, 22, 24, '#ffe2a8', '#424c84', hotelLit);
  rrect(ctx, 404, 150, 38, 138, 9, '#1a1f3d');
  ctx.lineWidth = 3; ctx.strokeStyle = '#3cd8c8';
  ctx.beginPath(); ctx.roundRect(404, 150, 38, 138, 9); ctx.stroke();
  glow(ctx, 423, 219, 76, 'rgba(60,216,200,0.26)');
  ctx.fillStyle = '#3cd8c8';
  ctx.font = 'bold 23px system-ui, sans-serif';
  for (const [i, ch] of [...'HOTEL'].entries()) ctx.fillText(ch, 423, 184 + i * 27);
  ring(ctx, 330, 168, 27, 4, '#e8b13c');
  glow(ctx, 330, 168, 54, 'rgba(232,177,60,0.3)');
  star(ctx, 330, 168, 15, '#ffd98c');
  line(ctx, 330, 195, 330, 214, 4, '#3a4270');

  // Mid buildings, awnings and shopfronts.
  rect(ctx, 206, 246, 88, 134, '#333a64');
  windowGrid(ctx, 218, 262, 2, 2, 40, 34, 24, 22, '#ffd98c', '#4a548e', new Set(['1,0', '0,1']));
  awning(ctx, 200, 330, 100, 16, '#c84a5a', '#f6ead2');
  rrect(ctx, 216, 350, 68, 30, 3, '#ffe9bc');
  rect(ctx, 246, 350, 4, 30, '#8a6a48');
  rect(ctx, 312, 256, 84, 124, '#2f3660');
  windowGrid(ctx, 324, 270, 2, 2, 38, 32, 22, 20, '#cfe8ff', '#46508a', new Set(['0,0']));
  // Arrow sign: it can point the other way.
  const arrow = d.has('arrow') ? -1 : 1;
  rrect(ctx, 322, 330, 64, 24, 6, '#1a1f3d');
  ctx.lineWidth = 2.6; ctx.strokeStyle = '#ff9a3c';
  ctx.beginPath(); ctx.roundRect(322, 330, 64, 24, 6); ctx.stroke();
  line(ctx, 354 - arrow * 18, 342, 354 + arrow * 14, 342, 5, '#ff9a3c');
  poly(ctx, [[354 + arrow * 22, 342], [354 + arrow * 10, 334], [354 + arrow * 10, 350]], '#ff9a3c');

  // String lights across the alley; one bulb can be dark.
  ctx.beginPath();
  ctx.moveTo(146, 236);
  ctx.quadraticCurveTo(300, 282, 452, 232);
  ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(200,210,255,0.5)'; ctx.stroke();
  const bulbColors = ['#ffd98c', '#ff8cb4', '#8ce8dc', '#ffd98c', '#ffb46a', '#8cb4ff', '#ffd98c', '#ff8cb4', '#8ce8dc'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const px = (1 - t) * (1 - t) * 146 + 2 * (1 - t) * t * 300 + t * t * 452;
    const py = (1 - t) * (1 - t) * 236 + 2 * (1 - t) * t * 282 + t * t * 232;
    const dark = i === 5 && d.has('bulb');
    circle(ctx, px, py + 7, 5, dark ? '#3a4270' : bulbColors[i]);
    if (!dark) glow(ctx, px, py + 7, 18, 'rgba(255,220,160,0.35)');
  }

  // Wet street with neon reflections.
  const street = ctx.createLinearGradient(0, 380, 0, 450);
  street.addColorStop(0, '#232a4e');
  street.addColorStop(1, '#171d3a');
  ctx.fillStyle = street;
  ctx.fillRect(0, 380, STAGE_W, 70);
  rect(ctx, 0, 380, STAGE_W, 4, '#39426e');
  const reflect = (x, w, color) => {
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.34 - i * 0.04;
      ctx.fillRect(x + (rng() - 0.5) * 8, 388 + i * 8.6, w * (1 - i * 0.07), 3.4);
    }
    ctx.globalAlpha = 1;
  };
  reflect(156, 34, d.has('neonSign') ? '#3cd8c8' : '#ff5a8c');
  reflect(408, 30, '#3cd8c8');
  if (!d.has('reflection')) reflect(316, 30, '#e8b13c');
  reflect(226, 52, '#ffe9bc');
  speckle(ctx, rng, 0, 386, STAGE_W, 62, 90, ['#4a548e', '#8ca4d8'], 2.6);

  // Vending machine, left. One drink row changes colour.
  rrect(ctx, 34, 300, 52, 82, 6, '#c83c4e');
  rrect(ctx, 42, 310, 30, 52, 4, '#ffeef2');
  const drinkRows = ['#e8872c', '#4a9cd8', d.has('drinks') ? '#b49ae0' : '#5cb06a'];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) rrect(ctx, 46 + c * 9, 315 + r * 16, 7, 12, 2, drinkRows[r]);
  }
  rrect(ctx, 42, 366, 30, 10, 3, '#7d2434');
  circle(ctx, 79, 316, 3.4, '#ffd98c');

  // Scooter, centre right. Body colour is a difference.
  const scooter = d.has('scooter') ? '#e8b13c' : '#3ca8a0';
  ellipse(ctx, 492, 424, 52, 7, 'rgba(0,0,0,0.4)');
  circle(ctx, 458, 412, 14, '#22283f');
  circle(ctx, 458, 412, 6, '#8ca4c8');
  circle(ctx, 528, 412, 14, '#22283f');
  circle(ctx, 528, 412, 6, '#8ca4c8');
  ctx.beginPath();
  ctx.moveTo(458, 412);
  ctx.quadraticCurveTo(470, 378, 500, 380);
  ctx.quadraticCurveTo(528, 382, 528, 412);
  ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.strokeStyle = scooter; ctx.stroke();
  rrect(ctx, 478, 366, 40, 11, 5, '#2c2620');
  line(ctx, 522, 384, 534, 352, 6, scooter);
  line(ctx, 522, 350, 544, 346, 5, '#22283f');
  circle(ctx, 540, 356, 6, '#ffe9a8');
  glow(ctx, 540, 356, 26, 'rgba(255,233,168,0.4)');

  // Dumpster with a cat, poster and steam vent.
  rrect(ctx, 96, 356, 76, 42, 5, '#2f6d5a');
  rect(ctx, 96, 356, 76, 8, '#265846');
  line(ctx, 118, 366, 118, 394, 3, 'rgba(0,0,0,0.25)');
  line(ctx, 150, 366, 150, 394, 3, 'rgba(0,0,0,0.25)');
  if (!d.has('alleyCat')) {
    ellipse(ctx, 132, 348, 16, 9, '#141824');
    circle(ctx, 146, 341, 8, '#141824');
    poly(ctx, [[140, 336], [142, 327], [147, 335]], '#141824');
    poly(ctx, [[148, 335], [153, 327], [154, 336]], '#141824');
    circle(ctx, 148, 340, 1.6, '#ffd98c');
    ctx.beginPath();
    ctx.moveTo(117, 346);
    ctx.quadraticCurveTo(104, 338, 108, 324);
    ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.strokeStyle = '#141824'; ctx.stroke();
  }
  // Poster on the mid building: sun or moon motif.
  rrect(ctx, 332, 282, 40, 52, 3, '#f2ead8');
  if (d.has('poster')) {
    circle(ctx, 352, 302, 11, '#34295c');
    circle(ctx, 358, 298, 9, '#f2ead8');
  } else {
    circle(ctx, 352, 302, 11, '#e8872c');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, 352 + Math.cos(a) * 14, 302 + Math.sin(a) * 14,
        352 + Math.cos(a) * 18, 302 + Math.sin(a) * 18, 2.6, '#e8872c');
    }
  }
  rect(ctx, 340, 322, 24, 4, '#8a7a68');
  rect(ctx, 344, 329, 16, 3, '#a89880');
  // Steam from a street vent; a puff can be missing.
  rrect(ctx, 252, 424, 54, 9, 4, '#39426e');
  circle(ctx, 268, 408, 10, 'rgba(220,232,255,0.35)');
  circle(ctx, 282, 392, 13, 'rgba(220,232,255,0.28)');
  if (!d.has('steam')) circle(ctx, 296, 372, 16, 'rgba(220,232,255,0.2)');

  lampPost(ctx, 206, 404, 66, '#39426e', '#ffd98c', true);
}

// ---------------------------------------------------------------- levels ---
// Difference coordinates sit on the mutated detail. Radius is the generous
// click target around it, shrinking as the campaign gets harder.
export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor at Dawn', place: 'Postcard 1 of 5',
    time: 150, hints: 3, paint: paintHarbor,
    diffs: [
      { id: 'gull', x: 392, y: 88, r: 40, label: 'a gull near the sun' },
      { id: 'lighthouse', x: 559, y: 247, r: 42, label: 'the lighthouse stripes' },
      { id: 'sail', x: 231, y: 332, r: 40, label: 'the sail band' },
      { id: 'window', x: 196, y: 270, r: 38, label: 'a lit house window' },
      { id: 'boatFlag', x: 474, y: 310, r: 40, label: 'the fishing boat flag' },
      { id: 'barrel', x: 152, y: 400, r: 40, label: 'a quay barrel' },
      { id: 'bunting', x: 406, y: 386, r: 42, label: 'one bunting flag' },
    ],
  },
  {
    id: 'alpine', name: 'Alpine Village', place: 'Postcard 2 of 5',
    time: 160, hints: 3, paint: paintAlpine,
    diffs: [
      { id: 'smoke', x: 166, y: 250, r: 42, label: 'chimney smoke' },
      { id: 'towerStar', x: 300, y: 180, r: 38, label: 'the tower star' },
      { id: 'clock', x: 300, y: 258, r: 38, label: 'the church clock' },
      { id: 'pine', x: 452, y: 292, r: 42, label: 'a slope pine' },
      { id: 'chaletWindow', x: 522, y: 348, r: 38, label: 'a chalet window' },
      { id: 'scarf', x: 96, y: 382, r: 40, label: 'the snowman scarf' },
      { id: 'sled', x: 492, y: 424, r: 42, label: 'the sled runners' },
      { id: 'lantern', x: 196, y: 359, r: 38, label: 'a lantern glow' },
    ],
  },
  {
    id: 'desert', name: 'Desert Market', place: 'Postcard 3 of 5',
    time: 175, hints: 3, paint: paintDesert,
    diffs: [
      { id: 'finial', x: 448, y: 146, r: 38, label: 'the dome finial' },
      { id: 'lantern', x: 301, y: 290, r: 40, label: 'a market lantern' },
      { id: 'awning', x: 196, y: 302, r: 38, label: 'the stall awning' },
      { id: 'rug', x: 285, y: 335, r: 34, label: 'the rug diamond' },
      { id: 'coconuts', x: 530, y: 248, r: 40, label: 'palm coconuts' },
      { id: 'pot', x: 130, y: 392, r: 40, label: 'a clay pot' },
      { id: 'cat', x: 52, y: 388, r: 42, label: 'the wall cat' },
      { id: 'saddle', x: 509, y: 364, r: 42, label: 'the camel blanket' },
      { id: 'oranges', x: 238, y: 324, r: 34, label: 'the orange pile' },
    ],
  },
  {
    id: 'garden', name: 'Botanical Garden', place: 'Postcard 4 of 5',
    time: 185, hints: 3, paint: paintGarden,
    diffs: [
      { id: 'bird', x: 452, y: 104, r: 38, label: 'a garden bird' },
      { id: 'pane', x: 370, y: 227, r: 40, label: 'a glasshouse pane' },
      { id: 'butterfly', x: 150, y: 268, r: 38, label: 'a butterfly' },
      { id: 'sign', x: 190, y: 318, r: 42, label: 'the signpost arrow' },
      { id: 'book', x: 140, y: 345, r: 38, label: 'the bench book' },
      { id: 'topiary', x: 366, y: 300, r: 40, label: 'a topiary ball' },
      { id: 'flowers', x: 520, y: 366, r: 44, label: 'a flower bed patch' },
      { id: 'fountain', x: 300, y: 356, r: 42, label: 'the fountain jet' },
      { id: 'fountainBird', x: 260, y: 417, r: 38, label: 'the fountain bird' },
      { id: 'can', x: 460, y: 420, r: 40, label: 'the watering can' },
    ],
  },
  {
    id: 'neon', name: 'Neon Alley', place: 'Postcard 5 of 5',
    time: 200, hints: 4, paint: paintNeon,
    diffs: [
      { id: 'brightStar', x: 300, y: 52, r: 36, label: 'a bright star' },
      { id: 'neonSign', x: 172, y: 210, r: 46, label: 'the ramen sign' },
      { id: 'hotelWindow', x: 516, y: 224, r: 36, label: 'a hotel window' },
      { id: 'bulb', x: 333, y: 263, r: 38, label: 'a string light bulb' },
      { id: 'poster', x: 352, y: 302, r: 40, label: 'the poster motif' },
      { id: 'arrow', x: 354, y: 342, r: 40, label: 'the arrow sign' },
      { id: 'drinks', x: 57, y: 353, r: 38, label: 'a drink row' },
      { id: 'alleyCat', x: 132, y: 342, r: 40, label: 'the dumpster cat' },
      { id: 'steam', x: 292, y: 380, r: 42, label: 'a steam puff' },
      { id: 'scooter', x: 494, y: 392, r: 44, label: 'the scooter body' },
      { id: 'reflection', x: 331, y: 402, r: 40, label: 'a neon reflection' },
      { id: 'moon', x: 84, y: 70, r: 36, label: 'the moon' },
    ],
  },
];
