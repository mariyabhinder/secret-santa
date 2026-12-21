// ===== Landing page winter scene =====
// Builds the decorative SVG scene (sky glow, hills, tree line, string lights,
// a snow-laden spruce with gifts underneath, and a snowman). Everything is
// drawn procedurally with a seeded random so the scene looks the same on
// every load. Purely decorative: the .scene wrapper is aria-hidden.
(function initScene() {
  const NS = 'http://www.w3.org/2000/svg';

  // Seeded PRNG (mulberry32) so the scene is stable between visits.
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const f = (n) => Math.round(n * 10) / 10; // keep path strings short

  // ---------------------------------------------------------------
  // Background: moonlit ridges, a misty tree line and snow fields
  // ---------------------------------------------------------------
  function pine(x, base, h, fill, snow, rand) {
    // Simple layered spruce silhouette for the distant tree line.
    const w = h * 0.42;
    let d = `M${f(x)},${f(base - h)}`;
    const layers = 4;
    for (let i = 1; i <= layers; i++) {
      const y = base - h + (h * i) / layers;
      const hw = (w * i) / layers;
      d += ` L${f(x + hw)},${f(y)} L${f(x + hw * 0.45)},${f(y - h * 0.07)}`;
    }
    for (let i = layers; i >= 1; i--) {
      const y = base - h + (h * i) / layers;
      const hw = (w * i) / layers;
      d += ` L${f(x - hw * 0.45)},${f(y - h * 0.07)} L${f(x - hw)},${f(y)}`;
    }
    d += ' Z';
    let out = `<path d="${d}" fill="${fill}"/>`;
    // A dusting of snow on the left (moonlit) side of each layer
    for (let i = 1; i <= layers; i++) {
      if (rand() < 0.25) continue;
      const y = base - h + (h * i) / layers;
      const hw = (w * i) / layers;
      out += `<path d="M${f(x - hw * 0.15)},${f(y - h * 0.2)} L${f(x - hw)},${f(y)} L${f(x - hw * 0.55)},${f(y - h * 0.04)} Z" fill="${snow}"/>`;
    }
    return out;
  }

  function buildBackground() {
    const svg = document.getElementById('scene-bg');
    if (!svg) return;
    const rand = rng(7);

    let far = '';
    for (let x = -20; x < 1620; x += 14 + rand() * 22) {
      const h = 34 + rand() * 40;
      far += pine(x, 352 + rand() * 6, h, '#2a3b63', 'rgba(170,190,225,0.35)', rand);
    }
    let near = '';
    for (let x = -30; x < 1630; x += 26 + rand() * 46) {
      if (x > 520 && x < 1080 && rand() < 0.55) continue; // keep the middle airy
      const h = 60 + rand() * 70;
      near += pine(x, 402 + rand() * 8, h, '#26365e', 'rgba(205,220,245,0.55)', rand);
    }

    svg.innerHTML = `
      <defs>
        <linearGradient id="sc-ridge-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#7f93c4"/>
          <stop offset="0.35" stop-color="#5a6fa3"/>
          <stop offset="1" stop-color="#3a4c7f"/>
        </linearGradient>
        <linearGradient id="sc-ridge-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#4d6296"/>
          <stop offset="1" stop-color="#2c3d68"/>
        </linearGradient>
        <linearGradient id="sc-field" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#b9c9e6"/>
          <stop offset="0.5" stop-color="#dbe5f4"/>
          <stop offset="1" stop-color="#eef3fa"/>
        </linearGradient>
        <linearGradient id="sc-field-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#e4ecf8"/>
          <stop offset="1" stop-color="#f8fbfe"/>
        </linearGradient>
        <linearGradient id="sc-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#8fa3d0" stop-opacity="0"/>
          <stop offset="1" stop-color="#8fa3d0" stop-opacity="0.45"/>
        </linearGradient>
      </defs>
      <path d="M0,250 C120,214 210,150 330,158 C450,166 520,236 640,226 C760,216 860,128 1010,120 C1150,112 1240,200 1360,196 C1460,192 1530,160 1600,168 L1600,500 L0,500 Z" fill="url(#sc-ridge-far)"/>
      <path d="M0,300 C150,262 260,240 400,262 C540,284 640,300 800,280 C960,260 1080,236 1220,252 C1360,268 1480,290 1600,272 L1600,500 L0,500 Z" fill="url(#sc-ridge-near)"/>
      <rect x="0" y="250" width="1600" height="110" fill="url(#sc-mist)"/>
      ${far}
      <path d="M0,352 C200,340 360,358 560,350 C760,342 900,336 1100,348 C1300,360 1460,344 1600,350 L1600,500 L0,500 Z" fill="url(#sc-field)"/>
      ${near}
      <path d="M0,404 C160,388 330,396 520,410 C700,422 860,404 1040,398 C1220,392 1420,410 1600,398 L1600,500 L0,500 Z" fill="url(#sc-field-near)"/>
      <path d="M0,404 C160,388 330,396 520,410 C700,422 860,404 1040,398 C1220,392 1420,410 1600,398" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.7"/>
      <g fill="#9fb4d9" opacity="0.55">
        <path d="M180,446 C260,436 360,440 430,452 C360,452 300,458 240,456 C210,455 190,452 180,446 Z"/>
        <path d="M600,430 C680,424 760,428 820,436 C760,440 700,444 650,440 C625,438 608,434 600,430 Z"/>
        <path d="M1080,452 C1160,440 1260,442 1340,456 C1270,458 1200,462 1140,460 C1110,459 1090,456 1080,452 Z"/>
        <path d="M1400,424 C1450,418 1510,420 1560,428 C1520,432 1470,434 1430,431 Z"/>
      </g>
    `;
  }

  // ---------------------------------------------------------------
  // String lights: drooping twisted wire with glass C9 bulbs
  // ---------------------------------------------------------------
  const BULB_COLORS = [
    { core: '#fff1f0', mid: '#ff8a80', deep: '#e0262b' }, // red
    { core: '#fff8e6', mid: '#ffd27a', deep: '#f39a1e' }, // amber
    { core: '#effff6', mid: '#86f0b4', deep: '#16a85a' }, // green
    { core: '#eef7ff', mid: '#8cc8ff', deep: '#1f78e0' }, // blue
    { core: '#fff0f8', mid: '#ff9fd0', deep: '#e0388f' }, // pink
  ];

  function bulbDefs(prefix) {
    return BULB_COLORS.map((c, i) => `
      <radialGradient id="${prefix}-glass-${i}" cx="0.4" cy="0.38" r="0.75">
        <stop offset="0" stop-color="${c.core}"/>
        <stop offset="0.35" stop-color="${c.mid}"/>
        <stop offset="1" stop-color="${c.deep}"/>
      </radialGradient>
      <radialGradient id="${prefix}-glow-${i}">
        <stop offset="0" stop-color="${c.mid}" stop-opacity="0.75"/>
        <stop offset="0.35" stop-color="${c.deep}" stop-opacity="0.28"/>
        <stop offset="1" stop-color="${c.deep}" stop-opacity="0"/>
      </radialGradient>`).join('');
  }

  function buildLights() {
    const svg = document.getElementById('string-lights');
    if (!svg) return;
    const rand = rng(11);
    const W = Math.max(320, window.innerWidth);
    const H = 190;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

    const span = W < 700 ? 150 : 230;
    const n = Math.max(2, Math.round(W / span));
    const seg = W / n;

    let wires = '';
    let bulbs = '';
    let ornaments = '';
    let colorIdx = 0;

    for (let i = 0; i < n; i++) {
      const x0 = i * seg;
      const x1 = x0 + seg;
      const y0 = -2;
      const sag = 44 + (i % 2) * 12 + rand() * 6;
      const cy = 2 * sag - y0; // quadratic control so the midpoint sits at `sag`
      const cx = (x0 + x1) / 2;
      wires += `<path d="M${f(x0)},${y0} Q${f(cx)},${f(cy)} ${f(x1)},${y0}" class="sc-wire"/>`;
      wires += `<path d="M${f(x0)},${y0 + 1.5} Q${f(cx + 6)},${f(cy - 3)} ${f(x1)},${y0 + 1.5}" class="sc-wire sc-wire-2"/>`;

      const ts = [0.12, 0.31, 0.5, 0.69, 0.88];
      for (const t of ts) {
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y0;
        const slope = 2 * (1 - t) * (cy - y0) + 2 * t * (y0 - cy);
        const ang = (Math.atan2(slope, seg) * 180) / Math.PI * 0.35;
        const c = colorIdx++ % BULB_COLORS.length;
        const dur = (2.4 + rand() * 2.2).toFixed(2);
        const delay = (-rand() * 4).toFixed(2);
        bulbs += `
          <g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})">
            <g class="sc-bulb-lit" style="animation-duration:${dur}s;animation-delay:${delay}s">
              <circle cx="0" cy="19" r="26" fill="url(#sl-glow-${c})"/>
            </g>
            <rect x="-3.6" y="-1" width="7.2" height="8.5" rx="1.6" fill="#1e3a2b"/>
            <rect x="-3.6" y="-1" width="2.2" height="8.5" rx="1" fill="#3f6b52"/>
            <path d="M0,7 C6,7 7.6,12.5 6.8,18.5 C6,24.5 2.4,29 0,31.5 C-2.4,29 -6,24.5 -6.8,18.5 C-7.6,12.5 -6,7 0,7 Z" fill="url(#sl-glass-${c})"/>
            <g class="sc-bulb-lit" style="animation-duration:${dur}s;animation-delay:${delay}s">
              <ellipse cx="0" cy="17" rx="3.2" ry="6" fill="#ffffff" opacity="0.55"/>
            </g>
            <ellipse cx="-2.6" cy="13.5" rx="1.3" ry="3.6" fill="#ffffff" opacity="0.85" transform="rotate(12 -2.6 13.5)"/>
          </g>`;
      }

      // Hanging glass baubles from the anchor points, kept away from the
      // centre so they never hide behind the card.
      const ax = x1;
      if (i < n - 1 && (ax < W * 0.3 || ax > W * 0.7)) {
        const len = 46 + rand() * 70;
        const r = 11 + rand() * 4;
        const red = rand() < 0.6;
        const base = red ? '#d9262c' : '#f4f6fb';
        const stripe = red ? '#ffffff' : '#d9262c';
        const gid = `sl-orn-${i}`;
        ornaments += `
          <g class="sc-swing" style="transform-origin:${f(ax)}px 0px;animation-delay:${(-rand() * 5).toFixed(2)}s">
            <line x1="${f(ax)}" y1="0" x2="${f(ax)}" y2="${f(len)}" stroke="#e8eefb" stroke-width="1.2" opacity="0.7"/>
            <radialGradient id="${gid}" cx="0.36" cy="0.32" r="0.8">
              <stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/>
              <stop offset="0.25" stop-color="${base}"/>
              <stop offset="1" stop-color="${red ? '#7d0f15' : '#9aa7c2'}"/>
            </radialGradient>
            <clipPath id="${gid}-c"><circle cx="${f(ax)}" cy="${f(len + 6 + r)}" r="${f(r)}"/></clipPath>
            <rect x="${f(ax - 4)}" y="${f(len)}" width="8" height="7" rx="1.5" fill="#c9a24c"/>
            <rect x="${f(ax - 4)}" y="${f(len)}" width="3" height="7" rx="1" fill="#f3d98c"/>
            <circle cx="${f(ax)}" cy="${f(len + 6 + r)}" r="${f(r)}" fill="url(#${gid})"/>
            <g clip-path="url(#${gid}-c)" opacity="0.9">
              <rect x="${f(ax - r)}" y="${f(len + 6 + r * 0.55)}" width="${f(r * 2)}" height="${f(r * 0.28)}" fill="${stripe}"/>
              <rect x="${f(ax - r)}" y="${f(len + 6 + r * 1.2)}" width="${f(r * 2)}" height="${f(r * 0.28)}" fill="${stripe}"/>
              <circle cx="${f(ax)}" cy="${f(len + 6 + r)}" r="${f(r)}" fill="url(#${gid})" opacity="0.35"/>
            </g>
            <ellipse cx="${f(ax - r * 0.38)}" cy="${f(len + 6 + r * 0.6)}" rx="${f(r * 0.22)}" ry="${f(r * 0.35)}" fill="#ffffff" opacity="0.75" transform="rotate(25 ${f(ax - r * 0.38)} ${f(len + 6 + r * 0.6)})"/>
          </g>`;
      }
    }

    svg.innerHTML = `<defs>${bulbDefs('sl')}</defs>${ornaments}${wires}${bulbs}`;
  }

  // ---------------------------------------------------------------
  // Christmas tree with gifts underneath
  // ---------------------------------------------------------------
  function tierPath(cx, top, bottom, hw, n, rand) {
    const tips = [];
    for (let j = 0; j <= n; j++) {
      const t = j / n;
      const edge = j === 0 || j === n ? -7 : 0;
      tips.push([cx - hw + 2 * hw * t + (rand() - 0.5) * 4, bottom + Math.sin(Math.PI * t) * 9 + (rand() - 0.5) * 5 + edge]);
    }
    const h = bottom - top;
    let d = `M${cx},${top}`;
    // Left edge with a couple of small branch jags
    const L = tips[0];
    for (const fr of [0.34, 0.66]) {
      const px = cx + (L[0] - cx) * fr;
      const py = top + (L[1] - top) * fr;
      d += ` L${f(px - 7)},${f(py + 5)} L${f(px + 2)},${f(py + 3)}`;
    }
    d += ` L${f(L[0])},${f(L[1])}`;
    const notches = [];
    for (let j = 1; j <= n; j++) {
      const [ax, ay] = tips[j - 1];
      const [bx, by] = tips[j];
      const dx = bx - ax;
      const notch = 11 + rand() * 6;
      d += ` C${f(ax + dx * 0.22)},${f(ay - notch)} ${f(bx - dx * 0.3)},${f(by - notch * 1.15)} ${f(bx)},${f(by)}`;
      notches.push([(ax + bx) / 2, (ay + by) / 2 - notch * 0.8]);
    }
    const R = tips[n];
    for (const fr of [0.66, 0.34]) {
      const px = cx + (R[0] - cx) * fr;
      const py = top + (R[1] - top) * fr;
      d += ` L${f(px - 2)},${f(py + 3)} L${f(px + 7)},${f(py + 5)}`;
    }
    d += ' Z';
    return { d, tips, notches, h };
  }

  function snowClump(x, y, w, h) {
    return `<path d="M${f(x - w)},${f(y)} C${f(x - w)},${f(y - h * 1.1)} ${f(x - w * 0.35)},${f(y - h * 1.5)} ${f(x - w * 0.05)},${f(y - h)} C${f(x + w * 0.3)},${f(y - h * 1.55)} ${f(x + w)},${f(y - h * 1.05)} ${f(x + w)},${f(y)} C${f(x + w * 0.55)},${f(y + h * 0.55)} ${f(x - w * 0.5)},${f(y + h * 0.6)} ${f(x - w)},${f(y)} Z" fill="url(#st-snow)" filter="url(#st-soft)"/>`;
  }

  function bauble(x, y, r, color) {
    const ids = { red: 'st-orn-red', gold: 'st-orn-gold', blue: 'st-orn-blue', silver: 'st-orn-silver' };
    return `
      <line x1="${f(x)}" y1="${f(y - r - 5)}" x2="${f(x)}" y2="${f(y - r)}" stroke="#d8c27a" stroke-width="0.8"/>
      <rect x="${f(x - 2.2)}" y="${f(y - r - 2.6)}" width="4.4" height="3.4" rx="0.8" fill="#c9a24c"/>
      <circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${ids[color]})"/>
      <ellipse cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.4)}" rx="${f(r * 0.28)}" ry="${f(r * 0.2)}" fill="#ffffff" opacity="0.8" transform="rotate(-30 ${f(x - r * 0.35)} ${f(y - r * 0.4)})"/>`;
  }

  function gift(o) {
    // o: x, base, w, h, d, front fill, dark, light, rib, ribDark, ribLight
    const dx = o.d * 0.62;
    const dy = o.d * 0.42;
    const lidH = Math.max(7, o.h * 0.2);
    const y = o.base - o.h;
    const rw = Math.max(6, o.w * 0.15);
    const cxm = o.x + o.w / 2;
    let s = '';

    // Contact shadow on the snow
    s += `<ellipse cx="${f(o.x + o.w / 2 + dx * 0.5)}" cy="${f(o.base - 1)}" rx="${f(o.w * 0.62 + dx * 0.4)}" ry="${f(4 + dy * 0.25)}" fill="#3a4f80" opacity="0.32" filter="url(#st-blur3)"/>`;

    function box(x, base, w, h, ddx, ddy) {
      const top = base - h;
      return `
        <polygon points="${f(x + w)},${f(top)} ${f(x + w + ddx)},${f(top - ddy)} ${f(x + w + ddx)},${f(base - ddy)} ${f(x + w)},${f(base)}" fill="${o.fill}"/>
        <polygon points="${f(x + w)},${f(top)} ${f(x + w + ddx)},${f(top - ddy)} ${f(x + w + ddx)},${f(base - ddy)} ${f(x + w)},${f(base)}" fill="#0b1020" opacity="0.32"/>
        <rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}" fill="${o.fill}"/>
        <rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}" fill="url(#st-face-shade)"/>
        <polygon points="${f(x)},${f(top)} ${f(x + w)},${f(top)} ${f(x + w + ddx)},${f(top - ddy)} ${f(x + ddx)},${f(top - ddy)}" fill="${o.fill}"/>
        <polygon points="${f(x)},${f(top)} ${f(x + w)},${f(top)} ${f(x + w + ddx)},${f(top - ddy)} ${f(x + ddx)},${f(top - ddy)}" fill="#ffffff" opacity="0.2"/>`;
    }

    // Body, then a slightly larger lid on top
    s += box(o.x, o.base, o.w, o.h - lidH + 1, dx, dy);
    s += box(o.x - 2, y + lidH, o.w + 4, lidH, dx + 1, dy + 0.6);
    // Shadow the lid casts on the body
    s += `<rect x="${f(o.x)}" y="${f(y + lidH)}" width="${f(o.w)}" height="3" fill="#0b1020" opacity="0.22"/>`;

    const topY = y - dy - 0.6;
    // Ribbon: down the front, across the top both ways, down the side
    s += `<rect x="${f(cxm - rw / 2)}" y="${f(y)}" width="${f(rw)}" height="${f(o.h)}" fill="url(#${o.rib})"/>`;
    s += `<polygon points="${f(cxm - rw / 2)},${f(y)} ${f(cxm + rw / 2)},${f(y)} ${f(cxm + rw / 2 + dx + 1)},${f(topY)} ${f(cxm - rw / 2 + dx + 1)},${f(topY)}" fill="url(#${o.rib})"/>`;
    s += `<polygon points="${f(cxm - rw / 2)},${f(y)} ${f(cxm + rw / 2)},${f(y)} ${f(cxm + rw / 2 + dx + 1)},${f(topY)} ${f(cxm - rw / 2 + dx + 1)},${f(topY)}" fill="#ffffff" opacity="0.18"/>`;
    const midY = y - dy / 2 - 0.3;
    const bandH = Math.max(2.5, rw * 0.38);
    s += `<polygon points="${f(o.x - 2 + dx / 2)},${f(midY - bandH / 2)} ${f(o.x + o.w + 2 + dx / 2)},${f(midY - bandH / 2)} ${f(o.x + o.w + 2 + dx / 2)},${f(midY + bandH / 2)} ${f(o.x - 2 + dx / 2)},${f(midY + bandH / 2)}" fill="url(#${o.rib})"/>`;
    const sx = o.x + o.w + dx / 2 + 1;
    const k = dy / dx;
    const a = rw * 0.32;
    s += `<polygon points="${f(sx - a)},${f(midY + a * k)} ${f(sx + a)},${f(midY - a * k)} ${f(sx + a)},${f(o.base - dy / 2 - a * k)} ${f(sx - a)},${f(o.base - dy / 2 + a * k)}" fill="url(#${o.rib})"/>`;
    s += `<polygon points="${f(sx - a)},${f(midY + a * k)} ${f(sx + a)},${f(midY - a * k)} ${f(sx + a)},${f(o.base - dy / 2 - a * k)} ${f(sx - a)},${f(o.base - dy / 2 + a * k)}" fill="#0b1020" opacity="0.3"/>`;

    // Bow
    const bx = cxm + dx / 2;
    const by = midY;
    const sc = Math.max(0.55, o.w / 62);
    s += `
      <g transform="translate(${f(bx)},${f(by)}) scale(${f(sc * 100) / 100})">
        <path d="M-1,1 L-11,16 L-7,15 L-5,19 L2,2 Z" fill="url(#${o.rib})"/>
        <path d="M1,1 L12,15 L8,15 L7,19 L-2,2 Z" fill="url(#${o.rib})"/>
        <path d="M1,1 L12,15 L8,15 L7,19 L-2,2 Z" fill="#0b1020" opacity="0.25"/>
        <path d="M0,0 C-5,-15 -24,-18 -24,-7 C-24,2 -11,3 0,0 Z" fill="url(#${o.rib})"/>
        <path d="M0,0 C5,-15 24,-18 24,-7 C24,2 11,3 0,0 Z" fill="url(#${o.rib})"/>
        <path d="M0,0 C5,-15 24,-18 24,-7 C24,2 11,3 0,0 Z" fill="#0b1020" opacity="0.2"/>
        <path d="M-4,-2 C-8,-10 -18,-11 -18,-6 C-18,-2 -10,-1 -4,-2 Z" fill="${o.ribDark}" opacity="0.75"/>
        <path d="M4,-2 C8,-10 18,-11 18,-6 C18,-2 10,-1 4,-2 Z" fill="${o.ribDark}" opacity="0.85"/>
        <path d="M-20,-9 C-17,-13 -11,-13 -7,-9" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.55"/>
        <ellipse cx="0" cy="-1" rx="4.6" ry="4" fill="url(#${o.rib})"/>
        <ellipse cx="-1.2" cy="-2.4" rx="1.6" ry="1.1" fill="#ffffff" opacity="0.6"/>
      </g>`;
    return s;
  }

  // withGifts: draw the decorative gifts (landing page). The home page puts
  // the real wrapped gifts on the snow in HTML instead.
  function buildTree(svg, withGifts) {
    if (!svg) return;
    const rand = rng(23);
    const cx = 190;
    const tiers = [
      { top: 54, bottom: 128, hw: 46, n: 4 },
      { top: 86, bottom: 180, hw: 70, n: 5 },
      { top: 128, bottom: 238, hw: 96, n: 6 },
      { top: 176, bottom: 300, hw: 122, n: 7 },
      { top: 230, bottom: 368, hw: 150, n: 8 },
    ];
    const lightColors = ['#fff3c4', '#ffd27a', '#fff3c4', '#ffb86b', '#fff3c4'];
    const ornColors = ['red', 'gold', 'blue', 'red', 'silver', 'gold'];

    // Build tiers from the bottom up so each upper tier overlaps (and casts
    // a shadow onto) the one below it.
    let tiersSvg = '';
    for (let k = tiers.length - 1; k >= 0; k--) {
      const T = tiers[k];
      const p = tierPath(cx, T.top, T.bottom, T.hw, T.n, rand);
      let g = `<g>`;
      g += `<path d="${p.d}" fill="url(#st-needles)" filter="url(#st-tier-shadow)"/>`;
      g += `<path d="${p.d}" fill="url(#st-tier-depth)"/>`;

      // Needle texture: short tufts angled down and outward, clipped to the
      // tier so nothing pokes outside the silhouette.
      g += `<clipPath id="st-clip-${k}"><path d="${p.d}"/></clipPath><g clip-path="url(#st-clip-${k})" stroke-linecap="round">`;
      const tufts = Math.round(T.hw * 1.5);
      for (let i = 0; i < tufts; i++) {
        const t = 0.3 + rand() * 0.75;
        const y = T.top + t * p.h;
        const x = cx + (rand() * 2 - 1) * T.hw * Math.min(1, t) * 0.98;
        const side = (x - cx) / T.hw;
        let ddx = side * 1.7 + (rand() - 0.5) * 0.6;
        let ddy = 1;
        const len = 6 + rand() * 8;
        const m = Math.hypot(ddx, ddy);
        ddx = (ddx / m) * len;
        ddy = (ddy / m) * len;
        const lit = side < 0.1 && rand() < 0.65;
        g += `<path d="M${f(x)},${f(y)} l${f(ddx)},${f(ddy)}" stroke="${lit ? '#86c79a' : '#0f2b1d'}" stroke-width="${lit ? 1.1 : 1.4}" opacity="${lit ? 0.5 : 0.45}"/>`;
      }
      // Lit left edge
      const L0 = p.tips[0];
      g += `<path d="M${cx},${T.top} L${f(L0[0])},${f(L0[1])}" stroke="#9fdcb0" stroke-width="3" opacity="0.35"/>`;
      g += `</g>`;

      // Garland of warm fairy lights drooping across the tier
      const visTop = k === 0 ? T.top + 26 : tiers[k - 1].bottom;
      const yA = visTop + (T.bottom - visTop) * 0.15;
      const yB = T.bottom - 12;
      const widthAt = (y) => T.hw * Math.min(1, (y - T.top) / (T.bottom - T.top)) * 0.86;
      const xA = cx - widthAt(yA);
      const xB = cx + widthAt(yB);
      const ctrlX = cx;
      const ctrlY = Math.max(yA, yB) + 10;
      g += `<path d="M${f(xA)},${f(yA)} Q${f(ctrlX)},${f(ctrlY)} ${f(xB)},${f(yB)}" fill="none" stroke="#0e2418" stroke-width="0.9" opacity="0.6"/>`;
      const count = Math.round((xB - xA) / 15);
      for (let i = 1; i < count; i++) {
        const t = i / count;
        const x = (1 - t) * (1 - t) * xA + 2 * (1 - t) * t * ctrlX + t * t * xB;
        const y = (1 - t) * (1 - t) * yA + 2 * (1 - t) * t * ctrlY + t * t * yB;
        const c = lightColors[(i + k) % lightColors.length];
        const dur = (1.8 + rand() * 2.4).toFixed(2);
        const delay = (-rand() * 4).toFixed(2);
        g += `<g class="sc-twinkle" style="animation-duration:${dur}s;animation-delay:${delay}s">
                <circle cx="${f(x)}" cy="${f(y)}" r="11" fill="url(#st-light-glow)"/>
                <circle cx="${f(x)}" cy="${f(y)}" r="2.8" fill="${c}"/>
                <circle cx="${f(x - 0.7)}" cy="${f(y - 0.7)}" r="1.1" fill="#ffffff"/>
              </g>`;
      }

      // Baubles hanging in the notches between branch tips
      p.notches.forEach(([nx, ny], idx) => {
        if (rand() < 0.42) return;
        const r = 5.5 + rand() * 3.5 + k * 0.4;
        g += bauble(nx + (rand() - 0.5) * 6, ny + r + 6, r, ornColors[(idx + k) % ornColors.length]);
      });

      // Snow settled along the moonlit left edge of the tier
      const ax = cx + (L0[0] - cx) * 0.4;
      const ay = T.top + (L0[1] - T.top) * 0.4;
      const mx = (ax + L0[0]) / 2;
      const my = (ay + L0[1]) / 2;
      g += `<path d="M${f(ax)},${f(ay)} Q${f(mx - 3)},${f(my - 1)} ${f(L0[0] + 1)},${f(L0[1] - 1)} Q${f(mx + 7)},${f(my + 1)} ${f(ax)},${f(ay)} Z" fill="url(#st-snow)"/>`;

      // Snow resting on the branch tips, hugging them rather than floating
      const spacing = (2 * T.hw) / T.n;
      for (let j = 1; j < p.tips.length; j++) {
        if (rand() < 0.2) continue;
        const [tx, ty] = p.tips[j];
        if (j === p.tips.length - 1) {
          g += snowClump(tx - spacing * 0.15, ty - 4, spacing * 0.2, 3.5);
          continue;
        }
        const lean = (cx - tx) * 0.05;
        g += snowClump(tx + lean, ty - 4, spacing * (0.2 + rand() * 0.1), 3.5 + rand() * 2);
      }
      g += `</g>`;
      tiersSvg += g; // bottom tier first, so upper tiers are painted on top
    }

    const gifts = [
      { x: 198, base: 434, w: 50, h: 64, d: 20, fill: 'url(#st-dots-red)', rib: 'st-rib-red', ribDark: '#7d1218' },
      { x: 96, base: 444, w: 68, h: 50, d: 24, fill: '#c62a33', rib: 'st-rib-gold', ribDark: '#8a5a12' },
      { x: 262, base: 446, w: 58, h: 40, d: 20, fill: '#2f62a8', rib: 'st-rib-silver', ribDark: '#7d8aa6' },
      { x: 44, base: 452, w: 48, h: 34, d: 18, fill: 'url(#st-dots-green)', rib: 'st-rib-red', ribDark: '#7d1218' },
      { x: 166, base: 458, w: 40, h: 28, d: 16, fill: '#d9a238', rib: 'st-rib-green', ribDark: '#0f3d26' },
    ];

    svg.innerHTML = `
      <defs>
        <linearGradient id="st-needles" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stop-color="#4f9467"/>
          <stop offset="0.38" stop-color="#2f6e4c"/>
          <stop offset="0.75" stop-color="#1f5238"/>
          <stop offset="1" stop-color="#153a28"/>
        </linearGradient>
        <linearGradient id="st-tier-depth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#06140d" stop-opacity="0.55"/>
          <stop offset="0.45" stop-color="#06140d" stop-opacity="0.05"/>
          <stop offset="1" stop-color="#06140d" stop-opacity="0"/>
        </linearGradient>
        <filter id="st-tier-shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="2" dy="5" stdDeviation="3.5" flood-color="#04100a" flood-opacity="0.45"/>
        </filter>
        <linearGradient id="st-snow" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stop-color="#ffffff"/>
          <stop offset="0.6" stop-color="#eef3fb"/>
          <stop offset="1" stop-color="#b8c8e3"/>
        </linearGradient>
        <filter id="st-soft" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0.5" dy="1.5" stdDeviation="1" flood-color="#0b2a1a" flood-opacity="0.35"/>
        </filter>
        <filter id="st-blur3" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="st-blur6" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
        <radialGradient id="st-light-glow">
          <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.85"/>
          <stop offset="0.4" stop-color="#ffc861" stop-opacity="0.3"/>
          <stop offset="1" stop-color="#ffc861" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="st-orn-red" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#ff9c94"/><stop offset="0.35" stop-color="#d8262d"/><stop offset="1" stop-color="#6e0a10"/>
        </radialGradient>
        <radialGradient id="st-orn-gold" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#fff2b8"/><stop offset="0.35" stop-color="#e3b043"/><stop offset="1" stop-color="#7a5310"/>
        </radialGradient>
        <radialGradient id="st-orn-blue" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#cfe6ff"/><stop offset="0.35" stop-color="#3d86e0"/><stop offset="1" stop-color="#123b7a"/>
        </radialGradient>
        <radialGradient id="st-orn-silver" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#d4dcea"/><stop offset="1" stop-color="#6f7c96"/>
        </radialGradient>
        <linearGradient id="st-trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#7a5233"/><stop offset="0.5" stop-color="#5b3a22"/><stop offset="1" stop-color="#3a2414"/>
        </linearGradient>
        <radialGradient id="st-star" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stop-color="#fffbe0"/><stop offset="0.45" stop-color="#ffd55c"/><stop offset="1" stop-color="#d18c12"/>
        </radialGradient>
        <radialGradient id="st-star-halo">
          <stop offset="0" stop-color="#fff2b0" stop-opacity="0.75"/>
          <stop offset="0.3" stop-color="#ffd166" stop-opacity="0.3"/>
          <stop offset="1" stop-color="#ffd166" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="st-mound" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffffff"/><stop offset="0.7" stop-color="#e8eff9"/><stop offset="1" stop-color="#c9d7ee"/>
        </linearGradient>
        <linearGradient id="st-face-shade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/>
          <stop offset="0.5" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="1" stop-color="#0b1020" stop-opacity="0.22"/>
        </linearGradient>
        <linearGradient id="st-rib-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff0b3"/><stop offset="0.45" stop-color="#e6b445"/><stop offset="1" stop-color="#a8761b"/>
        </linearGradient>
        <linearGradient id="st-rib-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ff7a7a"/><stop offset="0.45" stop-color="#d4232c"/><stop offset="1" stop-color="#8f1219"/>
        </linearGradient>
        <linearGradient id="st-rib-silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#d9e0ec"/><stop offset="1" stop-color="#9aa6be"/>
        </linearGradient>
        <linearGradient id="st-rib-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#6fd19a"/><stop offset="0.45" stop-color="#1f7a4a"/><stop offset="1" stop-color="#0f4a2b"/>
        </linearGradient>
        <pattern id="st-dots-red" width="11" height="11" patternUnits="userSpaceOnUse">
          <rect width="11" height="11" fill="#f5efe3"/>
          <circle cx="3" cy="3" r="1.6" fill="#d4232c"/>
          <circle cx="8.5" cy="8.5" r="1.6" fill="#d4232c"/>
        </pattern>
        <pattern id="st-dots-green" width="9" height="9" patternUnits="userSpaceOnUse">
          <rect width="9" height="9" fill="#2c7a50"/>
          <circle cx="2.5" cy="2.5" r="1.1" fill="#e9f6ee"/>
          <circle cx="7" cy="7" r="1.1" fill="#e9f6ee"/>
        </pattern>
      </defs>

      <!-- glow the tree throws onto the snow -->
      <ellipse cx="${cx}" cy="420" rx="170" ry="34" fill="#ffd98a" opacity="0.16" filter="url(#st-blur6)"/>
      <ellipse cx="${cx + 14}" cy="410" rx="150" ry="16" fill="#2b3f6e" opacity="0.35" filter="url(#st-blur6)"/>

      <rect x="${cx - 13}" y="352" width="26" height="62" rx="3" fill="url(#st-trunk)"/>

      ${tiersSvg}

      <!-- star -->
      <circle cx="${cx}" cy="40" r="46" fill="url(#st-star-halo)" class="sc-star-halo"/>
      <g transform="translate(${cx},40)">
        <path d="M0,-24 L6.4,-8 L23,-7.6 L10,3.4 L14.6,20 L0,10.6 L-14.6,20 L-10,3.4 L-23,-7.6 L-6.4,-8 Z" fill="url(#st-star)" stroke="#b9780f" stroke-width="0.8" stroke-linejoin="round"/>
        <path d="M0,-24 L0,10.6 L14.6,20 L10,3.4 L23,-7.6 L6.4,-8 Z" fill="#a8680a" opacity="0.18"/>
        <circle cx="-3" cy="-6" r="3" fill="#ffffff" opacity="0.7"/>
      </g>

      <!-- snow mound around the trunk -->
      <path d="M10,430 C40,404 120,396 190,398 C260,396 340,404 370,430 C372,446 330,462 190,462 C50,462 8,446 10,430 Z" fill="url(#st-mound)"/>
      <path d="M40,414 C90,402 150,398 190,399 C240,398 300,402 344,414" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.9"/>

      ${withGifts ? gifts.map(gift).join('') : ''}
    `;
  }

  // ---------------------------------------------------------------
  // Snowman: three packed-snow spheres, coal, carrot, stick arms,
  // knitted scarf and a top hat with a holly sprig
  // ---------------------------------------------------------------
  function buildSnowman() {
    const svg = document.getElementById('scene-snowman');
    if (!svg) return;

    svg.innerHTML = `
      <defs>
        <radialGradient id="ss-ball" cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stop-color="#ffffff"/>
          <stop offset="0.4" stop-color="#f3f6fb"/>
          <stop offset="0.78" stop-color="#cfdbee"/>
          <stop offset="1" stop-color="#9fb2d4"/>
        </radialGradient>
        <radialGradient id="ss-bounce" cx="0.7" cy="1" r="0.6">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/>
          <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="ss-contact">
          <stop offset="0" stop-color="#5a6f9e" stop-opacity="0.55"/>
          <stop offset="1" stop-color="#5a6f9e" stop-opacity="0"/>
        </radialGradient>
        <filter id="ss-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/>
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.52  0 0 0 0 0.7  0 0 0 0.55 -0.18" result="tint"/>
          <feComposite in="tint" in2="SourceGraphic" operator="in" result="grain"/>
          <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge>
        </filter>
        <filter id="ss-blur" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="4"/></filter>
        <filter id="ss-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>
        <radialGradient id="ss-coal" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#5b5f6b"/><stop offset="0.5" stop-color="#25272e"/><stop offset="1" stop-color="#0c0d10"/>
        </radialGradient>
        <linearGradient id="ss-carrot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffb066"/><stop offset="0.5" stop-color="#f07a1f"/><stop offset="1" stop-color="#b9500f"/>
        </linearGradient>
        <linearGradient id="ss-hat" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#3f4352"/><stop offset="0.3" stop-color="#20222b"/><stop offset="0.75" stop-color="#0e0f14"/><stop offset="1" stop-color="#262833"/>
        </linearGradient>
        <linearGradient id="ss-brim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#34374a"/><stop offset="1" stop-color="#0d0e12"/>
        </linearGradient>
        <linearGradient id="ss-scarf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ef4b4f"/><stop offset="0.5" stop-color="#c8202a"/><stop offset="1" stop-color="#86121a"/>
        </linearGradient>
        <pattern id="ss-knit" width="5" height="6" patternUnits="userSpaceOnUse">
          <path d="M0,0 L2.5,3 L5,0 M0,3 L2.5,6 L5,3" fill="none" stroke="#7a0f16" stroke-width="0.7" opacity="0.55"/>
        </pattern>
        <linearGradient id="ss-mound" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfdbee"/>
        </linearGradient>
        <clipPath id="ss-clip-bottom"><ellipse cx="120" cy="258" rx="62" ry="58"/></clipPath>
        <clipPath id="ss-clip-mid"><ellipse cx="120" cy="172" rx="46" ry="43"/></clipPath>
        <clipPath id="ss-clip-head"><circle cx="120" cy="106" r="33"/></clipPath>
      </defs>

      <!-- shadow on the snow -->
      <ellipse cx="138" cy="314" rx="88" ry="12" fill="#3a4f80" opacity="0.38" filter="url(#ss-blur)"/>

      <!-- left arm (behind body) -->
      <g stroke="#4a3220" stroke-linecap="round" fill="none">
        <path d="M84,168 C66,154 50,140 26,118" stroke-width="5"/>
        <path d="M46,136 C40,126 38,118 40,108" stroke-width="3"/>
        <path d="M34,126 C26,126 18,122 12,116" stroke-width="2.4"/>
        <path d="M26,118 C22,110 22,104 24,98" stroke-width="2"/>
      </g>
      <path d="M84,168 C66,154 50,140 26,118" stroke="#8a6440" stroke-width="1.5" fill="none" stroke-linecap="round" transform="translate(-0.8,-1.6)" opacity="0.8"/>

      <!-- right arm, raised in a wave -->
      <g stroke="#4a3220" stroke-linecap="round" fill="none">
        <path d="M156,164 C174,148 190,128 200,98" stroke-width="5"/>
        <path d="M190,124 C200,122 210,116 216,108" stroke-width="3"/>
        <path d="M200,98 C198,90 200,82 204,76" stroke-width="2.2"/>
        <path d="M200,98 C206,92 212,90 218,90" stroke-width="2"/>
      </g>
      <path d="M156,164 C174,148 190,128 200,98" stroke="#8a6440" stroke-width="1.5" fill="none" stroke-linecap="round" transform="translate(-1.6,-0.6)" opacity="0.8"/>

      <g filter="url(#ss-grain)">
        <!-- bottom ball -->
        <ellipse cx="120" cy="258" rx="62" ry="58" fill="url(#ss-ball)"/>
        <ellipse cx="120" cy="258" rx="62" ry="58" fill="url(#ss-bounce)"/>
        <g clip-path="url(#ss-clip-bottom)">
          <ellipse cx="122" cy="206" rx="46" ry="14" fill="url(#ss-contact)"/>
        </g>
        <!-- middle ball -->
        <ellipse cx="120" cy="172" rx="46" ry="43" fill="url(#ss-ball)"/>
        <ellipse cx="120" cy="172" rx="46" ry="43" fill="url(#ss-bounce)"/>
        <g clip-path="url(#ss-clip-mid)">
          <ellipse cx="122" cy="132" rx="34" ry="11" fill="url(#ss-contact)"/>
        </g>
        <!-- head -->
        <circle cx="120" cy="106" r="33" fill="url(#ss-ball)"/>
        <g clip-path="url(#ss-clip-head)">
          <ellipse cx="124" cy="82" rx="30" ry="9" fill="url(#ss-contact)"/>
        </g>
      </g>

      <!-- coal buttons -->
      <path d="M116,158 C116,154 124,153 125,157 C126,161 121,163 118,162 C116,161 116,160 116,158 Z" fill="url(#ss-coal)"/>
      <path d="M117,177 C117,173 125,172 126,176 C127,180 122,182 119,181 C117,180 117,179 117,177 Z" fill="url(#ss-coal)"/>
      <path d="M116,196 C116,192 124,191 125,195 C126,199 121,201 118,200 C116,199 116,198 116,196 Z" fill="url(#ss-coal)"/>

      <!-- scarf: wrap around the neck -->
      <path d="M86,132 C100,144 140,146 156,130 L159,142 C146,160 98,160 83,144 Z" fill="url(#ss-scarf)"/>
      <path d="M86,132 C100,144 140,146 156,130 L159,142 C146,160 98,160 83,144 Z" fill="url(#ss-knit)"/>
      <path d="M86,133 C100,145 140,147 156,131" fill="none" stroke="#ff8a8a" stroke-width="1.2" opacity="0.6"/>
      <!-- scarf: hanging tail with stripes and fringe -->
      <path d="M134,146 L152,144 C155,166 158,184 162,204 L142,207 C140,186 137,166 134,146 Z" fill="url(#ss-scarf)"/>
      <path d="M134,146 L152,144 C155,166 158,184 162,204 L142,207 C140,186 137,166 134,146 Z" fill="url(#ss-knit)"/>
      <path d="M137.5,168 L155,166 L156.2,173 L138.6,175 Z" fill="#f5efe3"/>
      <path d="M139.5,184 L157.5,182 L158.6,189 L140.6,191 Z" fill="#f5efe3"/>
      <path d="M134,146 L152,144 C155,166 158,184 162,204 L142,207 C140,186 137,166 134,146 Z" fill="#0b1020" opacity="0.12"/>
      <g stroke="#b81d27" stroke-width="2" stroke-linecap="round">
        <line x1="144" y1="207" x2="143.5" y2="214"/><line x1="148" y1="206.5" x2="148" y2="214"/>
        <line x1="152" y1="206" x2="152.5" y2="213.5"/><line x1="156" y1="205.5" x2="157" y2="213"/>
        <line x1="160" y1="205" x2="161.5" y2="212"/>
      </g>
      <ellipse cx="143" cy="148" rx="10" ry="7" fill="url(#ss-scarf)"/>
      <path d="M136,147 C140,151 147,151 151,147" fill="none" stroke="#7a0f16" stroke-width="1" opacity="0.6"/>

      <!-- face -->
      <ellipse cx="136" cy="122" rx="14" ry="3.5" fill="#6a7ea8" opacity="0.35" filter="url(#ss-soft)"/>
      <path d="M105,96 C105,91 113,90 114,95 C115,100 110,102 107,101 C105,100 105,98 105,96 Z" fill="url(#ss-coal)"/>
      <path d="M127,95 C127,90 135,90 136,94 C137,99 132,101 129,100 C127,99 127,97 127,95 Z" fill="url(#ss-coal)"/>
      <circle cx="108" cy="94" r="1.1" fill="#ffffff" opacity="0.8"/>
      <circle cx="130" cy="93" r="1.1" fill="#ffffff" opacity="0.8"/>
      <g fill="url(#ss-coal)">
        <circle cx="103" cy="118" r="2.4"/><circle cx="108" cy="123.5" r="2.6"/><circle cx="114.5" cy="126.5" r="2.5"/>
        <circle cx="121.5" cy="127" r="2.6"/><circle cx="128.5" cy="125" r="2.4"/><circle cx="134" cy="121" r="2.3"/>
      </g>
      <path d="M118,103 C132,104 150,110 168,118 C150,119 132,117 118,114 C115,111 115,106 118,103 Z" fill="url(#ss-carrot)"/>
      <g fill="none" stroke="#a9480d" stroke-width="1" stroke-linecap="round" opacity="0.7">
        <path d="M128,105 C126,108 126,112 128,115"/><path d="M139,107.5 C137.5,110 137.5,113 139,116"/><path d="M150,111 C149,112.5 149,114.5 150,116.5"/>
      </g>
      <path d="M120,105 C134,106 150,111 164,117" fill="none" stroke="#ffd2a3" stroke-width="1.3" opacity="0.7" stroke-linecap="round"/>

      <!-- top hat, tipped to one side -->
      <g transform="rotate(-9 120 76)">
        <ellipse cx="120" cy="78" rx="40" ry="9" fill="url(#ss-brim)"/>
        <ellipse cx="120" cy="76.5" rx="38" ry="7" fill="none" stroke="#4a4e62" stroke-width="1" opacity="0.7"/>
        <path d="M97,30 L98,77 A22,5 0 0 0 142,77 L143,30 Z" fill="url(#ss-hat)"/>
        <path d="M97.6,64 L142.4,64 L142.2,75.5 A22,5 0 0 1 97.8,75.5 Z" fill="#b3202a"/>
        <path d="M97.6,64 L142.4,64 L142.3,67 L97.7,67 Z" fill="#e0454b" opacity="0.7"/>
        <ellipse cx="120" cy="30" rx="23" ry="5" fill="#2d303c"/>
        <path d="M102,29 C108,24 130,23 138,28 C134,31 108,32 102,29 Z" fill="#ffffff" opacity="0.92"/>
        <!-- holly -->
        <path d="M128,68 C132,62 140,60 146,62 C143,64 144,67 141,68 C140,71 136,70 134,71 C132,70 130,70 128,68 Z" fill="#2f7a46"/>
        <path d="M128,68 C126,61 119,58 113,59 C116,61 115,64 118,65 C118,68 122,68 123,70 C125,69 127,70 128,68 Z" fill="#23633a"/>
        <circle cx="127" cy="67" r="2.6" fill="#e0232c"/><circle cx="131" cy="69" r="2.4" fill="#c81a22"/><circle cx="126.5" cy="71" r="2.2" fill="#b0141c"/>
        <circle cx="126.3" cy="66.2" r="0.8" fill="#ffffff" opacity="0.8"/>
      </g>

      <!-- snow banked around the base -->
      <path d="M22,330 C40,316 62,306 84,304 C96,298 112,298 122,300 C138,297 156,300 168,306 C190,310 212,320 226,330 C200,336 60,336 22,330 Z" fill="url(#ss-mound)"/>
      <path d="M62,308 C80,302 104,298 122,300 C144,297 164,301 182,309" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.95"/>
    `;
  }

  buildBackground();
  buildTree(document.getElementById('scene-tree'), true);
  buildTree(document.getElementById('home-tree'), false);
  buildSnowman();
  buildLights();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildLights, 150);
  });
})();
