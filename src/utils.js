// Deterministic PRNG, procedural noise, and hand-crafted drawing helpers
(function (G) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash1(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function hash2(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function noise1D(x) {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    return lerp(hash1(i), hash1(i + 1), u);
  }

  function fbm1D(x, octaves = 4) {
    let v = 0, amp = 0.5, freq = 1;
    for (let i = 0; i < octaves; i++) {
      v += amp * noise1D(x * freq);
      freq *= 2.03;
      amp *= 0.5;
    }
    return v;
  }

  // Create offscreen procedural texture pattern
  function makeGrainCanvas(size, drawFn) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    drawFn(ctx, size);
    return c;
  }

  const _textures = {};
  function getTexture(name) {
    if (_textures[name]) return _textures[name];
    let c;
    if (name === 'paper') {
      c = makeGrainCanvas(256, (ctx, s) => {
        const img = ctx.createImageData(s, s);
        const rng = mulberry32(101);
        for (let i = 0; i < img.data.length; i += 4) {
          const n = (rng() - 0.5) * 28;
          const v = clamp(238 + n, 0, 255);
          img.data[i] = v;
          img.data[i + 1] = clamp(v - 4, 0, 255);
          img.data[i + 2] = clamp(v - 12, 0, 255);
          img.data[i + 3] = 28;
        }
        ctx.putImageData(img, 0, 0);
        // Subtle paper fibers
        ctx.strokeStyle = 'rgba(120,100,80,0.06)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 90; i++) {
          const x = rng() * s, y = rng() * s, a = rng() * Math.PI * 2, l = 4 + rng() * 14;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
          ctx.stroke();
        }
      });
    } else if (name === 'chalk') {
      c = makeGrainCanvas(256, (ctx, s) => {
        const img = ctx.createImageData(s, s);
        const rng = mulberry32(202);
        for (let i = 0; i < img.data.length; i += 4) {
          const v = clamp(32 + (rng() - 0.5) * 24, 0, 255);
          img.data[i] = v;
          img.data[i + 1] = clamp(v + 8, 0, 255);
          img.data[i + 2] = clamp(v + 4, 0, 255);
          img.data[i + 3] = 42;
        }
        ctx.putImageData(img, 0, 0);
      });
    } else if (name === 'canvas') {
      c = makeGrainCanvas(128, (ctx, s) => {
        ctx.fillStyle = 'rgba(0,0,0,0)';
        ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = 'rgba(255,250,240,0.05)';
        ctx.lineWidth = 1;
        for (let i = 0; i < s; i += 4) {
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        }
      });
    } else {
      c = makeGrainCanvas(128, () => {});
    }
    _textures[name] = c;
    return c;
  }

  // Hand-drawn wobbly line
  function wobblyLine(ctx, x1, y1, x2, y2, jitter = 2.0, seed = 1, steps = 0) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const n = steps || Math.max(3, Math.floor(dist / 14));
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const jx = (hash1(seed + i * 13.7) - 0.5) * 2 * jitter;
      const jy = (hash1(seed + i * 29.3) - 0.5) * 2 * jitter;
      ctx.lineTo(lerp(x1, x2, t) + jx, lerp(y1, y2, t) + jy);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Hand-drawn wobbly ellipse/circle
  function wobblyEllipse(ctx, cx, cy, rx, ry, jitter = 2.0, seed = 1, segs = 28) {
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const rj = 1 + (hash1(seed + (i % segs) * 7.3) - 0.5) * (jitter / Math.max(8, (rx + ry) * 0.5));
      const x = cx + Math.cos(a) * rx * rj;
      const y = cy + Math.sin(a) * ry * rj;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  // Crayon/colored-pencil fill effect: scribble strokes clipped to current path
  function crayonFill(ctx, x, y, w, h, color, seed = 1, spacing = 5, angle = -0.35) {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    const rng = mulberry32(seed);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const diag = Math.hypot(w, h) * 0.65;
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    for (let yy = -diag; yy <= diag; yy += spacing) {
      ctx.lineWidth = spacing * (0.55 + rng() * 0.45);
      ctx.globalAlpha = 0.45 + rng() * 0.4;
      ctx.beginPath();
      ctx.moveTo(-diag, yy + (rng() - 0.5) * 3);
      ctx.lineTo(diag, yy + (rng() - 0.5) * 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  G.U = {
    mulberry32,
    hash1,
    hash2,
    lerp,
    clamp,
    smoothstep,
    noise1D,
    fbm1D,
    getTexture,
    wobblyLine,
    wobblyEllipse,
    crayonFill,
  };
})(window);
