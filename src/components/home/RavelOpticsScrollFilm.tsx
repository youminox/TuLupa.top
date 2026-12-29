"use client";

import { useEffect, useRef } from "react";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frame: number): string {
  const idx = clamp(Math.round(frame), 0, 360) * 6;
  return `#${SKY_HEX_361.slice(idx, idx + 6)}`;
}

/**
 * Procedural 16:9 optical journey rendered cleanly at 60fps across frames 0..360 (t = 0..15s):
 * - Act 0 (0..3.6s): Cream numismatic relief & triplet loupe 2x-10x with crimson focal ray
 * - Act 1 (3.6..6.4s): Cobalt PCB & SMD microsoldering traces 50x-200x under LED halo
 * - Act 2 (6.4..9.4s): Warm amber watchmaker escapement & faceted gemstone inclusions 10x-40x
 * - Act 3 (9.4..12.2s): Fast optical pull-back through multi-element glass barrel ("Enfoca.")
 * - Act 4 (12.2..15s): Full workbench reveal uniting loupe, stereomicroscope & 4K digital scope
 */
function renderOpticalScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  frame: number
) {
  const sky = getSkyColor(frame);

  // Scene weights
  const wCream = 1 - seg(t, 2.2, 4.4);
  const wCobalt = seg(t, 2.2, 4.4) * (1 - seg(t, 5.6, 6.9));
  const wAmber = seg(t, 5.6, 6.9) * (1 - seg(t, 8.6, 10.2));
  const wPullback = seg(t, 8.6, 10.2) * (1 - seg(t, 11.4, 13.4));
  const wReveal = seg(t, 11.4, 13.6);

  // Base sky backdrop
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // ── ACT 0: Cream Cable-Relief Numismatic Surface & Optical Triplet Lens ──
  if (wCream > 0.01) {
    ctx.save();
    ctx.globalAlpha = wCream;

    // Subtle paper grain hills / coin relief contours
    const grad = ctx.createLinearGradient(0, h * 0.28, 0, h);
    grad.addColorStop(0, "#ece0d8");
    grad.addColorStop(0.55, "#dfd1c7");
    grad.addColorStop(1, "#cbb9ad");
    ctx.fillStyle = grad;
    ctx.fillRect(0, h * 0.34, w, h * 0.66);

    // Fine numismatic guilloche contour waves
    ctx.strokeStyle = "rgba(16, 13, 12, 0.11)";
    ctx.lineWidth = Math.max(1.2, w * 0.0014);
    for (let row = 0; row < 12; row++) {
      ctx.beginPath();
      const baseY = h * (0.44 + row * 0.052);
      for (let x = 0; x <= w; x += w / 48) {
        const wave =
          Math.sin(x * 0.006 + row * 0.65 + t * 0.6) * (h * 0.025) +
          Math.cos(x * 0.012 - row * 0.4) * (h * 0.01);
        if (x === 0) ctx.moveTo(x, baseY + wave);
        else ctx.lineTo(x, baseY + wave);
      }
      ctx.stroke();
    }

    // Engraved silver/cream coin relief in lower right foreground
    const coinX = w * (0.64 - seg(t, 0, 2.5) * 0.12);
    const coinY = h * 0.66;
    const coinR = Math.min(w, h) * 0.27;
    ctx.save();
    ctx.translate(coinX, coinY);
    ctx.fillStyle = "#e8dcd2";
    ctx.strokeStyle = "rgba(16,13,12,0.22)";
    ctx.lineWidth = Math.max(3, w * 0.003);
    ctx.beginPath();
    ctx.arc(0, 0, coinR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, coinR * 0.87, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Calibration reticle ticks on coin
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * coinR * 0.91, Math.sin(ang) * coinR * 0.91);
      ctx.lineTo(Math.cos(ang) * coinR * 0.98, Math.sin(ang) * coinR * 0.98);
      ctx.strokeStyle = "rgba(16,13,12,0.18)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  // ── ACT 1: Cobalt SMD Printed Circuit Board (50x–200x Microsoldering) ──
  if (wCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = wCobalt;

    const pcbGrad = ctx.createLinearGradient(0, h * 0.25, 0, h);
    pcbGrad.addColorStop(0, sky);
    pcbGrad.addColorStop(0.28, "#102875");
    pcbGrad.addColorStop(1, "#071852");
    ctx.fillStyle = pcbGrad;
    ctx.fillRect(0, h * 0.24, w, h * 0.76);

    // Copper PCB traces sweeping horizontally
    const panShift = (t - 4.5) * w * 0.06;
    ctx.strokeStyle = "rgba(130, 178, 255, 0.34)";
    ctx.lineWidth = Math.max(2, w * 0.0022);
    for (let i = 0; i < 16; i++) {
      const y0 = h * (0.36 + i * 0.038);
      ctx.beginPath();
      ctx.moveTo(-40, y0);
      ctx.lineTo(w * 0.28 - panShift * 0.4, y0);
      ctx.lineTo(w * 0.36 - panShift * 0.4, y0 + (i % 2 === 0 ? 22 : -22));
      ctx.lineTo(w + 40, y0 + (i % 2 === 0 ? 22 : -22));
      ctx.stroke();
    }

    // SMD QFP IC Chip + gold solder pads
    const chipX = w * 0.28 - panShift * 0.3;
    const chipY = h * 0.64;
    const chipS = Math.min(w, h) * 0.24;
    ctx.fillStyle = "#161a26";
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = Math.max(2, w * 0.002);
    ctx.fillRect(chipX - chipS / 2, chipY - chipS / 2, chipS, chipS);
    ctx.strokeRect(chipX - chipS / 2, chipY - chipS / 2, chipS, chipS);

    // Gold SMD pins around IC
    ctx.fillStyle = "#e6b84d";
    const pins = 10;
    for (let p = 0; p < pins; p++) {
      const offset = -chipS * 0.4 + (p / (pins - 1)) * chipS * 0.8;
      ctx.fillRect(chipX + offset - 3, chipY - chipS / 2 - 16, 6, 16);
      ctx.fillRect(chipX + offset - 3, chipY + chipS / 2, 6, 16);
      ctx.fillRect(chipX - chipS / 2 - 16, chipY + offset - 3, 16, 6);
      ctx.fillRect(chipX + chipS / 2, chipY + offset - 3, 16, 6);
    }

    // Illuminated LED Ring Reflection Halo
    const halo = ctx.createRadialGradient(
      chipX,
      chipY,
      chipS * 0.2,
      chipX,
      chipY,
      chipS * 1.4
    );
    halo.addColorStop(0, "rgba(255,255,255,0.22)");
    halo.addColorStop(0.6, "rgba(10,42,156,0.12)");
    halo.addColorStop(1, "rgba(7,24,82,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(chipX, chipY, chipS * 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ── ACT 2: Warm Amber Watchmaking Escapement & Gem Facets (10x–40x) ──
  if (wAmber > 0.01) {
    ctx.save();
    ctx.globalAlpha = wAmber;

    const ambGrad = ctx.createLinearGradient(0, h * 0.24, 0, h);
    ambGrad.addColorStop(0, sky);
    ambGrad.addColorStop(0.32, "#e8c88d");
    ambGrad.addColorStop(1, "#c29248");
    ctx.fillStyle = ambGrad;
    ctx.fillRect(0, h * 0.24, w, h * 0.76);

    // Mechanical watch gear cluster in brass/ochre
    const gx = w * 0.66;
    const gy = h * 0.64;
    const gr = Math.min(w, h) * 0.22;
    const rot = (t - 6.5) * 0.4;

    const drawGear = (cx: number, cy: number, radius: number, teeth: number, angle: number, color: string) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.strokeStyle = "#5c3600";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / (teeth * 2)) * Math.PI * 2;
        const r = i % 2 === 0 ? radius * 1.12 : radius * 0.94;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner spokes cutout
      ctx.fillStyle = "#e8c88d";
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.64, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ruby jewel pivot in center
      ctx.fillStyle = "#c8101a";
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawGear(gx, gy, gr, 24, rot, "#b57c24");
    drawGear(gx - gr * 1.45, gy + gr * 0.35, gr * 0.62, 16, -rot * 1.5, "#8f5b12");
    drawGear(gx + gr * 1.15, gy - gr * 0.65, gr * 0.45, 12, -rot * 2.0, "#7a4a00");

    // Faceted gemstone octagon in foreground
    const dx = w * 0.42;
    const dy = h * 0.72;
    const dr = Math.min(w, h) * 0.11;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.fillStyle = "rgba(255, 250, 240, 0.75)";
    ctx.strokeStyle = "#7a4a00";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      if (i === 0) ctx.moveTo(Math.cos(a) * dr, Math.sin(a) * dr);
      else ctx.lineTo(Math.cos(a) * dr, Math.sin(a) * dr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // ── ACT 3: Fast Pull-Back Through Optical Lens Elements ("Enfoca.") ──
  if (wPullback > 0.01) {
    ctx.save();
    ctx.globalAlpha = wPullback;
    const darkGrad = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.06, w * 0.5, h * 0.52, w * 0.62);
    darkGrad.addColorStop(0, "#1c2b59");
    darkGrad.addColorStop(0.45, "#151211");
    darkGrad.addColorStop(1, "#0b0908");
    ctx.fillStyle = darkGrad;
    ctx.fillRect(0, 0, w, h);

    // Concentric coated glass lens elements
    const cx = w * 0.44;
    const cy = h * 0.54;
    const baseR = Math.min(w, h) * (0.46 - seg(t, 9.4, 11.4) * 0.14);
    for (let i = 0; i < 6; i++) {
      const r = baseR * (1 - i * 0.14);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(236, 224, 216, 0.42)" : "rgba(10, 42, 156, 0.65)";
      ctx.lineWidth = Math.max(2, (6 - i) * 1.4);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Coated optical lens flare crescent
    ctx.strokeStyle = "rgba(200, 16, 26, 0.85)";
    ctx.lineWidth = Math.max(4, w * 0.004);
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 0.72, -Math.PI * 0.78, -Math.PI * 0.18);
    ctx.stroke();

    ctx.restore();
  }

  // ── ACT 4: Full Optical Bench Reveal ("Un aumento.") ──
  if (wReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = wReveal;

    // Clean warm studio backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#e6dbd4");
    bg.addColorStop(0.68, "#dfd1c7");
    bg.addColorStop(1, "#d2c0b3");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Workbench tabletop plane
    const tableY = h * 0.78;
    ctx.fillStyle = "#cbb7a8";
    ctx.fillRect(0, tableY, w, h - tableY);
    ctx.strokeStyle = "rgba(16,13,12,0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, tableY);
    ctx.lineTo(w, tableY);
    ctx.stroke();

    const unit = Math.min(w, h);
    const centerX = w * 0.5;

    // Left silhouette: Stereomicroscope binocular
    ctx.save();
    ctx.translate(centerX - unit * 0.34, tableY);
    ctx.fillStyle = "#100d0c";
    ctx.fillRect(-unit * 0.09, -unit * 0.025, unit * 0.18, unit * 0.025);
    ctx.fillRect(unit * 0.02, -unit * 0.34, unit * 0.026, unit * 0.32);
    ctx.beginPath();
    ctx.roundRect(-unit * 0.07, -unit * 0.27, unit * 0.11, unit * 0.12, 12);
    ctx.fill();
    ctx.strokeStyle = "#0a2a9c";
    ctx.lineWidth = unit * 0.018;
    ctx.beginPath();
    ctx.moveTo(-unit * 0.03, -unit * 0.25);
    ctx.lineTo(-unit * 0.09, -unit * 0.36);
    ctx.moveTo(unit * 0.01, -unit * 0.25);
    ctx.lineTo(-unit * 0.05, -unit * 0.36);
    ctx.stroke();
    ctx.restore();

    // Center hero: 4K LCD Digital Microscope with glowing display
    ctx.save();
    ctx.translate(centerX, tableY);
    ctx.fillStyle = "#100d0c";
    ctx.fillRect(-unit * 0.13, -unit * 0.03, unit * 0.26, unit * 0.03);
    ctx.fillRect(unit * 0.055, -unit * 0.42, unit * 0.026, unit * 0.39);
    // LCD Screen housing
    ctx.beginPath();
    ctx.roundRect(-unit * 0.14, -unit * 0.44, unit * 0.22, unit * 0.15, 14);
    ctx.fill();
    // Screen inner optical macro graphic
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-unit * 0.125, -unit * 0.425, unit * 0.19, unit * 0.12);
    ctx.strokeStyle = "#ece0d8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-unit * 0.03, -unit * 0.365, unit * 0.038, 0, Math.PI * 2);
    ctx.stroke();
    // Objective tube below screen
    ctx.fillStyle = "#26211f";
    ctx.fillRect(-unit * 0.055, -unit * 0.29, unit * 0.055, unit * 0.11);
    // Crimson focus ring
    ctx.fillStyle = "#c8101a";
    ctx.fillRect(-unit * 0.06, -unit * 0.23, unit * 0.065, unit * 0.022);
    ctx.restore();

    // Right silhouette: Triplet Jeweler Loupe + Reading Magnifier
    ctx.save();
    ctx.translate(centerX + unit * 0.34, tableY);
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = unit * 0.018;
    ctx.beginPath();
    ctx.arc(0, -unit * 0.21, unit * 0.095, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fill();
    ctx.strokeStyle = "#7a4a00";
    ctx.lineWidth = unit * 0.024;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(unit * 0.068, -unit * 0.14);
    ctx.lineTo(unit * 0.13, -unit * 0.015);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // ── CONTINUOUS CRIMSON FOCAL RAY & MOVING OPTICAL LENS (Signature Ravel Thread) ──
  const p = clamp(t / 15, 0, 1);
  const orbX = w * lerp(0.52, 0.5, p) + Math.sin(p * Math.PI * 3.2) * w * 0.22 * (1 - wReveal);
  const orbY = h * lerp(0.56, 0.58, p) + Math.cos(p * Math.PI * 2.4) * h * 0.12 * (1 - wReveal);
  const orbR = Math.min(w, h) * lerp(0.095, 0.042, wReveal);

  // Trailing crimson optical ray path behind the lens
  ctx.save();
  ctx.strokeStyle = "#c8101a";
  ctx.lineWidth = Math.max(4, w * 0.0045);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.84);
  ctx.bezierCurveTo(
    w * 0.26,
    h * (0.76 - p * 0.18),
    orbX - w * 0.14,
    orbY + h * 0.1,
    orbX,
    orbY
  );
  ctx.stroke();

  // Moving Crimson Optical Lens / Reticle Ring
  ctx.translate(orbX, orbY);
  ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
  ctx.beginPath();
  ctx.arc(0, 0, orbR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#c8101a";
  ctx.lineWidth = Math.max(5, orbR * 0.15);
  ctx.beginPath();
  ctx.arc(0, 0, orbR, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle dark-red crosshair marks inside lens
  ctx.strokeStyle = "rgba(125, 7, 13, 0.72)";
  ctx.lineWidth = Math.max(1.5, orbR * 0.04);
  ctx.beginPath();
  ctx.moveTo(-orbR * 0.45, 0);
  ctx.lineTo(orbR * 0.45, 0);
  ctx.moveTo(0, -orbR * 0.45);
  ctx.lineTo(0, orbR * 0.45);
  ctx.stroke();
  ctx.restore();
}

export default function RavelOpticsScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const discRef = useRef<HTMLDivElement | null>(null);

  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const offscreen = document.createElement("canvas");
    offscreen.width = 1600;
    offscreen.height = 900;
    const offCtx = offscreen.getContext("2d");

    let stageW = window.innerWidth;
    let stageH = window.innerHeight;
    let isMobile = stageW <= 760 || stageH > stageW;
    let s = 0;
    let lastDrawnS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    const overlays: Array<{
      el: HTMLDivElement | null;
      timing: [number, number, number, number];
    }> = [
      { el: s0Ref.current, timing: [-1, -0.5, 0.3, 0.55] },
      { el: s1Ref.current, timing: [1.4, 1.65, 2.05, 2.25] },
      { el: s2Ref.current, timing: [2.85, 3.1, 3.55, 3.75] },
      { el: s3Ref.current, timing: [4.2, 4.32, 4.55, 4.68] },
      { el: s4Ref.current, timing: [5.15, 5.5, 9, 10] },
    ];

    function layout() {
      if (!stage || !canvas) return;
      stageW = stage.clientWidth || window.innerWidth;
      stageH = stage.clientHeight || window.innerHeight;
      isMobile = stageW <= 760 || stageH > stageW;
      const dpr = isMobile ? Math.min(window.devicePixelRatio || 1, 2) : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(stageW * dpr));
      canvas.height = Math.max(1, Math.round(stageH * dpr));
      lastDrawnS = -999;
    }

    function updateOverlays(currS: number) {
      for (const ov of overlays) {
        if (!ov.el) continue;
        const [inFrom, inTo, outFrom, outTo] = ov.timing;
        const visible = currS >= inFrom - 0.02 && currS <= outTo + 0.02;
        ov.el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;

        const lines = ov.el.querySelectorAll<HTMLElement>(".ln > span");
        lines.forEach((span, n) => {
          const gap = (inTo - inFrom) * 0.18 * n;
          const a = easeOutCubic(seg(currS, inFrom + gap, inTo + gap));
          const b = seg(currS, outFrom, outTo);
          const yPct = (1 - a - b * b) * 112;
          span.style.transform = `translateY(${yPct.toFixed(2)}%)`;
        });

        const btn = ov.el.querySelector<HTMLElement>("[data-fade-btn]");
        if (btn) {
          const a = easeOutCubic(seg(currS, inFrom, inTo));
          const b = seg(currS, outFrom, outTo);
          btn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
        }
      }
    }

    function updateRail(currS: number) {
      if (!railRef.current || !discRef.current) return;
      const p = clamp(currS / 6, 0, 1);
      const railH = Math.max(1, railRef.current.clientHeight - 22);
      discRef.current.style.transform = `translateY(${(p * railH).toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg)`;
      railRef.current.style.opacity = currS > 6.3 ? "0" : "1";
    }

    function drawFrame(currS: number) {
      if (!ctx || !canvas || !offCtx) return;

      let filmT = evalTime(clamp(currS, 0, 6));
      if (reducedMotion) {
        if (currS < 0.9) filmT = 0;
        else if (currS < 2.5) filmT = 5.04;
        else if (currS < 4.0) filmT = 7.62;
        else if (currS < 5.0) filmT = 11.0;
        else filmT = 15.0;
      }

      const frame = clamp(Math.round(filmT * 24), 0, 360);
      renderOpticalScene(offCtx, offscreen.width, offscreen.height, filmT, frame);

      const cw = canvas.width;
      const ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      if (isMobile) {
        const sky = getSkyColor(frame);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cw, ch);

        const zoom = evalZoom(filmT);
        const pan = evalPan(filmT);
        const drawW = cw / zoom;
        const drawH = (drawW * offscreen.height) / offscreen.width;
        const drawX = clamp(cw / 2 - pan * drawW, cw - drawW, 0);
        const drawY = ch - drawH;
        ctx.drawImage(offscreen, drawX, drawY, drawW, drawH);

        // Seamless top 13% sky gradient blend so there is no hard edge
        const fadeH = drawH * 0.13;
        const g = ctx.createLinearGradient(0, drawY, 0, drawY + fadeH);
        g.addColorStop(0, sky);
        g.addColorStop(1, `${sky}00`);
        ctx.fillStyle = g;
        ctx.fillRect(0, drawY, cw, fadeH + 2);
      } else {
        // Cover-fit centered on desktop
        const scale = Math.max(cw / offscreen.width, ch / offscreen.height);
        const dw = offscreen.width * scale;
        const dh = offscreen.height * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;
        ctx.drawImage(offscreen, dx, dy, dw, dh);
      }
    }

    function tick(now: number) {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const goal = window.scrollY / Math.max(1, stageH);
      if (reducedMotion) {
        s = goal;
      } else {
        s += (goal - s) * (1 - Math.exp(-dt / 0.1));
        if (Math.abs(goal - s) < 0.0003) s = goal;
      }

      if (Math.abs(s - lastDrawnS) > 0.0002) {
        lastDrawnS = s;
        window.dispatchEvent(new CustomEvent("tulupa-film-scroll", { detail: { s } }));
        updateRail(s);
        if (s <= 7.1) {
          drawFrame(s);
          updateOverlays(s);
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    drawFrame(0);
    updateOverlays(0);
    updateRail(0);

    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Progress Rail with Rotating Crimson Magnifying Lens */}
      <div ref={railRef} className="ravel-rail" aria-hidden="true">
        <div className="ravel-rail-line" />
        <div ref={discRef} className="ravel-rail-disc">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path d="M5 10 C8 6, 15 6, 19 10" fill="none" stroke="#7d070d" strokeWidth="1.4" />
            <path d="M4 13 C9 9, 15 15, 20 11" fill="none" stroke="#7d070d" strokeWidth="1.4" />
            <path d="M6 16 C10 13, 14 18, 18 15" fill="none" stroke="#7d070d" strokeWidth="1.4" />
            <circle cx="12" cy="12" r="3.5" fill="none" stroke="#7d070d" strokeWidth="1.3" />
            <path d="M12 4 L12 8 M12 16 L12 20" stroke="#7d070d" strokeWidth="1.2" />
          </svg>
        </div>
      </div>

      {/* Pinned 700svh Ravel Optical Scroll Film */}
      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div ref={stageRef} className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Un haz óptico carmesí recorre escalas reales de aumento desde lupas de precisión hasta microscopía digital 4K"
          />

          {/* Overlay s0: Opening (0 - 0.55) */}
          <div
            id="s0"
            ref={s0Ref}
            className="ravel-say ravel-say-s0"
            style={{ left: "var(--pad)", top: "14%" }}
          >
            <h1
              className="ravel-h"
              style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
            >
              <span className="ln">
                <span>Todo empieza</span>
              </span>
              <span className="ln">
                <span>con una lente.</span>
              </span>
            </h1>
            <p className="sub" style={{ marginTop: "0.9em", maxWidth: "24em" }}>
              <span className="ln">
                <span>Lupas, óptica de precisión y microscopios digitales.</span>
              </span>
            </p>
          </div>

          {/* Overlay s1: Cobalt Microsoldering Beat (1.4 - 2.25) */}
          <div
            id="s1"
            ref={s1Ref}
            className="ravel-say ravel-say-s1"
            style={{ left: "45%", top: "34%" }}
          >
            <h2 className="big" style={{ color: "var(--cobalt)" }}>
              <span className="ln">
                <span>Cobalto.</span>
              </span>
            </h2>
            <p className="sub text-[#100d0c]">
              <span className="ln">
                <span>Nitidez sin latencia y distancia real para tu cautín.</span>
              </span>
            </p>
            <span className="ln">
              <span>
                <a href="#digitales" className="more">
                  Ver visión digital
                </a>
              </span>
            </span>
          </div>

          {/* Overlay s2: Amber Triplet Loupe Beat (2.85 - 3.75) */}
          <div
            id="s2"
            ref={s2Ref}
            className="ravel-say ravel-say-s2"
            style={{ left: "var(--pad)", top: "13%" }}
          >
            <h2 className="big" style={{ color: "var(--ochre)" }}>
              <span className="ln">
                <span>Ámbar.</span>
              </span>
            </h2>
            <p className="sub text-[#100d0c]">
              <span className="ln">
                <span>Cristal Triplet sin distorsión de color en cada milímetro.</span>
              </span>
            </p>
          </div>

          {/* Overlay s3: Pull-back Beat (4.2 - 4.68) */}
          <div
            id="s3"
            ref={s3Ref}
            className="ravel-say ravel-say-s3"
            style={{
              left: "62%",
              top: "60%",
              color: "#ffffff",
              fontWeight: 900,
              letterSpacing: "-0.055em",
              lineHeight: 0.88,
              fontSize: "clamp(34px, 4.6vw, 84px)",
            }}
          >
            <span className="ln">
              <span>Enfoca.</span>
            </span>
          </div>

          {/* Overlay s4: Full Workbench Reveal (5.15 - 6+) */}
          <div id="s4" ref={s4Ref} className="ravel-say">
            <h2
              className="ravel-h ravel-say-s4-h2"
              style={{
                position: "absolute",
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <span className="ln">
                <span>Un</span>
              </span>
              <span className="ln">
                <span>aumento.</span>
              </span>
            </h2>

            <p
              className="sub ravel-say-s4-sub"
              style={{
                position: "absolute",
                left: "var(--pad)",
                bottom: "36px",
                maxWidth: "15em",
                margin: 0,
              }}
            >
              <span className="ln">
                <span>Del libro al circuito impreso, calibrado para tus ojos.</span>
              </span>
            </p>

            <div
              data-fade-btn=""
              className="ravel-say-s4-btn"
              style={{
                position: "absolute",
                right: "calc(var(--pad) + 36px)",
                bottom: "32px",
              }}
            >
              <a href="#selector" className="btn">
                Elegir mi lupa
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
