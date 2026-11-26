// World 6: Folk Tapestry — Ornate Indian Madhubani & Warli Horizontal Mural
(function (G) {
  'use strict';

  const WORLD_IDX = 6;
  const PAD = 64; // Extra margin on each side so torn-paper seams never clip to blank space

  let bgCanvas = null;
  let W_CACHE = 1920;
  let H_CACHE = 1080;

  // Deterministic animation actors initialized in init()
  let fishes = [];
  let parrots = [];
  let mandalas = [];
  let dancers = [];
  let petals = [];

  function worldRoadY(lx) {
    return G.C.roadY(WORLD_IDX * G.C.WORLD_WIDTH + lx);
  }

  // Draw an ornate Madhubani double-line border band with scalloped arches, zigzags, and dots
  function drawTextileBorder(ctx, x0, x1, yTop, height, flip, rng) {
    const yBot = yTop + height;
    const midY = yTop + height * 0.5;

    // Base rich crimson-vermilion strip
    ctx.fillStyle = '#b82522';
    ctx.fillRect(x0, yTop, x1 - x0, height);

    // Outer & inner saffron-gold bands
    ctx.fillStyle = '#f2a922';
    ctx.fillRect(x0, yTop + 4, x1 - x0, 8);
    ctx.fillRect(x0, yBot - 12, x1 - x0, 8);

    // Deep indigo center runner
    ctx.fillStyle = '#1b2f63';
    ctx.fillRect(x0, yTop + 15, x1 - x0, height - 30);

    // Zigzag & scalloped jewel pattern inside the center runner
    const step = 44;
    const jewelColors = ['#f2a922', '#168058', '#d9381e', '#c2296e', '#1e969e'];
    let idx = 0;
    for (let x = x0; x < x1 + step; x += step) {
      const col = jewelColors[idx % jewelColors.length];
      idx++;
      // Sawtooth / diamond triangle
      ctx.beginPath();
      if (!flip) {
        ctx.moveTo(x, yBot - 15);
        ctx.lineTo(x + step * 0.5, yTop + 17);
        ctx.lineTo(x + step, yBot - 15);
      } else {
        ctx.moveTo(x, yTop + 15);
        ctx.lineTo(x + step * 0.5, yBot - 17);
        ctx.lineTo(x + step, yTop + 15);
      }
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = '#f7e9c8';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Inner dot bead
      ctx.fillStyle = '#fbf4e2';
      ctx.beginPath();
      ctx.arc(x + step * 0.5, midY + (flip ? -3 : 3), 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Scalloped arch along inner edge
      ctx.beginPath();
      const archY = flip ? yTop + 15 : yBot - 15;
      ctx.arc(x + step * 0.5, archY, step * 0.34, flip ? 0 : Math.PI, flip ? Math.PI : Math.PI * 2);
      ctx.strokeStyle = '#f7d154';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Crisp double Madhubani ink framing lines
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.6;
    [yTop + 2, yTop + 13, yBot - 13, yBot - 2].forEach((yy) => {
      ctx.beginPath();
      ctx.moveTo(x0, yy);
      ctx.lineTo(x1, yy);
      ctx.stroke();
    });

    // Fine cream dot stitching along gold strips
    ctx.fillStyle = '#fbf4e2';
    for (let x = x0 + 8; x < x1; x += 16) {
      ctx.beginPath();
      ctx.arc(x, yTop + 8, 1.8, 0, Math.PI * 2);
      ctx.arc(x, yBot - 8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    void rng;
  }

  // Draw a thin Madhubani ladder/bead divider bar
  function drawDividerBar(ctx, x0, x1, y, h) {
    ctx.fillStyle = '#d9381e';
    ctx.fillRect(x0, y, x1 - x0, h);
    ctx.fillStyle = '#f2b632';
    ctx.fillRect(x0, y + 3, x1 - x0, h - 6);
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x0, y); ctx.lineTo(x1, y);
    ctx.moveTo(x0, y + h); ctx.lineTo(x1, y + h);
    ctx.stroke();
    // Alternating diamond beads
    for (let x = x0 + 10; x < x1; x += 22) {
      ctx.fillStyle = (Math.floor(x / 22) % 2 === 0) ? '#1b2f63' : '#b82522';
      ctx.beginPath();
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x + 6, y + h * 0.5);
      ctx.lineTo(x, y + h - 3);
      ctx.lineTo(x - 6, y + h * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Radiant Madhubani Folk Sun in the upper cream band
  function drawFolkSun(ctx, cx, cy, R) {
    ctx.save();
    ctx.translate(cx, cy);

    // Alternating flame & straight rays
    const rays = 24;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      if (i % 2 === 0) {
        // Tapered vermilion petal ray
        ctx.moveTo(R * 0.92, -7);
        ctx.quadraticCurveTo(R * 1.28, -11, R * 1.62, 0);
        ctx.quadraticCurveTo(R * 1.28, 11, R * 0.92, 7);
        ctx.closePath();
        ctx.fillStyle = '#d9381e';
        ctx.fill();
        ctx.strokeStyle = '#261c14';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Golden spear ray with tip dot
        ctx.moveTo(R * 0.95, 0);
        ctx.lineTo(R * 1.44, 0);
        ctx.strokeStyle = '#e89b1c';
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.fillStyle = '#1d356b';
        ctx.beginPath();
        ctx.arc(R * 1.5, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Concentric patterned sun disk
    ctx.fillStyle = '#f5a623';
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#261c14'; ctx.lineWidth = 2.8; ctx.stroke();

    ctx.fillStyle = '#f9cf4c';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.78, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#261c14'; ctx.lineWidth = 2; ctx.stroke();

    // Inner ring of tiny dots
    ctx.fillStyle = '#b82522';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stylized serene Madhubani sun face
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.4;
    // Bindi tilak
    ctx.fillStyle = '#c92a2a';
    ctx.beginPath(); ctx.arc(0, -R * 0.24, 4.5, 0, Math.PI * 2); ctx.fill();
    // Almond eyes
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(s * 8, -4);
      ctx.quadraticCurveTo(s * 18, -14, s * 28, -4);
      ctx.quadraticCurveTo(s * 18, 5, s * 8, -4);
      ctx.fillStyle = '#fbf4e2';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#261c14';
      ctx.beginPath(); ctx.arc(s * 18, -4, 3.2, 0, Math.PI * 2); ctx.fill();
    });
    // Graceful nose & smile
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-3, 8);
    ctx.lineTo(4, 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 14, 12, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = '#b82522';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.restore();
  }

  // Thatched folk village hut in the upper cream band
  function drawFolkHut(ctx, cx, baseY) {
    ctx.save();
    ctx.translate(cx, baseY);

    // Mud wall
    ctx.fillStyle = '#e8b96b';
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.6;
    ctx.fillRect(-78, -110, 156, 110);
    ctx.strokeRect(-78, -110, 156, 110);

    // Decorative Warli geometric trim along bottom of wall
    ctx.fillStyle = '#b82522';
    ctx.fillRect(-78, -22, 156, 22);
    ctx.strokeStyle = '#fbf4e2';
    ctx.lineWidth = 1.6;
    for (let x = -72; x < 72; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, -4); ctx.lineTo(x + 8, -18); ctx.lineTo(x + 16, -4);
      ctx.stroke();
    }

    // Arched doorway
    ctx.fillStyle = '#1b2e63';
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(-24, -56);
    ctx.quadraticCurveTo(0, -82, 24, -56);
    ctx.lineTo(24, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Doorway lotus motif
    ctx.strokeStyle = '#f7d154';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -34, 10, 0, Math.PI * 2);
    ctx.stroke();

    // Windows with lattice
    [-52, 52].forEach((wx) => {
      ctx.fillStyle = '#167a52';
      ctx.fillRect(wx - 14, -76, 28, 28);
      ctx.strokeStyle = '#261c14';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx - 14, -76, 28, 28);
      ctx.strokeStyle = '#fbf4e2';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(wx, -76); ctx.lineTo(wx, -48);
      ctx.moveTo(wx - 14, -62); ctx.lineTo(wx + 14, -62);
      ctx.stroke();
    });

    // Conical thatched roof with fine Madhubani cross-hatching
    ctx.beginPath();
    ctx.moveTo(-104, -104);
    ctx.quadraticCurveTo(-45, -162, 0, -195);
    ctx.quadraticCurveTo(45, -162, 104, -104);
    ctx.closePath();
    ctx.fillStyle = '#d97a26';
    ctx.fill();
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Thatch rib lines
    ctx.strokeStyle = '#5c2c12';
    ctx.lineWidth = 1.5;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -192);
      ctx.quadraticCurveTo(i * 12, -145, i * 19, -104);
      ctx.stroke();
    }
    // Roof crest finial pot
    ctx.fillStyle = '#c92a2a';
    ctx.beginPath(); ctx.arc(0, -200, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#261c14'; ctx.lineWidth = 2; ctx.stroke();

    // Terracotta water pots beside hut
    [98, 120].forEach((px, i) => {
      const r = i === 0 ? 14 : 11;
      ctx.fillStyle = '#c94c24';
      ctx.beginPath(); ctx.arc(px, -r, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#261c14'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#f7d154';
      ctx.fillRect(px - 6, -r * 2 - 4, 12, 5);
    });

    ctx.restore();
  }

  // Ornate Madhubani Peacock with full jeweled fan
  function drawFolkPeacock(ctx, cx, baseY) {
    ctx.save();
    ctx.translate(cx, baseY);

    // Fanned tail feathers
    const numFeathers = 13;
    for (let i = 0; i < numFeathers; i++) {
      const u = i / (numFeathers - 1);
      const a = -Math.PI * 0.92 + u * Math.PI * 0.84;
      const len = 138 + Math.sin(u * Math.PI) * 26;
      const fx = Math.cos(a) * len;
      const fy = -58 + Math.sin(a) * len;

      // Feather shaft
      ctx.strokeStyle = '#146648';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -58);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      // Plume frond
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(a + Math.PI * 0.5);
      ctx.fillStyle = '#168058';
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#261c14';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Golden & indigo eye-spot
      ctx.fillStyle = '#f2a922';
      ctx.beginPath(); ctx.ellipse(0, -2, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d356b';
      ctx.beginPath(); ctx.ellipse(0, -3, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1ec2c2';
      ctx.beginPath(); ctx.arc(0, -4, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Peacock body & S-curved neck
    ctx.fillStyle = '#1b4d96';
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(6, -54, 34, 24, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wing decorative scales
    ctx.fillStyle = '#1e969e';
    ctx.beginPath();
    ctx.ellipse(14, -52, 22, 13, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Neck and head
    ctx.beginPath();
    ctx.moveTo(-16, -62);
    ctx.quadraticCurveTo(-40, -98, -22, -134);
    ctx.quadraticCurveTo(-12, -148, -2, -136);
    ctx.quadraticCurveTo(-10, -104, 4, -68);
    ctx.closePath();
    ctx.fillStyle = '#1b4d96';
    ctx.fill();
    ctx.stroke();

    // Crown crest
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = '#261c14';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-12, -142);
      ctx.lineTo(-16 + i * 7, -158);
      ctx.stroke();
      ctx.fillStyle = '#f2a922';
      ctx.beginPath(); ctx.arc(-16 + i * 7, -159, 3, 0, Math.PI * 2); ctx.fill();
    }

    // Beak & eye
    ctx.fillStyle = '#f2a922';
    ctx.beginPath();
    ctx.moveTo(-25, -134); ctx.lineTo(-42, -129); ctx.lineTo(-24, -124);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbf4e2';
    ctx.beginPath(); ctx.arc(-17, -133, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#261c14';
    ctx.beginPath(); ctx.arc(-18, -133, 2, 0, Math.PI * 2); ctx.fill();

    // Legs
    ctx.strokeStyle = '#d96b27';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-4, -32); ctx.lineTo(-8, 0);
    ctx.moveTo(14, -32); ctx.lineTo(16, 0);
    ctx.stroke();

    ctx.restore();
  }

  // Ceremonial decorated Indian folk elephant in the upper cream band
  function drawFolkElephant(ctx, cx, baseY) {
    ctx.save();
    ctx.translate(cx, baseY);

    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.8;

    // Legs
    const legXs = [-56, -24, 24, 54];
    legXs.forEach((lx) => {
      ctx.fillStyle = '#4f5d78';
      ctx.fillRect(lx - 11, -56, 22, 56);
      ctx.strokeRect(lx - 11, -56, 22, 56);
      // Golden ankle bells
      ctx.fillStyle = '#f2a922';
      ctx.fillRect(lx - 12, -12, 24, 7);
      ctx.strokeRect(lx - 12, -12, 24, 7);
    });

    // Body
    ctx.fillStyle = '#5c6b8a';
    ctx.beginPath();
    ctx.ellipse(0, -96, 78, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ornate ceremonial howdah blanket (vermilion + gold + paisley dots)
    ctx.beginPath();
    ctx.moveTo(-44, -142);
    ctx.lineTo(44, -142);
    ctx.lineTo(52, -74);
    ctx.quadraticCurveTo(0, -60, -52, -74);
    ctx.closePath();
    ctx.fillStyle = '#c92a2a';
    ctx.fill();
    ctx.stroke();

    // Blanket gold border & geometric diamond
    ctx.strokeStyle = '#f7d154';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(-36, -134, 72, 48);
    ctx.fillStyle = '#167a52';
    ctx.beginPath();
    ctx.moveTo(0, -128); ctx.lineTo(18, -110); ctx.lineTo(0, -92); ctx.lineTo(-18, -110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head & raised celebratory trunk (facing left)
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.8;
    ctx.fillStyle = '#5c6b8a';
    ctx.beginPath();
    ctx.arc(-78, -112, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Raised curved trunk
    ctx.beginPath();
    ctx.moveTo(-104, -104);
    ctx.quadraticCurveTo(-144, -92, -148, -138);
    ctx.quadraticCurveTo(-146, -158, -130, -152);
    ctx.quadraticCurveTo(-132, -134, -124, -124);
    ctx.quadraticCurveTo(-114, -114, -96, -120);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lotus held in trunk
    ctx.fillStyle = '#d9387a';
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.ellipse(-136 + k * 5, -166 + Math.abs(k) * 3, 5, 11, k * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Decorated ear
    ctx.fillStyle = '#f2a922';
    ctx.beginPath();
    ctx.ellipse(-52, -112, 20, 28, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c92a2a';
    ctx.beginPath(); ctx.arc(-52, -112, 8, 0, Math.PI * 2); ctx.fill();

    // Tusk, eye, and festive forehead crown
    ctx.fillStyle = '#fbf4e2';
    ctx.beginPath();
    ctx.moveTo(-98, -94); ctx.quadraticCurveTo(-124, -84, -126, -98); ctx.lineTo(-96, -102);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fbf4e2';
    ctx.beginPath(); ctx.arc(-86, -120, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#261c14';
    ctx.beginPath(); ctx.arc(-88, -120, 2.6, 0, Math.PI * 2); ctx.fill();

    // White dot filigree along elephant forehead
    ctx.fillStyle = '#f7d154';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-86 + i * 7, -136 + Math.sin(i * 0.8) * 3, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Fine white Warli geometric stick-figure dancer
  function drawWarliPerson(ctx, x, y, scale, pose) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#fbf4e2';
    ctx.strokeStyle = '#fbf4e2';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Head + hair bun
    ctx.beginPath(); ctx.arc(0, -34, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -36, 3.5, 0, Math.PI * 2); ctx.fill();

    // Classic Warli hourglass double-triangle torso
    ctx.beginPath();
    ctx.moveTo(-12, -23); ctx.lineTo(12, -23); ctx.lineTo(0, -5); ctx.closePath();
    ctx.moveTo(0, -5); ctx.lineTo(-13, 14); ctx.lineTo(13, 14); ctx.closePath();
    ctx.fill();

    // Arms
    ctx.beginPath();
    if (pose === 0) {
      ctx.moveTo(-11, -21); ctx.lineTo(-22, -12); ctx.lineTo(-26, -24);
      ctx.moveTo(11, -21); ctx.lineTo(22, -12); ctx.lineTo(26, -24);
    } else {
      ctx.moveTo(-11, -21); ctx.lineTo(-22, -30); ctx.lineTo(-14, -40);
      ctx.moveTo(11, -21); ctx.lineTo(22, -14); ctx.lineTo(28, -4);
    }
    ctx.stroke();

    // Legs
    ctx.beginPath();
    ctx.moveTo(-6, 14); ctx.lineTo(-11, 28); ctx.lineTo(-16, 36);
    ctx.moveTo(6, 14); ctx.lineTo(11, 28); ctx.lineTo(17, 35);
    ctx.stroke();

    ctx.restore();
  }

  // White Warli ox-cart inside a jewel panel
  function drawWarliOxCart(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#fbf4e2';
    ctx.fillStyle = '#fbf4e2';
    ctx.lineWidth = 2.6;

    // Cart wheel (spoked mandala)
    ctx.beginPath(); ctx.arc(-48, 36, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-48, 36, 8, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(-48, 36);
      ctx.lineTo(-48 + Math.cos(a) * 34, 36 + Math.sin(a) * 34);
      ctx.stroke();
    }

    // Cart body & canopy
    ctx.strokeRect(-98, -10, 96, 38);
    ctx.beginPath();
    ctx.moveTo(-98, -10);
    ctx.quadraticCurveTo(-50, -68, -2, -10);
    ctx.stroke();
    // Cross-hatch canopy
    for (let x = -84; x <= -16; x += 17) {
      ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x, -34); ctx.stroke();
    }

    // Yoke beam
    ctx.beginPath(); ctx.moveTo(-2, 16); ctx.lineTo(96, 8); ctx.stroke();

    // Warli humped bull (two joined triangles)
    ctx.beginPath();
    ctx.moveTo(54, 18); ctx.lineTo(86, 4); ctx.lineTo(86, 30); ctx.closePath();
    ctx.moveTo(86, 18); ctx.lineTo(116, 2); ctx.lineTo(116, 30); ctx.closePath();
    ctx.fill();
    // Bull head, horns, legs, tail
    ctx.beginPath(); ctx.arc(124, 4, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(122, -2); ctx.quadraticCurveTo(132, -22, 140, -14);
    ctx.moveTo(120, -2); ctx.quadraticCurveTo(114, -22, 108, -14);
    ctx.moveTo(64, 24); ctx.lineTo(58, 66);
    ctx.moveTo(76, 26); ctx.lineTo(80, 66);
    ctx.moveTo(106, 26); ctx.lineTo(104, 66);
    ctx.moveTo(114, 26); ctx.lineTo(122, 66);
    ctx.moveTo(54, 18); ctx.quadraticCurveTo(38, 28, 42, 44);
    ctx.stroke();

    // Driver sitting on yoke
    drawWarliPerson(ctx, 18, -18, 0.72, 1);

    // Decorative stars & Warli lotus around panel
    for (let i = 0; i < 6; i++) {
      const sx = -130 + i * 54;
      const sy = -115 + (i % 2) * 20;
      ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(sx - Math.cos(a) * 9, sy - Math.sin(a) * 9);
        ctx.lineTo(sx + Math.cos(a) * 9, sy + Math.sin(a) * 9);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // Ornate Madhubani Tree of Life with emerald leaves and red berries inside a panel
  function drawTreeOfLife(ctx, cx, baseY, variant) {
    ctx.save();
    ctx.translate(cx, baseY);

    // Base lotus mound
    ctx.fillStyle = '#f2a922';
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 56, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Swirling trunk
    ctx.fillStyle = variant === 0 ? '#e3963e' : '#f2b84b';
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.quadraticCurveTo(-14, -90, -10, -165);
    ctx.lineTo(10, -165);
    ctx.quadraticCurveTo(14, -90, 20, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Symmetrical curling branches
    const branches = [
      { y: -92, dx: 96, dy: -36 },
      { y: -135, dx: 112, dy: -56 },
      { y: -175, dx: 82, dy: -74 },
      { y: -205, dx: 42, dy: -76 },
    ];
    branches.forEach((b) => {
      [-1, 1].forEach((s) => {
        ctx.strokeStyle = variant === 0 ? '#f2c14e' : '#f7d154';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, b.y);
        ctx.quadraticCurveTo(s * b.dx * 0.55, b.y + b.dy * 0.25, s * b.dx, b.y + b.dy);
        ctx.stroke();
        ctx.strokeStyle = '#261c14';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Pairs of emerald leaves along branch
        for (let k = 1; k <= 3; k++) {
          const u = k / 3.2;
          const lx = s * b.dx * u;
          const ly = b.y + b.dy * u;
          [-1, 1].forEach((side) => {
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(s * (0.4 + side * 0.65));
            ctx.fillStyle = variant === 0 ? '#1fa368' : '#25b58a';
            ctx.beginPath();
            ctx.ellipse(12, 0, 14, 6.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#261c14';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
          });
        }

        // Red berry cluster / flower at branch tip
        const tx = s * b.dx;
        const ty = b.y + b.dy;
        ctx.fillStyle = variant === 0 ? '#f23827' : '#f75c8a';
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(tx + Math.cos(a) * 8, ty + Math.sin(a) * 8, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#261c14';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        ctx.fillStyle = '#fbf4e2';
        ctx.beginPath(); ctx.arc(tx, ty, 4, 0, Math.PI * 2); ctx.fill();
      });
    });

    // Top crown blossom
    ctx.fillStyle = '#f2a922';
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 18, -285 + Math.sin(a) * 18, 9, 5, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#261c14';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = '#d9381e';
    ctx.beginPath(); ctx.arc(0, -285, 9, 0, Math.PI * 2); ctx.fill();

    // Fine white decorative dots around canopy
    ctx.fillStyle = '#fbf4e2';
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI * 0.95 + (i / 17) * Math.PI * 0.9;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 136, -155 + Math.sin(a) * 145, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // White Warli Tarpa dance circle inside Emerald panel
  function drawWarliDanceCircle(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);

    // Concentric dashed Warli circles
    ctx.strokeStyle = 'rgba(251, 244, 226, 0.72)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(0, 0, 128, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    // 8 Warli dancers arranged around the ring
    const count = 8;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0, -96);
      drawWarliPerson(ctx, 0, 0, 0.72, i % 2);
      ctx.restore();
    }

    // Central mandala lotus
    ctx.strokeStyle = '#fbf4e2';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 28, Math.sin(a) * 28, 16, 6, a, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#f7d154';
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // White Warli lotus & harvest procession inside Sapphire panel
  function drawWarliHarvestPanel(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#fbf4e2';
    ctx.fillStyle = '#fbf4e2';
    ctx.lineWidth = 2.4;

    // Large geometric lotus emblem in upper center
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 34, -76 + Math.sin(a) * 34, 20, 8, a, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, -76, 12, 0, Math.PI * 2); ctx.fill();

    // Row of 4 joyous Warli dancers holding hands along lower half
    [-108, -36, 36, 108].forEach((dx, i) => {
      drawWarliPerson(ctx, dx, 58, 0.9, i % 2);
    });

    // Decorative triangular bunting border
    for (let x = -140; x < 140; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, -155); ctx.lineTo(x + 14, -138); ctx.lineTo(x + 28, -155);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, 152); ctx.lineTo(x + 14, 136); ctx.lineTo(x + 28, 152);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Reusable rotating Madhubani mandala rosette (drawn in drawBg)
  function drawMandalaRosette(ctx, x, y, r, angle, primary, secondary) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const petalsN = 10;
    for (let i = 0; i < petalsN; i++) {
      const a = (i / petalsN) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? primary : secondary;
      ctx.beginPath();
      ctx.moveTo(r * 0.3, 0);
      ctx.quadraticCurveTo(r * 0.72, -r * 0.28, r, 0);
      ctx.quadraticCurveTo(r * 0.72, r * 0.28, r * 0.3, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#261c14';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = '#fbf4e2';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#261c14'; ctx.lineWidth = 1.8; ctx.stroke();

    ctx.fillStyle = '#c92a2a';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // Draw a folk-patterned Madhubani fish in the turquoise river
  function drawFolkFish(ctx, x, y, size, dir, bodyCol, finCol, wag) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);

    // Wagging bifurcated fan tail
    ctx.save();
    ctx.translate(-size * 0.88, 0);
    ctx.rotate(wag);
    ctx.fillStyle = finCol;
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-size * 0.55, -size * 0.44);
    ctx.quadraticCurveTo(-size * 0.35, 0, -size * 0.55, size * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Dorsal & ventral fins
    ctx.fillStyle = finCol;
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-size * 0.2, -size * 0.38);
    ctx.quadraticCurveTo(size * 0.05, -size * 0.74, size * 0.28, -size * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-size * 0.15, size * 0.36);
    ctx.quadraticCurveTo(size * 0.05, size * 0.66, size * 0.22, size * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Plump oval folk body
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.quadraticCurveTo(size * 0.42, -size * 0.54, -size * 0.88, 0);
    ctx.quadraticCurveTo(size * 0.42, size * 0.54, size, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Double Madhubani scale stripes & dots inside body
    ctx.strokeStyle = '#fbf4e2';
    ctx.lineWidth = 1.6;
    for (let i = -2; i <= 1; i++) {
      const sx = i * size * 0.22;
      ctx.beginPath();
      ctx.arc(sx, 0, size * 0.26, -0.9, 0.9);
      ctx.stroke();
    }
    ctx.fillStyle = '#fbf4e2';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(i * size * 0.22 - 4, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Large round folk eye
    ctx.fillStyle = '#fbf4e2';
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(size * 0.52, -size * 0.07, size * 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#261c14';
    ctx.beginPath(); ctx.arc(size * 0.55, -size * 0.07, size * 0.07, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // Draw an animated bright green Madhubani parrot
  function drawFolkParrot(ctx, x, y, dir, flap) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);

    // Swept tail
    ctx.fillStyle = '#188a54';
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 4); ctx.lineTo(-46, 16); ctx.lineTo(-40, 22); ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.fillStyle = '#27a85b';
    ctx.beginPath();
    ctx.ellipse(0, 2, 20, 11, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flapping wing
    ctx.save();
    ctx.translate(-2, -2);
    ctx.rotate(flap);
    ctx.fillStyle = '#167a48';
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.quadraticCurveTo(-8, -32, -22, -16);
    ctx.quadraticCurveTo(-10, -4, 8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Head + red collar + hooked vermilion beak
    ctx.fillStyle = '#27a85b';
    ctx.beginPath(); ctx.arc(18, -6, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d9381e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(14, -2, 8, 0.3, 1.8); ctx.stroke();

    ctx.fillStyle = '#e03524';
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(26, -10);
    ctx.quadraticCurveTo(37, -8, 33, 2);
    ctx.lineTo(25, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fbf4e2';
    ctx.beginPath(); ctx.arc(20, -8, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#261c14';
    ctx.beginPath(); ctx.arc(21, -8, 1.5, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // Draw a bobbing colorful folk musician/dancer along the roadside
  function drawRoadsideDancer(ctx, x, y, bob, sway, dressCol, turbanCol, hasDrum) {
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(sway);
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.2;

    // Flared ghagra / dhoti skirt
    ctx.fillStyle = dressCol;
    ctx.beginPath();
    ctx.moveTo(-8, -28); ctx.lineTo(8, -28); ctx.lineTo(18, 0); ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold hem stripe
    ctx.strokeStyle = '#f7d154';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(16, -4); ctx.stroke();

    // Torso
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.2;
    ctx.fillStyle = turbanCol;
    ctx.beginPath();
    ctx.moveTo(-10, -48); ctx.lineTo(10, -48); ctx.lineTo(7, -28); ctx.lineTo(-7, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head & festive turban
    ctx.fillStyle = '#d99a64';
    ctx.beginPath(); ctx.arc(0, -58, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = turbanCol;
    ctx.beginPath();
    ctx.arc(0, -63, 10, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raised arms or dholak drum
    ctx.strokeStyle = '#261c14';
    ctx.lineWidth = 2.4;
    if (hasDrum) {
      ctx.fillStyle = '#c97a2b';
      ctx.beginPath(); ctx.ellipse(0, -34, 15, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fbf4e2'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-10, -40); ctx.lineTo(-10, -28); ctx.moveTo(10, -40); ctx.lineTo(10, -28); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-10, -46); ctx.lineTo(-22, -62);
      ctx.moveTo(10, -46); ctx.lineTo(22, -62);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Swaying marigold & mango-leaf garland (toran)
  function drawGarland(ctx, x0, x1, y0, sag, sway) {
    const midX = (x0 + x1) * 0.5 + sway * 10;
    const midY = y0 + sag + Math.abs(sway) * 3;
    ctx.strokeStyle = '#146648';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(midX, midY, x1, y0);
    ctx.stroke();

    const steps = 12;
    for (let i = 1; i < steps; i++) {
      const u = i / steps;
      const mu = 1 - u;
      const px = mu * mu * x0 + 2 * mu * u * midX + u * u * x1;
      const py = mu * mu * y0 + 2 * mu * u * midY + u * u * y0;
      // Mango leaf
      ctx.fillStyle = '#1c8c58';
      ctx.beginPath();
      ctx.ellipse(px, py + 7, 4, 8, sway * 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Marigold blossom
      ctx.fillStyle = i % 2 === 0 ? '#f7a522' : '#e64c1e';
      ctx.beginPath();
      ctx.arc(px, py, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#261c14';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  function init(W, H) {
    W_CACHE = W;
    H_CACHE = H;

    const rng = G.U.mulberry32(60606);
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = W + PAD * 2;
    bgCanvas.height = H;
    const ctx = bgCanvas.getContext('2d');
    ctx.save();
    ctx.translate(PAD, 0);

    const x0 = -PAD;
    const x1 = W + PAD;

    // 1. Warm parchment cream base across whole tapestry
    ctx.fillStyle = '#f2e5c6';
    ctx.fillRect(x0, 0, x1 - x0, H);

    // 2. Top & bottom ornate textile borders
    drawTextileBorder(ctx, x0, x1, 0, 74, false, rng);
    drawTextileBorder(ctx, x0, x1, H - 68, 68, true, rng);

    // 3. Upper cream band (y = 74..356): sun, hut, peacock, elephant, floral vines
    // Subtle decorative vine & dot filigree across the cream sky
    ctx.strokeStyle = 'rgba(184, 37, 34, 0.22)';
    ctx.lineWidth = 1.8;
    for (let x = 30; x < W; x += 110) {
      ctx.beginPath();
      ctx.arc(x, 124, 18, 0, Math.PI);
      ctx.stroke();
    }

    drawFolkSun(ctx, 225, 206, 56);
    drawFolkHut(ctx, 565, 348);
    drawFolkPeacock(ctx, 945, 348);
    drawFolkElephant(ctx, 1345, 348);

    // Festive dancer couple & floral bush on right end of cream band
    drawRoadsideDancer(ctx, 1650, 346, 0, 0, '#c92a2a', '#f2a922', false);
    drawRoadsideDancer(ctx, 1735, 346, 0, 0, '#167a52', '#c2296e', true);
    drawRoadsideDancer(ctx, 1820, 346, 0, 0, '#1d356b', '#f2a922', false);

    // Decorative Madhubani lotus sprigs filling spaces along the cream horizon
    const lotusXs = [70, 395, 765, 1140, 1545];
    lotusXs.forEach((lx) => {
      ctx.strokeStyle = '#167a52';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(lx, 348); ctx.lineTo(lx, 286); ctx.stroke();
      ctx.fillStyle = '#d9387a';
      ctx.strokeStyle = '#261c14';
      ctx.lineWidth = 1.8;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.ellipse(lx + k * 7, 276 + Math.abs(k) * 4, 6, 14, k * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });

    // 4. Middle jewel-toned tapestry band (y = 356..770)
    const panelY = 368;
    const panelH = 390;
    const panels = [
      { x: -PAD, w: 384 + PAD, color: '#1b2e63', kind: 'oxcart' },
      { x: 384,  w: 384,       color: '#9e1f2c', kind: 'tree0' },
      { x: 768,  w: 384,       color: '#146648', kind: 'circle' },
      { x: 1152, w: 384,       color: '#5c1d57', kind: 'tree1' },
      { x: 1536, w: 384 + PAD, color: '#164473', kind: 'harvest' },
    ];

    panels.forEach((p) => {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, panelY, p.w, panelH);

      // Subtle inner white Warli dotted frame
      const ix = Math.max(p.x, 0) + 14;
      const iw = Math.min(p.x + p.w, W) - ix - 14;
      if (iw > 40) {
        ctx.strokeStyle = 'rgba(251, 244, 226, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(ix, panelY + 12, iw, panelH - 24);
      }

      const cx = (p.x < 0 ? 0 : p.x) + 192;
      const cy = panelY + panelH * 0.5;
      if (p.kind === 'oxcart') drawWarliOxCart(ctx, cx, cy + 12);
      else if (p.kind === 'tree0') drawTreeOfLife(ctx, cx, panelY + panelH - 22, 0);
      else if (p.kind === 'circle') drawWarliDanceCircle(ctx, cx, cy);
      else if (p.kind === 'tree1') drawTreeOfLife(ctx, cx, panelY + panelH - 22, 1);
      else if (p.kind === 'harvest') drawWarliHarvestPanel(ctx, cx, cy);
    });

    // Ornate vertical pillar dividers between jewel panels
    [384, 768, 1152, 1536].forEach((px) => {
      ctx.fillStyle = '#f2a922';
      ctx.fillRect(px - 7, panelY, 14, panelH);
      ctx.strokeStyle = '#261c14';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(px - 7, panelY, 14, panelH);
      for (let yy = panelY + 18; yy < panelY + panelH - 12; yy += 24) {
        ctx.fillStyle = '#b82522';
        ctx.beginPath(); ctx.arc(px, yy, 3.6, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Top & bottom divider bars framing the jewel band
    drawDividerBar(ctx, x0, x1, 354, 16);
    drawDividerBar(ctx, x0, x1, 758, 16);

    // 5. Road ribbon along G.C.roadY(6*1920 + lx) (~835)
    ctx.beginPath();
    for (let lx = x0; lx <= x1; lx += 24) {
      const ry = worldRoadY(lx) - 62;
      if (lx === x0) ctx.moveTo(lx, ry);
      else ctx.lineTo(lx, ry);
    }
    for (let lx = x1; lx >= x0; lx -= 24) {
      const ry = worldRoadY(lx) + 24;
      ctx.lineTo(lx, ry);
    }
    ctx.closePath();
    ctx.fillStyle = '#e6b86a';
    ctx.fill();

    // Inner decorative road weave & stitched double lines
    ctx.strokeStyle = '#b82522';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let lx = x0; lx <= x1; lx += 24) {
      const ry = worldRoadY(lx) - 52;
      if (lx === x0) ctx.moveTo(lx, ry); else ctx.lineTo(lx, ry);
    }
    ctx.stroke();

    ctx.beginPath();
    for (let lx = x0; lx <= x1; lx += 24) {
      const ry = worldRoadY(lx) + 15;
      if (lx === x0) ctx.moveTo(lx, ry); else ctx.lineTo(lx, ry);
    }
    ctx.stroke();

    // Center saffron diamond road runner
    for (let lx = x0 + 16; lx < x1; lx += 40) {
      const ry = worldRoadY(lx) - 18;
      ctx.fillStyle = '#d98a2b';
      ctx.beginPath();
      ctx.moveTo(lx, ry - 6); ctx.lineTo(lx + 10, ry); ctx.lineTo(lx, ry + 6); ctx.lineTo(lx - 10, ry);
      ctx.closePath();
      ctx.fill();
    }

    // 6. Bottom turquoise river band (y > roadY + 25 down to bottom border)
    const riverTop = worldRoadY(960) + 25; // ~860
    const riverBot = H - 68;               // 1012
    const riverGrad = ctx.createLinearGradient(0, riverTop, 0, riverBot);
    riverGrad.addColorStop(0, '#1da3ab');
    riverGrad.addColorStop(0.5, '#178894');
    riverGrad.addColorStop(1, '#126e7a');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(x0, riverTop, x1 - x0, riverBot - riverTop);

    // Repeating Madhubani scalloped wave scrolls inside the river
    ctx.strokeStyle = 'rgba(251, 244, 226, 0.28)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
      const wy = riverTop + 26 + row * 34;
      const offset = (row % 2) * 28;
      ctx.beginPath();
      for (let lx = x0 - 40 + offset; lx < x1 + 40; lx += 56) {
        ctx.moveTo(lx, wy);
        ctx.quadraticCurveTo(lx + 14, wy - 10, lx + 28, wy);
        ctx.quadraticCurveTo(lx + 42, wy + 10, lx + 56, wy);
      }
      ctx.stroke();
    }

    // Double folk ink-and-gold riverbank border lines
    drawDividerBar(ctx, x0, x1, riverTop - 4, 10);

    // 7. Subtle warm paper/fabric grain overlay
    const paper = G.U.getTexture('paper');
    const pat = ctx.createPattern(paper, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(x0, 0, x1 - x0, H);
    }
    ctx.restore();

    // Initialize animated actors deterministically
    fishes = [];
    const fishPalettes = [
      ['#f2a922', '#c92a2a'],
      ['#d9381e', '#f7d154'],
      ['#c2296e', '#f2a922'],
      ['#f7d154', '#1b2e63'],
      ['#e86f24', '#fbf4e2'],
    ];
    for (let i = 0; i < 10; i++) {
      const pal = fishPalettes[i % fishPalettes.length];
      fishes.push({
        baseX: (i / 10) * W + rng() * 90,
        y: riverTop + 36 + (i % 3) * 38 + (rng() - 0.5) * 10,
        size: 26 + rng() * 14,
        dir: i % 2 === 0 ? 1 : -1,
        speed: 42 + rng() * 34,
        phase: rng() * Math.PI * 2,
        bodyCol: pal[0],
        finCol: pal[1],
      });
    }

    parrots = [];
    for (let i = 0; i < 5; i++) {
      parrots.push({
        baseX: 160 + i * 380,
        y: 125 + (i % 3) * 34,
        dir: i % 2 === 0 ? 1 : -1,
        speed: 62 + rng() * 26,
        phase: rng() * Math.PI * 2,
      });
    }

    mandalas = [
      { x: 384, y: 362, r: 28, speed: 0.45, c1: '#f2a922', c2: '#c92a2a' },
      { x: 768, y: 362, r: 28, speed: -0.45, c1: '#167a52', c2: '#f7d154' },
      { x: 1152, y: 362, r: 28, speed: 0.45, c1: '#c2296e', c2: '#f2a922' },
      { x: 1536, y: 362, r: 28, speed: -0.45, c1: '#1d356b', c2: '#f7d154' },
      { x: 384, y: 766, r: 24, speed: -0.5, c1: '#d9381e', c2: '#f7d154' },
      { x: 768, y: 766, r: 24, speed: 0.5, c1: '#1e969e', c2: '#f2a922' },
      { x: 1152, y: 766, r: 24, speed: -0.5, c1: '#f2a922', c2: '#5c1d57' },
      { x: 1536, y: 766, r: 24, speed: 0.5, c1: '#167a52', c2: '#c92a2a' },
    ];

    dancers = [
      { x: 210, dress: '#c92a2a', turban: '#f2a922', drum: true,  phase: 0.0 },
      { x: 270, dress: '#167a52', turban: '#c2296e', drum: false, phase: 1.2 },
      { x: 640, dress: '#1d356b', turban: '#f2a922', drum: false, phase: 2.1 },
      { x: 700, dress: '#c2296e', turban: '#167a52', drum: true,  phase: 0.6 },
      { x: 1260, dress: '#f2a922', turban: '#b82522', drum: true, phase: 1.7 },
      { x: 1325, dress: '#167a52', turban: '#f2a922', drum: false, phase: 2.8 },
      { x: 1710, dress: '#c92a2a', turban: '#1d356b', drum: false, phase: 0.9 },
    ];

    petals = [];
    for (let i = 0; i < 18; i++) {
      petals.push({
        baseX: rng() * W,
        baseY: 100 + rng() * 720,
        speedX: 16 + rng() * 20,
        speedY: 14 + rng() * 18,
        phase: rng() * Math.PI * 2,
        col: i % 2 === 0 ? '#f7a522' : '#e64c1e',
      });
    }
  }

  function drawBg(ctx, ox, t, W, H, rig) {
    void rig;
    if (!bgCanvas) init(W, H);

    // 1. Pre-baked Madhubani & Warli mural
    ctx.drawImage(bgCanvas, ox - PAD, 0);

    // 2. Swaying festive garlands along the top of the cream band
    const garlandSpan = 320;
    for (let i = 0; i < 6; i++) {
      const gx0 = ox + i * garlandSpan;
      const gx1 = gx0 + garlandSpan;
      const sway = Math.sin(t * 2.1 + i * 0.9);
      drawGarland(ctx, gx0, gx1, 74, 42, sway);
    }

    // 3. Rotating mandala rosettes at panel intersections
    for (let i = 0; i < mandalas.length; i++) {
      const m = mandalas[i];
      drawMandalaRosette(ctx, ox + m.x, m.y, m.r, t * m.speed, m.c1, m.c2);
    }

    // 4. Flapping bright green parrots flying across the upper cream band
    for (let i = 0; i < parrots.length; i++) {
      const p = parrots[i];
      const span = W + 160;
      const rawX = p.baseX + t * p.speed * p.dir;
      const lx = (((rawX % span) + span) % span) - 80;
      const ly = p.y + Math.sin(t * 2.8 + p.phase) * 16;
      const flap = Math.sin(t * 11.5 + p.phase) * 0.72;
      drawFolkParrot(ctx, ox + lx, ly, p.dir, flap);
    }

    // 5. Bobbing roadside village musicians & dancers
    for (let i = 0; i < dancers.length; i++) {
      const d = dancers[i];
      const ry = worldRoadY(d.x) - 62;
      const bob = -Math.abs(Math.sin(t * 5.8 + d.phase)) * 8;
      const sway = Math.sin(t * 2.9 + d.phase) * 0.08;
      drawRoadsideDancer(ctx, ox + d.x, ry, bob, sway, d.dress, d.turban, d.drum);
    }
  }

  function drawFg(ctx, ox, t, W, H, rig) {
    void rig;
    void H;

    // 1. Animated Madhubani folk fish swimming smoothly in the bottom turquoise river
    const span = W + 180;
    for (let i = 0; i < fishes.length; i++) {
      const f = fishes[i];
      const rawX = f.baseX + t * f.speed * f.dir;
      const lx = (((rawX % span) + span) % span) - 90;
      const ly = f.y + Math.sin(t * 2.4 + f.phase) * 7;
      const wag = Math.sin(t * 8.5 + f.phase) * 0.28;
      drawFolkFish(ctx, ox + lx, ly, f.size, f.dir, f.bodyCol, f.finCol, wag);

      // Gentle animated water ripple behind fish
      ctx.strokeStyle = 'rgba(251, 244, 226, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ox + lx - f.dir * (f.size * 1.25), ly, 6 + Math.sin(t * 5 + f.phase) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2. Drifting festive marigold petals
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const lx = (((p.baseX + t * p.speedX) % W) + W) % W;
      const ly = 90 + (((p.baseY + t * p.speedY) % 740) + 740) % 740;
      ctx.save();
      ctx.translate(ox + lx, ly);
      ctx.rotate(t * 1.6 + p.phase);
      ctx.fillStyle = p.col;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  G.WORLDS[WORLD_IDX] = {
    id: WORLD_IDX,
    init,
    drawBg,
    drawFg,
    pelicanStyle: {
      mode: 'folk',
      ink: '#261c14',
      inkWidth: 2.8,
      jitter: 0.8,
      bodyFill: '#fbf4e2',
      bodyShade: '#ebd7ad',
      beakFill: '#f29f24',
      beakPouch: '#d15a1d',
      legColor: '#d96b27',
      bikeColor: '#c92a2a',
      tireColor: '#291e16',
      spokeColor: '#d9a42b',
      basketColor: '#d99a36',
      scarfColor: '#23529c',
      scarfStripe: '#f7d154',
    },
    music: {
      // Festive D Mixolydian / Bhairav-flavored raga melody
      timbre: 'folk',
      bassTimbre: 'pluck',
      melody: [
        62, 66, 69, 71, 74, 72, 69, 66,
        67, 69, 74, 72, 71, 69, 66, null,
        62, 63, 66, 67, 69, 70, 74, 70,
        69, 67, 66, 63, 62, 66, 69, null,
      ],
      // Drone-like tanpura / pluck bass on D and A
      bass: [
        38, null, 45, null, 38, null, 50, null,
        38, null, 45, null, 38, 45, 38, null,
      ],
      // Lively tabla groove with festive temple bell accents
      foley: [
        'tabla', null, 'tabla', 'tabla', null, 'tabla', 'bell', null,
        'tabla', 'tabla', null, 'tabla', 'tabla', null, 'tabla', null,
      ],
    },
  };
})(window);
