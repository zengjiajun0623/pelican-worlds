// World 9: Chalkboard Cosmos (Hand-drawn white & pastel chalk on dark slate)
(function (G) {
  'use strict';

  const WORLD_IDX = 9;
  const WORLD_X0 = WORLD_IDX * G.C.WORLD_WIDTH;
  const PAD = 48;

  let bgCanvas = null;
  let stars = [];
  let dustMotes = [];

  function rY(lx) {
    return G.C.roadY(WORLD_X0 + lx);
  }

  // Dusty multi-pass chalk stroke
  function chalkStroke(ctx, x1, y1, x2, y2, width, color, jitter, seed, alpha) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = alpha * 0.35;
    ctx.lineWidth = width * 1.7;
    G.U.wobblyLine(ctx, x1, y1, x2, y2, jitter * 1.2, seed + 1.3);
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    G.U.wobblyLine(ctx, x1, y1, x2, y2, jitter, seed);
    ctx.restore();
  }

  function drawChalkCottage(ctx, x, y, w, h, seed) {
    ctx.save();
    // Soft chalk wall fill
    ctx.fillStyle = 'rgba(224, 232, 224, 0.12)';
    ctx.fillRect(x, y - h, w, h);

    // Roof triangle
    const roofH = h * 0.65;
    ctx.fillStyle = 'rgba(182, 206, 202, 0.16)';
    ctx.beginPath();
    ctx.moveTo(x - 6, y - h);
    ctx.lineTo(x + w * 0.5, y - h - roofH);
    ctx.lineTo(x + w + 6, y - h);
    ctx.closePath();
    ctx.fill();

    // Hand-drawn chalk outlines
    chalkStroke(ctx, x, y, x, y - h, 2.0, '#dde5dc', 1.4, seed + 1, 0.85);
    chalkStroke(ctx, x + w, y, x + w, y - h, 2.0, '#dde5dc', 1.4, seed + 2, 0.85);
    chalkStroke(ctx, x - 6, y - h, x + w * 0.5, y - h - roofH, 2.2, '#e8efe6', 1.5, seed + 3, 0.9);
    chalkStroke(ctx, x + w * 0.5, y - h - roofH, x + w + 6, y - h, 2.2, '#e8efe6', 1.5, seed + 4, 0.9);
    chalkStroke(ctx, x - 5, y - h, x + w + 5, y - h, 1.8, '#cfd9ce', 1.2, seed + 5, 0.75);

    // Chimney + chalk curl smoke
    const chX = x + w * 0.72;
    const chY = y - h - roofH * 0.6;
    chalkStroke(ctx, chX, chY, chX, chY - 14, 2.0, '#d8e2d7', 1.0, seed + 6, 0.8);
    chalkStroke(ctx, chX + 8, chY + 4, chX + 8, chY - 14, 2.0, '#d8e2d7', 1.0, seed + 7, 0.8);
    ctx.strokeStyle = 'rgba(228, 236, 230, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(chX + 4, chY - 17);
    ctx.bezierCurveTo(chX + 14, chY - 28, chX - 4, chY - 38, chX + 10, chY - 50);
    ctx.stroke();

    // Glowing pastel-yellow chalk windows
    const winW = 10, winH = 12;
    const wx1 = x + w * 0.24 - winW * 0.5;
    const wx2 = x + w * 0.74 - winW * 0.5;
    const wy = y - h * 0.58;
    for (const wx of [wx1, wx2]) {
      const g = ctx.createRadialGradient(wx + 5, wy + 6, 2, wx + 5, wy + 6, 18);
      g.addColorStop(0, 'rgba(250, 224, 128, 0.45)');
      g.addColorStop(1, 'rgba(250, 224, 128, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(wx + 5, wy + 6, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f5de87';
      ctx.fillRect(wx, wy, winW, winH);
      ctx.strokeStyle = '#19211d';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(wx + 5, wy); ctx.lineTo(wx + 5, wy + winH);
      ctx.moveTo(wx, wy + 6); ctx.lineTo(wx + winW, wy + 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMoonPhaseDiagrams(ctx) {
    ctx.save();
    const startX = 145;
    const baseY = 126;
    const spacing = 58;
    const r = 13;

    // Delicate chalk arc connecting the moon phases
    ctx.strokeStyle = 'rgba(220, 232, 224, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(startX - 24, baseY + 12);
    ctx.quadraticCurveTo(startX + spacing * 3.5, baseY - 22, startX + spacing * 7 + 24, baseY + 12);
    ctx.stroke();
    ctx.setLineDash([]);

    const phases = [-1, -0.55, 0, 0.55, 1, 0.55, 0, -0.55];
    for (let i = 0; i < phases.length; i++) {
      const cx = startX + i * spacing;
      const cy = baseY + Math.pow((i - 3.5) / 3.5, 2) * 10;

      // Chalk circle outline
      ctx.strokeStyle = 'rgba(232, 240, 232, 0.55)';
      ctx.lineWidth = 1.5;
      G.U.wobblyEllipse(ctx, cx, cy, r, r, 1.1, 900 + i * 7, 18);
      ctx.stroke();

      // Illuminated portion
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 0.8, 0, Math.PI * 2);
      ctx.clip();

      if (i === 4) {
        ctx.fillStyle = 'rgba(238, 244, 234, 0.52)';
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      } else if (i !== 0) {
        const rightLit = i < 4;
        ctx.fillStyle = 'rgba(232, 240, 230, 0.45)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, rightLit ? -Math.PI * 0.5 : Math.PI * 0.5, rightLit ? Math.PI * 0.5 : Math.PI * 1.5);
        ctx.closePath();
        ctx.fill();

        const curve = Math.abs(phases[i]);
        if (curve > 0.05) {
          ctx.fillStyle = phases[i] > 0 ? 'rgba(232, 240, 230, 0.45)' : '#19211d';
          ctx.beginPath();
          ctx.ellipse(cx, cy, r * curve, r, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawFullMoon(ctx, cx, cy, r, rng) {
    ctx.save();
    // Soft dusty chalk halo
    const halo = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 2.4);
    halo.addColorStop(0, 'rgba(238, 244, 232, 0.22)');
    halo.addColorStop(0.5, 'rgba(210, 224, 214, 0.08)');
    halo.addColorStop(1, 'rgba(210, 224, 214, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Chalk-filled disc
    G.U.wobblyEllipse(ctx, cx, cy, r, r, 2.2, 955, 36);
    ctx.fillStyle = 'rgba(236, 242, 232, 0.86)';
    ctx.fill();

    // Scumbled diagonal chalk texture inside moon
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 248, 0.35)';
    for (let i = -r; i < r; i += 6) {
      ctx.lineWidth = 2 + rng() * 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - r, cy + i);
      ctx.lineTo(cx + r, cy + i - 24);
      ctx.stroke();
    }

    // Chalk craters
    const craters = [
      { dx: -24, dy: -18, cr: 16 },
      { dx: 18,  dy: -24, cr: 11 },
      { dx: 26,  dy: 14,  cr: 19 },
      { dx: -16, dy: 22,  cr: 12 },
      { dx: 2,   dy: -4,  cr: 9 },
      { dx: -36, dy: 6,   cr: 8 },
    ];
    for (let i = 0; i < craters.length; i++) {
      const c = craters[i];
      G.U.wobblyEllipse(ctx, cx + c.dx, cy + c.dy, c.cr, c.cr * 0.88, 1.4, 970 + i * 5, 18);
      ctx.fillStyle = 'rgba(130, 146, 138, 0.36)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(92, 108, 100, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();

    // Crisp outer chalk ring
    G.U.wobblyEllipse(ctx, cx, cy, r, r, 2.2, 955, 36);
    ctx.strokeStyle = '#f2f7ee';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
  }

  function drawLeaflessTree(ctx, bx, by) {
    ctx.save();
    // Trunk & main branches (with a clear perch branch at lx ~ 1285, y ~ 530)
    const segs = [
      // Trunk
      [bx, by, bx - 6, by - 75, 11],
      [bx - 6, by - 75, bx - 2, by - 140, 8],
      // Left main bough
      [bx - 5, by - 98, bx - 62, by - 148, 6],
      [bx - 62, by - 148, bx - 112, by - 178, 3.6],
      [bx - 62, by - 148, bx - 84, by - 208, 3.0],
      [bx - 38, by - 128, bx - 44, by - 186, 2.6],
      // Right owl-perch bough (reaches lx ~ 1285, y ~ 530 when bx=1225, by=655)
      [bx - 2, by - 110, bx + 54, by - 125, 6.2],
      [bx + 54, by - 125, bx + 114, by - 132, 3.8],
      [bx + 76, by - 128, bx + 104, by - 172, 2.6],
      [bx + 92, by - 130, bx + 132, by - 116, 2.2],
      // Upper crown boughs
      [bx - 2, by - 140, bx + 18, by - 204, 4.4],
      [bx + 18, by - 204, bx + 52, by - 236, 2.6],
      [bx + 18, by - 204, bx - 16, by - 246, 2.4],
      [bx - 2, by - 140, bx - 32, by - 216, 3.8],
      [bx - 32, by - 216, bx - 62, by - 242, 2.2],
    ];

    for (let i = 0; i < segs.length; i++) {
      const [x1, y1, x2, y2, w] = segs[i];
      chalkStroke(ctx, x1, y1, x2, y2, w, '#dbe4da', 1.6, 1100 + i * 11, 0.88);
    }
    ctx.restore();
  }

  function buildBackground(W, H) {
    const bw = W + PAD * 2;
    const c = document.createElement('canvas');
    c.width = bw;
    c.height = H;
    const ctx = c.getContext('2d');
    const rng = G.U.mulberry32(9099);

    ctx.save();
    ctx.translate(PAD, 0);

    // 1. Dark green-black slate chalkboard surface
    const slate = ctx.createRadialGradient(W * 0.5, H * 0.42, 120, W * 0.5, H * 0.5, W * 0.72);
    slate.addColorStop(0, '#1e2823');
    slate.addColorStop(0.65, '#19211d');
    slate.addColorStop(1, '#121815');
    ctx.fillStyle = slate;
    ctx.fillRect(-PAD, 0, bw, H);

    // Subtle dusty eraser smudges across the chalkboard
    for (let i = 0; i < 38; i++) {
      const sx = -PAD + rng() * bw;
      const sy = rng() * H;
      const rx = 60 + rng() * 160;
      const ry = 22 + rng() * 55;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate((rng() - 0.5) * 0.5);
      const sg = ctx.createRadialGradient(0, 0, 5, 0, 0, rx);
      sg.addColorStop(0, 'rgba(218, 228, 220, 0.042)');
      sg.addColorStop(1, 'rgba(218, 228, 220, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Milky Way chalk-dust nebula sweeping diagonally from lower-left to upper-right
    for (let i = 0; i < 65; i++) {
      const u = i / 64;
      const mx = G.U.lerp(-20, W + 20, u) + (rng() - 0.5) * 90;
      const my = G.U.lerp(490, 95, u) + Math.sin(u * Math.PI * 2.2) * 38 + (rng() - 0.5) * 65;
      const mr = 45 + rng() * 95;
      const tint = i % 3 === 0 ? 'rgba(212, 206, 238, 0.055)'
        : i % 3 === 1 ? 'rgba(196, 228, 224, 0.055)'
        : 'rgba(236, 242, 234, 0.06)';
      const ng = ctx.createRadialGradient(mx, my, 4, mx, my, mr);
      ng.addColorStop(0, tint);
      ng.addColorStop(1, 'rgba(236, 242, 234, 0)');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fine chalk nebula dust specks
    for (let i = 0; i < 240; i++) {
      const u = rng();
      const dx = G.U.lerp(-20, W + 20, u) + (rng() - 0.5) * 220;
      const dy = G.U.lerp(490, 95, u) + Math.sin(u * Math.PI * 2.2) * 38 + (rng() - 0.5) * 140;
      ctx.fillStyle = `rgba(232, 240, 234, ${0.15 + rng() * 0.45})`;
      ctx.fillRect(dx, dy, 1.5, 1.5);
    }

    // 3. Chalk moon-phase diagrams & big cratered full moon in upper right
    drawMoonPhaseDiagrams(ctx);
    drawFullMoon(ctx, 1600, 195, 76, rng);

    // 4. Chalk-drawn rolling hills
    // Far hill silhouette
    ctx.beginPath();
    ctx.moveTo(-PAD, 860);
    for (let x = -PAD; x <= W + PAD; x += 32) {
      const hy = 615 + Math.sin(x * 0.0032 + 0.5) * 44 + Math.cos(x * 0.0068) * 18;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(W + PAD, 860);
    ctx.closePath();
    ctx.fillStyle = 'rgba(205, 220, 210, 0.055)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(222, 232, 224, 0.48)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Near rolling hill with chalk hatching
    const nearHillY = (x) => 672 + Math.sin(x * 0.0029 + 2.1) * 38 + Math.cos(x * 0.0055) * 16;
    ctx.beginPath();
    ctx.moveTo(-PAD, 880);
    for (let x = -PAD; x <= W + PAD; x += 28) {
      ctx.lineTo(x, nearHillY(x));
    }
    ctx.lineTo(W + PAD, 880);
    ctx.closePath();
    ctx.fillStyle = '#1b241f';
    ctx.fill();

    // Diagonal chalk hatching strokes along hill slope
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(218, 230, 220, 0.11)';
    ctx.lineWidth = 1.8;
    for (let x = -PAD; x < W + PAD; x += 22) {
      const hy = nearHillY(x);
      ctx.beginPath();
      ctx.moveTo(x, hy + 4);
      ctx.lineTo(x - 28, hy + 54);
      ctx.stroke();
    }
    ctx.restore();

    // Crisp chalk hilltop outline
    ctx.strokeStyle = 'rgba(235, 242, 234, 0.72)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let x = -PAD; x <= W + PAD; x += 28) {
      const hy = nearHillY(x);
      if (x === -PAD) ctx.moveTo(x, hy);
      else ctx.lineTo(x, hy);
    }
    ctx.stroke();

    // 5. Tiny glowing-window chalk cottages nestled on the hills
    drawChalkCottage(ctx, 210, nearHillY(235) + 12, 62, 44, 120);
    drawChalkCottage(ctx, 305, nearHillY(330) + 18, 48, 36, 140);
    drawChalkCottage(ctx, 945, nearHillY(975) + 14, 58, 42, 160);
    drawChalkCottage(ctx, 1525, nearHillY(1555) + 16, 66, 46, 180);

    // 6. Leafless chalk tree on the right-center hill (owl perches on its right branch)
    drawLeaflessTree(ctx, 1225, nearHillY(1225) + 10);

    // 7. Chalk telephone poles & gently sagging wires
    const poleXs = [120, 490, 860, 1410, 1780];
    const poleTops = [];
    for (let i = 0; i < poleXs.length; i++) {
      const px = poleXs[i];
      const py = rY(px) - 52;
      const topY = py - 148;
      poleTops.push({ x: px, y: topY });
      chalkStroke(ctx, px, py, px, topY, 2.8, '#cfd9d0', 1.2, 1300 + i * 7, 0.68);
      chalkStroke(ctx, px - 18, topY + 14, px + 18, topY + 14, 2.4, '#cfd9d0', 1.0, 1310 + i * 7, 0.68);
      chalkStroke(ctx, px - 13, topY + 26, px + 13, topY + 26, 2.0, '#cfd9d0', 1.0, 1320 + i * 7, 0.6);
    }
    ctx.strokeStyle = 'rgba(215, 226, 218, 0.34)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < poleTops.length - 1; i++) {
      const p1 = poleTops[i], p2 = poleTops[i + 1];
      for (const dy of [14, 26]) {
        ctx.beginPath();
        ctx.moveTo(p1.x + 12, p1.y + dy);
        ctx.quadraticCurveTo((p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5 + dy + 34, p2.x - 12, p2.y + dy);
        ctx.stroke();
      }
    }

    // 8. White chalk picket fence behind the road
    const fenceRail1 = [];
    const fenceRail2 = [];
    for (let x = -PAD; x <= W + PAD; x += 26) {
      const fy = rY(x) - 34;
      fenceRail1.push([x, fy - 24]);
      fenceRail2.push([x, fy - 10]);
      // Pointed chalk picket
      chalkStroke(ctx, x, fy, x, fy - 34, 2.6, '#e3ebe2', 0.9, 1400 + x * 0.1, 0.62);
    }
    ctx.strokeStyle = 'rgba(227, 235, 226, 0.52)';
    ctx.lineWidth = 2.0;
    for (const rail of [fenceRail1, fenceRail2]) {
      ctx.beginPath();
      for (let i = 0; i < rail.length; i++) {
        if (i === 0) ctx.moveTo(rail[i][0], rail[i][1]);
        else ctx.lineTo(rail[i][0], rail[i][1]);
      }
      ctx.stroke();
    }

    // 9. Chalk cobblestone road along G.C.roadY(9*1920 + lx)
    ctx.beginPath();
    ctx.moveTo(-PAD, rY(-PAD) - 24);
    for (let x = -PAD; x <= W + PAD; x += 36) {
      ctx.lineTo(x, rY(x) - 24);
    }
    for (let x = W + PAD; x >= -PAD; x -= 36) {
      ctx.lineTo(x, rY(x) + 36);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(225, 234, 224, 0.13)';
    ctx.fill();

    // Chalk road borders
    ctx.strokeStyle = 'rgba(238, 245, 236, 0.78)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = -PAD; x <= W + PAD; x += 32) {
      const y = rY(x) - 24 + (G.U.hash1(x * 0.13) - 0.5) * 2.4;
      if (x === -PAD) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.beginPath();
    for (let x = -PAD; x <= W + PAD; x += 32) {
      const y = rY(x) + 36 + (G.U.hash1(x * 0.19 + 5) - 0.5) * 2.4;
      if (x === -PAD) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Hand-sketched chalk cobblestones
    ctx.strokeStyle = 'rgba(226, 236, 226, 0.36)';
    ctx.lineWidth = 1.5;
    for (let row = 0; row < 3; row++) {
      const dy = -12 + row * 17;
      for (let x = -PAD + (row % 2) * 16; x < W + PAD; x += 34) {
        const cy = rY(x) + dy;
        G.U.wobblyEllipse(ctx, x + 14, cy, 13, 6, 1.1, 1600 + x * 0.2 + row * 9, 10);
        ctx.stroke();
      }
    }

    // 10. Serene reflective chalk pond below the road (y > roadY + 42)
    const pondGrad = ctx.createLinearGradient(0, 875, 0, H);
    pondGrad.addColorStop(0, 'rgba(170, 204, 198, 0.08)');
    pondGrad.addColorStop(0.5, 'rgba(140, 178, 176, 0.14)');
    pondGrad.addColorStop(1, 'rgba(110, 148, 150, 0.06)');
    ctx.fillStyle = pondGrad;
    ctx.beginPath();
    ctx.ellipse(980, 995, 860, 118, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chalk pond shoreline contour
    G.U.wobblyEllipse(ctx, 980, 995, 860, 118, 4.5, 1777, 56);
    ctx.strokeStyle = 'rgba(218, 232, 224, 0.5)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Soft chalk reflection of the full moon in the pond (below lx ~ 1600)
    for (let i = 0; i < 8; i++) {
      const ry = 928 + i * 14;
      const rw = 46 - i * 4;
      chalkStroke(ctx, 1595 - rw, ry, 1595 + rw, ry, 2.2, '#e8f0e4', 1.4, 1820 + i, 0.36 - i * 0.03);
    }

    // Chalk shoreline reeds/cattails at pond edges
    const reedClusters = [195, 225, 1720, 1755];
    for (let cIdx = 0; cIdx < reedClusters.length; cIdx++) {
      const rx = reedClusters[cIdx];
      const ry = 990 + (cIdx % 2) * 18;
      for (let k = -2; k <= 2; k++) {
        chalkStroke(ctx, rx + k * 7, ry, rx + k * 11, ry - 48 - Math.abs(k) * 6, 1.8, '#cad8ce', 1.2, 1850 + cIdx * 9 + k, 0.55);
      }
    }

    // 11. Chalkboard slate grain texture overlay
    const tex = G.U.getTexture('chalk');
    const pat = ctx.createPattern(tex, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(-PAD, 0, bw, H);
    }

    ctx.restore();
    return c;
  }

  function drawChalkOwl(ctx, ox, t) {
    // Perched on the right bough of the leafless tree (tree base at 1225, bough around 1285, 530)
    const x = ox + 1286;
    const y = 528;
    const headRot = Math.sin(t * 0.85) * 0.24;
    const blinkCycle = (t * 0.38 + 0.2) % 1;
    const eyeScaleY = (blinkCycle > 0.91 && blinkCycle < 0.96) ? 0.12 : 1.0;

    ctx.save();
    ctx.translate(x, y);

    // Little chalk talons gripping the branch
    ctx.strokeStyle = '#e8c47a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 1); ctx.lineTo(-8, 6);
    ctx.moveTo(-4, 1); ctx.lineTo(-4, 7);
    ctx.moveTo(4, 1);  ctx.lineTo(4, 7);
    ctx.moveTo(6, 1);  ctx.lineTo(8, 6);
    ctx.stroke();

    // Plump chalk owl body
    G.U.wobblyEllipse(ctx, 0, -18, 16, 21, 1.3, 2101, 20);
    ctx.fillStyle = 'rgba(232, 240, 232, 0.22)';
    ctx.fill();
    ctx.strokeStyle = '#e8f0e6';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Subtle belly feather V-marks
    ctx.strokeStyle = 'rgba(232, 240, 232, 0.55)';
    ctx.lineWidth = 1.4;
    for (let row = 0; row < 2; row++) {
      for (let col = -1; col <= 1; col++) {
        const fx = col * 6;
        const fy = -18 + row * 7;
        ctx.beginPath();
        ctx.moveTo(fx - 2.5, fy);
        ctx.lineTo(fx, fy + 3);
        ctx.lineTo(fx + 2.5, fy);
        ctx.stroke();
      }
    }

    // Rotating owl head
    ctx.save();
    ctx.translate(0, -40);
    ctx.rotate(headRot);

    G.U.wobblyEllipse(ctx, 0, 0, 14, 12, 1.2, 2110, 18);
    ctx.fillStyle = 'rgba(236, 244, 236, 0.28)';
    ctx.fill();
    ctx.strokeStyle = '#eef4ec';
    ctx.lineWidth = 2.3;
    ctx.stroke();

    // Ear tufts
    ctx.beginPath();
    ctx.moveTo(-11, -8); ctx.lineTo(-15, -17); ctx.lineTo(-5, -11);
    ctx.moveTo(11, -8);  ctx.lineTo(15, -17);  ctx.lineTo(5, -11);
    ctx.stroke();

    // Big round pastel-yellow blinking eyes
    for (const ex of [-5.5, 5.5]) {
      ctx.save();
      ctx.translate(ex, -1);
      ctx.scale(1, eyeScaleY);
      ctx.fillStyle = '#f5de7a';
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#161f1b';
      ctx.beginPath();
      ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Tiny chalk beak
    ctx.fillStyle = '#ebae54';
    ctx.beginPath();
    ctx.moveTo(-2.5, 3);
    ctx.lineTo(2.5, 3);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function drawPelicanConstellation(ctx, ox, t, rig) {
    // Centered in the sky above the mid-world road (lx ~ 840, y ~ 255)
    const cx = ox + 840;
    const cy = 255;
    if (cx < -320 || cx > G.C.W + 320) return;

    // Gentle fade-in as the pelican enters and crosses World 9
    let alpha = 0.85;
    if (rig) {
      const dist = Math.abs(rig.x - cx);
      alpha = G.U.smoothstep(980, 320, dist) * (0.78 + 0.14 * Math.sin(t * 1.8));
    }
    if (alpha < 0.02) return;

    ctx.save();
    ctx.translate(cx, cy + Math.sin(t * 1.1) * 6);
    ctx.globalAlpha = alpha;

    // Soft mystical stardust aura behind the constellation
    const aura = ctx.createRadialGradient(0, 0, 18, 0, 0, 185);
    aura.addColorStop(0, 'rgba(218, 238, 245, 0.12)');
    aura.addColorStop(0.6, 'rgba(202, 212, 242, 0.05)');
    aura.addColorStop(1, 'rgba(202, 212, 242, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 185, 0, Math.PI * 2);
    ctx.fill();

    // Star nodes for the cycling pelican constellation
    // Coordinates relative to (cx, cy)
    const wheels = [
      { x: -64, y: 54, r: 32 }, // Rear wheel
      { x: 64,  y: 54, r: 32 }, // Front wheel
    ];

    // Rotating star-wheels!
    const wheelAngle = t * 2.2;
    for (const w of wheels) {
      // Dotted chalk circle rim
      ctx.strokeStyle = 'rgba(220, 238, 245, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 6 rotating rim stars + hub star + spokes
      ctx.strokeStyle = 'rgba(215, 235, 245, 0.34)';
      ctx.lineWidth = 1.1;
      for (let k = 0; k < 6; k++) {
        const a = wheelAngle + (k / 6) * Math.PI * 2;
        const sx = w.x + Math.cos(a) * w.r;
        const sy = w.y + Math.sin(a) * w.r;
        ctx.beginPath();
        ctx.moveTo(w.x, w.y);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.fillStyle = '#e8f4fa';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w.x, w.y, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bicycle frame & pelican constellation nodes
    const pts = {
      rearHub:  [-64, 54],
      crank:    [-4, 50],
      seat:     [-26, 4],
      headTube: [42, 4],
      frontHub: [64, 54],
      bars:     [36, -16],
      tail:     [-84, -18],
      back:     [-30, -34],
      chest:    [14, -18],
      neckMid:  [20, -56],
      head:     [34, -76],
      beakTip:  [104, -64],
      pouchBot: [66, -42],
      beakBase: [44, -60],
      wingTip:  [-62, -46],
    };

    const bodyEdges = [
      ['rearHub', 'crank'],
      ['rearHub', 'seat'],
      ['crank', 'seat'],
      ['crank', 'headTube'],
      ['seat', 'headTube'],
      ['headTube', 'frontHub'],
      ['headTube', 'bars'],
      ['tail', 'back'],
      ['back', 'wingTip'],
      ['wingTip', 'tail'],
      ['back', 'neckMid'],
      ['seat', 'chest'],
      ['chest', 'neckMid'],
      ['neckMid', 'head'],
      ['head', 'beakBase'],
      ['chest', 'bars'],
    ];

    // Draw constellation connecting lines (soft glowing chalk)
    ctx.strokeStyle = 'rgba(232, 244, 240, 0.58)';
    ctx.lineWidth = 1.7;
    for (const [a, b] of bodyEdges) {
      const pa = pts[a], pb = pts[b];
      ctx.beginPath();
      ctx.moveTo(pa[0], pa[1]);
      ctx.lineTo(pb[0], pb[1]);
      ctx.stroke();
    }

    // Glowing yellow beak edges!
    const beakEdges = [
      ['head', 'beakTip'],
      ['beakTip', 'pouchBot'],
      ['pouchBot', 'beakBase'],
      ['beakBase', 'beakTip'],
    ];
    ctx.strokeStyle = 'rgba(255, 214, 102, 0.92)';
    ctx.lineWidth = 2.4;
    for (const [a, b] of beakEdges) {
      const pa = pts[a], pb = pts[b];
      ctx.beginPath();
      ctx.moveTo(pa[0], pa[1]);
      ctx.lineTo(pb[0], pb[1]);
      ctx.stroke();
    }

    // Soft golden glow along the beak
    const bg = ctx.createRadialGradient(72, -56, 4, 72, -56, 44);
    bg.addColorStop(0, 'rgba(255, 216, 108, 0.32)');
    bg.addColorStop(1, 'rgba(255, 216, 108, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(72, -56, 44, 0, Math.PI * 2);
    ctx.fill();

    // Draw glowing star-dots at every vertex
    const keys = Object.keys(pts);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const [px, py] = pts[k];
      const isBeak = (k === 'beakTip' || k === 'pouchBot' || k === 'beakBase');
      const tw = 0.78 + 0.22 * Math.sin(t * 3.4 + i * 1.1);
      const r = (isBeak || k === 'head') ? 3.8 * tw : 2.9 * tw;

      ctx.fillStyle = isBeak ? '#ffd970' : '#f4faf6';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();

      // Tiny 4-point star cross on key stars
      if (isBeak || k === 'head' || k === 'seat' || k === 'wingTip') {
        ctx.strokeStyle = isBeak ? 'rgba(255, 224, 130, 0.75)' : 'rgba(240, 250, 245, 0.6)';
        ctx.lineWidth = 1.2;
        const sr = r * 2.6;
        ctx.beginPath();
        ctx.moveTo(px - sr, py); ctx.lineTo(px + sr, py);
        ctx.moveTo(px, py - sr); ctx.lineTo(px, py + sr);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawShootingStar(ctx, ox, t) {
    // Periodic shooting star every 4.5 seconds across the upper sky
    const period = 4.5;
    const localT = t % period;
    if (localT > 1.35) return;

    const u = localT / 1.35; // 0..1
    const ease = 1 - Math.pow(1 - u, 2);
    const x1 = ox + 520;
    const y1 = 82;
    const x2 = ox + 1260;
    const y2 = 248;

    const hx = G.U.lerp(x1, x2, ease);
    const hy = G.U.lerp(y1, y2, ease) - Math.sin(ease * Math.PI) * 28;
    const tailU = Math.max(0, ease - 0.22);
    const tx = G.U.lerp(x1, x2, tailU);
    const ty = G.U.lerp(y1, y2, tailU) - Math.sin(tailU * Math.PI) * 28;

    const fade = Math.sin(u * Math.PI);
    ctx.save();
    const grad = ctx.createLinearGradient(tx, ty, hx, hy);
    grad.addColorStop(0, 'rgba(245, 250, 242, 0)');
    grad.addColorStop(0.7, `rgba(245, 250, 242, ${0.55 * fade})`);
    grad.addColorStop(1, `rgba(255, 246, 205, ${0.95 * fade})`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    // Sparkling head
    ctx.fillStyle = `rgba(255, 250, 224, ${fade})`;
    ctx.beginPath();
    ctx.arc(hx, hy, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 248, 210, ${0.8 * fade})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hx - 11, hy); ctx.lineTo(hx + 11, hy);
    ctx.moveTo(hx, hy - 11); ctx.lineTo(hx, hy + 11);
    ctx.stroke();
    ctx.restore();
  }

  G.WORLDS[WORLD_IDX] = {
    id: WORLD_IDX,
    key: 'chalkboard',

    pelicanStyle: {
      mode: 'chalk',
      ink: '#eef2eb',
      inkWidth: 2.8,
      jitter: 1.8,
      bodyFill: '#e6ece4',
      bodyShade: '#9aa69d',
      beakFill: '#f2b857',
      beakPouch: '#d98c3b',
      legColor: '#e69b50',
      bikeColor: '#e05850',
      tireColor: '#dce3da',
      spokeColor: '#a6b3a8',
      basketColor: '#d9b578',
      scarfColor: '#6999d9',
      scarfStripe: '#f2f7ff',
      rimLight: 'rgba(255,255,255,0.65)',
      shadowAlpha: 0.12,
    },

    // Dreamy F-major/Lydian glockenspiel + airy harp bass + occasional owl foley
    music: {
      timbre: 'glockenspiel',
      bassTimbre: 'harp',
      melody: [
        77, null, 81, null, 83, null, 84, null,
        81, null, 79, null, 77, null, null, null,
        72, null, 76, null, 79, null, 83, null,
        81, null, 77, null, 76, null, null, null,
      ],
      bass: [
        53, null, null, null, 60, null, null, null,
        55, null, null, null, 62, null, null, null,
        50, null, null, null, 57, null, null, null,
        53, null, null, null, 60, null, null, null,
      ],
      foley: [
        null, null, null, null, null, null, null, null,
        null, null, null, null, null, null, null, 'owl',
        null, null, null, null, null, null, null, null,
        null, null, null, null, null, null, null, null,
      ],
    },

    init(W, H) {
      bgCanvas = buildBackground(W, H);

      const rng = G.U.mulberry32(9911);
      stars = [];
      for (let i = 0; i < 88; i++) {
        stars.push({
          x: 20 + rng() * 1880,
          y: 22 + rng() * 520,
          r: 1.2 + rng() * 2.4,
          cross: rng() > 0.62,
          phase: rng() * Math.PI * 2,
          speed: 1.4 + rng() * 2.4,
          color: rng() > 0.78 ? '#f7e5a8' : (rng() > 0.5 ? '#dceef2' : '#eef4ec'),
        });
      }

      dustMotes = [];
      for (let i = 0; i < 24; i++) {
        dustMotes.push({
          x: rng() * 1920,
          y: 220 + rng() * 720,
          r: 1.2 + rng() * 2.0,
          phase: rng() * Math.PI * 2,
          speed: 0.4 + rng() * 0.7,
        });
      }
    },

    drawBg(ctx, ox, t, W, H, rig) {
      if (bgCanvas) {
        ctx.drawImage(bgCanvas, ox - PAD, 0);
      }

      // Twinkling chalk stars & sparkling crosses
      ctx.save();
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = ox + s.x;
        if (sx < -20 || sx > W + 20) continue;
        const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = tw;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.cross) {
          const arm = s.r * (2.5 + 1.4 * tw);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(sx - arm, s.y); ctx.lineTo(sx + arm, s.y);
          ctx.moveTo(sx, s.y - arm); ctx.lineTo(sx, s.y + arm);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Streaking shooting star across the upper sky
      drawShootingStar(ctx, ox, t);

      // Magical glowing chalk constellation of a pelican riding a bicycle!
      drawPelicanConstellation(ctx, ox, t, rig);

      // Blinking, head-rotating chalk owl perched on the leafless tree branch
      drawChalkOwl(ctx, ox, t);
    },

    drawFg(ctx, ox, t, W, H, rig) {
      // Gentle animated chalk ripples in the reflective pond below
      ctx.save();
      ctx.strokeStyle = 'rgba(224, 238, 232, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const lx = 260 + i * 130;
        const sx = ox + lx + Math.sin(t * 1.1 + i * 1.3) * 10;
        if (sx < -90 || sx > W + 90) continue;
        const sy = 935 + (i % 3) * 38;
        const halfW = 24 + (i % 4) * 10 + Math.sin(t * 1.6 + i) * 5;
        ctx.beginPath();
        ctx.moveTo(sx - halfW, sy);
        ctx.lineTo(sx + halfW, sy);
        ctx.stroke();
      }
      ctx.restore();

      // Soft floating chalk dust motes in the night air
      ctx.save();
      for (let i = 0; i < dustMotes.length; i++) {
        const m = dustMotes[i];
        const mx = ox + m.x + Math.sin(t * m.speed + m.phase) * 22;
        const my = m.y + Math.cos(t * m.speed * 0.8 + m.phase) * 14;
        if (mx < -15 || mx > W + 15) continue;
        const a = 0.16 + 0.18 * Math.sin(t * 1.7 + m.phase);
        ctx.fillStyle = `rgba(235, 242, 234, ${a})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  };
})(window);
