// World 1: Sketchbook Meadow — Spiral-bound graphite pencil & delicate watercolor-wash study
(function (G) {
  'use strict';

  const BLEED = 40;
  let bgCanvas = null;

  // Delicate double-pass graphite line
  function pencilLine(ctx, x1, y1, x2, y2, lw, alpha, seed) {
    ctx.save();
    ctx.strokeStyle = '#47423b';
    ctx.lineCap = 'round';
    ctx.lineWidth = lw;
    ctx.globalAlpha = alpha;
    G.U.wobblyLine(ctx, x1, y1, x2, y2, 1.4, seed);
    ctx.lineWidth = lw * 0.6;
    ctx.globalAlpha = alpha * 0.48;
    G.U.wobblyLine(ctx, x1 + 0.8, y1 - 0.6, x2 + 0.6, y2 + 0.7, 1.8, seed + 71);
    ctx.restore();
  }

  // Soft translucent watercolor wash dab
  function washBlob(ctx, cx, cy, rx, ry, color, alpha, seed) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    G.U.wobblyEllipse(ctx, cx, cy, rx, ry, 4.2, seed, 24);
    ctx.fill();
    // Faint wet-edge pigment ring
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.0;
    ctx.stroke();
    ctx.restore();
  }

  // Cross-hatching inside a rectangular band
  function drawHatching(ctx, x, y, w, h, spacing, angle, alpha, seed) {
    ctx.save();
    ctx.strokeStyle = '#4c463e';
    ctx.lineWidth = 1.05;
    ctx.globalAlpha = alpha;
    const rng = G.U.mulberry32(seed);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const diag = Math.hypot(w, h) * 0.55;
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    for (let yy = -diag; yy <= diag; yy += spacing) {
      ctx.beginPath();
      ctx.moveTo(-diag + rng() * 6, yy + (rng() - 0.5) * 1.5);
      ctx.lineTo(diag - rng() * 6, yy + (rng() - 0.5) * 1.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSpiralBinding(ctx, W) {
    ctx.save();
    // Subtle top page shadow under spiral wire
    const topGrad = ctx.createLinearGradient(0, 0, 0, 44);
    topGrad.addColorStop(0, 'rgba(65, 58, 48, 0.22)');
    topGrad.addColorStop(1, 'rgba(65, 58, 48, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(-BLEED, 0, W + BLEED * 2, 44);

    const step = 46;
    for (let x = -BLEED + 18; x <= W + BLEED; x += step) {
      // Punched notebook hole
      ctx.fillStyle = '#332f2a';
      ctx.beginPath();
      ctx.ellipse(x, 28, 7.5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(x, 28, 7.5, 0.2, Math.PI - 0.2);
      ctx.stroke();

      // Cast shadow of twin-wire loop on paper
      ctx.strokeStyle = 'rgba(40, 35, 28, 0.24)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 1, 2);
      ctx.bezierCurveTo(x - 6, 12, x - 3, 24, x + 2, 29);
      ctx.stroke();

      // Metallic twin-wire rings
      for (let w = 0; w < 2; w++) {
        const dx = w === 0 ? -3 : 3;
        ctx.strokeStyle = '#5e5b56';
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(x + dx - 3, -2);
        ctx.bezierCurveTo(x + dx - 8, 10, x + dx - 5, 22, x + dx, 29);
        ctx.stroke();

        // Specular wire highlight
        ctx.strokeStyle = '#d6d2c8';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(x + dx - 4, 1);
        ctx.bezierCurveTo(x + dx - 7, 10, x + dx - 5, 19, x + dx - 1, 25);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawColorSwatches(ctx, x, y) {
    // Naturalist's watercolor test swatches in the upper-right margin
    const swatches = [
      { col: '#8ea8b8', lbl: 'sky' },
      { col: '#8aa37c', lbl: 'leaf' },
      { col: '#d4ae66', lbl: 'ochre' },
      { col: '#bd7c6e', lbl: 'rose' },
      { col: '#8f7d6a', lbl: 'umber' },
    ];
    ctx.save();
    for (let i = 0; i < swatches.length; i++) {
      const sx = x + i * 34;
      const sy = y;
      ctx.fillStyle = swatches[i].col;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(sx, sy, 24, 24);
      ctx.globalAlpha = 0.25;
      ctx.fillRect(sx + 3, sy + 3, 20, 20);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = '#524b42';
      ctx.lineWidth = 1.1;
      G.U.wobblyLine(ctx, sx, sy, sx + 24, sy, 0.7, 2100 + i * 5);
      G.U.wobblyLine(ctx, sx + 24, sy, sx + 24, sy + 24, 0.7, 2101 + i * 5);
      G.U.wobblyLine(ctx, sx + 24, sy + 24, sx, sy + 24, 0.7, 2102 + i * 5);
      G.U.wobblyLine(ctx, sx, sy + 24, sx, sy, 0.7, 2103 + i * 5);
    }
    // Tiny margin pencil notation lines below swatches
    ctx.globalAlpha = 0.35;
    pencilLine(ctx, x, y + 34, x + 158, y + 34, 1.0, 0.35, 2150);
    pencilLine(ctx, x + 22, y + 43, x + 126, y + 43, 0.9, 0.28, 2151);
    ctx.restore();
  }

  function drawDistantVillage(ctx, ox, horizonY) {
    ctx.save();
    // Soft pale slate-blue watercolor wash silhouette
    ctx.fillStyle = 'rgba(136, 152, 166, 0.22)';
    ctx.beginPath();
    ctx.moveTo(ox, horizonY);
    // Cottage 1
    ctx.lineTo(ox + 10, horizonY - 26);
    ctx.lineTo(ox + 34, horizonY - 42);
    ctx.lineTo(ox + 58, horizonY - 26);
    ctx.lineTo(ox + 58, horizonY);
    // Church + tall spire
    ctx.lineTo(ox + 110, horizonY);
    ctx.lineTo(ox + 110, horizonY - 48);
    ctx.lineTo(ox + 124, horizonY - 48);
    ctx.lineTo(ox + 135, horizonY - 122);
    ctx.lineTo(ox + 146, horizonY - 48);
    ctx.lineTo(ox + 178, horizonY - 48);
    ctx.lineTo(ox + 178, horizonY);
    // Cottage 2
    ctx.lineTo(ox + 215, horizonY);
    ctx.lineTo(ox + 215, horizonY - 30);
    ctx.lineTo(ox + 242, horizonY - 46);
    ctx.lineTo(ox + 268, horizonY - 30);
    ctx.lineTo(ox + 268, horizonY);
    ctx.closePath();
    ctx.fill();

    // Fine 2H graphite outlines
    pencilLine(ctx, ox + 10, horizonY, ox + 10, horizonY - 26, 1.2, 0.5, 2201);
    pencilLine(ctx, ox + 10, horizonY - 26, ox + 34, horizonY - 42, 1.2, 0.5, 2202);
    pencilLine(ctx, ox + 34, horizonY - 42, ox + 58, horizonY - 26, 1.2, 0.5, 2203);
    pencilLine(ctx, ox + 58, horizonY - 26, ox + 58, horizonY, 1.2, 0.5, 2204);

    // Church nave + steeple + tiny cross
    pencilLine(ctx, ox + 110, horizonY, ox + 110, horizonY - 48, 1.3, 0.58, 2210);
    pencilLine(ctx, ox + 124, horizonY - 48, ox + 135, horizonY - 122, 1.3, 0.62, 2211);
    pencilLine(ctx, ox + 135, horizonY - 122, ox + 146, horizonY - 48, 1.3, 0.62, 2212);
    pencilLine(ctx, ox + 146, horizonY - 48, ox + 178, horizonY - 48, 1.2, 0.52, 2213);
    pencilLine(ctx, ox + 178, horizonY - 48, ox + 178, horizonY, 1.2, 0.52, 2214);
    pencilLine(ctx, ox + 135, horizonY - 122, ox + 135, horizonY - 134, 1.1, 0.55, 2215);
    pencilLine(ctx, ox + 130, horizonY - 129, ox + 140, horizonY - 129, 1.1, 0.55, 2216);

    // Cottage 2
    pencilLine(ctx, ox + 215, horizonY, ox + 215, horizonY - 30, 1.2, 0.48, 2220);
    pencilLine(ctx, ox + 215, horizonY - 30, ox + 242, horizonY - 46, 1.2, 0.48, 2221);
    pencilLine(ctx, ox + 242, horizonY - 46, ox + 268, horizonY - 30, 1.2, 0.48, 2222);
    pencilLine(ctx, ox + 268, horizonY - 30, ox + 268, horizonY, 1.2, 0.48, 2223);
    ctx.restore();
  }

  function drawSketchTree(ctx, cx, baseY, scale, seed) {
    ctx.save();
    const tw = 24 * scale;
    const th = 225 * scale;

    // Trunk shape with subtle warm-umber watercolor wash
    ctx.beginPath();
    ctx.moveTo(cx - tw * 0.72, baseY);
    ctx.quadraticCurveTo(cx - tw * 0.42, baseY - th * 0.45, cx - tw * 0.34, baseY - th);
    ctx.lineTo(cx + tw * 0.34, baseY - th);
    ctx.quadraticCurveTo(cx + tw * 0.46, baseY - th * 0.45, cx + tw * 0.78, baseY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(138, 120, 98, 0.24)';
    ctx.fill();

    // Cross-hatched shading on the right side of the trunk
    ctx.save();
    ctx.clip();
    drawHatching(ctx, cx - 2, baseY - th, tw * 1.1, th, 6, 0.55, 0.36, seed + 1);
    drawHatching(ctx, cx + 2, baseY - th, tw, th, 7.5, -0.42, 0.26, seed + 2);
    ctx.restore();

    // Graphite trunk contours & main branches
    pencilLine(ctx, cx - tw * 0.72, baseY, cx - tw * 0.34, baseY - th, 2.1, 0.78, seed + 3);
    pencilLine(ctx, cx + tw * 0.78, baseY, cx + tw * 0.34, baseY - th, 2.1, 0.78, seed + 4);
    pencilLine(ctx, cx - tw * 0.2, baseY - th * 0.72, cx - 64 * scale, baseY - th * 1.05, 1.8, 0.72, seed + 5);
    pencilLine(ctx, cx + tw * 0.2, baseY - th * 0.78, cx + 68 * scale, baseY - th * 1.08, 1.8, 0.72, seed + 6);

    // Soft sage/olive watercolor wash canopy clouds
    const cy = baseY - th - 36 * scale;
    const blobs = [
      [-68 * scale, 8 * scale, 64 * scale, 48 * scale, '#8aa87e'],
      [66 * scale, 6 * scale, 66 * scale, 50 * scale, '#7c9a72'],
      [-26 * scale, -44 * scale, 72 * scale, 54 * scale, '#96b488'],
      [34 * scale, -38 * scale, 68 * scale, 52 * scale, '#84a278'],
      [0, -4 * scale, 82 * scale, 60 * scale, '#8eaa82'],
    ];
    for (let i = 0; i < blobs.length; i++) {
      const [bx, by, rx, ry, col] = blobs[i];
      washBlob(ctx, cx + bx, cy + by, rx, ry, col, 0.22, seed + 20 + i * 13);
    }

    // Graphite contour scribbles & stippled foliage dots
    const rng = G.U.mulberry32(seed + 88);
    ctx.strokeStyle = '#47423b';
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.62;
    for (let i = 0; i < blobs.length; i++) {
      const [bx, by, rx, ry] = blobs[i];
      G.U.wobblyEllipse(ctx, cx + bx, cy + by, rx * 0.96, ry * 0.96, 4.5, seed + 50 + i * 17, 22);
      ctx.stroke();
    }
    // Delicate stippled leaf clusters
    ctx.fillStyle = '#4a453e';
    for (let i = 0; i < 110; i++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * 115 * scale;
      const sx = cx + Math.cos(a) * r;
      const sy = cy + Math.sin(a) * r * 0.72;
      ctx.globalAlpha = 0.18 + rng() * 0.28;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.1 + rng() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWoodenFenceAndGate(ctx, x1, x2, baseY, gateX) {
    ctx.save();
    // Posts & rails left of gate
    const drawSpan = (ax, bx, seed) => {
      // Soft wood wash
      ctx.fillStyle = 'rgba(166, 146, 118, 0.24)';
      ctx.fillRect(ax, baseY - 52, bx - ax, 9);
      ctx.fillRect(ax, baseY - 24, bx - ax, 9);
      pencilLine(ctx, ax, baseY - 52, bx, baseY - 52, 1.6, 0.72, seed + 1);
      pencilLine(ctx, ax, baseY - 43, bx, baseY - 43, 1.4, 0.62, seed + 2);
      pencilLine(ctx, ax, baseY - 24, bx, baseY - 24, 1.6, 0.72, seed + 3);
      pencilLine(ctx, ax, baseY - 15, bx, baseY - 15, 1.4, 0.62, seed + 4);
      let idx = 0;
      for (let px = ax; px <= bx; px += 62) {
        ctx.fillStyle = 'rgba(154, 134, 108, 0.32)';
        ctx.fillRect(px - 5, baseY - 68, 10, 68);
        pencilLine(ctx, px - 5, baseY, px - 5, baseY - 68, 1.7, 0.75, seed + 20 + idx * 3);
        pencilLine(ctx, px + 5, baseY, px + 5, baseY - 68, 1.7, 0.75, seed + 21 + idx * 3);
        pencilLine(ctx, px - 5, baseY - 68, px + 5, baseY - 68, 1.6, 0.72, seed + 22 + idx * 3);
        idx++;
      }
    };

    drawSpan(x1, gateX - 8, 2400);
    drawSpan(gateX + 74, x2, 2450);

    // Slightly ajar wooden gate in perspective
    ctx.fillStyle = 'rgba(162, 142, 114, 0.28)';
    ctx.beginPath();
    ctx.moveTo(gateX, baseY - 64);
    ctx.lineTo(gateX + 58, baseY - 56);
    ctx.lineTo(gateX + 58, baseY - 6);
    ctx.lineTo(gateX, baseY - 4);
    ctx.closePath();
    ctx.fill();
    pencilLine(ctx, gateX, baseY - 64, gateX + 58, baseY - 56, 1.8, 0.78, 2490);
    pencilLine(ctx, gateX, baseY - 34, gateX + 58, baseY - 30, 1.6, 0.7, 2491);
    pencilLine(ctx, gateX, baseY - 4, gateX + 58, baseY - 6, 1.8, 0.78, 2492);
    pencilLine(ctx, gateX, baseY - 64, gateX + 58, baseY - 6, 1.5, 0.65, 2493); // diagonal brace
    pencilLine(ctx, gateX + 58, baseY - 56, gateX + 58, baseY - 6, 1.8, 0.78, 2494);
    ctx.restore();
  }

  function drawGardenPost(ctx, x, baseY, h, seed) {
    ctx.save();
    ctx.fillStyle = 'rgba(154, 138, 114, 0.28)';
    ctx.fillRect(x - 7, baseY - h, 14, h);
    pencilLine(ctx, x - 7, baseY, x - 7, baseY - h, 1.8, 0.78, seed);
    pencilLine(ctx, x + 7, baseY, x + 7, baseY - h, 1.8, 0.78, seed + 1);
    pencilLine(ctx, x - 7, baseY - h, x + 7, baseY - h, 1.6, 0.75, seed + 2);
    // Tiny twining vine
    ctx.strokeStyle = '#627a56';
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(x - 9, baseY - 6);
    ctx.bezierCurveTo(x + 14, baseY - h * 0.3, x - 14, baseY - h * 0.6, x + 8, baseY - h * 0.85);
    ctx.stroke();
    ctx.restore();
  }

  function drawSnail(ctx, x, y) {
    ctx.save();
    // Soft ochre wash under shell
    washBlob(ctx, x + 4, y - 13, 15, 13, '#c8a66e', 0.34, 2600);
    // Snail foot/body
    ctx.fillStyle = 'rgba(165, 150, 126, 0.32)';
    ctx.beginPath();
    ctx.moveTo(x - 24, y);
    ctx.quadraticCurveTo(x - 10, y - 10, x + 22, y - 4);
    ctx.quadraticCurveTo(x + 28, y, x + 20, y + 2);
    ctx.lineTo(x - 22, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#47423b';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Spiral shell
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const a = i * 0.42;
      const r = 1.5 + i * 0.36;
      const sx = x + 3 + Math.cos(a) * r;
      const sy = y - 13 + Math.sin(a) * r * 0.92;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.strokeStyle = '#47423b';
    ctx.lineWidth = 1.7;
    ctx.stroke();

    // Curious antennae
    pencilLine(ctx, x - 19, y - 5, x - 28, y - 18, 1.3, 0.78, 2605);
    pencilLine(ctx, x - 15, y - 6, x - 21, y - 20, 1.3, 0.78, 2606);
    ctx.fillStyle = '#47423b';
    ctx.beginPath();
    ctx.arc(x - 28, y - 18, 1.8, 0, Math.PI * 2);
    ctx.arc(x - 21, y - 20, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function init(W, H) {
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = W + BLEED * 2;
    bgCanvas.height = H;
    const ctx = bgCanvas.getContext('2d');
    const rng = G.U.mulberry32(2002);

    ctx.save();
    ctx.translate(BLEED, 0);

    // 1. Warm ivory sketchbook paper base
    ctx.fillStyle = '#ece7da';
    ctx.fillRect(-BLEED, 0, W + BLEED * 2, H);

    // 2. Delicate translucent watercolor sky washes
    washBlob(ctx, 340, 210, 420, 130, '#9cb8cc', 0.16, 2010);
    washBlob(ctx, 940, 175, 480, 145, '#a8c2d4', 0.14, 2011);
    washBlob(ctx, 1520, 220, 410, 135, '#9ab4c6', 0.15, 2012);
    washBlob(ctx, 640, 380, 560, 120, '#dfd0b4', 0.16, 2013);

    // Faint pencil horizon & distant rolling hills
    const horizonY = 550;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-BLEED, horizonY + 120);
    for (let x = -BLEED; x <= W + BLEED; x += 28) {
      const hy = horizonY - Math.sin(x * 0.0024) * 32 - Math.cos(x * 0.0049) * 14;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(W + BLEED, horizonY + 180);
    ctx.closePath();
    ctx.fillStyle = 'rgba(152, 168, 138, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(72, 66, 58, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Distant sketched church & village silhouettes
    drawDistantVillage(ctx, 560, horizonY - 12);

    // Soft meadow watercolor wash between horizon & road
    washBlob(ctx, 420, 710, 520, 110, '#a6ba92', 0.18, 2020);
    washBlob(ctx, 1180, 725, 580, 115, '#b2c29c', 0.17, 2021);
    washBlob(ctx, 1740, 720, 340, 105, '#a2b68e', 0.18, 2022);

    // Tall graphite-shaded trees
    drawSketchTree(ctx, 170, 752, 1.08, 2300);
    drawSketchTree(ctx, 415, 730, 0.86, 2310);
    drawSketchTree(ctx, 1110, 742, 1.02, 2320);
    drawSketchTree(ctx, 1645, 748, 1.12, 2330);
    drawSketchTree(ctx, 1845, 756, 0.9, 2340);

    // Wooden fence & ajar gate + garden posts
    drawWoodenFenceAndGate(ctx, 245, 765, 764, 540);
    drawGardenPost(ctx, 975, 770, 72, 2510);
    drawGardenPost(ctx, 1235, 774, 66, 2520);
    drawGardenPost(ctx, 1525, 772, 74, 2530);

    // Pencil-drawn snail on the ground near the road verge
    drawSnail(ctx, 885, 796);

    // Sketched road along G.C.roadY(1920 + lx)
    ctx.save();
    ctx.beginPath();
    for (let x = -BLEED; x <= W + BLEED; x += 16) {
      const ry = G.C.roadY(1920 + Math.max(0, Math.min(W - 1, x)));
      if (x === -BLEED) ctx.moveTo(x, ry - 24);
      else ctx.lineTo(x, ry - 24);
    }
    for (let x = W + BLEED; x >= -BLEED; x -= 16) {
      const ry = G.C.roadY(1920 + Math.max(0, Math.min(W - 1, x)));
      ctx.lineTo(x, ry + 52);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(176, 162, 138, 0.30)';
    ctx.fill();

    // Sketchy graphite road edges (double-pass)
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = '#4c463e';
      ctx.lineWidth = pass === 0 ? 2.0 : 1.1;
      ctx.globalAlpha = pass === 0 ? 0.65 : 0.35;
      ctx.beginPath();
      for (let x = -BLEED; x <= W + BLEED; x += 18) {
        const ry = G.C.roadY(1920 + Math.max(0, Math.min(W - 1, x))) - 24 + (G.U.hash1(x * 0.27 + pass * 19) - 0.5) * 3;
        if (x === -BLEED) ctx.moveTo(x, ry);
        else ctx.lineTo(x, ry);
      }
      ctx.stroke();

      ctx.beginPath();
      for (let x = -BLEED; x <= W + BLEED; x += 18) {
        const ry = G.C.roadY(1920 + Math.max(0, Math.min(W - 1, x))) + 52 + (G.U.hash1(x * 0.31 + pass * 29) - 0.5) * 3;
        if (x === -BLEED) ctx.moveTo(x, ry);
        else ctx.lineTo(x, ry);
      }
      ctx.stroke();
    }

    // Light graphite pebbles & road texture dashes
    ctx.strokeStyle = '#5a534a';
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.32;
    for (let i = 0; i < 65; i++) {
      const px = rng() * W;
      const ry = G.C.roadY(1920 + px);
      const py = ry - 12 + rng() * 54;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 8 + rng() * 18, py + (rng() - 0.5) * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Foreground meadow wash & light graphite grass strokes below the road
    washBlob(ctx, 480, 995, 580, 115, '#9ab286', 0.20, 2700);
    washBlob(ctx, 1380, 1005, 620, 120, '#a6ba92', 0.19, 2701);
    ctx.save();
    ctx.strokeStyle = '#544e45';
    ctx.lineWidth = 1.25;
    ctx.globalAlpha = 0.36;
    for (let i = 0; i < 95; i++) {
      const gx = rng() * W;
      const gy = 905 + rng() * 165;
      const gh = 14 + rng() * 24;
      const lean = (rng() - 0.5) * 14;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + lean * 0.5, gy - gh * 0.6, gx + lean, gy - gh);
      ctx.stroke();
    }
    ctx.restore();

    // Subtle watercolor color-swatch test squares in upper-right margin
    drawColorSwatches(ctx, 1705, 64);

    // Paper grain overlay
    const paperPat = ctx.createPattern(G.U.getTexture('paper'), 'repeat');
    if (paperPat) {
      ctx.fillStyle = paperPat;
      ctx.fillRect(-BLEED, 0, W + BLEED * 2, H);
    }

    // Spiral notebook binding across the top edge (y = 0..38)
    drawSpiralBinding(ctx, W);

    ctx.restore();
  }

  function drawSongbird(ctx, x, y, s, t, phase) {
    ctx.save();
    const flap = Math.sin(t * 7.2 + phase) * 11 * s;
    ctx.translate(x, y + Math.sin(t * 2.1 + phase) * 8);
    ctx.strokeStyle = '#47423b';
    ctx.lineWidth = 2.0 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18 * s, -4 * s + flap);
    ctx.quadraticCurveTo(-7 * s, -12 * s + flap * 0.4, 0, 0);
    ctx.quadraticCurveTo(7 * s, -12 * s + flap * 0.4, 18 * s, -4 * s + flap);
    ctx.stroke();
    ctx.restore();
  }

  function drawYellowButterfly(ctx, bx, by, t) {
    ctx.save();
    const x = bx + Math.sin(t * 1.15) * 48;
    const y = by + Math.sin(t * 2.3 + 0.8) * 20;
    const flap = 0.25 + Math.abs(Math.sin(t * 8.5)) * 0.75;
    ctx.translate(x, y);
    ctx.rotate(Math.cos(t * 1.15) * 0.16);

    // Translucent yellow-ochre watercolor wings
    ctx.fillStyle = 'rgba(232, 194, 92, 0.58)';
    ctx.strokeStyle = '#47423b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-9 * flap, -5, 13 * flap, 9, -0.3, 0, Math.PI * 2);
    ctx.ellipse(9 * flap, -5, 13 * flap, 9, 0.3, 0, Math.PI * 2);
    ctx.ellipse(-6 * flap, 7, 9 * flap, 6.5, 0.2, 0, Math.PI * 2);
    ctx.ellipse(6 * flap, 7, 9 * flap, 6.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Graphite body & antennae
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 11);
    ctx.stroke();
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.quadraticCurveTo(-5, -16, -8, -15);
    ctx.moveTo(0, -10); ctx.quadraticCurveTo(5, -16, 8, -15);
    ctx.stroke();
    ctx.restore();
  }

  function drawDragonfly(ctx, bx, by, t) {
    ctx.save();
    const x = bx + Math.sin(t * 1.6) * 56 + Math.cos(t * 3.1) * 14;
    const y = by + Math.sin(t * 2.7) * 16;
    const buzz = Math.sin(t * 32) * 0.22;
    ctx.translate(x, y);

    // Shimmering translucent wings
    ctx.fillStyle = 'rgba(164, 194, 212, 0.42)';
    ctx.strokeStyle = '#4c463e';
    ctx.lineWidth = 1.1;
    ctx.save();
    ctx.rotate(-0.2 + buzz);
    ctx.beginPath(); ctx.ellipse(-12, -4, 15, 3.6, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(12, -4, 15, 3.6, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.rotate(0.18 - buzz);
    ctx.beginPath(); ctx.ellipse(-10, 2, 13, 3.2, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(10, 2, 13, 3.2, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Slender sketched tail & head
    ctx.strokeStyle = '#475c6e';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 24);
    ctx.stroke();
    ctx.fillStyle = '#47423b';
    ctx.beginPath();
    ctx.arc(0, -8, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLadybug(ctx, x, y, t) {
    ctx.save();
    const crawl = Math.sin(t * 0.7) * 26;
    ctx.translate(x + crawl, y);
    // Tiny red watercolor shell
    ctx.fillStyle = 'rgba(198, 72, 62, 0.82)';
    ctx.strokeStyle = '#3d3730';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Head & spots
    ctx.fillStyle = '#3d3730';
    ctx.beginPath();
    ctx.arc(-6.5, 0, 2.8, 0, Math.PI * 2);
    ctx.arc(-1, -2.2, 1.3, 0, Math.PI * 2);
    ctx.arc(2.5, 1.8, 1.3, 0, Math.PI * 2);
    ctx.arc(1.5, -2.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCuriousRabbit(ctx, x, baseY, t, rig) {
    // Large charming pencil-sketched rabbit sitting on the right, looking curiously left at the pelican
    ctx.save();
    ctx.translate(x, baseY);

    // Soft graphite ground shadow
    ctx.fillStyle = 'rgba(72, 64, 54, 0.16)';
    ctx.beginPath();
    ctx.ellipse(8, 2, 54, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fluffy cottontail (right side)
    G.U.wobblyEllipse(ctx, 50, -30, 17, 15, 2.2, 2801, 14);
    ctx.fillStyle = '#f4f0e4';
    ctx.fill();
    ctx.strokeStyle = '#47423b';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Sitting haunch & body (warm sepia-taupe wash + cross-hatched shading)
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.bezierCurveTo(-36, -42, -26, -86, -4, -92);
    ctx.bezierCurveTo(32, -96, 56, -54, 48, -6);
    ctx.quadraticCurveTo(22, 6, -26, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(182, 168, 146, 0.42)';
    ctx.fill();

    // Subtle cross-hatched fur shading inside haunch
    ctx.save();
    ctx.clip();
    drawHatching(ctx, 6, -82, 46, 86, 6.5, 0.45, 0.25, 2802);
    ctx.restore();

    ctx.strokeStyle = '#46413b';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Hind paw & tucked front paws
    G.U.wobblyEllipse(ctx, -6, -3, 24, 9, 1.4, 2803, 14);
    ctx.fillStyle = '#e8e0cf';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-22, -46);
    ctx.quadraticCurveTo(-36, -36, -30, -24);
    ctx.quadraticCurveTo(-22, -22, -16, -30);
    ctx.stroke();

    // Head (facing left toward the pelican)
    const headBob = Math.sin(t * 1.9) * 2.2;
    ctx.save();
    ctx.translate(-14, -108 + headBob);

    // Back ear (twitching)
    const ear1Twitch = Math.sin(t * 2.3) * 0.06 + (Math.sin(t * 7.5) > 0.92 ? 0.14 : 0);
    ctx.save();
    ctx.translate(10, -20);
    ctx.rotate(0.28 + ear1Twitch);
    G.U.wobblyEllipse(ctx, 4, -36, 11, 40, 1.8, 2810, 18);
    ctx.fillStyle = '#ddd4c2';
    ctx.fill();
    ctx.strokeStyle = '#46413b';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // Front ear (independent gentle twitch)
    const ear2Twitch = Math.sin(t * 1.7 + 1.2) * 0.08 + (Math.sin(t * 5.2 + 0.6) > 0.94 ? -0.16 : 0);
    ctx.save();
    ctx.translate(2, -18);
    ctx.rotate(-0.12 + ear2Twitch);
    G.U.wobblyEllipse(ctx, 2, -38, 12, 42, 1.8, 2811, 18);
    ctx.fillStyle = '#e7dfd0';
    ctx.fill();
    ctx.strokeStyle = '#46413b';
    ctx.lineWidth = 2.3;
    ctx.stroke();
    // Soft rose-pink watercolor inner ear
    G.U.wobblyEllipse(ctx, 2, -36, 5.5, 28, 1.0, 2812, 14);
    ctx.fillStyle = 'rgba(204, 146, 138, 0.42)';
    ctx.fill();
    ctx.restore();

    // Head oval
    G.U.wobblyEllipse(ctx, -4, 0, 29, 25, 1.6, 2815, 20);
    ctx.fillStyle = '#ebe4d5';
    ctx.fill();
    ctx.fillStyle = 'rgba(176, 162, 140, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#46413b';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Curious blinking eye
    const blinkCycle = (t % 3.4);
    const isBlinking = blinkCycle > 3.24;
    if (isBlinking) {
      ctx.strokeStyle = '#3d3730';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-20, -4);
      ctx.quadraticCurveTo(-15, -1, -10, -4);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#2d2822';
      ctx.beginPath();
      ctx.ellipse(-15, -4, 4.8, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
      // White catchlight looking left
      ctx.fillStyle = '#f8f5ec';
      ctx.beginPath();
      ctx.arc(-16.5, -5.8, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Twitching pink nose & whiskers
    const noseTwitch = Math.sin(t * 9.0) * 1.1;
    ctx.fillStyle = '#c4837a';
    ctx.beginPath();
    ctx.ellipse(-32, 3 + noseTwitch, 3.8, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#524b42';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-29, 6 + noseTwitch); ctx.lineTo(-46, 2 + noseTwitch);
    ctx.moveTo(-28, 9 + noseTwitch); ctx.lineTo(-45, 10 + noseTwitch);
    ctx.moveTo(-27, 12 + noseTwitch); ctx.lineTo(-42, 17 + noseTwitch);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  function drawDandelion(ctx, x, baseY, h, sway, seed) {
    ctx.save();
    const tx = x + sway;
    const ty = baseY - h;
    ctx.strokeStyle = '#545e48';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.5, tx, ty);
    ctx.stroke();

    // Fluffy sketched dandelion puff
    ctx.fillStyle = 'rgba(248, 244, 232, 0.55)';
    ctx.beginPath();
    ctx.arc(tx, ty, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4c463e';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + sway * 0.01;
      const r = 18 + (G.U.hash1(seed + i * 7) - 0.5) * 6;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + Math.cos(a) * r, ty + Math.sin(a) * r);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx + Math.cos(a) * r, ty + Math.sin(a) * r, 1.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBerryBranch(ctx, x, baseY, sway, flip) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(flip ? -1 : 1, 1);
    ctx.rotate(sway * 0.014);

    // Arching botanical branch
    ctx.strokeStyle = '#4c453c';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(22, -65, 62, -110, 128, -134);
    ctx.stroke();

    // Sketched leaves with sage watercolor wash
    const leaves = [[38, -56, -0.5], [72, -88, 0.3], [98, -112, -0.4], [122, -130, 0.1]];
    for (let i = 0; i < leaves.length; i++) {
      const [lx, ly, rot] = leaves[i];
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(136, 164, 122, 0.42)';
      ctx.strokeStyle = '#46413b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(12, 0, 15, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Delicate red-ochre watercolor berries
    const berries = [[54, -76], [62, -70], [88, -102], [95, -96], [116, -122]];
    for (let i = 0; i < berries.length; i++) {
      const [bx, by] = berries[i];
      ctx.fillStyle = 'rgba(188, 78, 66, 0.72)';
      ctx.strokeStyle = '#46413b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBg(ctx, ox, t, W, H, rig) {
    if (!bgCanvas) init(W, H);
    ctx.drawImage(bgCanvas, ox - BLEED, 0);

    // Floating sketched songbirds
    const birdDrift = (t * 22) % 320;
    drawSongbird(ctx, ox + 290 + birdDrift * 0.35, 185, 0.95, t, 0.2);
    drawSongbird(ctx, ox + 355 + birdDrift * 0.35, 162, 0.75, t, 1.6);
    drawSongbird(ctx, ox + 960 - birdDrift * 0.25, 210, 0.85, t, 3.1);
    drawSongbird(ctx, ox + 1480 - birdDrift * 0.2, 175, 0.78, t, 4.4);

    // Fluttering yellow-wash butterfly, darting dragonfly, crawling ladybug
    drawYellowButterfly(ctx, ox + 475, 635, t);
    drawDragonfly(ctx, ox + 835, 590, t);
    drawLadybug(ctx, ox + 660, 712, t);

    // Large charming curious pencil-sketched rabbit on the right (lx ~ 1365)
    const rabbitY = G.C.roadY(1920 + 1365) - 24;
    drawCuriousRabbit(ctx, ox + 1365, rabbitY, t, rig);
  }

  function drawFg(ctx, ox, t, W, H, rig) {
    const sway1 = Math.sin(t * 1.8) * 9;
    const sway2 = Math.sin(t * 1.6 + 1.4) * 10;

    // Foreground sketched dandelions & botanical berry branches
    drawDandelion(ctx, ox + 210, 1085, 138, sway1, 2901);
    drawDandelion(ctx, ox + 265, 1085, 102, sway2 * 0.8, 2902);
    drawDandelion(ctx, ox + 1140, 1085, 118, sway2, 2903);

    drawBerryBranch(ctx, ox + 1780, 1085, sway1, true);
    drawBerryBranch(ctx, ox + 68, 1085, sway2 * 0.7, false);

    // A few tiny drifting dandelion seeds
    ctx.save();
    ctx.strokeStyle = '#4c463e';
    ctx.lineWidth = 1.0;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) {
      const p = ((t * 0.18 + i * 0.27) % 1);
      const sx = ox + 240 + p * 760 + Math.sin(t * 2 + i * 2) * 18;
      const sy = 960 - p * 120 + Math.cos(t * 1.7 + i) * 14;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy + 7);
      ctx.moveTo(sx - 4, sy - 3);
      ctx.lineTo(sx, sy);
      ctx.lineTo(sx + 4, sy - 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  G.WORLDS[1] = {
    id: 1,
    init,
    drawBg,
    drawFg,
    pelicanStyle: {
      mode: 'sketch',
      ink: '#46413b',
      inkWidth: 2.4,
      jitter: 1.8,
      bodyFill: '#f6f3ea',
      bodyShade: '#dad4c5',
      beakFill: '#d9a55b',
      beakPouch: '#b88346',
      legColor: '#b57d48',
      bikeColor: '#b84b44',
      tireColor: '#4a453f',
      spokeColor: '#7a736a',
      basketColor: '#bfa47a',
      scarfColor: '#4c6a94',
      scarfStripe: '#e3e8ee',
    },
    music: {
      timbre: 'flute',
      bassTimbre: 'harp',
      // Gentle G-major pentatonic curious flute melody (G4=67, A4=69, B4=71, D5=74, E5=76, G5=79)
      melody: [67, null, 71, 74, 76, null, 74, 71, 69, null, 71, 74, 79, null, 76, 74],
      // Soft arpeggiated harp accompaniment
      bass:   [55, 62, null, 59, 52, 59, null, 55, 57, 62, null, 64, 55, 62, null, null],
      // Sparse delicate accents
      foley:  [null, null, null, 'tick', null, null, null, null, null, null, null, 'tick', null, null, null, 'bell'],
    },
  };
})(window);
