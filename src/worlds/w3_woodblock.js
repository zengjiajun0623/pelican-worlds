// World 3: Woodblock Ridge — Japanese/Nordic linocut woodblock print of a sunlit mountain ridge climb
(function (G) {
  'use strict';

  const { mulberry32, hash1, lerp, clamp, getTexture } = G.U;

  const PAD = 48;
  const SUN_X = 1260;
  const SUN_Y = 258;
  let bgCanvas = null;

  const COL_OCHRE  = '#e8cf99';
  const COL_SIENNA = '#c44b2b';
  const COL_VERM   = '#c43b24';
  const COL_CREAM  = '#f6ebd2';
  const COL_INK    = '#1f1a14';

  function roadYAt(lx) {
    return G.C.roadY(3 * G.C.WORLD_WIDTH + lx);
  }

  // Draw a carved linocut pine tree (stacked jagged tiers + cream gouge highlights)
  function drawWoodblockPine(ctx, x, baseY, h, w, rng) {
    const tiers = 5;
    ctx.save();
    ctx.translate(x, baseY);

    // Trunk
    ctx.fillStyle = COL_INK;
    ctx.fillRect(-w * 0.08, -h * 0.22, w * 0.16, h * 0.24);

    // Stacked chevron silhouette tiers
    for (let i = 0; i < tiers; i++) {
      const u = i / tiers;
      const ty = -h * (0.18 + u * 0.72);
      const tw = w * (1 - u * 0.72) * 0.5;
      const th = h * 0.28;
      ctx.fillStyle = COL_INK;
      ctx.beginPath();
      ctx.moveTo(0, ty - th);
      ctx.lineTo(tw, ty);
      ctx.lineTo(tw * 0.55, ty - th * 0.18);
      ctx.lineTo(tw * 0.85, ty + th * 0.12);
      ctx.lineTo(-tw * 0.85, ty + th * 0.12);
      ctx.lineTo(-tw * 0.55, ty - th * 0.18);
      ctx.lineTo(-tw, ty);
      ctx.closePath();
      ctx.fill();

      // Carved cream highlight slash on sunlit right edge of tier
      if (i < tiers - 1) {
        ctx.strokeStyle = COL_CREAM;
        ctx.lineWidth = Math.max(1.6, w * 0.032);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tw * 0.12, ty - th * 0.78);
        ctx.lineTo(tw * 0.72, ty - th * 0.08);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Draw a carved mountain ridge polygon with white woodblock contour lines
  function drawMountainRange(ctx, pts, fillCol, contourCol, hatchCol, baseY, rng) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], baseY);
    for (const [px, py] of pts) ctx.lineTo(px, py);
    ctx.lineTo(pts[pts.length - 1][0], baseY);
    ctx.closePath();
    ctx.fillStyle = fillCol;
    ctx.fill();

    // Clip interior for woodblock ridge gouges & cross-hatching
    ctx.clip();

    // Carved contour ridge lines descending from each peak
    ctx.strokeStyle = contourCol;
    ctx.lineCap = 'round';
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i];
      const isPeak = py < pts[i - 1][1] && py < pts[i + 1][1];
      if (!isPeak) continue;

      // Primary sunlit ridge spine
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(px, py + 4);
      ctx.lineTo(px + 28, py + 76);
      ctx.lineTo(px + 68, py + 175);
      ctx.lineTo(px + 92, py + 265);
      ctx.stroke();

      // Parallel carved woodblock snow/sun facets on right flank
      ctx.lineWidth = 2.6;
      for (let k = 0; k < 7; k++) {
        const oy = 18 + k * 22;
        const ox = k * 9;
        ctx.beginPath();
        ctx.moveTo(px + 10 + ox, py + oy);
        ctx.lineTo(px + 54 + ox + rng() * 24, py + oy + 26);
        ctx.stroke();
      }

      // Shadowed left flank diagonal hatch gouges
      ctx.strokeStyle = hatchCol;
      ctx.lineWidth = 2.2;
      for (let k = 0; k < 8; k++) {
        const oy = 22 + k * 24;
        ctx.beginPath();
        ctx.moveTo(px - 10 - k * 8, py + oy);
        ctx.lineTo(px - 72 - k * 14, py + oy + 42);
        ctx.stroke();
      }
      ctx.strokeStyle = contourCol;
    }

    // Crisp carved top ridge outline
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = COL_INK;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
      else ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  function bakeBackground(W, H) {
    const c = document.createElement('canvas');
    c.width = W + PAD * 2;
    c.height = H;
    const ctx = c.getContext('2d');
    ctx.translate(PAD, 0);

    const rng = mulberry32(303603);

    // 1. Base ochre sky
    ctx.fillStyle = COL_OCHRE;
    ctx.fillRect(-PAD, 0, W + PAD * 2, H);

    // 2. Dramatic alternating radial woodblock rays from giant sun
    const numRays = 28;
    const maxR = 2300;
    for (let i = 0; i < numRays; i++) {
      const a0 = (i / numRays) * Math.PI * 2;
      const a1 = ((i + 1) / numRays) * Math.PI * 2;
      const mod = i % 3;
      ctx.fillStyle = mod === 0 ? COL_CREAM : mod === 1 ? COL_OCHRE : COL_SIENNA;
      ctx.beginPath();
      ctx.moveTo(SUN_X, SUN_Y);
      ctx.lineTo(SUN_X + Math.cos(a0) * maxR, SUN_Y + Math.sin(a0) * maxR);
      ctx.lineTo(SUN_X + Math.cos(a1) * maxR, SUN_Y + Math.sin(a1) * maxR);
      ctx.closePath();
      ctx.fill();

      // Bold ink divider between rays
      ctx.strokeStyle = 'rgba(31, 26, 20, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(SUN_X + Math.cos(a0) * 155, SUN_Y + Math.sin(a0) * 155);
      ctx.lineTo(SUN_X + Math.cos(a0) * maxR, SUN_Y + Math.sin(a0) * maxR);
      ctx.stroke();
    }

    // 3. Carved horizontal woodblock gouge-mark sky lines
    for (let y = 18; y < 560; y += 16) {
      let x = -PAD + rng() * 35;
      while (x < W + PAD) {
        const len = 26 + rng() * 78;
        const gap = 18 + rng() * 52;
        const isCream = rng() > 0.38;
        ctx.strokeStyle = isCream ? 'rgba(246, 235, 210, 0.55)' : 'rgba(31, 26, 20, 0.24)';
        ctx.lineWidth = isCream ? 2.4 : 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y + (rng() - 0.5) * 3);
        ctx.lineTo(x + len, y + (rng() - 0.5) * 3);
        ctx.stroke();
        x += len + gap;
      }
    }

    // 4. Giant carved vermilion sun
    // Outer ink halo ring
    ctx.fillStyle = COL_INK;
    ctx.beginPath();
    ctx.arc(SUN_X, SUN_Y, 154, 0, Math.PI * 2);
    ctx.fill();
    // Cream cut ring
    ctx.fillStyle = COL_CREAM;
    ctx.beginPath();
    ctx.arc(SUN_X, SUN_Y, 148, 0, Math.PI * 2);
    ctx.fill();
    // Vermilion core
    ctx.fillStyle = COL_VERM;
    ctx.beginPath();
    ctx.arc(SUN_X, SUN_Y, 138, 0, Math.PI * 2);
    ctx.fill();
    // Concentric carved cream gouge arcs inside sun
    ctx.strokeStyle = COL_CREAM;
    ctx.lineCap = 'round';
    for (let r = 36; r <= 118; r += 26) {
      ctx.lineWidth = 3.2;
      for (let k = 0; k < 5; k++) {
        const sa = k * 1.25 + r * 0.04;
        ctx.beginPath();
        ctx.arc(SUN_X, SUN_Y, r, sa, sa + 0.58);
        ctx.stroke();
      }
    }

    // 5. Layered woodblock mountain ridges
    // Far ridge (burnt sienna with cream ridges)
    const farPts = [
      [-PAD, 590], [120, 440], [290, 515], [490, 355], [690, 470],
      [910, 315], [1110, 455], [1390, 370], [1620, 465], [1810, 335], [W + PAD, 450],
    ];
    drawMountainRange(ctx, farPts, COL_SIENNA, COL_CREAM, 'rgba(31,26,20,0.45)', 860, rng);

    // Mid ridge (deep woodblock ink with bold cream contour ridges)
    const midPts = [
      [-PAD, 665], [160, 520], [340, 610], [580, 445], [810, 565],
      [1040, 415], [1245, 530], [1480, 430], [1710, 560], [1890, 465], [W + PAD, 540],
    ];
    drawMountainRange(ctx, midPts, COL_INK, COL_CREAM, 'rgba(232,207,153,0.22)', 880, rng);

    // Near foothills shoulder (ochre + ink cross-hatch)
    const nearPts = [
      [-PAD, 745], [220, 680], [490, 710], [790, 605], [1070, 595],
      [1380, 645], [1660, 715], [W + PAD, 740],
    ];
    drawMountainRange(ctx, nearPts, '#d8b474', COL_CREAM, 'rgba(31,26,20,0.45)', 920, rng);

    // 6. Stylized tiered silhouette pine trees along mid-ridge and roadsides
    const pines = [
      { x: 70,   y: 795, h: 175, w: 86 },
      { x: 145,  y: 780, h: 135, w: 68 },
      { x: 325,  y: 750, h: 150, w: 72 },
      { x: 400,  y: 742, h: 118, w: 58 },
      { x: 640,  y: 710, h: 162, w: 78 },
      { x: 712,  y: 698, h: 126, w: 62 },
      { x: 1185, y: 695, h: 158, w: 76 },
      { x: 1255, y: 712, h: 122, w: 60 },
      { x: 1475, y: 748, h: 168, w: 82 },
      { x: 1555, y: 762, h: 130, w: 64 },
      { x: 1760, y: 788, h: 172, w: 84 },
      { x: 1845, y: 798, h: 138, w: 68 },
    ];
    for (const p of pines) {
      drawWoodblockPine(ctx, p.x, p.y, p.h, p.w, rng);
    }

    // Rocky crag ledges above road (for mountain goats)
    const ledges = [
      { x: 485, y: 696, w: 96, h: 48 },
      { x: 965, y: 646, w: 112, h: 52 },
      { x: 1365, y: 688, w: 98, h: 46 },
    ];
    for (const l of ledges) {
      ctx.fillStyle = COL_INK;
      ctx.beginPath();
      ctx.moveTo(l.x - l.w * 0.5, l.y + l.h);
      ctx.lineTo(l.x - l.w * 0.36, l.y);
      ctx.lineTo(l.x + l.w * 0.38, l.y + 4);
      ctx.lineTo(l.x + l.w * 0.52, l.y + l.h);
      ctx.closePath();
      ctx.fill();
      // Carved cream rock facet
      ctx.strokeStyle = COL_CREAM;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(l.x - l.w * 0.25, l.y + 8);
      ctx.lineTo(l.x + l.w * 0.26, l.y + 10);
      ctx.moveTo(l.x + 6, l.y + 18);
      ctx.lineTo(l.x + l.w * 0.32, l.y + 28);
      ctx.stroke();
    }

    // 7. Winding black-ink uphill road following roadY(3*1920 + lx) + cross-hatched embankment below
    // Embankment fill below road
    ctx.beginPath();
    ctx.moveTo(-PAD, roadYAt(-PAD) + 22);
    for (let lx = -PAD; lx <= W + PAD; lx += 16) {
      ctx.lineTo(lx, roadYAt(lx) + 22);
    }
    ctx.lineTo(W + PAD, H);
    ctx.lineTo(-PAD, H);
    ctx.closePath();
    ctx.fillStyle = COL_SIENNA;
    ctx.fill();

    // Embankment bold linocut cross-hatching
    ctx.save();
    ctx.clip();
    // Ochre rock band near top of embankment
    ctx.beginPath();
    ctx.moveTo(-PAD, roadYAt(-PAD) + 22);
    for (let lx = -PAD; lx <= W + PAD; lx += 16) {
      ctx.lineTo(lx, roadYAt(lx) + 22);
    }
    for (let lx = W + PAD; lx >= -PAD; lx -= 16) {
      ctx.lineTo(lx, roadYAt(lx) + 86);
    }
    ctx.closePath();
    ctx.fillStyle = '#d9b574';
    ctx.fill();

    // Diagonal ink cross-hatch strokes
    ctx.strokeStyle = COL_INK;
    ctx.lineWidth = 3.2;
    for (let x = -300; x < W + 400; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 680);
      ctx.lineTo(x - 210, H + 20);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(31, 26, 20, 0.55)';
    ctx.lineWidth = 2.0;
    for (let x = -300; x < W + 400; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, 760);
      ctx.lineTo(x + 170, H + 20);
      ctx.stroke();
    }
    // Carved cream highlight gouges along embankment
    ctx.strokeStyle = COL_CREAM;
    ctx.lineWidth = 2.4;
    for (let lx = -20; lx <= W + 20; lx += 44) {
      const ry = roadYAt(lx) + 38 + (rng() * 14);
      ctx.beginPath();
      ctx.moveTo(lx, ry);
      ctx.lineTo(lx + 24, ry + 12);
      ctx.stroke();
    }
    ctx.restore();

    // Road ribbon (bold black woodblock ink)
    ctx.beginPath();
    ctx.moveTo(-PAD, roadYAt(-PAD) - 24);
    for (let lx = -PAD; lx <= W + PAD; lx += 16) {
      ctx.lineTo(lx, roadYAt(lx) - 24);
    }
    for (let lx = W + PAD; lx >= -PAD; lx -= 16) {
      ctx.lineTo(lx, roadYAt(lx) + 30);
    }
    ctx.closePath();
    ctx.fillStyle = COL_INK;
    ctx.fill();

    // White/cream carved edge streaks along top & bottom of road
    ctx.strokeStyle = COL_CREAM;
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    for (let lx = -PAD; lx <= W + PAD; lx += 16) {
      const ry = roadYAt(lx) - 19;
      if (lx === -PAD) ctx.moveTo(lx, ry);
      else ctx.lineTo(lx, ry);
    }
    ctx.stroke();

    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let lx = -PAD; lx <= W + PAD; lx += 16) {
      const ry = roadYAt(lx) + 23;
      if (lx === -PAD) ctx.moveTo(lx, ry);
      else ctx.lineTo(lx, ry);
    }
    ctx.stroke();

    // Carved dashed road gouge streaks in middle of road
    ctx.strokeStyle = COL_CREAM;
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    for (let lx = -20; lx < W + 20; lx += 72) {
      const len = 30 + (hash1(lx * 0.13) * 18);
      ctx.beginPath();
      ctx.moveTo(lx, roadYAt(lx) + 2);
      ctx.lineTo(lx + len, roadYAt(lx + len) + 2);
      ctx.stroke();
    }

    // Subtle paper grain texture
    const paperPat = ctx.createPattern(getTexture('paper'), 'repeat');
    if (paperPat) {
      ctx.fillStyle = paperPat;
      ctx.fillRect(-PAD, 0, W + PAD * 2, H);
    }

    return c;
  }

  function drawSunPulse(ctx, ox, t) {
    const cx = ox + SUN_X;
    const cy = SUN_Y;
    const pulse = 1 + Math.sin(t * 2.1) * 0.035;
    const rot = t * 0.075;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(pulse, pulse);

    // Subtle rotating carved woodblock ray ticks around the sun
    const rays = 24;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2;
      const r0 = 160;
      const r1 = i % 2 === 0 ? 228 : 196;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(246, 235, 210, 0.58)' : 'rgba(196, 59, 36, 0.48)';
      ctx.lineWidth = i % 2 === 0 ? 5.5 : 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWoodblockBird(ctx, x, y, t, scale, phase) {
    const flap = Math.sin(t * 5.2 + phase);
    const wingY = flap * 14;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.strokeStyle = COL_INK;
    ctx.fillStyle = COL_INK;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Bold linocut V-wing silhouette
    ctx.beginPath();
    ctx.moveTo(-26, -wingY);
    ctx.quadraticCurveTo(-11, -12 - wingY * 0.35, 0, 0);
    ctx.quadraticCurveTo(11, -12 - wingY * 0.35, 26, -wingY);
    ctx.stroke();

    // Small angular body wedge
    ctx.beginPath();
    ctx.moveTo(-7, 1);
    ctx.lineTo(9, -1);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMountainGoat(ctx, x, y, t, facing, phase) {
    const nod = Math.sin(t * 2.4 + phase) * 0.16;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    // Legs
    ctx.strokeStyle = COL_INK;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -14); ctx.lineTo(-12, 0);
    ctx.moveTo(-4, -14);  ctx.lineTo(-3, 0);
    ctx.moveTo(8, -14);   ctx.lineTo(7, 0);
    ctx.moveTo(13, -14);  ctx.lineTo(15, 0);
    ctx.stroke();

    // White-and-black woodblock body
    ctx.fillStyle = COL_CREAM;
    ctx.strokeStyle = COL_INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.ellipse(2, -22, 18, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Little flicking tail
    const tailWag = Math.sin(t * 5.0 + phase) * 3;
    ctx.beginPath();
    ctx.moveTo(-15, -24);
    ctx.lineTo(-22, -31 + tailWag);
    ctx.stroke();

    // Nodding neck & head
    ctx.save();
    ctx.translate(15, -27);
    ctx.rotate(nod);
    ctx.fillStyle = COL_CREAM;
    ctx.beginPath();
    ctx.ellipse(4, -7, 8.5, 6.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Beard
    ctx.beginPath();
    ctx.moveTo(9, -2);
    ctx.lineTo(12, 4);
    ctx.stroke();
    // Sweeping black curved horns
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(2, -12);
    ctx.quadraticCurveTo(-8, -26, -15, -18);
    ctx.moveTo(5, -12);
    ctx.quadraticCurveTo(-3, -25, -10, -19);
    ctx.stroke();
    // Eye
    ctx.fillStyle = COL_INK;
    ctx.beginPath();
    ctx.arc(7, -8, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawMilestone(ctx, ox, lx, label) {
    const mx = ox + lx;
    const my = roadYAt(lx) - 22;
    ctx.save();
    ctx.translate(mx, my);

    // Carved cream stone post with bold black ink outline
    ctx.fillStyle = COL_CREAM;
    ctx.strokeStyle = COL_INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.lineTo(-10, -40);
    ctx.quadraticCurveTo(0, -52, 10, -40);
    ctx.lineTo(12, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vermilion cap
    ctx.fillStyle = COL_VERM;
    ctx.beginPath();
    ctx.moveTo(-10, -34);
    ctx.lineTo(-10, -40);
    ctx.quadraticCurveTo(0, -52, 10, -40);
    ctx.lineTo(10, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Carved black hash marks / roman numeral
    ctx.fillStyle = COL_INK;
    ctx.font = 'bold 13px serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, -14);
    ctx.restore();
  }

  function drawClimbDust(ctx, ox, t, rig) {
    if (!rig) return;
    // Only emit puffs when pelican rear wheel is within this world's horizontal span
    const localPelX = rig.screenX - ox;
    if (localPelX < -80 || localPelX > G.C.WORLD_WIDTH + 80) return;

    const cosS = Math.cos(rig.slope);
    const sinS = Math.sin(rig.slope);
    const tireX = rig.screenX - 68 * cosS;
    const tireY = rig.groundY - 68 * sinS;

    ctx.save();
    for (let i = 0; i < 5; i++) {
      const life = ((t * 1.65 + i * 0.2) % 1);
      const px = tireX - 10 - life * 84 * cosS;
      const py = tireY - 4 - life * 26 - Math.sin(life * Math.PI) * 10;
      const r = (1 - life) * (9 + (i % 2) * 4.5);
      if (r < 1.5) continue;

      ctx.globalAlpha = (1 - life) * 0.82;
      ctx.fillStyle = COL_CREAM;
      ctx.strokeStyle = COL_INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  const world = {
    id: 3,
    key: 'woodblock',

    init(W, H) {
      bgCanvas = bakeBackground(W, H);
    },

    drawBg(ctx, ox, t, W, H, rig) {
      if (bgCanvas) {
        ctx.drawImage(bgCanvas, ox - PAD, 0);
      }

      // Subtle rotating & pulsing sunburst accent
      drawSunPulse(ctx, ox, t);

      // Soaring black woodblock birds across sky
      const birds = [
        { x0: 260,  y0: 190, ampX: 95,  ampY: 22, spd: 0.42, s: 1.05, ph: 0.2 },
        { x0: 410,  y0: 148, ampX: 110, ampY: 18, spd: 0.36, s: 0.82, ph: 1.5 },
        { x0: 760,  y0: 215, ampX: 85,  ampY: 26, spd: 0.46, s: 0.95, ph: 2.8 },
        { x0: 1030, y0: 132, ampX: 105, ampY: 20, spd: 0.38, s: 0.78, ph: 4.1 },
        { x0: 1580, y0: 185, ampX: 90,  ampY: 24, spd: 0.44, s: 1.0,  ph: 5.3 },
      ];
      for (const b of birds) {
        const bx = ox + b.x0 + Math.sin(t * b.spd + b.ph) * b.ampX;
        const by = b.y0 + Math.cos(t * b.spd * 1.3 + b.ph) * b.ampY;
        drawWoodblockBird(ctx, bx, by, t, b.s, b.ph);
      }

      // Mountain goats perched on rocky ledges nodding
      drawMountainGoat(ctx, ox + 485, 698, t, 1, 0.3);
      drawMountainGoat(ctx, ox + 962, 648, t, -1, 1.9);
      drawMountainGoat(ctx, ox + 1368, 690, t, -1, 3.6);

      // Red-capped roadside milestone markers along the climb
      drawMilestone(ctx, ox, 255, 'I');
      drawMilestone(ctx, ox, 745, 'II');
      drawMilestone(ctx, ox, 1190, 'III');
      drawMilestone(ctx, ox, 1645, 'IV');

      // Subtle woodblock dust puffs behind tires on the climb
      drawClimbDust(ctx, ox, t, rig);
    },

    drawFg(ctx, ox, t, W, H, rig) {
      // Bold foreground linocut pine tips & rocky tufts framing lower corners
      ctx.save();
      const sway = Math.sin(t * 1.8) * 3;
      const drawFgPineTop = (px, py, sc) => {
        ctx.save();
        ctx.translate(ox + px + sway * sc, py);
        ctx.scale(sc, sc);
        ctx.fillStyle = COL_INK;
        ctx.beginPath();
        ctx.moveTo(0, -145);
        ctx.lineTo(44, -68);
        ctx.lineTo(24, -76);
        ctx.lineTo(62, 0);
        ctx.lineTo(-62, 0);
        ctx.lineTo(-24, -76);
        ctx.lineTo(-44, -68);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = COL_CREAM;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(4, -124);
        ctx.lineTo(30, -76);
        ctx.moveTo(10, -74);
        ctx.lineTo(44, -14);
        ctx.stroke();
        ctx.restore();
      };
      drawFgPineTop(95, H + 10, 1.05);
      drawFgPineTop(1820, H + 10, 1.12);
      ctx.restore();
    },

    pelicanStyle: {
      mode: 'woodblock',
      ink: '#1a1510',
      inkWidth: 4.2,
      jitter: 1.0,
      bodyFill: '#f5ead2',
      bodyShade: '#d8c296',
      beakFill: '#d96b27',
      beakPouch: '#a83e1b',
      legColor: '#c95624',
      bikeColor: '#b83220',
      tireColor: '#1a1510',
      spokeColor: '#2e261d',
      basketColor: '#c99b4f',
      scarfColor: '#29486b',
      scarfStripe: '#f5ead2',
    },

    // Driving rhythmic D-minor/Dorian climb
    music: {
      timbre: 'pluck',
      bassTimbre: 'pluck',
      melody: [
        62, null, 65, 67, 69, null, 67, 65,
        69, 71, 74, null, 72, 69, 67, null,
        62, 65, 69, 67, 65, 64, 62, null,
        67, 69, 71, 74, 69, null, 65, 64,
      ],
      bass: [
        38, 38, 45, 38, 38, 38, 45, 38,
        43, 43, 48, 43, 45, 45, 43, 40,
        38, 38, 45, 38, 43, 43, 45, 43,
        41, 41, 43, 45, 38, 38, 45, 40,
      ],
      foley: [
        'tick', null, 'tick', 'tick', 'tick', null, 'tick', null,
        'tick', null, 'tick', 'tick', 'tick', null, 'tick', 'tick',
      ],
    },
  };

  G.WORLDS[3] = world;
})(window);
