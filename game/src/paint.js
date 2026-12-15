// Shared drawing primitives for the postcard scenes.
// Every scene is painted procedurally on a 600 by 450 stage, so the twin
// panels are the same painting with a handful of deliberate mutations.

export const STAGE_W = 600;
export const STAGE_H = 450;

// Deterministic little RNG: both panels must speckle identically.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function rrect(ctx, x, y, w, h, r, color) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function ring(ctx, x, y, r, width, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, width, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.stroke();
}

// Soft radial glow, for suns, lamps and neon.
export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function cloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 22], [24, 4, 17], [-25, 5, 16], [8, -9, 15], [-10, -7, 13]]) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(x - 38 * scale, y, 76 * scale, 12 * scale);
}

export function bird(ctx, x, y, scale, color) {
  ctx.beginPath();
  ctx.arc(x - 7 * scale, y, 7 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 7 * scale, y, 7 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.lineWidth = 2.2 * scale;
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function star(ctx, x, y, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function sparkle(ctx, x, y, r, color) {
  poly(ctx, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
    [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], color);
}

// A grid of windows; litSet holds "col,row" keys that glow.
export function windowGrid(ctx, x, y, cols, rows, dx, dy, w, h, litColor, darkColor, litSet) {
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const lit = litSet && litSet.has(c + ',' + r);
      rrect(ctx, x + c * dx, y + r * dy, w, h, 2, lit ? litColor : darkColor);
      if (lit) rect(ctx, x + c * dx + w / 2 - 0.75, y + r * dy, 1.5, h, 'rgba(90,50,10,0.35)');
    }
  }
}

// Pine tree with layered branches and a snow or shade option.
export function pine(ctx, x, y, h, color, accent) {
  rect(ctx, x - 3, y - h * 0.14, 6, h * 0.14, '#5b4030');
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const ty = y - h * 0.1 - (h * 0.82 * i) / tiers;
    const tw = h * 0.34 * (1 - i * 0.17);
    poly(ctx, [[x - tw, ty], [x + tw, ty], [x, ty - h * 0.34]], color);
    if (accent) poly(ctx, [[x - tw * 0.55, ty - h * 0.16], [x + tw * 0.2, ty - h * 0.16], [x, ty - h * 0.34]], accent);
  }
}

export function roundTree(ctx, x, y, r, trunkColor, leafColors, rng) {
  rect(ctx, x - 4, y - r * 0.9, 8, r * 0.9, trunkColor);
  line(ctx, x, y - r * 0.7, x - r * 0.5, y - r * 1.15, 5, trunkColor);
  line(ctx, x, y - r * 0.75, x + r * 0.45, y - r * 1.2, 5, trunkColor);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const d = r * (0.35 + rng() * 0.4);
    circle(ctx, x + Math.cos(a) * d, y - r * 1.35 + Math.sin(a) * d * 0.72, r * (0.42 + rng() * 0.2),
      leafColors[i % leafColors.length]);
  }
  circle(ctx, x, y - r * 1.45, r * 0.55, leafColors[0]);
}

export function lampPost(ctx, x, y, h, poleColor, bulbColor, lit) {
  rect(ctx, x - 2.5, y - h, 5, h, poleColor);
  rrect(ctx, x - 8, y - h - 16, 16, 18, 4, poleColor);
  circle(ctx, x, y - h - 7, 5.5, bulbColor);
  if (lit) glow(ctx, x, y - h - 7, 34, 'rgba(255,214,130,0.35)');
  ellipse(ctx, x, y + 3, 16, 4, 'rgba(0,0,0,0.18)');
}

// Speckle texture inside a region, same pattern on both panels.
export function speckle(ctx, rng, x, y, w, h, count, colors, size) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    ctx.globalAlpha = 0.25 + rng() * 0.5;
    ctx.fillRect(x + rng() * w, y + rng() * h, size * (0.6 + rng()), size * 0.7);
  }
  ctx.globalAlpha = 1;
}

// Striped awning with a scalloped hem.
export function awning(ctx, x, y, w, h, colorA, colorB) {
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x + (w / stripes) * i;
    poly(ctx, [[sx, y], [sx + w / stripes, y], [sx + w / stripes + 4, y + h], [sx + 4, y + h]],
      i % 2 === 0 ? colorA : colorB);
    circle(ctx, sx + w / stripes / 2 + 4, y + h - 1, w / stripes / 2.6, i % 2 === 0 ? colorA : colorB);
  }
}

// Bunting: a sagging string of triangle flags between two points.
export function bunting(ctx, x1, y1, x2, y2, sag, colors, flipIndex, flipColor) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(40,30,30,0.55)';
  ctx.stroke();
  const flags = 9;
  for (let i = 0; i < flags; i++) {
    const t = (i + 0.5) / flags;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    const color = i === flipIndex ? flipColor : colors[i % colors.length];
    poly(ctx, [[px - 8, py], [px + 8, py], [px, py + 15]], color);
  }
}
