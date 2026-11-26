// World 0: Crayon Morning — Joyful child's wax-crayon & colored-pencil drawing on warm sketchbook paper
(function (G) {
  'use strict';

  const BLEED = 40; // Extra horizontal bleed so torn-paper seams never clip to blank space
  let bgCanvas = null;

  // Helper: multi-stroke hand-drawn crayon polygon outline
  function crayonOutlinePoly(ctx, pts, color, lw, jitter, seed) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.globalAlpha = pass === 0 ? 0.88 : 0.45;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        G.U.wobblyLine(ctx, a[0], a[1], b[0], b[1], jitter, seed + i * 31 + pass * 113);
      }
    }
    ctx.restore();
  }

  function tracePoly(ctx, pts) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
      else ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.closePath();
  }

  function drawCloud(ctx, cx, cy, s, seed) {
    const puffs = [
      [-46 * s, 8 * s, 30 * s, 22 * s],
      [-18 * s, -8 * s, 36 * s, 28 * s],
      [20 * s, -4 * s, 34 * s, 26 * s],
      [48 * s, 10 * s, 26 * s, 20 * s],
      [2 * s, 14 * s, 52 * s, 20 * s],
    ];
    ctx.save();
    // Soft warm-white fill
    ctx.fillStyle = '#fbf8ef';
    for (let i = 0; i < puffs.length; i++) {
      const [px, py, rx, ry] = puffs[i];
      G.U.wobblyEllipse(ctx, cx + px, cy + py, rx, ry, 2.2, seed + i * 19, 20);
      ctx.fill();
    }
    // Gentle sky-blue crayon shading along cloud belly
    G.U.wobblyEllipse(ctx, cx + 2 * s, cy + 16 * s, 48 * s, 14 * s, 2.0, seed + 99, 18);
    G.U.crayonFill(ctx, cx - 50 * s, cy, 104 * s, 32 * s, '#b8dbf0', seed + 120, 6, -0.15);

    // Blue wax-crayon scalloped outline
    ctx.strokeStyle = '#5b96c8';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 4; i++) {
      const [px, py, rx, ry] = puffs[i];
      G.U.wobblyEllipse(ctx, cx + px, cy + py, rx, ry, 2.4, seed + i * 23, 20);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSun(ctx, cx, cy) {
    ctx.save();
    // Radiant crayon rays
    const numRays = 14;
    for (let i = 0; i < numRays; i++) {
      const a = (i / numRays) * Math.PI * 2 + 0.12;
      const r0 = 76;
      const r1 = i % 2 === 0 ? 136 : 110;
      ctx.strokeStyle = i % 2 === 0 ? '#f2a622' : '#f7c934';
      ctx.lineWidth = i % 2 === 0 ? 6.5 : 4.5;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.88;
      G.U.wobblyLine(
        ctx,
        cx + Math.cos(a) * r0,
        cy + Math.sin(a) * r0,
        cx + Math.cos(a) * r1,
        cy + Math.sin(a) * r1,
        2.5,
        300 + i * 17,
        5
      );
    }

    // Sun body filled with scribbled yellow & golden crayon
    G.U.wobblyEllipse(ctx, cx, cy, 66, 65, 2.6, 401, 28);
    ctx.fillStyle = '#fce570';
    ctx.fill();
    G.U.wobblyEllipse(ctx, cx, cy, 66, 65, 2.6, 401, 28);
    G.U.crayonFill(ctx, cx - 70, cy - 70, 140, 140, '#f7c62b', 402, 5.5, -0.4);
    G.U.wobblyEllipse(ctx, cx, cy, 66, 65, 2.6, 401, 28);
    ctx.strokeStyle = '#df861c';
    ctx.lineWidth = 4.0;
    ctx.stroke();

    // Smiling face
    ctx.fillStyle = '#4a3520';
    // Happy eyes
    G.U.wobblyEllipse(ctx, cx - 20, cy - 10, 5.5, 6.5, 0.8, 410, 12);
    ctx.fill();
    G.U.wobblyEllipse(ctx, cx + 20, cy - 10, 5.5, 6.5, 0.8, 411, 12);
    ctx.fill();
    // Rosy cheeks
    ctx.fillStyle = 'rgba(235, 118, 88, 0.45)';
    G.U.wobblyEllipse(ctx, cx - 32, cy + 8, 10, 7, 1.0, 412, 12);
    ctx.fill();
    G.U.wobblyEllipse(ctx, cx + 32, cy + 8, 10, 7, 1.0, 413, 12);
    ctx.fill();
    // Big cheerful smile
    ctx.strokeStyle = '#4a3520';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 24, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawRainbow(ctx, cx, cy) {
    const bands = [
      { r: 425, color: '#e24c3b' },
      { r: 410, color: '#f28c28' },
      { r: 395, color: '#f5cc38' },
      { r: 380, color: '#58a846' },
      { r: 365, color: '#4c8bd4' },
      { r: 350, color: '#8d5db0' },
    ];
    ctx.save();
    ctx.lineCap = 'round';
    for (let b = 0; b < bands.length; b++) {
      const band = bands[b];
      ctx.strokeStyle = band.color;
      for (let pass = 0; pass < 3; pass++) {
        ctx.lineWidth = pass === 0 ? 11 : 5;
        ctx.globalAlpha = pass === 0 ? 0.38 : 0.45;
        ctx.beginPath();
        const steps = 44;
        for (let i = 0; i <= steps; i++) {
          const a = Math.PI + (i / steps) * Math.PI;
          const rr = band.r + (G.U.hash1(b * 97 + pass * 53 + i * 7.1) - 0.5) * 6;
          const x = cx + Math.cos(a) * rr;
          const y = cy + Math.sin(a) * rr * 0.88;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawHouse(ctx, x, y) {
    // Cozy yellow house with red roof & chimney; (x, y) is bottom-left corner of wall
    const w = 235, h = 158;
    ctx.save();

    // Chimney behind roof
    const chimPts = [
      [x + 165, y - h - 75],
      [x + 198, y - h - 75],
      [x + 198, y - h - 10],
      [x + 165, y - h - 10],
    ];
    tracePoly(ctx, chimPts);
    ctx.fillStyle = '#c85542';
    ctx.fill();
    tracePoly(ctx, chimPts);
    G.U.crayonFill(ctx, x + 162, y - h - 78, 40, 72, '#a33a2b', 501, 5, 0.2);
    crayonOutlinePoly(ctx, chimPts, '#4a3026', 3.0, 1.5, 502);

    // Yellow house wall
    const wallPts = [
      [x, y - h],
      [x + w, y - h],
      [x + w - 2, y],
      [x + 2, y],
    ];
    tracePoly(ctx, wallPts);
    ctx.fillStyle = '#f9e48c';
    ctx.fill();
    tracePoly(ctx, wallPts);
    G.U.crayonFill(ctx, x, y - h, w, h, '#f2c844', 510, 5.5, -0.32);
    crayonOutlinePoly(ctx, wallPts, '#4a3525', 3.4, 2.0, 511);

    // Red triangular roof
    const roofPts = [
      [x - 26, y - h + 6],
      [x + w * 0.5, y - h - 102],
      [x + w + 26, y - h + 6],
    ];
    tracePoly(ctx, roofPts);
    ctx.fillStyle = '#e35d4b';
    ctx.fill();
    tracePoly(ctx, roofPts);
    G.U.crayonFill(ctx, x - 28, y - h - 104, w + 56, 114, '#c93829', 520, 5.2, -0.45);
    crayonOutlinePoly(ctx, roofPts, '#4a2620', 3.8, 2.2, 521);

    // Little round attic window in gable
    G.U.wobblyEllipse(ctx, x + w * 0.5, y - h - 38, 16, 16, 1.5, 525, 16);
    ctx.fillStyle = '#a6daf5';
    ctx.fill();
    ctx.strokeStyle = '#4a3026';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Wooden door
    const doorPts = [
      [x + 92, y - 82],
      [x + 144, y - 82],
      [x + 144, y],
      [x + 92, y],
    ];
    tracePoly(ctx, doorPts);
    ctx.fillStyle = '#b97845';
    ctx.fill();
    tracePoly(ctx, doorPts);
    G.U.crayonFill(ctx, x + 90, y - 84, 56, 86, '#96592b', 530, 5, 0.1);
    crayonOutlinePoly(ctx, doorPts, '#462c1c', 3.0, 1.4, 531);
    // Doorknob
    ctx.fillStyle = '#f5cc38';
    G.U.wobblyEllipse(ctx, x + 133, y - 38, 4.5, 4.5, 0.5, 532, 10);
    ctx.fill();
    ctx.strokeStyle = '#462c1c';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Two windows with blue panes & mullions
    const winXs = [x + 24, x + 162];
    for (let wi = 0; wi < 2; wi++) {
      const wx = winXs[wi], wy = y - 118, ww = 48, wh = 48;
      const wp = [[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh]];
      tracePoly(ctx, wp);
      ctx.fillStyle = '#b4e0f7';
      ctx.fill();
      tracePoly(ctx, wp);
      G.U.crayonFill(ctx, wx, wy, ww, wh, '#7ec2eb', 540 + wi * 11, 5, -0.5);
      crayonOutlinePoly(ctx, wp, '#4a3525', 2.8, 1.3, 545 + wi * 11);
      ctx.strokeStyle = '#4a3525';
      ctx.lineWidth = 2.4;
      G.U.wobblyLine(ctx, wx + ww * 0.5, wy, wx + ww * 0.5, wy + wh, 1.0, 560 + wi);
      G.U.wobblyLine(ctx, wx, wy + wh * 0.5, wx + ww, wy + wh * 0.5, 1.0, 565 + wi);
      // Little red flower box
      const bp = [[wx - 4, wy + wh], [wx + ww + 4, wy + wh], [wx + ww, wy + wh + 14], [wx, wy + wh + 14]];
      tracePoly(ctx, bp);
      ctx.fillStyle = '#d45845';
      ctx.fill();
      crayonOutlinePoly(ctx, bp, '#4a2a20', 2.2, 1.0, 570 + wi);
    }
    ctx.restore();
  }

  function drawPicketFence(ctx, x1, x2, baseY, seed) {
    ctx.save();
    // Horizontal rails
    ctx.strokeStyle = '#dfd5c0';
    ctx.lineWidth = 9;
    G.U.wobblyLine(ctx, x1, baseY - 46, x2, baseY - 46, 1.8, seed + 1);
    G.U.wobblyLine(ctx, x1, baseY - 20, x2, baseY - 20, 1.8, seed + 2);
    ctx.strokeStyle = '#5a4a3a';
    ctx.lineWidth = 2.2;
    G.U.wobblyLine(ctx, x1, baseY - 50, x2, baseY - 50, 1.4, seed + 3);
    G.U.wobblyLine(ctx, x1, baseY - 16, x2, baseY - 16, 1.4, seed + 4);

    // Pickets
    let i = 0;
    for (let px = x1; px <= x2; px += 22) {
      const h = 64 + (G.U.hash1(seed + i * 17) - 0.5) * 9;
      const tilt = (G.U.hash1(seed + i * 31) - 0.5) * 3.5;
      const pts = [
        [px - 6, baseY],
        [px - 6 + tilt, baseY - h + 11],
        [px + tilt, baseY - h],
        [px + 6 + tilt, baseY - h + 11],
        [px + 6, baseY],
      ];
      tracePoly(ctx, pts);
      ctx.fillStyle = '#f8f3e6';
      ctx.fill();
      crayonOutlinePoly(ctx, pts, '#5a4a3a', 2.2, 1.0, seed + i * 41);
      i++;
    }
    ctx.restore();
  }

  function drawLeafyTree(ctx, cx, baseY, scale, seed, hasApples) {
    ctx.save();
    const tw = 28 * scale;
    const th = 148 * scale;
    // Trunk
    const trunkPts = [
      [cx - tw * 0.65, baseY],
      [cx - tw * 0.42, baseY - th],
      [cx + tw * 0.42, baseY - th],
      [cx + tw * 0.65, baseY],
    ];
    tracePoly(ctx, trunkPts);
    ctx.fillStyle = '#9e6c42';
    ctx.fill();
    tracePoly(ctx, trunkPts);
    G.U.crayonFill(ctx, cx - tw, baseY - th, tw * 2, th, '#784c28', seed + 1, 5, 0.15);
    crayonOutlinePoly(ctx, trunkPts, '#47301e', 3.0, 1.8, seed + 2);

    // Fluffy canopy puffs
    const cy = baseY - th - 40 * scale;
    const blobs = [
      [-48 * scale, 12 * scale, 48 * scale, 42 * scale, '#5ca844'],
      [48 * scale, 10 * scale, 50 * scale, 42 * scale, '#55a03e'],
      [-24 * scale, -34 * scale, 52 * scale, 44 * scale, '#6cb84e'],
      [26 * scale, -30 * scale, 48 * scale, 42 * scale, '#64b048'],
      [0, -4 * scale, 64 * scale, 52 * scale, '#68b44c'],
    ];
    for (let i = 0; i < blobs.length; i++) {
      const [bx, by, rx, ry, col] = blobs[i];
      G.U.wobblyEllipse(ctx, cx + bx, cy + by, rx, ry, 3.0, seed + 20 + i * 13, 22);
      ctx.fillStyle = col;
      ctx.fill();
      G.U.wobblyEllipse(ctx, cx + bx, cy + by, rx, ry, 3.0, seed + 20 + i * 13, 22);
      G.U.crayonFill(ctx, cx + bx - rx, cy + by - ry, rx * 2, ry * 2, '#41802f', seed + 40 + i * 13, 6.5, -0.35 + i * 0.12);
      G.U.wobblyEllipse(ctx, cx + bx, cy + by, rx, ry, 3.0, seed + 20 + i * 13, 22);
      ctx.strokeStyle = '#335e24';
      ctx.lineWidth = 3.0;
      ctx.stroke();
    }

    if (hasApples) {
      const apples = [[-36, 4], [24, -22], [44, 16], [-10, -34], [6, 18]];
      for (let i = 0; i < apples.length; i++) {
        const ax = cx + apples[i][0] * scale;
        const ay = cy + apples[i][1] * scale;
        G.U.wobblyEllipse(ctx, ax, ay, 8 * scale, 8 * scale, 0.9, seed + 90 + i, 12);
        ctx.fillStyle = '#e03c31';
        ctx.fill();
        ctx.strokeStyle = '#5c1d18';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawPineTree(ctx, cx, baseY, scale, seed) {
    ctx.save();
    // Trunk
    const tp = [[cx - 10 * scale, baseY], [cx - 8 * scale, baseY - 46 * scale], [cx + 8 * scale, baseY - 46 * scale], [cx + 10 * scale, baseY]];
    tracePoly(ctx, tp);
    ctx.fillStyle = '#855734';
    ctx.fill();
    crayonOutlinePoly(ctx, tp, '#47301e', 2.4, 1.2, seed + 1);

    // 3 stacked crayon triangles
    const tiers = [
      { y: baseY - 38 * scale, w: 68 * scale, h: 78 * scale, col: '#44873c' },
      { y: baseY - 88 * scale, w: 56 * scale, h: 72 * scale, col: '#4e9444' },
      { y: baseY - 134 * scale, w: 42 * scale, h: 64 * scale, col: '#5aa34e' },
    ];
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      const pts = [[cx - t.w, t.y], [cx, t.y - t.h], [cx + t.w, t.y]];
      tracePoly(ctx, pts);
      ctx.fillStyle = t.col;
      ctx.fill();
      tracePoly(ctx, pts);
      G.U.crayonFill(ctx, cx - t.w, t.y - t.h, t.w * 2, t.h, '#31662c', seed + 10 + i * 17, 5.5, -0.4);
      crayonOutlinePoly(ctx, pts, '#284a22', 2.8, 1.8, seed + 30 + i * 17);
    }
    ctx.restore();
  }

  function drawDoghouse(ctx, x, baseY) {
    ctx.save();
    const w = 96, h = 76;
    const wall = [[x, baseY], [x, baseY - h], [x + w, baseY - h], [x + w, baseY]];
    tracePoly(ctx, wall);
    ctx.fillStyle = '#dfb278';
    ctx.fill();
    tracePoly(ctx, wall);
    G.U.crayonFill(ctx, x, baseY - h, w, h, '#c48d4e', 601, 5, 0.08);
    crayonOutlinePoly(ctx, wall, '#4d3320', 2.8, 1.5, 602);

    const roof = [[x - 14, baseY - h + 6], [x + w * 0.5, baseY - h - 46], [x + w + 14, baseY - h + 6]];
    tracePoly(ctx, roof);
    ctx.fillStyle = '#de5b3e';
    ctx.fill();
    tracePoly(ctx, roof);
    G.U.crayonFill(ctx, x - 16, baseY - h - 48, w + 32, 56, '#c23f25', 603, 5, -0.4);
    crayonOutlinePoly(ctx, roof, '#4a241c', 3.0, 1.6, 604);

    // Arched doorway
    ctx.beginPath();
    ctx.moveTo(x + 28, baseY);
    ctx.lineTo(x + 28, baseY - 38);
    ctx.arc(x + 48, baseY - 38, 20, Math.PI, 0);
    ctx.lineTo(x + 68, baseY);
    ctx.closePath();
    ctx.fillStyle = '#3d2d24';
    ctx.fill();
    ctx.strokeStyle = '#2a1e18';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
  }

  function drawMailbox(ctx, x, baseY) {
    ctx.save();
    // Wooden post
    ctx.strokeStyle = '#7d5533';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    G.U.wobblyLine(ctx, x, baseY, x + 2, baseY - 68, 1.5, 650);
    ctx.strokeStyle = '#47301e';
    ctx.lineWidth = 2.4;
    G.U.wobblyLine(ctx, x - 4, baseY, x - 2, baseY - 68, 1.2, 651);

    // Blue mailbox body
    ctx.beginPath();
    ctx.roundRect(x - 18, baseY - 94, 42, 26, [12, 12, 3, 3]);
    ctx.fillStyle = '#4d82c4';
    ctx.fill();
    ctx.strokeStyle = '#2d466b';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Red flag raised up!
    ctx.strokeStyle = '#d93829';
    ctx.lineWidth = 3.5;
    G.U.wobblyLine(ctx, x + 6, baseY - 82, x + 6, baseY - 106, 0.8, 652);
    ctx.fillStyle = '#d93829';
    ctx.fillRect(x + 6, baseY - 110, 12, 8);
    ctx.restore();
  }

  function drawSunflower(ctx, x, baseY, h, sway, seed) {
    ctx.save();
    const tx = x + sway;
    const ty = baseY - h;
    // Stem
    ctx.strokeStyle = '#4f9138';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.5, tx, ty);
    ctx.stroke();

    // Two leaves
    ctx.fillStyle = '#62a844';
    ctx.strokeStyle = '#366325';
    ctx.lineWidth = 2;
    G.U.wobblyEllipse(ctx, x + sway * 0.35 - 12, baseY - h * 0.45, 13, 6, 1, seed + 1, 10);
    ctx.fill(); ctx.stroke();
    G.U.wobblyEllipse(ctx, x + sway * 0.55 + 12, baseY - h * 0.6, 12, 5.5, 1, seed + 2, 10);
    ctx.fill(); ctx.stroke();

    // Yellow petals
    const petals = 10;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2 + sway * 0.015;
      const px = tx + Math.cos(a) * 15;
      const py = ty + Math.sin(a) * 15;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a);
      G.U.wobblyEllipse(ctx, 0, 0, 9.5, 5, 0.9, seed + 10 + i, 10);
      ctx.fillStyle = i % 2 === 0 ? '#f7ca2e' : '#f2b124';
      ctx.fill();
      ctx.strokeStyle = '#c47a18';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
    // Brown center
    G.U.wobblyEllipse(ctx, tx, ty, 10, 10, 1.0, seed + 30, 14);
    ctx.fillStyle = '#6e4322';
    ctx.fill();
    ctx.strokeStyle = '#3d2412';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawTulip(ctx, x, baseY, h, color, sway, seed) {
    ctx.save();
    const tx = x + sway;
    const ty = baseY - h;
    ctx.strokeStyle = '#4e9138';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.5, tx, ty);
    ctx.stroke();

    ctx.translate(tx, ty);
    ctx.rotate(sway * 0.02);
    ctx.beginPath();
    ctx.moveTo(-11, -2);
    ctx.quadraticCurveTo(-13, -18, -5, -22);
    ctx.lineTo(0, -13);
    ctx.lineTo(5, -22);
    ctx.quadraticCurveTo(13, -18, 11, -2);
    ctx.quadraticCurveTo(0, 6, -11, -2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#4a2a24';
    ctx.lineWidth = 2.0;
    ctx.stroke();
    ctx.restore();
  }

  function init(W, H) {
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = W + BLEED * 2;
    bgCanvas.height = H;
    const ctx = bgCanvas.getContext('2d');
    const rng = G.U.mulberry32(1001);

    ctx.save();
    ctx.translate(BLEED, 0);

    // 1. Warm off-white sketchbook paper base
    ctx.fillStyle = '#efe8d8';
    ctx.fillRect(-BLEED, 0, W + BLEED * 2, H);

    // 2. Scribbled blue wax-crayon sky
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-BLEED, 0);
    ctx.lineTo(W + BLEED, 0);
    ctx.lineTo(W + BLEED, 595);
    for (let x = W + BLEED; x >= -BLEED; x -= 60) {
      const wy = 565 + Math.sin(x * 0.006) * 28 + (G.U.hash1(x * 0.13) - 0.5) * 18;
      ctx.lineTo(x, wy);
    }
    ctx.closePath();
    ctx.fillStyle = '#d4e8f4';
    ctx.fill();
    G.U.crayonFill(ctx, -BLEED, 0, W + BLEED * 2, 600, '#8cc5e8', 11, 8, -0.22);
    ctx.restore();

    // Extra loose wax-crayon sky scribbles near the top for authentic child's hand-colored feel
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 65; i++) {
      const sx = -BLEED + rng() * (W + BLEED * 2);
      const sy = 15 + rng() * 340;
      const len = 120 + rng() * 240;
      ctx.strokeStyle = i % 3 === 0 ? '#6fb0de' : '#a7d6f0';
      ctx.lineWidth = 6 + rng() * 8;
      ctx.globalAlpha = 0.22 + rng() * 0.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy + (rng() - 0.5) * 32);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Hand-drawn rainbow arch
    drawRainbow(ctx, 710, 610);

    // 4. Big smiling yellow sun in upper right
    drawSun(ctx, 1655, 170);

    // 5. Puffy white clouds with blue outlines
    drawCloud(ctx, 210, 145, 1.15, 201);
    drawCloud(ctx, 575, 195, 0.92, 202);
    drawCloud(ctx, 1085, 130, 1.25, 203);
    drawCloud(ctx, 1405, 225, 0.85, 204);

    // 6. Rolling crayon hills behind the meadow
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-BLEED, H);
    for (let x = -BLEED; x <= W + BLEED; x += 24) {
      const hy = 585 - Math.sin((x + 120) * 0.0028) * 58 - Math.cos(x * 0.0055) * 24;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(W + BLEED, H);
    ctx.closePath();
    ctx.fillStyle = '#c4e094';
    ctx.fill();
    G.U.crayonFill(ctx, -BLEED, 500, W + BLEED * 2, 340, '#8cc25e', 31, 7.5, -0.28);
    ctx.strokeStyle = '#5c913a';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();

    // Closer meadow hill behind road
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-BLEED, H);
    for (let x = -BLEED; x <= W + BLEED; x += 24) {
      const hy = 685 + Math.sin(x * 0.0038) * 22;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(W + BLEED, H);
    ctx.closePath();
    ctx.fillStyle = '#b4d87c';
    ctx.fill();
    G.U.crayonFill(ctx, -BLEED, 650, W + BLEED * 2, 220, '#78b84c', 33, 6.5, -0.18);
    ctx.restore();

    // 7. Trees, picket fence, cozy yellow house, mailbox, doghouse
    drawPineTree(ctx, 1185, 700, 1.05, 701);
    drawPineTree(ctx, 1280, 718, 0.88, 702);
    drawPineTree(ctx, 1685, 705, 1.12, 703);

    drawPicketFence(ctx, 130, 345, 728, 720);
    drawPicketFence(ctx, 595, 865, 732, 730);

    drawHouse(ctx, 350, 732);
    drawMailbox(ctx, 660, 764);
    drawDoghouse(ctx, 975, 752);

    drawLeafyTree(ctx, 110, 755, 1.05, 740, true);
    drawLeafyTree(ctx, 845, 742, 0.92, 745, false);
    drawLeafyTree(ctx, 1495, 748, 1.12, 750, true);
    drawLeafyTree(ctx, 1810, 760, 0.96, 755, false);

    // Static background sunflowers & tulips along the upper verge
    const bgFlowers = [
      { x: 255, y: 760, type: 'sun', h: 52 },
      { x: 288, y: 768, type: 'tulip', h: 36, c: '#e85862' },
      { x: 615, y: 770, type: 'tulip', h: 34, c: '#f29538' },
      { x: 745, y: 764, type: 'sun', h: 48 },
      { x: 925, y: 766, type: 'tulip', h: 34, c: '#d85c9c' },
      { x: 1365, y: 764, type: 'sun', h: 56 },
      { x: 1405, y: 772, type: 'tulip', h: 38, c: '#e85862' },
      { x: 1595, y: 768, type: 'tulip', h: 35, c: '#f5b832' },
    ];
    for (let i = 0; i < bgFlowers.length; i++) {
      const f = bgFlowers[i];
      if (f.type === 'sun') drawSunflower(ctx, f.x, f.y, f.h, 0, 800 + i * 17);
      else drawTulip(ctx, f.x, f.y, f.h, f.c, 0, 800 + i * 17);
    }

    // 8. Gray crayon road along G.C.roadY(lx)
    ctx.save();
    ctx.beginPath();
    for (let x = -BLEED; x <= W + BLEED; x += 16) {
      const ry = G.C.roadY(G.C.clamp ? x : Math.max(0, Math.min(W - 1, x)));
      if (x === -BLEED) ctx.moveTo(x, ry - 26);
      else ctx.lineTo(x, ry - 26);
    }
    for (let x = W + BLEED; x >= -BLEED; x -= 16) {
      const ry = G.C.roadY(Math.max(0, Math.min(W - 1, x)));
      ctx.lineTo(x, ry + 54);
    }
    ctx.closePath();
    ctx.fillStyle = '#c4bfb4';
    ctx.fill();
    G.U.crayonFill(ctx, -BLEED, 780, W + BLEED * 2, 130, '#8d887e', 901, 5.5, -0.06);

    // Road top & bottom crayon edges
    ctx.strokeStyle = '#5a534a';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = -BLEED; x <= W + BLEED; x += 18) {
      const ry = G.C.roadY(Math.max(0, Math.min(W - 1, x))) - 26 + (G.U.hash1(x * 0.3) - 0.5) * 3;
      if (x === -BLEED) ctx.moveTo(x, ry);
      else ctx.lineTo(x, ry);
    }
    ctx.stroke();

    ctx.beginPath();
    for (let x = -BLEED; x <= W + BLEED; x += 18) {
      const ry = G.C.roadY(Math.max(0, Math.min(W - 1, x))) + 54 + (G.U.hash1(x * 0.4 + 9) - 0.5) * 3;
      if (x === -BLEED) ctx.moveTo(x, ry);
      else ctx.lineTo(x, ry);
    }
    ctx.stroke();

    // Dashed chalky yellow center stripe
    ctx.strokeStyle = '#f7e58b';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    for (let x = 20; x < W - 20; x += 96) {
      const y1 = G.C.roadY(x) + 14;
      const y2 = G.C.roadY(Math.min(W - 1, x + 46)) + 14;
      G.U.wobblyLine(ctx, x, y1, x + 46, y2, 1.2, 920 + x);
    }
    ctx.restore();

    // 9. Lush scribbled green grass below the road
    ctx.save();
    ctx.beginPath();
    for (let x = -BLEED; x <= W + BLEED; x += 16) {
      const ry = G.C.roadY(Math.max(0, Math.min(W - 1, x))) + 52;
      if (x === -BLEED) ctx.moveTo(x, ry);
      else ctx.lineTo(x, ry);
    }
    ctx.lineTo(W + BLEED, H);
    ctx.lineTo(-BLEED, H);
    ctx.closePath();
    ctx.fillStyle = '#9dd168';
    ctx.fill();
    G.U.crayonFill(ctx, -BLEED, 870, W + BLEED * 2, 220, '#62a840', 950, 6.2, -0.25);
    G.U.crayonFill(ctx, -BLEED, 900, W + BLEED * 2, 190, '#4c8f32', 951, 9.5, 0.22);
    ctx.restore();

    // 10. Paper grain texture overlay
    const paperPat = ctx.createPattern(G.U.getTexture('paper'), 'repeat');
    if (paperPat) {
      ctx.fillStyle = paperPat;
      ctx.fillRect(-BLEED, 0, W + BLEED * 2, H);
    }

    // 11. Vertical center paper fold crease (lx ~ 960)
    const foldX = 960;
    const foldGrad = ctx.createLinearGradient(foldX - 28, 0, foldX + 28, 0);
    foldGrad.addColorStop(0, 'rgba(90, 72, 48, 0)');
    foldGrad.addColorStop(0.45, 'rgba(90, 72, 48, 0.13)');
    foldGrad.addColorStop(0.5, 'rgba(255, 250, 240, 0.34)');
    foldGrad.addColorStop(0.56, 'rgba(90, 72, 48, 0.08)');
    foldGrad.addColorStop(1, 'rgba(90, 72, 48, 0)');
    ctx.fillStyle = foldGrad;
    ctx.fillRect(foldX - 28, 0, 56, H);

    ctx.restore();
  }

  function drawHotAirBalloon(ctx, x, y, t) {
    ctx.save();
    const bob = Math.sin(t * 1.15) * 14;
    const sway = Math.sin(t * 0.65) * 10;
    ctx.translate(x + sway, y + bob);
    ctx.rotate(Math.sin(t * 0.7) * 0.05);

    // Rigging ropes
    ctx.strokeStyle = '#5a4432';
    ctx.lineWidth = 2.2;
    G.U.wobblyLine(ctx, -18, 46, -12, 74, 0.7, 1101);
    G.U.wobblyLine(ctx, 18, 46, 12, 74, 0.7, 1102);

    // Woven basket
    ctx.fillStyle = '#c88c48';
    ctx.strokeStyle = '#4d321c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-16, 72, 32, 24, 4);
    ctx.fill();
    ctx.stroke();

    // Balloon envelope
    ctx.beginPath();
    ctx.moveTo(-22, 48);
    ctx.bezierCurveTo(-60, 12, -56, -64, 0, -68);
    ctx.bezierCurveTo(56, -64, 60, 12, 22, 48);
    ctx.closePath();
    ctx.fillStyle = '#f5cc38';
    ctx.fill();

    // Vertical colorful stripes clipped inside envelope
    ctx.save();
    ctx.clip();
    const stripes = [
      { x: -56, w: 24, c: '#e24c3b' },
      { x: -32, w: 22, c: '#f5cc38' },
      { x: -10, w: 20, c: '#4c8bd4' },
      { x: 10, w: 22, c: '#f28c28' },
      { x: 32, w: 26, c: '#58a846' },
    ];
    for (let i = 0; i < stripes.length; i++) {
      ctx.fillStyle = stripes[i].c;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(stripes[i].x, -72, stripes[i].w, 126);
    }
    ctx.restore();

    ctx.strokeStyle = '#4a3525';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.restore();
  }

  function drawKite(ctx, anchorX, anchorY, t) {
    ctx.save();
    const kx = anchorX - 65 + Math.sin(t * 1.4) * 18;
    const ky = anchorY - 460 + Math.cos(t * 1.8) * 14;

    // Curved string to ground
    ctx.strokeStyle = '#6b5c4e';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    ctx.quadraticCurveTo(
      (anchorX + kx) * 0.5 + 34 + Math.sin(t * 1.4) * 12,
      (anchorY + ky) * 0.5 + 22,
      kx,
      ky + 12
    );
    ctx.stroke();

    // Fluttering tail + bows
    ctx.strokeStyle = '#5a4638';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(kx, ky + 34);
    for (let i = 1; i <= 5; i++) {
      const tx = kx + i * 16 + Math.sin(t * 4.5 - i * 0.8) * 10;
      const ty = ky + 34 + i * 18 + Math.cos(t * 3.8 - i) * 5;
      ctx.lineTo(tx, ty);
    }
    ctx.stroke();

    const bowCols = ['#e24c3b', '#f5cc38', '#4c8bd4', '#58a846'];
    for (let i = 1; i <= 4; i++) {
      const tx = kx + i * 16 + Math.sin(t * 4.5 - i * 0.8) * 10;
      const ty = ky + 34 + i * 18 + Math.cos(t * 3.8 - i) * 5;
      ctx.fillStyle = bowCols[i - 1];
      ctx.beginPath();
      ctx.moveTo(tx - 8, ty - 5);
      ctx.lineTo(tx + 8, ty + 5);
      ctx.lineTo(tx + 8, ty - 5);
      ctx.lineTo(tx - 8, ty + 5);
      ctx.closePath();
      ctx.fill();
    }

    // Diamond kite body
    ctx.translate(kx, ky);
    ctx.rotate(-0.22 + Math.sin(t * 2.1) * 0.12);
    const pts = [[0, -36], [28, -4], [0, 36], [-28, -4]];
    // 4 colored quadrants
    const quads = [
      [[0, -36], [28, -4], [0, -4], '#e24c3b'],
      [[0, -36], [0, -4], [-28, -4], '#f5cc38'],
      [[0, -4], [28, -4], [0, 36], '#4c8bd4'],
      [[0, -4], [0, 36], [-28, -4], '#58a846'],
    ];
    for (let i = 0; i < quads.length; i++) {
      const q = quads[i];
      ctx.beginPath();
      ctx.moveTo(q[0][0], q[0][1]);
      ctx.lineTo(q[1][0], q[1][1]);
      ctx.lineTo(q[2][0], q[2][1]);
      ctx.closePath();
      ctx.fillStyle = q[3];
      ctx.fill();
    }
    crayonOutlinePoly(ctx, pts, '#423026', 2.8, 1.2, 1140);
    ctx.restore();
  }

  function drawButterfly(ctx, bx, by, color, t, phase) {
    ctx.save();
    const x = bx + Math.sin(t * 1.3 + phase) * 42;
    const y = by + Math.sin(t * 2.6 + phase * 1.7) * 18;
    const flap = 0.25 + Math.abs(Math.sin(t * 9.5 + phase)) * 0.75;
    ctx.translate(x, y);
    ctx.rotate(Math.cos(t * 1.3 + phase) * 0.18);

    ctx.fillStyle = color;
    ctx.strokeStyle = '#3d2e24';
    ctx.lineWidth = 2.0;
    // Left & right wings
    ctx.beginPath();
    ctx.ellipse(-8 * flap, -5, 11 * flap, 8, -0.35, 0, Math.PI * 2);
    ctx.ellipse(8 * flap, -5, 11 * flap, 8, 0.35, 0, Math.PI * 2);
    ctx.ellipse(-6 * flap, 6, 8 * flap, 6, 0.2, 0, Math.PI * 2);
    ctx.ellipse(6 * flap, 6, 8 * flap, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.strokeStyle = '#3a2c22';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 10);
    ctx.stroke();
    ctx.restore();
  }

  function drawPuppy(ctx, x, baseY, t) {
    ctx.save();
    const hop = Math.abs(Math.sin(t * 3.8)) * 4;
    ctx.translate(x, baseY - hop);

    // Wagging tail!
    const wag = Math.sin(t * 12.0) * 0.55;
    ctx.save();
    ctx.translate(22, -26);
    ctx.rotate(-0.4 + wag);
    ctx.strokeStyle = '#8f5932';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -12, 16, -20);
    ctx.stroke();
    ctx.strokeStyle = '#472c18';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // Legs
    ctx.strokeStyle = '#8f5932';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -14); ctx.lineTo(-16, 0);
    ctx.moveTo(-4, -14); ctx.lineTo(-4, 0);
    ctx.moveTo(12, -14); ctx.lineTo(14, 0);
    ctx.moveTo(20, -14); ctx.lineTo(22, 0);
    ctx.stroke();

    // Body
    G.U.wobblyEllipse(ctx, 4, -22, 24, 15, 1.3, 1201, 16);
    ctx.fillStyle = '#a66b3e';
    ctx.fill();
    ctx.strokeStyle = '#472c18';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Red collar
    ctx.strokeStyle = '#d93829';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-14, -32);
    ctx.lineTo(-6, -24);
    ctx.stroke();

    // Head
    G.U.wobblyEllipse(ctx, -18, -38, 16, 14, 1.2, 1202, 16);
    ctx.fillStyle = '#b37646';
    ctx.fill();
    ctx.strokeStyle = '#472c18';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Floppy ear
    G.U.wobblyEllipse(ctx, -8, -36, 7, 13, 1.0, 1203, 12);
    ctx.fillStyle = '#7d4a26';
    ctx.fill();
    ctx.stroke();

    // Eye, nose, happy pink tongue
    ctx.fillStyle = '#2b1e16';
    ctx.beginPath();
    ctx.arc(-23, -40, 2.6, 0, Math.PI * 2);
    ctx.arc(-33, -37, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef7a85';
    ctx.beginPath();
    ctx.ellipse(-29, -29, 3.5, 5.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBg(ctx, ox, t, W, H, rig) {
    if (!bgCanvas) init(W, H);
    ctx.drawImage(bgCanvas, ox - BLEED, 0);

    // Gentle chimney smoke puffs
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const p = ((t * 0.42 + i * 0.25) % 1);
      const sx = ox + 532 + Math.sin(p * 4 + i) * 14 + p * 26;
      const sy = 492 - p * 95;
      const r = 8 + p * 18;
      ctx.globalAlpha = (1 - p) * 0.45;
      ctx.fillStyle = '#fbf8f0';
      ctx.strokeStyle = '#9e9588';
      ctx.lineWidth = 2;
      G.U.wobblyEllipse(ctx, sx, sy, r, r * 0.8, 1.5, 1300 + i, 12);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Animated kite, hot-air balloon, butterflies, and wagging puppy
    drawKite(ctx, ox + 295, 730, t);
    drawHotAirBalloon(ctx, ox + 1290, 235, t);

    drawButterfly(ctx, ox + 490, 620, '#f59a38', t, 0.4);
    drawButterfly(ctx, ox + 1140, 645, '#a86ad4', t, 2.1);
    drawButterfly(ctx, ox + 1575, 610, '#58a8e8', t, 4.3);

    drawPuppy(ctx, ox + 1090, 766, t);
  }

  function drawFg(ctx, ox, t, W, H, rig) {
    // Swaying foreground grass tufts and flowers along the bottom strip
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 19; i++) {
      const lx = 55 + i * 102 + (G.U.hash1(i * 19.3) - 0.5) * 36;
      const baseY = 1045 + (G.U.hash1(i * 31.7) - 0.5) * 44;
      const sway = Math.sin(t * 2.2 + i * 0.9) * 8;
      // 3-blade crayon grass tuft
      ctx.strokeStyle = i % 2 === 0 ? '#45822d' : '#589c3b';
      ctx.lineWidth = 4.2;
      for (let b = -1; b <= 1; b++) {
        const h = 34 + (b === 0 ? 14 : 0) + G.U.hash1(i * 7 + b) * 14;
        ctx.beginPath();
        ctx.moveTo(ox + lx + b * 7, baseY);
        ctx.quadraticCurveTo(ox + lx + b * 12 + sway * 0.4, baseY - h * 0.5, ox + lx + b * 18 + sway, baseY - h);
        ctx.stroke();
      }
    }

    // Foreground swaying sunflowers & tulips
    const fgFlowers = [
      { x: 165, y: 1058, type: 'sun', h: 112 },
      { x: 390, y: 1068, type: 'tulip', h: 78, c: '#e85862' },
      { x: 640, y: 1062, type: 'tulip', h: 72, c: '#f29538' },
      { x: 895, y: 1068, type: 'sun', h: 102 },
      { x: 1210, y: 1062, type: 'tulip', h: 80, c: '#d85c9c' },
      { x: 1470, y: 1070, type: 'sun', h: 116 },
      { x: 1755, y: 1060, type: 'tulip', h: 76, c: '#e85862' },
    ];
    for (let i = 0; i < fgFlowers.length; i++) {
      const f = fgFlowers[i];
      const sway = Math.sin(t * 2.1 + i * 1.15) * 9;
      if (f.type === 'sun') drawSunflower(ctx, ox + f.x, f.y, f.h, sway, 1400 + i * 19);
      else drawTulip(ctx, ox + f.x, f.y, f.h, f.c, sway, 1400 + i * 19);
    }
    ctx.restore();
  }

  G.WORLDS[0] = {
    id: 0,
    init,
    drawBg,
    drawFg,
    pelicanStyle: {
      mode: 'crayon',
      ink: '#3a3028',
      inkWidth: 3.2,
      jitter: 2.2,
      bodyFill: '#fdfbf4',
      bodyShade: '#ece4d0',
      beakFill: '#f5a631',
      beakPouch: '#e07a24',
      legColor: '#e5862e',
      bikeColor: '#d93829',
      tireColor: '#3a342e',
      spokeColor: '#665c52',
      basketColor: '#c9934c',
      scarfColor: '#3b6cc4',
      scarfStripe: '#e8f1fc',
    },
    music: {
      timbre: 'marimba',
      bassTimbre: 'pluck',
      // Bright C-major joyful marimba melody (16 eighth-note steps)
      melody: [72, 76, 79, 76, 81, 79, 76, 72, 74, 77, 81, 79, 76, 74, 72, null],
      // Bouncy C-major bassline
      bass:   [48, null, 55, null, 53, null, 55, null, 50, null, 55, null, 48, null, 55, null],
      // Occasional cheerful bicycle/glockenspiel bell
      foley:  [null, null, null, null, null, null, null, 'bell', null, null, null, null, null, null, null, null],
    },
  };
})(window);
