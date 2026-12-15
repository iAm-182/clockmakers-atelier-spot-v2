// Procedural scene painting: every room is drawn from shapes, twice —
// once as the original, once with the room's differences applied. Scenes
// are deliberately dense: patterned walls and rugs, crowded shelves and
// rows of near-identical objects, so each difference hides among decoys.

import { PANEL_W, PANEL_H } from "./scene-data.js";

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width || 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function star(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}
function diamond(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
  ctx.closePath();
  ctx.fill();
}

// Faint damask diamonds over the wall so flat colour never reads empty.
function paintWallpaperPattern(ctx, x0, y0, w, h, dot, step) {
  for (let y = y0 + step / 2; y < y0 + h; y += step) {
    const row = Math.round((y - y0) / step);
    for (let x = x0 + step / 2 + (row % 2) * step / 2; x < x0 + w; x += step) {
      diamond(ctx, x, y, 4, dot);
      circle(ctx, x, y, 1.6, dot);
    }
  }
}

function paintWoodFloor(ctx, y0, base, plank, grain) {
  rect(ctx, 0, y0, PANEL_W, PANEL_H - y0, base);
  for (let i = 0; i <= 10; i++) line(ctx, i * 64, y0, i * 64 - 26, PANEL_H, plank, 3);
  for (let i = 0; i < 26; i++) {
    const gx = (i * 97) % PANEL_W;
    const gy = y0 + 14 + ((i * 53) % (PANEL_H - y0 - 26));
    line(ctx, gx, gy, gx + 16, gy + 3, grain, 1.6);
  }
  rect(ctx, 0, y0, PANEL_W, 7, plank);
}

function paintPatternedRug(ctx, cx, cy, rx, ry, outer, inner, motif) {
  ellipse(ctx, cx, cy, rx, ry, outer);
  ellipse(ctx, cx, cy, rx - 12, ry - 7, inner);
  ellipse(ctx, cx, cy, rx - 30, ry - 13, outer);
  for (let i = -3; i <= 3; i++) diamond(ctx, cx + i * 26, cy, 6, motif);
  diamond(ctx, cx, cy, 9, motif);
}

function drawGear(ctx, x, y, r, teeth, fill, hub) {
  ctx.fillStyle = fill;
  for (let i = 0; i < teeth; i++) {
    const a = (Math.PI * 2 * i) / teeth;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillRect(r - 4, -4.5, 10, 9);
    ctx.restore();
  }
  circle(ctx, x, y, r, fill);
  circle(ctx, x, y, r * 0.62, hub || "#3a2a18");
  circle(ctx, x, y, r * 0.3, fill);
  circle(ctx, x, y, 3.5, "#3a2a18");
}

function drawCat(ctx, x, y, opts) {
  const body = opts.body || "#e8933a";
  const dark = opts.dark || "#b96a1e";
  ellipse(ctx, x, y, 38, 22, body);
  ellipse(ctx, x - 6, y + 8, 26, 10, dark);
  circle(ctx, x - 34, y - 13, 16, body);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x - 47, y - 23); ctx.lineTo(x - 42, y - 37); ctx.lineTo(x - 33, y - 25);
  ctx.moveTo(x - 27, y - 26); ctx.lineTo(x - 20, y - 37); ctx.lineTo(x - 17, y - 23);
  ctx.fill();
  ctx.fillStyle = "#f7c8c8";
  ctx.beginPath();
  ctx.moveTo(x - 43, y - 26); ctx.lineTo(x - 41, y - 32); ctx.lineTo(x - 36, y - 26);
  ctx.fill();
  if (opts.eyesClosed) {
    line(ctx, x - 42, y - 14, x - 35, y - 14, "#2b2118", 2.2);
    line(ctx, x - 31, y - 14, x - 24, y - 14, "#2b2118", 2.2);
  } else {
    circle(ctx, x - 39, y - 14, 2.6, "#2b2118");
    circle(ctx, x - 28, y - 14, 2.6, "#2b2118");
  }
  circle(ctx, x - 33, y - 8, 2, "#c0392b");
  ctx.strokeStyle = body;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 33, y - 5);
  ctx.quadraticCurveTo(x + 58, y - 30, x + 48, y - 46);
  ctx.stroke();
  const stripes = opts.tailStripes ?? 3;
  for (let i = 0; i < stripes; i++) {
    const t = 0.22 + i * 0.24;
    const sx = x + 33 + 23 * t;
    const sy = y - 5 - 36 * t;
    line(ctx, sx - 5, sy, sx + 5, sy - 4, dark, 4.5);
  }
  line(ctx, x - 44, y - 6, x - 56, y - 9, "#2b2118", 1.4);
  line(ctx, x - 44, y - 3, x - 56, y - 2, "#2b2118", 1.4);
  if (opts.bell) {
    ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x - 34, y - 2, 13, 0.4, 2.4); ctx.stroke();
    circle(ctx, x - 34, y + 9, 4.5, "#e8b84b");
  }
}

function drawBookRow(ctx, x, yBase, count, palette, skipIndex, shadeIndex, shadeColour) {
  for (let i = 0; i < count; i++) {
    if (i === skipIndex) continue;
    const bx = x + i * 20;
    const bh = 40 + ((i * 7) % 9);
    const col = i === shadeIndex ? shadeColour : palette[i % palette.length];
    rect(ctx, bx, yBase - bh, 16, bh, col);
    rect(ctx, bx + 3, yBase - bh + 6, 10, 4, "#f4e9c8");
    rect(ctx, bx + 3, yBase - 10, 10, 3, "#f4e9c8");
  }
}

function drawJarRow(ctx, x, yBase, count, palette, shadeIndex, shadeColour) {
  for (let i = 0; i < count; i++) {
    const jx = x + i * 34;
    const col = i === shadeIndex ? shadeColour : palette[i % palette.length];
    rect(ctx, jx, yBase - 27, 24, 27, col);
    rect(ctx, jx + 4, yBase - 34, 16, 8, "#5b3c22");
    rect(ctx, jx + 4, yBase - 20, 16, 9, "rgba(255,250,235,0.85)");
    circle(ctx, jx + 12, yBase - 15.5, 3, col);
  }
}

function drawCandle(ctx, x, yBase, lit) {
  rect(ctx, x, yBase - 30, 10, 30, "#f4e9c8");
  rect(ctx, x, yBase - 30, 10, 4, "#e6d5b3");
  ellipse(ctx, x + 5, yBase + 2, 9, 3, "#8a6d45");
  if (lit) {
    ellipse(ctx, x + 5, yBase - 39, 4.5, 9, "#ffb347");
    ellipse(ctx, x + 5, yBase - 37, 2.2, 5, "#ffe9a3");
  } else {
    line(ctx, x + 5, yBase - 30, x + 5, yBase - 35, "#3a2a18", 2);
  }
}

function drawPictureFrame(ctx, x, y, w, h, kind) {
  rect(ctx, x, y, w, h, "#5b3c22");
  rect(ctx, x + 5, y + 5, w - 10, h - 10, "#fdf6e0");
  if (kind === "sun") {
    circle(ctx, x + w / 2, y + h * 0.38, w * 0.18, "#e8b84b");
    line(ctx, x + 6, y + h - 8, x + w / 2, y + h * 0.55, "#2f6f6a", 3);
    line(ctx, x + w / 2, y + h * 0.55, x + w - 6, y + h - 8, "#2f6f6a", 3);
  } else if (kind === "gear") {
    drawGear(ctx, x + w / 2, y + h / 2, w * 0.26, 8, "#c9973f", "#fdf6e0");
  } else {
    ctx.strokeStyle = "#2471a3"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h * 0.7);
    ctx.lineTo(x + w * 0.35, y + h * 0.7); ctx.lineTo(x + w * 0.35, y + h * 0.4);
    ctx.lineTo(x + w * 0.6, y + h * 0.4); ctx.lineTo(x + w * 0.6, y + h * 0.25);
    ctx.lineTo(x + w - 10, y + h * 0.25);
    ctx.stroke();
    circle(ctx, x + w - 10, y + h * 0.25, 4, "#c0392b");
  }
}

function drawHangingLamp(ctx, x, shadeColour) {
  line(ctx, x, 0, x, 38, "#3a2a18", 3);
  circle(ctx, x, 40, 4, "#c9973f");
  ctx.fillStyle = shadeColour;
  ctx.beginPath();
  ctx.moveTo(x - 32, 72); ctx.lineTo(x + 32, 72); ctx.lineTo(x + 14, 42); ctx.lineTo(x - 14, 42);
  ctx.closePath(); ctx.fill();
  circle(ctx, x, 76, 9, "#ffe9a3");
  ctx.fillStyle = "rgba(255,233,163,0.16)";
  ctx.beginPath();
  ctx.moveTo(x - 30, 74); ctx.lineTo(x + 30, 74); ctx.lineTo(x + 74, 190); ctx.lineTo(x - 74, 190);
  ctx.closePath(); ctx.fill();
}

function drawClockFace(ctx, cx, cy, r, hourAngle, minuteAngle) {
  circle(ctx, cx, cy, r + 7, "#5b3c22");
  circle(ctx, cx, cy, r, "#fdf6e0");
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    const long = i % 3 === 0;
    line(ctx, cx + Math.cos(a) * (r - (long ? 11 : 7)), cy + Math.sin(a) * (r - (long ? 11 : 7)),
      cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), "#5b3c22", long ? 3.4 : 2);
  }
  line(ctx, cx, cy, cx + Math.cos(hourAngle) * r * 0.5, cy + Math.sin(hourAngle) * r * 0.5, "#2b2118", 5);
  line(ctx, cx, cy, cx + Math.cos(minuteAngle) * r * 0.74, cy + Math.sin(minuteAngle) * r * 0.74, "#2b2118", 3.4);
  circle(ctx, cx, cy, 4, "#c0392b");
}

function drawPlantPot(ctx, x, yBase, potColour, leafColour, scale) {
  const s = scale || 1;
  rect(ctx, x - 16 * s, yBase - 26 * s, 32 * s, 26 * s, potColour);
  rect(ctx, x - 19 * s, yBase - 32 * s, 38 * s, 8 * s, potColour);
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    const lx = x + Math.cos(a) * 34 * s;
    const ly = yBase - 32 * s + Math.sin(a) * 34 * s;
    line(ctx, x, yBase - 30 * s, lx, ly, leafColour, 4 * s);
    ellipse(ctx, lx, ly, 7 * s, 4.5 * s, leafColour);
  }
}

function paintAtelierScene(ctx, alt) {
  rect(ctx, 0, 0, PANEL_W, 350, "#e8d5ae");
  paintWallpaperPattern(ctx, 0, 0, PANEL_W, 350, "rgba(160,120,70,0.30)", 46);
  paintWoodFloor(ctx, 350, "#8a5f36", "#75502c", "rgba(90,60,30,0.5)");
  // window with curtains, moon and eight stars
  rect(ctx, 36, 26, 140, 150, "#5b3c22");
  rect(ctx, 44, 34, 124, 134, "#1d2a4a");
  circle(ctx, 140, 64, 17, "#f4e9c8");
  circle(ctx, 134, 58, 3.4, "#ddd0a8"); circle(ctx, 146, 72, 2.6, "#ddd0a8");
  star(ctx, 66, 54, 6, "#ffe9a3");
  star(ctx, 96, 86, 5, "#ffe9a3");
  star(ctx, 128, 50, 4.4, "#ffe9a3");
  star(ctx, 70, 120, 5, "#ffe9a3");
  star(ctx, 140, 128, 5, "#ffe9a3");
  if (!alt("window-star")) star(ctx, 104, 140, 6.5, "#fff3b0");
  star(ctx, 150, 88, 4.4, "#ffe9a3");
  star(ctx, 56, 148, 4, "#ffe9a3");
  line(ctx, 106, 34, 106, 168, "#5b3c22", 5);
  line(ctx, 44, 101, 168, 101, "#5b3c22", 5);
  rect(ctx, 30, 176, 152, 9, "#7a5230");
  ctx.fillStyle = "#a63d40";
  ctx.beginPath(); ctx.moveTo(36, 26); ctx.lineTo(58, 26); ctx.lineTo(50, 120); ctx.lineTo(36, 140); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(176, 26); ctx.lineTo(154, 26); ctx.lineTo(162, 120); ctx.lineTo(176, 140); ctx.closePath(); ctx.fill();
  // wall calendar (decoy)
  rect(ctx, 196, 40, 46, 58, "#fdf6e0");
  rect(ctx, 196, 40, 46, 13, "#c0392b");
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) rect(ctx, 201 + c * 8, 58 + r * 9, 5, 5, "#d9c9a3");
  drawHangingLamp(ctx, 300, "#2f6f6a");
  // shelf A: six jars and a teapot
  rect(ctx, 196, 150, 210, 9, "#7a5230");
  rect(ctx, 206, 159, 8, 12, "#5b3c22"); rect(ctx, 388, 159, 8, 12, "#5b3c22");
  drawJarRow(ctx, 204, 150, 6, ["#c0392b", "#2f6f6a", "#e8b84b", "#2471a3", "#8e44ad", "#1e8449"],
    alt("jar-color") ? 2 : -1, "#d97b29");
  ellipse(ctx, 392, 140, 11, 9, "#5d6d7e");
  line(ctx, 382, 138, 374, 132, "#5d6d7e", 4);
  // shelf B: nine books and a small clock
  rect(ctx, 196, 212, 210, 9, "#7a5230");
  rect(ctx, 206, 221, 8, 12, "#5b3c22"); rect(ctx, 388, 221, 8, 12, "#5b3c22");
  drawBookRow(ctx, 204, 212, 9, ["#8e44ad", "#2471a3", "#b03a2e", "#1e8449", "#ca6f1e", "#2f6f6a"],
    alt("missing-book") ? 4 : -1, -1, "");
  circle(ctx, 396, 196, 11, "#fdf6e0");
  ctx.strokeStyle = "#5b3c22"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(396, 196, 11, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 396, 196, 396, 189, "#2b2118", 2.4);
  line(ctx, 396, 196, 402, 199, "#2b2118", 2);
  // shelf C: tools (decoy shelf — no difference hides here)
  rect(ctx, 196, 274, 210, 9, "#7a5230");
  rect(ctx, 206, 283, 8, 12, "#5b3c22"); rect(ctx, 388, 283, 8, 12, "#5b3c22");
  line(ctx, 216, 246, 216, 272, "#8a6d45", 5);
  rect(ctx, 204, 238, 26, 10, "#5d6d7e");
  line(ctx, 246, 272, 252, 248, "#5d6d7e", 5);
  circle(ctx, 253, 245, 6, "#5d6d7e");
  for (let i = 0; i < 3; i++) {
    line(ctx, 274 + i * 16, 272, 274 + i * 16, 252, "#5d6d7e", 3.4);
    rect(ctx, 270 + i * 16, 242, 8, 12, ["#c0392b", "#e8b84b", "#2471a3"][i]);
  }
  rect(ctx, 330, 252, 40, 22, "#b03a2e");
  rect(ctx, 330, 252, 40, 6, "#7a241c");
  rect(ctx, 344, 246, 12, 7, "#5b3c22");
  ellipse(ctx, 390, 264, 9, 10, "#c9973f");
  line(ctx, 390, 254, 390, 246, "#c9973f", 4);
  // wall clock and gear cluster
  drawClockFace(ctx, 500, 104, 40, alt("clock-hands") ? -0.5 : -2.3, alt("clock-hands") ? 2.7 : 0.7);
  drawGear(ctx, 512, 214, alt("gear-size") ? 40 : 30, 10, "#c9973f");
  drawGear(ctx, 462, 254, 16, 8, "#a67c52");
  drawGear(ctx, 548, 264, 13, 8, "#8a6d45");
  drawGear(ctx, 478, 196, 11, 8, "#b98d4f");
  drawGear(ctx, 554, 198, 10, 8, "#a67c52");
  // picture frames
  drawPictureFrame(ctx, 46, 208, 66, 84, "sun");
  drawPictureFrame(ctx, 126, 216, 50, 62, "gear");
  // workbench with vice, gear pile, mug, candles, scrolls
  rect(ctx, 180, 330, 300, 15, "#7a5230");
  rect(ctx, 196, 345, 15, 62, "#5b3c22");
  rect(ctx, 449, 345, 15, 62, "#5b3c22");
  rect(ctx, 196, 312, 30, 18, "#3a2a18");
  rect(ctx, 222, 304, 8, 14, "#5d6d7e");
  drawGear(ctx, 262, 322, 11, 8, "#c9973f");
  drawGear(ctx, 282, 326, 8, 8, "#a67c52");
  const mugColour = alt("mug-color") ? "#2471a3" : "#c0392b";
  rect(ctx, 310, 306, 19, 24, mugColour);
  rect(ctx, 310, 306, 19, 5, "#f4e9c8");
  ctx.strokeStyle = mugColour; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(333, 318, 6.5, -1.2, 1.2); ctx.stroke();
  for (let i = 0; i < 4; i++) drawCandle(ctx, 366 + i * 20, 330, !(i === 2 && alt("candle-flame")));
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = "#f4e9c8"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(452 + i * 4, 322 - i * 3, 7, 0, Math.PI * 2); ctx.stroke();
    line(ctx, 452 + i * 4, 322 - i * 3, 446 + i * 4, 330, "#f4e9c8", 4);
  }
  // rug, cat, plant, stool
  paintPatternedRug(ctx, 130, 442, 112, 30, "#a63d40", "#c85a5e", "#f4e9c8");
  drawCat(ctx, 118, 424, { tailStripes: alt("cat-tail") ? 2 : 3 });
  drawPlantPot(ctx, 540, 462, "#b03a2e", "#1e8449", 1.15);
  ellipse(ctx, 478, 436, 26, 8, "#a67c52");
  line(ctx, 460, 442, 456, 472, "#7a5230", 6);
  line(ctx, 478, 443, 478, 474, "#7a5230", 6);
  line(ctx, 496, 442, 500, 472, "#7a5230", 6);
}

function paintMarketScene(ctx, alt) {
  rect(ctx, 0, 0, PANEL_W, 380, "#232a4d");
  paintWallpaperPattern(ctx, 0, 0, PANEL_W, 380, "rgba(255,233,163,0.10)", 58);
  rect(ctx, 0, 380, PANEL_W, 120, "#4a3a5e");
  for (let i = 0; i < 12; i++) ellipse(ctx, (i * 113) % PANEL_W, 396 + (i % 3) * 30, 26, 7, "rgba(0,0,0,0.18)");
  for (let i = 0; i < 24; i++) ellipse(ctx, (i * 67) % PANEL_W, 388 + (i % 5) * 22, 12, 3.4, "rgba(255,255,255,0.07)");
  paintPatternedRug(ctx, 310, 452, 190, 26, "#6e3b5e", "#7d4a6e", "#e8b84b");
  star(ctx, 40, 36, 5, "#ffe9a3"); star(ctx, 120, 22, 4, "#ffe9a3"); star(ctx, 250, 30, 5, "#ffe9a3");
  star(ctx, 330, 48, 4, "#ffe9a3"); star(ctx, 420, 26, 4.4, "#ffe9a3"); star(ctx, 90, 70, 4, "#ffe9a3");
  star(ctx, 200, 58, 4, "#ffe9a3"); star(ctx, 580, 120, 4, "#ffe9a3"); star(ctx, 24, 150, 4, "#ffe9a3");
  circle(ctx, 536, 60, 22, "#f4e9c8");
  circle(ctx, 528, 54, 4.4, "#ddd0a8"); circle(ctx, 544, 68, 3.2, "#ddd0a8");
  // two strings of lights, eight bulbs each
  const bulbColours = ["#ffb347", "#ff6b81", "#7bed9f", "#70a1ff", "#eccc68", "#ff7f50", "#a29bfe", "#7bed9f"];
  function stringLights(x0, y0, x1, y1, sag, altIndex) {
    ctx.strokeStyle = "#f4e9c8"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.5) / 8;
      const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
      const col = i === altIndex ? "#ff4757" : bulbColours[i];
      circle(ctx, bx, by + 7, 5.5, col);
      circle(ctx, bx, by + 7, 10, "rgba(255,200,100,0.12)");
      rect(ctx, bx - 2, by, 4, 4, "#3a2a18");
    }
  }
  stringLights(16, 108, 306, 84, 34, -1);
  stringLights(306, 84, 592, 122, 36, alt("bulb-color") ? 4 : -1);
  // five hanging lanterns
  line(ctx, 30, 104, 290, 104, "#8a6d45", 4);
  for (let i = 0; i < 5; i++) {
    const lx = 60 + i * 50;
    line(ctx, lx, 104, lx, 134, "#f4e9c8", 2);
    const lit = !(i === 2 && alt("lantern-dark"));
    ellipse(ctx, lx, 152, 14, 18, lit ? "#ffb347" : "#6e5a4a");
    ellipse(ctx, lx, 152, 8, 12, lit ? "#ffd98a" : "#7a675a");
    rect(ctx, lx - 9, 132, 18, 6, "#c0392b");
    rect(ctx, lx - 9, 166, 18, 6, "#c0392b");
    line(ctx, lx, 172, lx, 184, "#e8b84b", 2.4);
  }
  // awning with nine stripes
  const stripes = alt("awning-stripe") ? 8 : 9;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? "#c0392b" : "#f4e9c8";
    ctx.beginPath();
    ctx.moveTo(330 + i * 29, 132); ctx.lineTo(359 + i * 29, 132);
    ctx.lineTo(365 + i * 29, 186); ctx.lineTo(336 + i * 29, 186);
    ctx.closePath(); ctx.fill();
  }
  rect(ctx, 330, 126, 262, 8, "#5b3c22");
  // shop sign
  rect(ctx, 408, 192, 124, 46, "#5b3c22");
  rect(ctx, 414, 198, 112, 34, "#f4e9c8");
  ctx.fillStyle = "#2b2118"; ctx.font = "bold 17px Georgia"; ctx.textAlign = "center";
  ctx.fillText(alt("sign-letter") ? "TEA & PIE" : "TEA & PIES", 470, 222);
  // bunting, seven flags
  line(ctx, 24, 192, 330, 232, "#f4e9c8", 2);
  const flagColours = ["#e8b84b", "#2f6f6a", "#c0392b", "#8e44ad", "#2471a3", "#e67e22", "#1e8449"];
  for (let i = 0; i < 7; i++) {
    const fx = 48 + i * 42, fy = 198 + i * 4.6;
    const col = i === 3 && alt("flag-color") ? "#e67e22" : flagColours[i];
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 26, fy + 3); ctx.lineTo(fx + 13, fy + 24); ctx.closePath(); ctx.fill();
  }
  // stall counter with crates, bottles, jars, bread
  rect(ctx, 90, 330, 430, 15, "#7a5230");
  rect(ctx, 112, 345, 17, 64, "#5b3c22");
  rect(ctx, 478, 345, 17, 64, "#5b3c22");
  rect(ctx, 116, 302, 72, 28, "#a67c52");
  rect(ctx, 116, 302, 72, 7, "#8a6d45");
  const apples = alt("apple-missing") ? 8 : 9;
  for (let i = 0; i < apples; i++) {
    const ax = 130 + (i % 3) * 22, ay = 298 - Math.floor(i / 3) * 15;
    circle(ctx, ax, ay, 9, "#c0392b");
    circle(ctx, ax - 3, ay - 3, 2.6, "#e88a7a");
    line(ctx, ax, ay - 8, ax + 2, ay - 14, "#1e8449", 2.2);
  }
  rect(ctx, 206, 304, 66, 26, "#8a6d45");
  for (let i = 0; i < 6; i++) {
    const ox = 218 + (i % 3) * 20, oy = 300 - Math.floor(i / 3) * 14;
    circle(ctx, ox, oy, 8.4, "#e67e22");
    circle(ctx, ox, oy - 7, 2, "#1e8449");
  }
  ellipse(ctx, 300, 322, 26, 10, "#a67c52");
  for (let i = 0; i < 4; i++) ellipse(ctx, 286 + i * 10, 312 - (i % 2) * 5, 9, 6, "#e0aa6e");
  for (let i = 0; i < 5; i++) {
    const bx = 330 + i * 30;
    rect(ctx, bx, 290, 17, 40, "#1e6f5c");
    rect(ctx, bx + 5, 278, 7, 14, "#1e6f5c");
    rect(ctx, bx + 5, 274, 7, 5, "#c0392b");
    rect(ctx, bx + 2, 302, 13, 15, i === 2 && alt("bottle-label") ? "#8e44ad" : "#e8b84b");
  }
  drawJarRow(ctx, 486, 330, 1, ["#2471a3"], -1, "");
  ellipse(ctx, 500, 318, 12, 10, "#e8b84b");
  // fish tray, stool, barrel, cat
  rect(ctx, 76, 396, 92, 17, "#8a6d45");
  rect(ctx, 76, 396, 92, 5, "#6e5a4a");
  const fish = alt("fish-missing") ? 3 : 4;
  for (let i = 0; i < fish; i++) {
    const fx = 92 + i * 24;
    ellipse(ctx, fx, 394, 12, 5.4, "#7fb3d5");
    ctx.fillStyle = "#7fb3d5";
    ctx.beginPath(); ctx.moveTo(fx + 10, 394); ctx.lineTo(fx + 19, 388); ctx.lineTo(fx + 19, 400); ctx.closePath(); ctx.fill();
    circle(ctx, fx - 6, 393, 1.7, "#1d2a4a");
  }
  ellipse(ctx, 300, 404, 27, 8, "#a67c52");
  line(ctx, 282, 410, 278, 444, "#7a5230", 6);
  if (!alt("stool-leg")) line(ctx, 300, 411, 300, 446, "#7a5230", 6);
  line(ctx, 318, 410, 322, 444, "#7a5230", 6);
  rect(ctx, 506, 388, 34, 52, "#6e4a2f");
  line(ctx, 506, 402, 540, 402, "#4a3220", 4);
  line(ctx, 506, 426, 540, 426, "#4a3220", 4);
  ellipse(ctx, 523, 388, 17, 5, "#8a6d45");
  ellipse(ctx, 452, 452, 56, 13, "#2f6f6a");
  ellipse(ctx, 452, 450, 44, 9, "#3a8a84");
  drawCat(ctx, 452, 430, { body: "#5d6d7e", dark: "#42505e", eyesClosed: alt("cat-eyes") });
  // herb bundles hanging from the awning edge
  for (const hx of [356, 556]) {
    line(ctx, hx, 186, hx, 204, "#f4e9c8", 2);
    for (let i = 0; i < 5; i++) line(ctx, hx, 204, hx - 8 + i * 4, 226, "#1e8449", 3);
    ellipse(ctx, hx, 230, 10, 6, "#27ae60");
  }
  rect(ctx, 196, 420, 58, 40, "#6e4a2f");
  rect(ctx, 204, 428, 42, 9, "#e8b84b");
  rect(ctx, 204, 442, 42, 6, "#c0392b");
}

function drawFlower(ctx, x, y, petal, centre, r) {
  line(ctx, x, y + r + 16, x, y + 4, "#1e8449", 3.4);
  ellipse(ctx, x - 6, y + r + 8, 6, 3.4, "#27ae60");
  for (let p = 0; p < 6; p++) {
    const a = (Math.PI * 2 * p) / 6;
    circle(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.55, petal);
  }
  circle(ctx, x, y, r * 0.42, centre);
}

function drawBird(ctx, x, y, colour) {
  ellipse(ctx, x, y, 15, 9.5, colour);
  circle(ctx, x + 13, y - 8, 7.5, colour);
  ctx.fillStyle = "#e8b84b";
  ctx.beginPath(); ctx.moveTo(x + 20, y - 8); ctx.lineTo(x + 29, y - 5); ctx.lineTo(x + 20, y - 2); ctx.closePath(); ctx.fill();
  ellipse(ctx, x - 3, y, 8.5, 5, "rgba(0,0,0,0.22)");
  circle(ctx, x + 15, y - 9, 1.7, "#1d2a4a");
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 26, y - 6); ctx.lineTo(x - 24, y + 5); ctx.closePath(); ctx.fill();
}

function drawButterfly(ctx, x, y, colour, pale) {
  ellipse(ctx, x - 9, y - 5, 10, 7, colour);
  ellipse(ctx, x + 9, y - 5, 10, 7, colour);
  ellipse(ctx, x - 8, y + 6, 8, 6, pale);
  ellipse(ctx, x + 8, y + 6, 8, 6, pale);
  circle(ctx, x - 9, y - 5, 2.4, "#f4e9c8");
  circle(ctx, x + 9, y - 5, 2.4, "#f4e9c8");
  line(ctx, x, y - 9, x, y + 10, "#2b2118", 3.2);
  line(ctx, x, y - 9, x - 7, y - 16, "#2b2118", 1.8);
  line(ctx, x, y - 9, x + 7, y - 16, "#2b2118", 1.8);
}

function paintGlasshouseScene(ctx, alt) {
  rect(ctx, 0, 0, PANEL_W, 380, "#bfe3d0");
  paintWallpaperPattern(ctx, 0, 0, PANEL_W, 380, "rgba(74,122,94,0.16)", 52);
  rect(ctx, 0, 380, PANEL_W, 120, "#7a9e6e");
  for (let i = 0; i < 30; i++) {
    const gx = (i * 83) % PANEL_W;
    line(ctx, gx, 470 - (i % 4) * 16, gx + 4, 458 - (i % 4) * 16, "#5e8a54", 2.2);
  }
  // five glass roof panes and the sun behind the last one
  for (let i = 0; i < 5; i++) {
    const px = 30 + i * 118;
    rect(ctx, px, 24, 108, 104, i === 2 && alt("glass-pane") ? "#a9cce3" : "#dff3ea");
    ctx.strokeStyle = "#4a7a5e"; ctx.lineWidth = 3.4; ctx.strokeRect(px, 24, 108, 104);
    line(ctx, px + 54, 24, px + 54, 128, "#4a7a5e", 2.6);
    line(ctx, px, 76, px + 108, 76, "#4a7a5e", 2.6);
    line(ctx, px + 14, 118, px + 52, 36, "rgba(255,255,255,0.55)", 5);
  }
  ellipse(ctx, 84, 56, 26, 10, "rgba(255,255,255,0.75)");
  ellipse(ctx, 104, 50, 18, 8, "rgba(255,255,255,0.75)");
  ellipse(ctx, 432, 100, 24, 9, "rgba(255,255,255,0.7)");
  ellipse(ctx, 448, 94, 16, 7, "rgba(255,255,255,0.7)");
  for (const [lx, ly] of [[196, 108], [212, 96], [180, 96], [330, 112], [348, 100]]) {
    ellipse(ctx, lx, ly, 10, 5, "rgba(74,122,94,0.4)");
  }
  const rays = alt("sun-ray") ? 7 : 8;
  for (let i = 0; i < rays; i++) {
    const a = (Math.PI * 2 * i) / 8;
    line(ctx, 540 + Math.cos(a) * 29, 70 + Math.sin(a) * 29, 540 + Math.cos(a) * 41, 70 + Math.sin(a) * 41, "#f0b429", 4.4);
  }
  circle(ctx, 540, 70, 23, "#f7dc6f");
  circle(ctx, 533, 64, 4, "#f0b429");
  // three hanging planters
  for (const hx of [90, 300, 500]) {
    line(ctx, hx - 14, 128, hx, 150, "#6e4a2f", 2.4);
    line(ctx, hx + 14, 128, hx, 150, "#6e4a2f", 2.4);
    ctx.fillStyle = "#ca6f1e";
    ctx.beginPath(); ctx.moveTo(hx - 20, 150); ctx.lineTo(hx + 20, 150); ctx.lineTo(hx + 13, 172); ctx.lineTo(hx - 13, 172); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      ellipse(ctx, hx + Math.cos(a) * 22, 150 + Math.sin(a) * 20, 8, 5, "#27ae60");
      line(ctx, hx + Math.cos(a) * 18, 162, hx + Math.cos(a) * 26, 182, "#1e8449", 2.6);
    }
  }
  // branch with two birds
  line(ctx, 56, 196, 292, 170, "#6e4a2f", 8);
  line(ctx, 150, 186, 190, 162, "#6e4a2f", 5);
  ellipse(ctx, 120, 180, 12, 6, "#27ae60");
  ellipse(ctx, 252, 168, 12, 6, "#27ae60");
  drawBird(ctx, 150, 176, "#2471a3");
  if (!alt("bird-missing")) drawBird(ctx, 216, 168, "#c0392b");
  // climbing vine with six flowers
  ctx.strokeStyle = "#1e8449"; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(36, 384); ctx.quadraticCurveTo(24, 260, 44, 140); ctx.stroke();
  const vineFlowers = [160, 200, 240, 280, 320, 356];
  vineFlowers.forEach((vy, i) => {
    ellipse(ctx, 30 + (i % 2) * 12, vy + 14, 8, 5, "#27ae60");
    if (!(vy === 240 && alt("vine-flower"))) drawFlower(ctx, 40, vy, "#e84393", "#f7dc6f", 8);
  });
  // tall monstera left-centre and a rose trellis on the right wall
  drawPlantPot(ctx, 104, 392, "#8e44ad", "#1e8449", 1.5);
  ctx.strokeStyle = "#6e4a2f"; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) line(ctx, 492 + i * 30, 248, 492 + i * 30, 348, "#6e4a2f", 3);
  for (let i = 0; i < 4; i++) line(ctx, 484, 258 + i * 28, 590, 258 + i * 28, "#6e4a2f", 3);
  ctx.strokeStyle = "#1e8449"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(500, 348); ctx.quadraticCurveTo(540, 290, 520, 252); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(560, 348); ctx.quadraticCurveTo(530, 300, 566, 258); ctx.stroke();
  for (const [rx, ry] of [[512, 300], [548, 282], [528, 262], [566, 318], [500, 330], [580, 272]]) {
    circle(ctx, rx, ry, 6, "#e84393");
    circle(ctx, rx, ry, 2.6, "#f7dc6f");
    ellipse(ctx, rx + 9, ry + 5, 6, 3.6, "#27ae60");
  }
  // two butterflies and a bee
  drawButterfly(ctx, 430, 180, "#8e44ad", "#a569bd");
  if (!alt("butterfly-missing")) drawButterfly(ctx, 486, 226, "#2471a3", "#5dade2");
  ellipse(ctx, 204, 356, 9, 6.5, "#f0b429");
  line(ctx, 200, 350, 200, 362, "#2b2118", 3);
  line(ctx, 206, 350, 206, 362, "#2b2118", 3);
  ellipse(ctx, 204, 346, 7, 4, "rgba(255,255,255,0.8)");
  // bench with fern, tools and seed packets
  rect(ctx, 240, 352, 200, 13, "#7a5230");
  rect(ctx, 254, 365, 13, 52, "#5b3c22");
  rect(ctx, 413, 365, 13, 52, "#5b3c22");
  const fronds = alt("fern-frond") ? 6 : 7;
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    const fx = 330 + Math.cos(a) * 62, fy = 322 + Math.sin(a) * 62;
    ctx.strokeStyle = "#1e8449"; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(330, 322); ctx.quadraticCurveTo(330 + Math.cos(a) * 34, 322 + Math.sin(a) * 40, fx, fy); ctx.stroke();
    circle(ctx, fx, fy, 5.4, "#27ae60");
    circle(ctx, 330 + Math.cos(a) * 42, 322 + Math.sin(a) * 44, 3.6, "#2ecc71");
  }
  rect(ctx, 310, 322, 40, 30, "#b03a2e");
  rect(ctx, 306, 316, 48, 9, "#8e2f24");
  line(ctx, 376, 348, 392, 330, "#5d6d7e", 4.4);
  ctx.fillStyle = "#5d6d7e";
  ctx.beginPath(); ctx.moveTo(392, 330); ctx.lineTo(404, 326); ctx.lineTo(398, 338); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 3; i++) {
    rect(ctx, 252 + i * 18, 330, 14, 20, ["#e8b84b", "#e84393", "#2471a3"][i]);
    circle(ctx, 259 + i * 18, 338, 3.4, "#fdf6e0");
  }
  // watering can
  ctx.save();
  ctx.translate(452, 330);
  if (alt("watering-can")) ctx.scale(-1, 1);
  rect(ctx, -19, -9, 38, 28, "#2f6f6a");
  line(ctx, -19, 2, -36, -9, "#2f6f6a", 6.4);
  circle(ctx, -38, -10, 5.4, "#245550");
  ctx.strokeStyle = "#2f6f6a"; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.arc(21, 4, 10, -1.2, 1.2); ctx.stroke();
  ctx.restore();
  // flower bed of eight
  rect(ctx, 64, 404, 176, 10, "#6e4a2f");
  for (let i = 0; i < 8; i++) {
    const fx = 82 + i * 22;
    const col = i === 3 && alt("flower-color") ? "#7d4fa6" : ["#e84393", "#fd79a8", "#e84393", "#e84393", "#fd79a8", "#e84393", "#fd79a8", "#e84393"][i];
    drawFlower(ctx, fx, 392, col, "#f7dc6f", 9);
  }
  // row of five pots, one cracked in the twin
  for (let i = 0; i < 5; i++) {
    const px = 258 + i * 40;
    rect(ctx, px, 428, 34, 28, "#ca6f1e");
    rect(ctx, px - 3, 422, 40, 8, "#a85a14");
    line(ctx, px + 17, 422, px + 17, 406, "#1e8449", 4);
    ellipse(ctx, px + 10, 404, 7, 4.4, "#27ae60");
    ellipse(ctx, px + 24, 404, 7, 4.4, "#27ae60");
    if (i === 2 && alt("pot-crack")) {
      line(ctx, px + 10, 434, px + 19, 444, "#5b3c22", 2.4);
      line(ctx, px + 19, 444, px + 12, 454, "#5b3c22", 2.4);
    }
  }
  // seedling tray
  rect(ctx, 96, 446, 84, 16, "#7a5230");
  for (let i = 0; i < 4; i++) {
    const sx = 108 + i * 22;
    line(ctx, sx, 446, sx, 432, "#1e8449", 3);
    ellipse(ctx, sx - 6, 430, 6.4, 3.8, "#27ae60");
    ellipse(ctx, sx + 6, 430, 6.4, 3.8, "#27ae60");
    if (i === 1 && alt("seedling-leaf")) ellipse(ctx, sx, 422, 5.4, 3.6, "#2ecc71");
  }
  // mushroom cluster, hose coil, thermometer, path and snail
  const tallH = alt("mushroom-height") ? 40 : 26;
  function mushroom(x, baseY, h) {
    rect(ctx, x - 5, baseY - h, 10, h, "#f4e9c8");
    ctx.fillStyle = "#c0392b";
    ctx.beginPath(); ctx.arc(x, baseY - h, 16, Math.PI, 0); ctx.fill();
    circle(ctx, x - 6, baseY - h - 6, 3.2, "#fff");
    circle(ctx, x + 6, baseY - h - 9, 2.6, "#fff");
  }
  mushroom(500, 470, tallH);
  mushroom(530, 476, 20);
  mushroom(472, 478, 16);
  ctx.strokeStyle = "#2f6f6a"; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(562, 428, 20 - i * 6, 0, Math.PI * 2); ctx.stroke(); }
  rect(ctx, 552, 268, 14, 66, "#fdf6e0");
  ctx.strokeStyle = "#5b3c22"; ctx.lineWidth = 2.6; ctx.strokeRect(552, 268, 14, 66);
  rect(ctx, 557, 292, 4, 34, "#c0392b");
  circle(ctx, 559, 330, 5, "#c0392b");
  ellipse(ctx, 300, 478, 36, 10, "#bdc3c7");
  ellipse(ctx, 368, 488, 42, 11, "#aab3b8");
  ellipse(ctx, 440, 480, 36, 10, "#bdc3c7");
  const snailX = alt("snail-moved") ? 410 : 392;
  ellipse(ctx, snailX, 472, 17, 7.4, "#f0c987");
  circle(ctx, snailX - 6, 464, 9.5, "#ca6f1e");
  circle(ctx, snailX - 6, 464, 4.8, "#e8b84b");
  line(ctx, snailX + 13, 468, snailX + 20, 457, "#f0c987", 3.2);
  circle(ctx, snailX + 20, 457, 2.2, "#f0c987");
}

function paintLighthouseScene(ctx, alt) {
  rect(ctx, 0, 0, 270, 240, "#1d2a4a");
  rect(ctx, 270, 0, 334, 380, "#e8d5ae");
  paintWallpaperPattern(ctx, 270, 0, 334, 380, "rgba(160,120,70,0.30)", 46);
  rect(ctx, 0, 240, 270, 260, "#2471a3");
  paintWoodFloor(ctx, 380, "#8a5f36", "#75502c", "rgba(90,60,30,0.5)");
  rect(ctx, 270, 380, 334, 120, "#8a5f36");
  for (let i = 0; i < 6; i++) line(ctx, 270 + i * 64, 380, 244 + i * 64, 500, "#75502c", 3);
  rect(ctx, 266, 0, 8, 380, "#5b3c22");
  // stars and moon over the sea
  star(ctx, 36, 42, 5, "#ffe9a3");
  if (!alt("star-missing")) star(ctx, 84, 66, 6.4, "#fff3b0");
  star(ctx, 124, 34, 4.4, "#ffe9a3");
  star(ctx, 176, 54, 5, "#ffe9a3");
  star(ctx, 52, 96, 4.4, "#ffe9a3");
  star(ctx, 210, 92, 4, "#ffe9a3");
  star(ctx, 150, 84, 4, "#ffe9a3");
  star(ctx, 24, 140, 4, "#ffe9a3");
  star(ctx, 236, 140, 4, "#ffe9a3");
  circle(ctx, 232, 52, 15, "#f4e9c8");
  circle(ctx, 227, 48, 3, "#ddd0a8");
  // four gulls
  const gulls = alt("gull-missing") ? 3 : 4;
  const gullSpots = [[60, 112], [96, 124], [132, 110], [168, 122]];
  for (let i = 0; i < gulls; i++) {
    const [gx, gy] = gullSpots[i];
    ctx.strokeStyle = "#f4e9c8"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(gx - 8, gy, 8, 3.4, 5.8); ctx.stroke();
    ctx.beginPath(); ctx.arc(gx + 8, gy, 8, 3.4, 5.8); ctx.stroke();
  }
  // ship with two sails
  ctx.fillStyle = "#6e4a2f";
  ctx.beginPath(); ctx.moveTo(70, 212); ctx.lineTo(172, 212); ctx.lineTo(158, 232); ctx.lineTo(84, 232); ctx.closePath(); ctx.fill();
  rect(ctx, 70, 206, 102, 7, "#5b3c22");
  line(ctx, 121, 212, 121, 140, "#3a2a18", 4.4);
  ctx.fillStyle = "#f4e9c8";
  ctx.beginPath(); ctx.moveTo(125, 144); ctx.lineTo(125, 184); ctx.lineTo(156, 184); ctx.closePath(); ctx.fill();
  if (!alt("ship-sail")) {
    ctx.beginPath(); ctx.moveTo(117, 148); ctx.lineTo(117, 182); ctx.lineTo(90, 182); ctx.closePath(); ctx.fill();
  }
  circle(ctx, 100, 222, 3.4, "#e8b84b"); circle(ctx, 121, 222, 3.4, "#e8b84b"); circle(ctx, 142, 222, 3.4, "#e8b84b");
  // three rows of waves
  for (let r = 0; r < 3; r++) {
    ctx.strokeStyle = "#aed6f1"; ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = 0; x <= 270; x += 9) {
      const crest = alt("wave-crest") && r === 0 ? 4 : 9;
      const y = 262 + r * 42 + Math.sin(x / 17 + r * 1.3) * crest;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // rope coil and barrel on the quay
  ctx.strokeStyle = "#c9a35c"; ctx.lineWidth = 5.4;
  const loops = alt("rope-loops") ? 2 : 3;
  for (let i = 0; i < loops; i++) { ctx.beginPath(); ctx.arc(84, 420, 21 - i * 6.4, 0, Math.PI * 2); ctx.stroke(); }
  rect(ctx, 196, 404, 36, 54, "#6e4a2f");
  line(ctx, 196, 420, 232, 420, "#4a3220", 4.4);
  line(ctx, 196, 444, 232, 444, "#4a3220", 4.4);
  ellipse(ctx, 214, 404, 18, 5.4, "#8a6d45");
  // quay props: crate stack, leaning anchor, a gull on a post
  rect(ctx, 140, 438, 40, 30, "#a67c52");
  rect(ctx, 148, 414, 32, 24, "#8a6d45");
  line(ctx, 140, 438, 180, 468, "#6e4a2f", 3);
  line(ctx, 180, 438, 140, 468, "#6e4a2f", 3);
  ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(36, 428); ctx.lineTo(36, 468); ctx.stroke();
  ctx.beginPath(); ctx.arc(36, 424, 6, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(36, 458, 14, 0.3, Math.PI - 0.3); ctx.stroke();
  line(ctx, 24, 446, 48, 446, "#3a2a18", 5);
  rect(ctx, 238, 420, 8, 48, "#5b3c22");
  ellipse(ctx, 242, 414, 13, 7, "#f4e9c8");
  circle(ctx, 252, 408, 5, "#f4e9c8");
  ctx.fillStyle = "#e8b84b";
  ctx.beginPath(); ctx.moveTo(257, 408); ctx.lineTo(264, 410); ctx.lineTo(257, 412); ctx.closePath(); ctx.fill();
  // lamp housing and its beam
  rect(ctx, 500, 40, 48, 58, "#5b3c22");
  rect(ctx, 492, 32, 64, 10, "#3a2a18");
  ctx.fillStyle = "rgba(255,233,163,0.32)";
  ctx.beginPath();
  if (alt("lamp-beam")) {
    ctx.moveTo(502, 58); ctx.lineTo(274, 18); ctx.lineTo(274, 96); ctx.lineTo(502, 78);
  } else {
    ctx.moveTo(502, 58); ctx.lineTo(274, 128); ctx.lineTo(274, 206); ctx.lineTo(502, 78);
  }
  ctx.closePath(); ctx.fill();
  circle(ctx, 524, 70, 14, "#ffe9a3");
  circle(ctx, 524, 70, 7, "#fff6d8");
  // small clock and anchor picture (decoys)
  drawClockFace(ctx, 306, 52, 22, -1.2, 0.4);
  drawPictureFrame(ctx, 462, 122, 52, 66, "anchor");
  // sea chart with three islands and pins
  rect(ctx, 330, 96, 128, 92, "#fdf6e0");
  ctx.strokeStyle = "#5b3c22"; ctx.lineWidth = 3.2; ctx.strokeRect(330, 96, 128, 92);
  ctx.strokeStyle = "#a9cce3"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(336, 160); ctx.quadraticCurveTo(380, 140, 452, 162); ctx.stroke();
  ellipse(ctx, 362, 124, 15, 9.5, "#a9cce3");
  if (!alt("map-island")) ellipse(ctx, 404, 148, 12, 8.4, "#a9cce3");
  ellipse(ctx, 436, 118, 10, 7.4, "#a9cce3");
  circle(ctx, 362, 124, 3, "#c0392b");
  circle(ctx, 436, 118, 3, "#c0392b");
  // compass
  circle(ctx, 330, 232, 20, "#c9973f");
  circle(ctx, 330, 232, 15, "#fdf6e0");
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 2) * i;
    line(ctx, 330 + Math.cos(a) * 11, 232 + Math.sin(a) * 11, 330 + Math.cos(a) * 14, 232 + Math.sin(a) * 14, "#5b3c22", 2.2);
  }
  const needleA = alt("compass-needle") ? 2.2 : -0.8;
  line(ctx, 330, 232, 330 + Math.cos(needleA) * 12, 232 + Math.sin(needleA) * 12, "#c0392b", 3.4);
  line(ctx, 330, 232, 330 - Math.cos(needleA) * 9, 232 - Math.sin(needleA) * 9, "#5d6d7e", 2.6);
  // porthole
  circle(ctx, 536, 196, 27, "#5b3c22");
  circle(ctx, 536, 196, 20, alt("porthole-sea") ? "#1d2a4a" : "#2471a3");
  if (!alt("porthole-sea")) {
    star(ctx, 529, 189, 4.4, "#ffe9a3");
    ctx.strokeStyle = "#aed6f1"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(520, 206); ctx.quadraticCurveTo(536, 200, 552, 206); ctx.stroke();
  } else {
    circle(ctx, 544, 188, 5, "#f4e9c8");
  }
  // shelf with six books
  rect(ctx, 300, 300, 132, 9, "#7a5230");
  drawBookRow(ctx, 308, 300, 6, ["#b03a2e", "#2471a3", "#1e8449", "#8e44ad", "#ca6f1e", "#2f6f6a"],
    -1, alt("book-spine") ? 2 : -1, "#7d4fa6");
  // telescope (decoy)
  line(ctx, 292, 398, 332, 362, "#c9973f", 8);
  line(ctx, 306, 386, 296, 424, "#5b3c22", 4);
  line(ctx, 306, 386, 320, 424, "#5b3c22", 4);
  circle(ctx, 334, 360, 6, "#8a6d45");
  // table with kettle and two cups
  rect(ctx, 440, 356, 152, 13, "#7a5230");
  rect(ctx, 454, 369, 13, 54, "#5b3c22");
  rect(ctx, 565, 369, 13, 54, "#5b3c22");
  ellipse(ctx, 486, 342, 17, 13, "#5d6d7e");
  rect(ctx, 477, 324, 18, 8, "#3a2a18");
  line(ctx, 470, 340, 458, 332, "#5d6d7e", 5);
  if (!alt("kettle-steam")) {
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(486, 320); ctx.quadraticCurveTo(480, 308, 486, 298); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(495, 320); ctx.quadraticCurveTo(501, 308, 495, 298); ctx.stroke();
  }
  rect(ctx, 520, 340, 16, 15, "#c0392b");
  rect(ctx, 546, 340, 16, 15, "#2471a3");
  // boots, lantern, keeper's cat
  rect(ctx, 330, 428, 13, 28, "#3a2a18");
  rect(ctx, 330, 448, 24, 9, "#3a2a18");
  rect(ctx, 360, 428, 13, 28, "#3a2a18");
  if (alt("boot-turned")) rect(ctx, 349, 448, 24, 9, "#3a2a18");
  else rect(ctx, 360, 448, 24, 9, "#3a2a18");
  rect(ctx, 543, 394, 26, 32, "#3a2a18");
  rect(ctx, 547, 400, 18, 20, "#ffb347");
  ellipse(ctx, 556, 410, 5, 8, "#ffe9a3");
  ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = 3.2;
  ctx.beginPath();
  if (alt("lantern-handle")) ctx.arc(556, 394, 11, Math.PI, 0);
  else ctx.arc(556, 394, 11, 0.4, Math.PI - 0.4);
  ctx.stroke();
  drawCat(ctx, 470, 446, { body: "#34495e", dark: "#22303e", bell: !alt("cat-bell") });
}

const PAINTERS = {
  atelier: paintAtelierScene,
  market: paintMarketScene,
  glasshouse: paintGlasshouseScene,
  lighthouse: paintLighthouseScene,
};

export function paintScene(ctx, roomId, variant) {
  const alt = (id) => variant === "B";
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  PAINTERS[roomId](ctx, alt);
}
