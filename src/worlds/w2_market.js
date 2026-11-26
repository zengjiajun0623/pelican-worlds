// World 2: Gouache Market — Mid-century European cut-paper / flat gouache harbor-side cobblestone market
(function (G) {
  'use strict';

  const { mulberry32, hash1, lerp, getTexture } = G.U;

  const PAD = 48; // bleed beyond [0, W] so torn-paper seams never expose blank edges
  let bgCanvas = null;

  function roadYAt(lx) {
    return G.C.roadY(2 * G.C.WORLD_WIDTH + lx);
  }

  function fillRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
    ctx.fill();
  }

  function drawCutPaperCloud(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#f3eee2';
    ctx.beginPath();
    ctx.moveTo(-88, 16);
    ctx.bezierCurveTo(-92, -6, -64, -22, -42, -16);
    ctx.bezierCurveTo(-32, -44, 14, -46, 28, -20);
    ctx.bezierCurveTo(54, -28, 86, -8, 82, 16);
    ctx.closePath();
    ctx.fill();
    // Flat gouache bottom shadow edge
    ctx.fillStyle = 'rgba(130, 152, 148, 0.18)';
    ctx.fillRect(-84, 10, 162, 6);
    ctx.restore();
  }

  function drawHarborGlimpse(ctx, x, y, w, h) {
    ctx.save();
    // Distant harbor water strip
    ctx.fillStyle = '#7e9eab';
    ctx.fillRect(x, y + h * 0.52, w, h * 0.48);
    // Horizontal gouache water ripples
    ctx.fillStyle = 'rgba(235, 240, 234, 0.35)';
    for (let i = 0; i < 6; i++) {
      const ry = y + h * 0.58 + i * 16;
      ctx.fillRect(x + 12 + (i % 3) * 18, ry, 34 + (i % 2) * 16, 3);
    }
    // Distant quay wall
    ctx.fillStyle = '#b9ad99';
    ctx.fillRect(x, y + h * 0.48, w, 12);
    // Little sailboat silhouettes in harbor
    const boats = [
      { bx: x + w * 0.28, by: y + h * 0.62, s: 0.9, sail: '#f4ede0', hull: '#a84438' },
      { bx: x + w * 0.68, by: y + h * 0.57, s: 0.72, sail: '#e6c36a', hull: '#2f5172' },
    ];
    for (const b of boats) {
      ctx.save();
      ctx.translate(b.bx, b.by);
      ctx.scale(b.s, b.s);
      // Mast
      ctx.fillStyle = '#4e4238';
      ctx.fillRect(-1.5, -62, 3, 62);
      // Main sail
      ctx.fillStyle = b.sail;
      ctx.beginPath();
      ctx.moveTo(2, -58);
      ctx.lineTo(28, -10);
      ctx.lineTo(2, -10);
      ctx.closePath();
      ctx.fill();
      // Jib sail
      ctx.fillStyle = '#ebe3d3';
      ctx.beginPath();
      ctx.moveTo(-2, -50);
      ctx.lineTo(-20, -12);
      ctx.lineTo(-2, -12);
      ctx.closePath();
      ctx.fill();
      // Hull
      ctx.fillStyle = b.hull;
      ctx.beginPath();
      ctx.moveTo(-26, -6);
      ctx.lineTo(30, -6);
      ctx.lineTo(20, 6);
      ctx.lineTo(-18, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawTownhouse(ctx, h, rng) {
    const { x, w, topY, baseY, wall, shade, roof, roofType, shutter, litMask } = h;

    // Chimney
    ctx.fillStyle = '#7d4d42';
    ctx.fillRect(x + w * 0.72, topY - 46, 22, 52);
    ctx.fillStyle = '#5a3830';
    ctx.fillRect(x + w * 0.72 - 3, topY - 49, 28, 7);

    // Roof
    ctx.fillStyle = roof;
    if (roofType === 'gable') {
      ctx.beginPath();
      ctx.moveTo(x - 6, topY + 6);
      ctx.lineTo(x + w * 0.5, topY - 76);
      ctx.lineTo(x + w + 6, topY + 6);
      ctx.closePath();
      ctx.fill();
      // Cut-paper gable trim
      ctx.fillStyle = '#f2eadc';
      ctx.beginPath();
      ctx.moveTo(x - 6, topY + 6);
      ctx.lineTo(x + w * 0.5, topY - 76);
      ctx.lineTo(x + w + 6, topY + 6);
      ctx.lineTo(x + w - 4, topY + 12);
      ctx.lineTo(x + w * 0.5, topY - 64);
      ctx.lineTo(x + 4, topY + 12);
      ctx.closePath();
      ctx.fill();
    } else if (roofType === 'stepped') {
      ctx.fillStyle = wall;
      const steps = 4;
      for (let s = 0; s < steps; s++) {
        const inset = s * (w * 0.11);
        const sy = topY - (s + 1) * 18;
        ctx.fillRect(x + inset, sy, w - inset * 2, 20);
        ctx.fillStyle = '#f2eadc';
        ctx.fillRect(x + inset - 2, sy, w - inset * 2 + 4, 4);
        ctx.fillStyle = wall;
      }
    } else {
      // Mansard / hip roof
      ctx.beginPath();
      ctx.moveTo(x - 6, topY + 4);
      ctx.lineTo(x + 18, topY - 56);
      ctx.lineTo(x + w - 18, topY - 56);
      ctx.lineTo(x + w + 6, topY + 4);
      ctx.closePath();
      ctx.fill();
      // Dormer window
      ctx.fillStyle = '#f2eadc';
      ctx.fillRect(x + w * 0.5 - 15, topY - 42, 30, 32);
      ctx.fillStyle = '#6f8ea0';
      ctx.fillRect(x + w * 0.5 - 10, topY - 36, 20, 22);
    }

    // Main facade
    ctx.fillStyle = wall;
    ctx.fillRect(x, topY, w, baseY - topY);

    // Right-edge flat gouache side shadow
    ctx.fillStyle = shade;
    ctx.fillRect(x + w - 16, topY, 16, baseY - topY);

    // Cornice band
    ctx.fillStyle = '#f0e7d8';
    ctx.fillRect(x - 4, topY, w + 8, 10);
    ctx.fillStyle = 'rgba(59, 51, 46, 0.14)';
    ctx.fillRect(x, topY + 10, w, 5);

    // Mid-floor belt course
    const midY = topY + (baseY - topY) * 0.48;
    ctx.fillStyle = 'rgba(245, 238, 224, 0.55)';
    ctx.fillRect(x, midY, w, 6);

    // Windows (2 or 3 columns, 3 rows)
    const cols = w > 215 ? 3 : 2;
    const rows = 3;
    const marginX = 24;
    const spanX = w - marginX * 2;
    const winW = cols === 3 ? 34 : 40;
    const winH = 58;

    for (let r = 0; r < rows; r++) {
      const wy = topY + 34 + r * 98;
      if (wy + winH > baseY - 60) continue;
      for (let c = 0; c < cols; c++) {
        const wx = cols === 1
          ? x + (w - winW) * 0.5
          : x + marginX + (c / (cols - 1)) * (spanX - winW);

        // Shutters
        ctx.fillStyle = shutter;
        ctx.fillRect(wx - 11, wy + 2, 10, winH - 2);
        ctx.fillRect(wx + winW + 1, wy + 2, 10, winH - 2);

        // Window frame
        ctx.fillStyle = '#f3ece0';
        ctx.fillRect(wx - 3, wy - 3, winW + 6, winH + 6);

        // Glass (warm lit or cool sky reflection)
        const isLit = ((litMask >> (r * 3 + c)) & 1) === 1;
        ctx.fillStyle = isLit ? '#f4d482' : '#7b99a8';
        ctx.fillRect(wx, wy, winW, winH);
        if (isLit) {
          ctx.fillStyle = 'rgba(255, 246, 214, 0.5)';
          ctx.fillRect(wx + 3, wy + 3, winW * 0.45, winH * 0.45);
        } else {
          ctx.fillStyle = 'rgba(220, 234, 238, 0.28)';
          ctx.beginPath();
          ctx.moveTo(wx, wy + winH * 0.4);
          ctx.lineTo(wx + winW, wy);
          ctx.lineTo(wx + winW, wy + 16);
          ctx.lineTo(wx, wy + winH * 0.56);
          ctx.closePath();
          ctx.fill();
        }

        // Panes / muntins
        ctx.fillStyle = '#f3ece0';
        ctx.fillRect(wx + winW * 0.5 - 1.5, wy, 3, winH);
        ctx.fillRect(wx, wy + winH * 0.46, winW, 3);

        // Sill
        ctx.fillStyle = '#e6dccb';
        ctx.fillRect(wx - 6, wy + winH + 2, winW + 12, 6);

        // Occasional flowerbox with gouache blooms
        if ((r === 1 || r === 2) && rng() > 0.45) {
          ctx.fillStyle = '#8b5742';
          ctx.fillRect(wx - 2, wy + winH - 6, winW + 4, 12);
          ctx.fillStyle = '#4e7b52';
          for (let f = 0; f < 5; f++) {
            ctx.beginPath();
            ctx.arc(wx + 4 + f * (winW - 8) / 4, wy + winH - 8, 6, 0, Math.PI * 2);
            ctx.fill();
          }
          const bloomCol = rng() > 0.5 ? '#d94d3f' : '#f2c14e';
          ctx.fillStyle = bloomCol;
          for (let f = 0; f < 4; f++) {
            ctx.beginPath();
            ctx.arc(wx + 6 + f * (winW - 12) / 3, wy + winH - 11, 3.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // Ground floor arched doorway
    const dx = x + w * 0.5 - 24;
    const dy = baseY - 94;
    ctx.fillStyle = '#4f3b31';
    ctx.beginPath();
    ctx.arc(dx + 24, dy + 24, 24, Math.PI, 0);
    ctx.lineTo(dx + 48, baseY);
    ctx.lineTo(dx, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8c468';
    ctx.beginPath();
    ctx.arc(dx + 24, dy + 24, 16, Math.PI, 0);
    ctx.fill();
  }

  function drawAwning(ctx, x, y, w, h, colA, colB, stripes) {
    const sw = w / stripes;
    // Drop shadow under awning
    ctx.fillStyle = 'rgba(45, 38, 34, 0.2)';
    ctx.fillRect(x + 6, y + h, w - 12, 14);

    // Sloped roof stripes
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? colA : colB;
      const sx = x + i * sw;
      ctx.beginPath();
      ctx.moveTo(sx + 6, y);
      ctx.lineTo(sx + sw + 6, y);
      ctx.lineTo(sx + sw, y + h);
      ctx.lineTo(sx, y + h);
      ctx.closePath();
      ctx.fill();

      // Scalloped valance flap
      ctx.beginPath();
      ctx.arc(sx + sw * 0.5, y + h, sw * 0.5, 0, Math.PI);
      ctx.fill();
    }
    // Crisp top bar
    ctx.fillStyle = '#473c35';
    ctx.fillRect(x + 4, y - 3, w, 5);
  }

  function drawFlowerStall(ctx, x, baseY) {
    const w = 290;
    const topY = baseY - 210;
    // Wooden posts
    ctx.fillStyle = '#6c513e';
    ctx.fillRect(x + 12, topY + 42, 10, 168);
    ctx.fillRect(x + w - 22, topY + 42, 10, 168);
    // Backboard
    ctx.fillStyle = '#e7dfd0';
    ctx.fillRect(x + 22, topY + 60, w - 44, 110);
    // Stall counter
    ctx.fillStyle = '#8d6748';
    ctx.fillRect(x + 8, baseY - 76, w - 16, 76);
    ctx.fillStyle = '#a87d58';
    ctx.fillRect(x + 4, baseY - 84, w - 8, 12);
    // Counter vertical planks
    ctx.fillStyle = 'rgba(59, 43, 30, 0.22)';
    for (let px = x + 28; px < x + w - 16; px += 24) {
      ctx.fillRect(px, baseY - 72, 2, 72);
    }

    // Flower buckets & vibrant gouache bouquets
    const bouquets = [
      { bx: x + 46, by: baseY - 84, col: '#d9483b', col2: '#f28b66', pot: '#5f7d8a' },
      { bx: x + 98, by: baseY - 84, col: '#f0bc3c', col2: '#f8df86', pot: '#c46a47' },
      { bx: x + 150, by: baseY - 84, col: '#8d6aa8', col2: '#bca0d1', pot: '#5f7d8a' },
      { bx: x + 202, by: baseY - 84, col: '#e3635c', col2: '#f7d06b', pot: '#c46a47' },
      { bx: x + 248, by: baseY - 84, col: '#f4ece0', col2: '#e8b648', pot: '#4c7056' },
    ];
    for (const b of bouquets) {
      // Foliage
      ctx.fillStyle = '#477550';
      ctx.beginPath();
      ctx.ellipse(b.bx, b.by - 32, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      // Blooms
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? b.col : b.col2;
        ctx.beginPath();
        ctx.arc(b.bx + Math.cos(a) * 12, b.by - 36 + Math.sin(a) * 9, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Bucket
      ctx.fillStyle = b.pot;
      ctx.beginPath();
      ctx.moveTo(b.bx - 16, b.by - 22);
      ctx.lineTo(b.bx + 16, b.by - 22);
      ctx.lineTo(b.bx + 12, b.by);
      ctx.lineTo(b.bx - 12, b.by);
      ctx.closePath();
      ctx.fill();
    }

    // Green & yellow striped awning
    drawAwning(ctx, x, topY, w, 52, '#497a54', '#e8c456', 10);
  }

  function drawBakeryStall(ctx, x, baseY) {
    const w = 310;
    const topY = baseY - 216;
    ctx.fillStyle = '#6c513e';
    ctx.fillRect(x + 12, topY + 42, 10, 174);
    ctx.fillRect(x + w - 22, topY + 42, 10, 174);

    // Warm cream backboard & shelf
    ctx.fillStyle = '#efe5d2';
    ctx.fillRect(x + 22, topY + 62, w - 44, 114);
    ctx.fillStyle = '#9b734e';
    ctx.fillRect(x + 34, topY + 114, w - 68, 8);

    // Hanging circular bread emblem sign
    ctx.fillStyle = '#473c35';
    ctx.fillRect(x + w * 0.5 - 1, topY + 52, 2, 16);
    ctx.fillStyle = '#f2e6cf';
    ctx.beginPath();
    ctx.arc(x + w * 0.5, topY + 84, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9473a';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Stylized golden croissant/loaf inside emblem
    ctx.fillStyle = '#d48b35';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, topY + 84, 13, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Baguettes in wicker basket on left
    ctx.fillStyle = '#c8954c';
    fillRoundedRect(ctx, x + 38, baseY - 108, 46, 30, 6);
    ctx.fillStyle = '#d99843';
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(x + 48 + i * 9, baseY - 116);
      ctx.rotate(-0.18 + i * 0.12);
      fillRoundedRect(ctx, -5, -24, 10, 42, 5);
      ctx.restore();
    }

    // Round sourdough & brioche loaves on counter
    const loaves = [
      { lx: x + 120, r: 22, col: '#c98236' },
      { lx: x + 168, r: 20, col: '#d99642' },
      { lx: x + 216, r: 24, col: '#b8722d' },
      { lx: x + 260, r: 18, col: '#dfa24e' },
    ];
    for (const l of loaves) {
      ctx.fillStyle = l.col;
      ctx.beginPath();
      ctx.arc(l.lx, baseY - 82, l.r, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      // Flour score marks
      ctx.strokeStyle = '#f4ebd9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(l.lx - 6, baseY - 94);
      ctx.lineTo(l.lx + 2, baseY - 86);
      ctx.moveTo(l.lx + 2, baseY - 95);
      ctx.lineTo(l.lx + 10, baseY - 87);
      ctx.stroke();
    }

    // Counter
    ctx.fillStyle = '#b45a46';
    ctx.fillRect(x + 8, baseY - 78, w - 16, 78);
    ctx.fillStyle = '#f2e8d8';
    ctx.fillRect(x + 4, baseY - 86, w - 8, 12);
    // Decorative counter frame
    ctx.strokeStyle = '#f2e8d8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 20, baseY - 64, w - 40, 50);

    // Red & white striped awning
    drawAwning(ctx, x, topY, w, 54, '#c9473a', '#f5eee0', 10);
  }

  function drawFishmongerStall(ctx, x, baseY) {
    const w = 340;
    const topY = baseY - 222;
    ctx.fillStyle = '#4f4640';
    ctx.fillRect(x + 12, topY + 42, 10, 180);
    ctx.fillRect(x + w - 22, topY + 42, 10, 180);

    // Hanging wooden fish sign
    ctx.fillStyle = '#334d66';
    ctx.fillRect(x + 42, topY + 56, 98, 34);
    ctx.strokeStyle = '#f2ead9';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 46, topY + 60, 90, 26);
    // Painted fish icon on sign
    ctx.fillStyle = '#f2ead9';
    ctx.beginPath();
    ctx.ellipse(x + 96, topY + 73, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 74, topY + 73);
    ctx.lineTo(x + 62, topY + 65);
    ctx.lineTo(x + 62, topY + 81);
    ctx.closePath();
    ctx.fill();

    // Wooden crate next to stall
    ctx.fillStyle = '#a37b52';
    ctx.fillRect(x - 42, baseY - 48, 44, 48);
    ctx.fillStyle = '#7e5d3c';
    ctx.fillRect(x - 42, baseY - 34, 44, 3);
    ctx.fillRect(x - 42, baseY - 18, 44, 3);

    // Sloped ice display bed
    ctx.fillStyle = '#d3e7ea';
    ctx.beginPath();
    ctx.moveTo(x + 12, baseY - 76);
    ctx.lineTo(x + w - 12, baseY - 76);
    ctx.lineTo(x + w - 24, baseY - 110);
    ctx.lineTo(x + 24, baseY - 110);
    ctx.closePath();
    ctx.fill();
    // Faceted ice highlights
    ctx.fillStyle = '#f2fafb';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 32 + i * 36, baseY - 102);
      ctx.lineTo(x + 48 + i * 36, baseY - 106);
      ctx.lineTo(x + 42 + i * 36, baseY - 94);
      ctx.closePath();
      ctx.fill();
    }

    // Neatly laid gouache fish on ice
    const fishCols = ['#6b8ea3', '#56758a', '#d46a4c', '#7c9eb0', '#5b7c8f', '#cc5d44'];
    for (let i = 0; i < 6; i++) {
      const fx = x + 46 + i * 48;
      const fy = baseY - 92 + (i % 2) * 5;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(-0.22);
      ctx.fillStyle = fishCols[i];
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tail
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(-27, -7);
      ctx.lineTo(-27, 7);
      ctx.closePath();
      ctx.fill();
      // Belly highlight & eye
      ctx.fillStyle = '#e8eff2';
      ctx.beginPath();
      ctx.ellipse(3, 2, 11, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#252220';
      ctx.beginPath();
      ctx.arc(12, -1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Counter base (painted harbor blue-gray)
    ctx.fillStyle = '#385773';
    ctx.fillRect(x + 8, baseY - 76, w - 16, 76);
    ctx.fillStyle = '#f0e7d6';
    ctx.fillRect(x + 4, baseY - 82, w - 8, 9);

    // Navy & cream striped awning
    drawAwning(ctx, x, topY, w, 54, '#2f5073', '#f2ead9', 10);
  }

  function drawProduceStall(ctx, x, baseY) {
    const w = 260;
    const topY = baseY - 210;
    ctx.fillStyle = '#6c513e';
    ctx.fillRect(x + 12, topY + 42, 10, 168);
    ctx.fillRect(x + w - 22, topY + 42, 10, 168);

    // Pyramids of oranges, apples, cheese wheels
    const piles = [
      { px: x + 56, col: '#e37e32' },
      { px: x + 124, col: '#c94538' },
      { px: x + 194, col: '#e8bf4c' },
    ];
    for (const p of piles) {
      ctx.fillStyle = p.col;
      for (let row = 0; row < 3; row++) {
        for (let k = 0; k < 3 - row; k++) {
          ctx.beginPath();
          ctx.arc(p.px - (2 - row) * 7 + k * 14, baseY - 88 - row * 11, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.fillStyle = '#7e6346';
    ctx.fillRect(x + 8, baseY - 76, w - 16, 76);
    ctx.fillStyle = '#ebd9b8';
    ctx.fillRect(x + 4, baseY - 83, w - 8, 10);
    drawAwning(ctx, x, topY, w, 52, '#d49538', '#f5eee0', 8);
  }

  function bakeBackground(W, H) {
    const c = document.createElement('canvas');
    c.width = W + PAD * 2;
    c.height = H;
    const ctx = c.getContext('2d');
    ctx.translate(PAD, 0);

    const rng = mulberry32(202602);

    // 1. Soft muted teal-cream sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 660);
    skyGrad.addColorStop(0, '#c8d8d0');
    skyGrad.addColorStop(0.55, '#d8e2dc');
    skyGrad.addColorStop(1, '#e7e7dc');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-PAD, 0, W + PAD * 2, H);

    // Crisp cut-paper clouds
    drawCutPaperCloud(ctx, 210, 128, 1.05);
    drawCutPaperCloud(ctx, 790, 96, 0.85);
    drawCutPaperCloud(ctx, 1340, 142, 1.15);
    drawCutPaperCloud(ctx, 1790, 108, 0.8);

    // Harbor glimpses in gaps between townhouses
    drawHarborGlimpse(ctx, 560, 460, 150, 260);
    drawHarborGlimpse(ctx, 1540, 470, 145, 250);

    // 2. Tall colorful European townhouses
    const houses = [
      { x: -45,  w: 205, topY: 165, baseY: 740, wall: '#c96b4b', shade: '#b2593b', roof: '#5a4a44', roofType: 'gable',   shutter: '#3b5a70', litMask: 0b101011010 },
      { x: 158,  w: 215, topY: 120, baseY: 740, wall: '#d9a848', shade: '#c29237', roof: '#7c4538', roofType: 'stepped', shutter: '#4f6d55', litMask: 0b010110101 },
      { x: 372,  w: 192, topY: 185, baseY: 740, wall: '#7e9978', shade: '#6a8465', roof: '#4d5d69', roofType: 'mansard', shutter: '#c95c48', litMask: 0b110001011 },
      { x: 702,  w: 225, topY: 132, baseY: 740, wall: '#6f8fa3', shade: '#5c7b8f', roof: '#8f4c3d', roofType: 'gable',   shutter: '#e3b856', litMask: 0b011100110 },
      { x: 926,  w: 200, topY: 170, baseY: 740, wall: '#e0c6b3', shade: '#cbb09d', roof: '#584b45', roofType: 'stepped', shutter: '#3c5e78', litMask: 0b100111001 },
      { x: 1125, w: 220, topY: 116, baseY: 740, wall: '#c75f4d', shade: '#ae4d3d', roof: '#4b5a66', roofType: 'mansard', shutter: '#e5d8c0', litMask: 0b111010100 },
      { x: 1344, w: 204, topY: 162, baseY: 740, wall: '#d89b4e', shade: '#bf853d', roof: '#6f4237', roofType: 'gable',   shutter: '#476b59', litMask: 0b001101110 },
      { x: 1678, w: 290, topY: 140, baseY: 740, wall: '#7c967a', shade: '#688266', roof: '#87483a', roofType: 'mansard', shutter: '#d9a446', litMask: 0b101010111 },
    ];
    for (const h of houses) {
      drawTownhouse(ctx, h, rng);
    }

    // 3. Sidewalk terrace & curb behind the street
    const sidewalkTop = 716;
    ctx.fillStyle = '#ddd3c0';
    ctx.fillRect(-PAD, sidewalkTop, W + PAD * 2, 110);
    // Subtle sidewalk flagstone seams
    ctx.strokeStyle = 'rgba(115, 102, 88, 0.25)';
    ctx.lineWidth = 1.5;
    for (let sx = -40; sx <= W + 40; sx += 76) {
      ctx.beginPath();
      ctx.moveTo(sx, sidewalkTop);
      ctx.lineTo(sx - 18, sidewalkTop + 100);
      ctx.stroke();
    }

    // 4. Market stalls along the sidewalk
    drawFlowerStall(ctx, 175, 766);
    drawBakeryStall(ctx, 645, 768);
    drawFishmongerStall(ctx, 1175, 768);
    drawProduceStall(ctx, 1650, 766);

    // 5. Warm textured cobblestone street following roadY
    // Curb edge
    ctx.beginPath();
    ctx.moveTo(-PAD, roadYAt(-PAD) - 34);
    for (let lx = -PAD; lx <= W + PAD; lx += 24) {
      ctx.lineTo(lx, roadYAt(lx) - 34);
    }
    ctx.lineTo(W + PAD, H);
    ctx.lineTo(-PAD, H);
    ctx.closePath();
    ctx.fillStyle = '#cfc3ae';
    ctx.fill();

    // Curb drop-shadow lip
    ctx.beginPath();
    ctx.moveTo(-PAD, roadYAt(-PAD) - 24);
    for (let lx = -PAD; lx <= W + PAD; lx += 24) {
      ctx.lineTo(lx, roadYAt(lx) - 24);
    }
    ctx.lineTo(W + PAD, H);
    ctx.lineTo(-PAD, H);
    ctx.closePath();
    ctx.fillStyle = '#998c7c';
    ctx.fill();

    // Main cobblestone bed
    ctx.beginPath();
    ctx.moveTo(-PAD, roadYAt(-PAD) - 18);
    for (let lx = -PAD; lx <= W + PAD; lx += 24) {
      ctx.lineTo(lx, roadYAt(lx) - 18);
    }
    ctx.lineTo(W + PAD, H);
    ctx.lineTo(-PAD, H);
    ctx.closePath();
    ctx.fillStyle = '#8b7e70';
    ctx.fill();

    // Hundreds of rounded varied-tone gouache cobbles in staggered perspective rows
    const cobblePalette = [
      '#c5b8a4', '#b8aa96', '#cfc3b0', '#ab9d8a',
      '#c9b399', '#b59f89', '#d4c9b8', '#a69888',
      '#c2a88e', '#b9aea0',
    ];
    let rowYOffset = -12;
    let rowIdx = 0;
    while (rowYOffset < 268) {
      const depth = (rowYOffset + 12) / 280; // 0 (back) -> 1 (front)
      const ch = lerp(11, 24, depth);
      const cwBase = lerp(26, 56, depth);
      const stagger = (rowIdx % 2) * (cwBase * 0.5);
      let lx = -PAD - stagger;
      while (lx < W + PAD + 40) {
        const cw = cwBase * (0.78 + rng() * 0.44);
        const ry = roadYAt(lx) + rowYOffset + (rng() - 0.5) * 2.5;
        const col = cobblePalette[Math.floor(rng() * cobblePalette.length)];
        ctx.fillStyle = col;
        fillRoundedRect(ctx, lx + 2, ry, cw - 4, ch - 3, ch * 0.36);

        // Subtle warm gouache top highlight on select cobbles
        if (rng() > 0.52) {
          ctx.fillStyle = 'rgba(248, 242, 230, 0.28)';
          fillRoundedRect(ctx, lx + 5, ry + 1.5, cw - 12, Math.max(2, ch * 0.24), 2);
        }
        lx += cw;
      }
      rowYOffset += ch;
      rowIdx++;
    }

    // 6. Midground wooden barrel & terracotta potted plant near stalls
    const drawBarrel = (bx, by, sc) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#996b45';
      ctx.beginPath();
      ctx.moveTo(-22, -48);
      ctx.quadraticCurveTo(-28, -24, -21, 0);
      ctx.lineTo(21, 0);
      ctx.quadraticCurveTo(28, -24, 22, -48);
      ctx.closePath();
      ctx.fill();
      // Stave highlights
      ctx.strokeStyle = 'rgba(58, 38, 24, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-9, -48); ctx.quadraticCurveTo(-12, -24, -8, 0);
      ctx.moveTo(9, -48); ctx.quadraticCurveTo(12, -24, 8, 0);
      ctx.stroke();
      // Iron hoops
      ctx.fillStyle = '#474340';
      ctx.fillRect(-24, -40, 48, 5);
      ctx.fillRect(-24, -12, 48, 5);
      ctx.restore();
    };
    drawBarrel(520, 774, 0.95);
    drawBarrel(1020, 776, 0.88);
    drawBarrel(1570, 775, 0.92);

    // 7. Subtle gouache paper grain overlay
    const paperPat = ctx.createPattern(getTexture('paper'), 'repeat');
    if (paperPat) {
      ctx.fillStyle = paperPat;
      ctx.fillRect(-PAD, 0, W + PAD * 2, H);
    }

    return c;
  }

  function drawBunting(ctx, ox, t) {
    const strings = [
      { x1: 60,   y1: 165, x2: 660,  y2: 145, sag: 68, count: 14 },
      { x1: 650,  y1: 145, x2: 1290, y2: 158, sag: 74, count: 15 },
      { x1: 1280, y1: 158, x2: 1870, y2: 148, sag: 64, count: 13 },
    ];
    const flagCols = ['#c9473a', '#e8c152', '#355c7d', '#54825c', '#f4ece0', '#d97a45'];

    ctx.save();
    for (let sIdx = 0; sIdx < strings.length; sIdx++) {
      const s = strings[sIdx];
      const sway = Math.sin(t * 1.9 + sIdx * 1.7) * 5;
      // Catenary rope
      ctx.strokeStyle = '#4a4038';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox + s.x1, s.y1);
      ctx.quadraticCurveTo(ox + (s.x1 + s.x2) * 0.5, (s.y1 + s.y2) * 0.5 + s.sag + sway, ox + s.x2, s.y2);
      ctx.stroke();

      // Pennant triangles
      for (let i = 1; i < s.count; i++) {
        const u = i / s.count;
        const u2 = (i + 0.68) / s.count;
        const px1 = ox + lerp(s.x1, s.x2, u);
        const py1 = lerp(s.y1, s.y2, u) + 4 * u * (1 - u) * (s.sag + sway) * 0.5;
        const px2 = ox + lerp(s.x1, s.x2, u2);
        const py2 = lerp(s.y1, s.y2, u2) + 4 * u2 * (1 - u2) * (s.sag + sway) * 0.5;
        const flutter = Math.sin(t * 4.2 + i * 0.85 + sIdx * 2.1) * 5.5;
        const midX = (px1 + px2) * 0.5 + flutter;
        const midY = (py1 + py2) * 0.5 + 26 + Math.abs(flutter) * 0.3;

        ctx.fillStyle = flagCols[(i + sIdx * 2) % flagCols.length];
        ctx.beginPath();
        ctx.moveTo(px1, py1);
        ctx.lineTo(px2, py2);
        ctx.lineTo(midX, midY);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawFishmonger(ctx, ox, t) {
    const fx = ox + 1378;
    const fy = 668;
    const bob = Math.sin(t * 3.4) * 2.2;
    const waveAngle = -0.65 + Math.sin(t * 5.2) * 0.42;

    ctx.save();
    ctx.translate(fx, fy + bob);

    // Waving right arm
    ctx.save();
    ctx.translate(16, -24);
    ctx.rotate(waveAngle);
    ctx.fillStyle = '#f2ead9';
    fillRoundedRect(ctx, -4, -36, 11, 38, 5);
    ctx.fillStyle = '#2f5073';
    ctx.fillRect(-4, -26, 11, 5);
    ctx.fillRect(-4, -14, 11, 5);
    // Hand
    ctx.fillStyle = '#efc39b';
    ctx.beginPath();
    ctx.arc(1.5, -39, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Torso (Breton striped shirt)
    ctx.fillStyle = '#f2ead9';
    fillRoundedRect(ctx, -20, -34, 40, 48, 10);
    ctx.fillStyle = '#2f5073';
    for (let sy = -28; sy < 10; sy += 9) {
      ctx.fillRect(-19, sy, 38, 4);
    }
    // Red neckerchief
    ctx.fillStyle = '#c94034';
    ctx.beginPath();
    ctx.moveTo(-12, -33);
    ctx.lineTo(12, -33);
    ctx.lineTo(2, -19);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = '#efc39b';
    ctx.beginPath();
    ctx.arc(0, -47, 15, 0, Math.PI * 2);
    ctx.fill();
    // Rosy cheek & mustache
    ctx.fillStyle = 'rgba(210, 90, 75, 0.35)';
    ctx.beginPath();
    ctx.arc(-6, -44, 3.5, 0, Math.PI * 2);
    ctx.arc(6, -44, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4f3a2e';
    ctx.beginPath();
    ctx.ellipse(-4, -41, 5, 2.4, -0.2, 0, Math.PI * 2);
    ctx.ellipse(4, -41, 5, 2.4, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#2a2420';
    ctx.beginPath();
    ctx.arc(-4.5, -49, 1.8, 0, Math.PI * 2);
    ctx.arc(4.5, -49, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Flat cap
    ctx.fillStyle = '#334d66';
    ctx.beginPath();
    ctx.ellipse(0, -59, 18, 6.5, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-18, -59, 28, 4);

    ctx.restore();
  }

  function drawShopper(ctx, x, y, t, cfg) {
    const step = Math.sin(t * cfg.speed + cfg.phase);
    const bob = Math.abs(step) * 4.5;
    ctx.save();
    ctx.translate(x, y - bob);
    if (cfg.dir < 0) ctx.scale(-1, 1);

    // Legs
    ctx.strokeStyle = '#3a322d';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, -24); ctx.lineTo(-5 - step * 8, 0);
    ctx.moveTo(5, -24); ctx.lineTo(5 + step * 8, 0);
    ctx.stroke();

    // Mid-century trapezoid coat
    ctx.fillStyle = cfg.coat;
    ctx.beginPath();
    ctx.moveTo(-12, -74);
    ctx.lineTo(12, -74);
    ctx.lineTo(20, -20);
    ctx.lineTo(-20, -20);
    ctx.closePath();
    ctx.fill();

    // Market tote bag
    if (cfg.bag) {
      ctx.fillStyle = cfg.bag;
      fillRoundedRect(ctx, 11, -44, 18, 20, 4);
      // Baguette peeking out
      ctx.fillStyle = '#d99642';
      ctx.fillRect(17, -60, 6, 18);
    }

    // Head
    ctx.fillStyle = '#efc49e';
    ctx.beginPath();
    ctx.arc(0, -86, 11.5, 0, Math.PI * 2);
    ctx.fill();

    // Hat / beret
    ctx.fillStyle = cfg.hat;
    ctx.beginPath();
    ctx.ellipse(-2, -95, 13, 5.5, -0.18, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawCat(ctx, x, y, t, color, stripeColor, facing, phase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    // Swishing tail
    const sway = Math.sin(t * 2.6 + phase) * 8;
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.quadraticCurveTo(-24, -14, -18 + sway, -30);
    ctx.stroke();

    // Sitting pear-shaped cut-paper body
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -14, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Optional ginger stripes
    if (stripeColor) {
      ctx.fillStyle = stripeColor;
      ctx.fillRect(-10, -18, 12, 3);
      ctx.fillRect(-9, -11, 10, 3);
    }

    // Head
    const nod = Math.sin(t * 1.4 + phase) * 1.5;
    ctx.beginPath();
    ctx.arc(4, -33 + nod, 9.5, 0, Math.PI * 2);
    ctx.fill();
    // Pointed ears
    ctx.beginPath();
    ctx.moveTo(-2, -39 + nod); ctx.lineTo(-4, -49 + nod); ctx.lineTo(4, -41 + nod);
    ctx.moveTo(6, -41 + nod); ctx.lineTo(11, -49 + nod); ctx.lineTo(12, -38 + nod);
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#f2d05a';
    ctx.beginPath();
    ctx.arc(3, -34 + nod, 1.8, 0, Math.PI * 2);
    ctx.arc(9, -34 + nod, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBalloon(ctx, ax, ay, t) {
    const bx = ax + Math.sin(t * 2.1) * 14;
    const by = ay - 96 + Math.cos(t * 2.8) * 7;
    ctx.save();
    ctx.strokeStyle = '#5a5049';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(ax + (bx - ax) * 0.3 - 8, (ay + by) * 0.5, bx, by + 22);
    ctx.stroke();

    // Red gouache balloon
    ctx.fillStyle = '#d64034';
    ctx.beginPath();
    ctx.ellipse(bx, by, 20, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Knot
    ctx.beginPath();
    ctx.moveTo(bx - 4, by + 24);
    ctx.lineTo(bx + 4, by + 24);
    ctx.lineTo(bx, by + 20);
    ctx.closePath();
    ctx.fill();
    // Crisp white highlight crescent
    ctx.fillStyle = 'rgba(252, 245, 235, 0.72)';
    ctx.beginPath();
    ctx.ellipse(bx - 7, by - 7, 4.5, 8.5, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSeagull(ctx, x, y, t, phase, facing) {
    const peckCycle = (t * 0.9 + phase) % 1;
    const peck = peckCycle > 0.72 ? Math.sin(((peckCycle - 0.72) / 0.28) * Math.PI) : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    // Legs
    ctx.strokeStyle = '#de8a38';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -10); ctx.lineTo(-3, 0);
    ctx.moveTo(3, -10); ctx.lineTo(4, 0);
    ctx.stroke();

    // Tilting body when pecking
    ctx.translate(0, -11);
    ctx.rotate(peck * 0.68);
    // Body
    ctx.fillStyle = '#f7f3ea';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 7, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // Folded wing
    ctx.fillStyle = '#9aaeb8';
    ctx.beginPath();
    ctx.ellipse(-2, -1, 9, 4.2, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // Head & beak
    ctx.fillStyle = '#f7f3ea';
    ctx.beginPath();
    ctx.arc(10, -5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e89635';
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(22, -4);
    ctx.lineTo(14, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#25211e';
    ctx.beginPath();
    ctx.arc(11.5, -6, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawStreetlamp(ctx, x, baseY, t) {
    ctx.save();
    ctx.translate(x, baseY);
    // Cast-iron post
    ctx.fillStyle = '#313638';
    ctx.fillRect(-10, -28, 20, 28);
    ctx.fillRect(-6, -340, 12, 316);
    // Decorative collar
    ctx.beginPath();
    ctx.ellipse(0, -30, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -340, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lantern glass with warm pulse
    const glow = 0.85 + Math.sin(t * 2.5) * 0.12;
    ctx.fillStyle = `rgba(248, 218, 125, ${glow * 0.24})`;
    ctx.beginPath();
    ctx.arc(0, -366, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8df8c';
    ctx.beginPath();
    ctx.moveTo(-14, -342);
    ctx.lineTo(-20, -384);
    ctx.lineTo(20, -384);
    ctx.lineTo(14, -342);
    ctx.closePath();
    ctx.fill();

    // Lantern cap & bars
    ctx.fillStyle = '#313638';
    ctx.beginPath();
    ctx.moveTo(-25, -384);
    ctx.lineTo(0, -408);
    ctx.lineTo(25, -384);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-2, -384, 4, 42);
    ctx.restore();
  }

  function drawFgPottedPlant(ctx, x, baseY, t, phase) {
    const sway = Math.sin(t * 2.2 + phase) * 3.5;
    ctx.save();
    ctx.translate(x, baseY);

    // Foliage behind pot rim
    ctx.fillStyle = '#426e4b';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 18 + sway * (0.6 + Math.abs(i) * 0.2), -98 - (2 - Math.abs(i)) * 14, 18, 30, i * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    // Bright gouache flowers
    const cols = ['#e05344', '#f2c44d', '#f5eee0'];
    for (let i = 0; i < 6; i++) {
      const fx = -32 + i * 13 + sway;
      const fy = -108 - (i % 3) * 14;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Terracotta pot
    ctx.fillStyle = '#c46342';
    ctx.beginPath();
    ctx.moveTo(-42, -78);
    ctx.lineTo(42, -78);
    ctx.lineTo(30, 0);
    ctx.lineTo(-30, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d67452';
    fillRoundedRect(ctx, -48, -92, 96, 18, 5);
    ctx.restore();
  }

  const world = {
    id: 2,
    key: 'market',

    init(W, H) {
      bgCanvas = bakeBackground(W, H);
    },

    drawBg(ctx, ox, t, W, H, rig) {
      if (bgCanvas) {
        ctx.drawImage(bgCanvas, ox - PAD, 0);
      }

      // Animated pennant bunting across upper sky
      drawBunting(ctx, ox, t);

      // Friendly waving fishmonger behind fish stall
      drawFishmonger(ctx, ox, t);

      // Strolling / bobbing European shoppers along sidewalk
      const s1x = ox + 460 + Math.sin(t * 0.45) * 75;
      drawShopper(ctx, s1x, 782, t, {
        speed: 4.8, phase: 0.2, dir: Math.cos(t * 0.45) >= 0 ? 1 : -1,
        coat: '#d49d3b', hat: '#365573', bag: '#c79752',
      });
      const s2x = ox + 1045 + Math.sin(t * 0.38 + 2.1) * 65;
      drawShopper(ctx, s2x, 784, t, {
        speed: 4.4, phase: 1.8, dir: Math.cos(t * 0.38 + 2.1) >= 0 ? 1 : -1,
        coat: '#56788f', hat: '#c44b3d', bag: '#e3d5bc',
      });
      const s3x = ox + 1590 + Math.sin(t * 0.42 + 4.0) * 55;
      drawShopper(ctx, s3x, 782, t, {
        speed: 4.6, phase: 3.1, dir: Math.cos(t * 0.42 + 4.0) >= 0 ? 1 : -1,
        coat: '#8f4640', hat: '#465e4c', bag: null,
      });

      // Black cat by fishmonger crate & ginger cat by bakery stall
      drawCat(ctx, ox + 1152, 774, t, '#2b2826', null, 1, 0.4);
      drawCat(ctx, ox + 622, 776, t, '#d97a38', '#b55c22', -1, 2.3);

      // Bobbing red balloon tied to flower stall post
      drawBalloon(ctx, ox + 454, 690, t);

      // Tiny seagulls pecking cobblestones near curb
      drawSeagull(ctx, ox + 340, roadYAt(340) - 18, t, 0.1, 1);
      drawSeagull(ctx, ox + 960, roadYAt(960) - 16, t, 0.47, -1);
      drawSeagull(ctx, ox + 1485, roadYAt(1485) - 17, t, 0.78, -1);
    },

    drawFg(ctx, ox, t, W, H, rig) {
      // Foreground wrought-iron streetlamps & potted flowers framing the street
      drawStreetlamp(ctx, ox + 112, H + 12, t);
      drawFgPottedPlant(ctx, ox + 206, H + 8, t, 0.5);
      drawFgPottedPlant(ctx, ox + 1742, H + 8, t, 2.2);
      drawStreetlamp(ctx, ox + 1838, H + 12, t);
    },

    pelicanStyle: {
      mode: 'gouache',
      ink: '#3b332e',
      inkWidth: 0.8,
      jitter: 0.5,
      bodyFill: '#faf6ee',
      bodyShade: '#e3dcd0',
      beakFill: '#ee9a38',
      beakPouch: '#d46c2a',
      legColor: '#de7c34',
      bikeColor: '#c94034',
      tireColor: '#363230',
      spokeColor: '#665e58',
      basketColor: '#c79752',
      scarfColor: '#2f62a8',
      scarfStripe: '#f2ead9',
    },

    // Upbeat European folk-polka in F major
    music: {
      timbre: 'accordion',
      bassTimbre: 'pluck',
      melody: [
        65, 69, 72, 69, 74, 72, 70, 69,
        67, 70, 74, 70, 72, null, 69, null,
        65, 69, 72, 77, 76, 74, 72, 70,
        69, 67, 69, 72, 65, null, null, null,
      ],
      bass: [
        41, null, 48, null, 41, null, 48, null,
        43, null, 48, null, 48, null, 43, null,
        41, null, 48, null, 46, null, 48, null,
        43, null, 48, null, 41, null, 48, null,
      ],
      foley: [
        null, 'tick', null, 'tick', null, 'tick', null, 'tick',
        null, 'tick', null, 'tick', null, 'tick', 'bell', null,
      ],
    },
  };

  G.WORLDS[2] = world;
})(window);
