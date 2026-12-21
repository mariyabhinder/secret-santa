// ===== Gift-wrap customizer: pattern/bow/note pickers + wrap animation =====
(function () {
  const PATTERNS = [
    { id: 'bows', label: 'Bows' },
    { id: 'stars', label: 'Stars' },
    { id: 'hearts', label: 'Hearts' },
    { id: 'dots', label: 'Dots' },
    { id: 'snow', label: 'Snow' },
    { id: 'stripes', label: 'Stripes' },
    { id: 'gingham', label: 'Gingham' },
    { id: 'confetti', label: 'Confetti' },
    { id: 'plain', label: 'Plain' },
  ];

  const PAPER_COLORS = [
    '#c94a3a', '#7b2142', '#1f6b3a', '#9fd9c5', '#b98a52', '#f3e3c9',
    '#f3c2d1', '#c9b6e6', '#aecbef', '#1d2b53', '#d9a92e', '#1c1c1c',
  ];

  const PRINT_COLORS = [
    '#f6efe1', '#f3c2d1', '#c94a3a', '#d9a92e', '#1f6b3a', '#1d2b53', '#6b4423', '#1c1c1c',
  ];

  const TWINE_COLORS = ['#b5312f', '#3f6b3a', '#2d4a8a', '#c9789c', '#1c1c1c'];

  const BOW_STYLES = [
    { id: 'satin', label: 'Satin' },
    { id: 'gingham', label: 'Gingham' },
    { id: 'linen', label: 'Linen' },
    { id: 'bakers-twine', label: "Baker's Twine" },
    { id: 'jute', label: 'Jute' },
  ];

  function hexToRgba(hex, alpha) {
    const h = hex.replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function svgUrl(inner, size) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'>${inner}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  // ===== Christmas papers: illustrated, fixed-colour wrapping paper =====
  // Each is one seamless SVG tile (drawn on a 160 grid, shown at `size` px).

  function starPoints(cx, cy, R, r) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? R : r;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
    }
    return pts.join(' ');
  }

  function scallops(x1, x2, y, n, dip) {
    const w = (x2 - x1) / n;
    let d = '';
    for (let i = 0; i < n; i++) {
      d += ` Q${(x1 + w * i + w / 2).toFixed(1)},${y + dip} ${(x1 + w * (i + 1)).toFixed(1)},${y}`;
    }
    return d;
  }

  // 4-point twinkle
  function sparkle(x, y, s, c) {
    return `<path d='M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s} Z' fill='${c}'/>`;
  }

  function snowflake(x, y, s, c, w) {
    let g = `<g stroke='${c}' stroke-width='${w}' stroke-linecap='round' fill='none'>`;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const ex = x + s * Math.cos(a), ey = y + s * Math.sin(a);
      const mx = x + s * 0.55 * Math.cos(a), my = y + s * 0.55 * Math.sin(a);
      const b1 = a + 0.6, b2 = a - 0.6, bl = s * 0.3;
      g += `<line x1='${x}' y1='${y}' x2='${ex.toFixed(1)}' y2='${ey.toFixed(1)}'/>`;
      g += `<line x1='${mx.toFixed(1)}' y1='${my.toFixed(1)}' x2='${(mx + bl * Math.cos(b1)).toFixed(1)}' y2='${(my + bl * Math.sin(b1)).toFixed(1)}'/>`;
      g += `<line x1='${mx.toFixed(1)}' y1='${my.toFixed(1)}' x2='${(mx + bl * Math.cos(b2)).toFixed(1)}' y2='${(my + bl * Math.sin(b2)).toFixed(1)}'/>`;
    }
    return g + '</g>';
  }

  function heartPath(x, y, s) {
    return `M${x},${y + s * 0.9} C${x - s * 1.2},${y + s * 0.1} ${x - s * 0.8},${y - s * 0.8} ${x},${y - s * 0.25} C${x + s * 0.8},${y - s * 0.8} ${x + s * 1.2},${y + s * 0.1} ${x},${y + s * 0.9} Z`;
  }

  // Red-and-white striped hook; flip mirrors it.
  function candyCane(x, y, h, flip, rot) {
    const dir = flip ? -1 : 1;
    const d = `M${x},${y + h} L${x},${y + 8} A${7},${7} 0 0 ${flip ? 0 : 1} ${x + 14 * dir},${y + 8} L${x + 14 * dir},${y + 13}`;
    return `<g transform='rotate(${rot} ${x} ${y + h / 2})' fill='none' stroke-linecap='round'>` +
      `<path d='${d}' stroke='#b8262c' stroke-width='7.5'/>` +
      `<path d='${d}' stroke='#fffaf3' stroke-width='5'/>` +
      `<path d='${d}' stroke='#d0313a' stroke-width='5' stroke-dasharray='3.5 3.5'/></g>`;
  }

  function hollySprig(x, y, s) {
    const leaf = (rot) => `<path transform='rotate(${rot} ${x} ${y})' d='M${x},${y} C${x + 4 * s},${y - 6 * s} ${x + 12 * s},${y - 7 * s} ${x + 18 * s},${y - 3 * s} C${x + 15 * s},${y - 1 * s} ${x + 15 * s},${y + 2 * s} ${x + 17 * s},${y + 4 * s} C${x + 11 * s},${y + 4 * s} ${x + 6 * s},${y + 3 * s} ${x},${y} Z' fill='#2f6b3a'/>`;
    return leaf(-15) + leaf(195) +
      `<circle cx='${x - 3 * s}' cy='${y + 4 * s}' r='${3.4 * s}' fill='#c8262c'/>` +
      `<circle cx='${x + 3.5 * s}' cy='${y + 4.5 * s}' r='${3.4 * s}' fill='#c8262c'/>` +
      `<circle cx='${x}' cy='${y - 1 * s}' r='${3.4 * s}' fill='#d8343a'/>`;
  }

  function pineSprig(x, y, c, berry) {
    let g = `<g stroke='${c}' stroke-width='2' stroke-linecap='round' fill='none'><path d='M${x},${y} L${x + 30},${y - 26}'/>`;
    for (let i = 1; i <= 5; i++) {
      const px = x + i * 5, py = y - i * 4.3;
      g += `<path d='M${px},${py} l-2,-8'/><path d='M${px},${py} l8,1'/>`;
    }
    g += '</g>';
    return g + `<circle cx='${x + 8}' cy='${y - 1}' r='2.6' fill='${berry}'/><circle cx='${x + 13}' cy='${y + 2}' r='2.6' fill='${berry}'/>`;
  }

  function snowmanArt(x, y) {
    return `<g>` +
      `<line x1='${x - 13}' y1='${y + 22}' x2='${x - 22}' y2='${y + 16}' stroke='#8a6a4a' stroke-width='1.4' stroke-linecap='round'/>` +
      `<line x1='${x + 13}' y1='${y + 22}' x2='${x + 22}' y2='${y + 16}' stroke='#8a6a4a' stroke-width='1.4' stroke-linecap='round'/>` +
      `<circle cx='${x}' cy='${y + 26}' r='15' fill='#f7f3ea' stroke='#e2dccf' stroke-width='1'/>` +
      `<circle cx='${x}' cy='${y + 4}' r='11' fill='#f7f3ea' stroke='#e2dccf' stroke-width='1'/>` +
      `<path d='M${x - 11},${y - 1} Q${x - 10},${y - 18} ${x},${y - 18} Q${x + 10},${y - 18} ${x + 11},${y - 1} Z' fill='#b42f3a'/>` +
      `<path d='M${x - 10.5},${y - 6} L${x + 10.5},${y - 6}' stroke='#f3d6d8' stroke-width='2'/>` +
      `<path d='M${x - 9.5},${y - 11} L${x + 9.5},${y - 11}' stroke='#f3d6d8' stroke-width='2'/>` +
      `<rect x='${x - 12}' y='${y - 3}' width='24' height='4' rx='2' fill='#d04b55'/>` +
      `<circle cx='${x - 4}' cy='${y + 4}' r='1.1' fill='#333'/><circle cx='${x + 4}' cy='${y + 4}' r='1.1' fill='#333'/>` +
      `<path d='M${x},${y + 6} L${x + 9},${y + 8} L${x},${y + 9} Z' fill='#ee7d2b'/>` +
      `<path d='M${x - 11},${y + 13} Q${x},${y + 18} ${x + 11},${y + 13} L${x + 11},${y + 17} Q${x},${y + 22} ${x - 11},${y + 17} Z' fill='#b42f3a'/>` +
      `<path d='M${x + 5},${y + 18} L${x + 9},${y + 31} L${x + 3},${y + 31} L${x + 1},${y + 19} Z' fill='#b42f3a'/>` +
      `<path d='M${x + 4},${y + 24} L${x + 8.6},${y + 24} M${x + 4.4},${y + 28} L${x + 9},${y + 28}' stroke='#f3d6d8' stroke-width='1.3'/>` +
      `<circle cx='${x}' cy='${y + 24}' r='0.9' fill='#555'/><circle cx='${x}' cy='${y + 29}' r='0.9' fill='#555'/>` +
      `</g>`;
  }

  function flatTree(x, y, s, green, star) {
    const t = (top, half, bottom) => `<path d='M${x},${y + top * s} L${x - half * s},${y + bottom * s} L${x + half * s},${y + bottom * s} Z' fill='${green}'/>`;
    return `<rect x='${x - 2.5 * s}' y='${y + 36 * s}' width='${5 * s}' height='${7 * s}' fill='#6b4a2e'/>` +
      t(16, 15, 37) + t(7, 12, 27) + t(0, 8, 16) +
      (star ? `<polygon points='${starPoints(x, y - 1 * s, 4.5 * s, 2 * s)}' fill='${star}'/>` : '');
  }

  function scriptText(x, y, rot, c) {
    return `<g transform='rotate(${rot} ${x} ${y})' fill='${c}' font-family='Segoe Script, Brush Script MT, Snell Roundhand, cursive' font-style='italic'>` +
      `<text x='${x}' y='${y}' font-size='14'>Merry</text><text x='${x + 4}' y='${y + 15}' font-size='14'>Christmas</text></g>`;
  }

  function doodleTree(x, y, c, bg) {
    const dots = (pts) => pts.map(([a, b]) => `<circle cx='${x + a}' cy='${y + b}' r='2' fill='${c}'/>`).join('');
    return `<g stroke='${c}' stroke-width='1.8' stroke-linejoin='round' stroke-linecap='round' fill='${bg}'>` +
      `<rect x='${x - 4}' y='${y + 78}' width='8' height='14' rx='1'/>` +
      `<path d='M${x},${y + 44} L${x - 27},${y + 78}${scallops(x - 27, x + 27, y + 78, 6, 5)} Z'/>` +
      `<path d='M${x},${y + 24} L${x - 21},${y + 54}${scallops(x - 21, x + 21, y + 54, 4, 5)} Z'/>` +
      `<path d='M${x},${y + 8} L${x - 15},${y + 32}${scallops(x - 15, x + 15, y + 32, 3, 5)} Z'/>` +
      `<polygon points='${starPoints(x, y + 3, 6.5, 2.8)}'/>` +
      `<path d='M${x - 11},${y + 25} Q${x},${y + 30} ${x + 11},${y + 25}' fill='none' stroke-width='1.2'/>` +
      `<path d='M${x - 17},${y + 45} Q${x},${y + 51} ${x + 17},${y + 45}' fill='none' stroke-width='1.2'/>` +
      `<path d='M${x - 22},${y + 68} Q${x},${y + 74} ${x + 22},${y + 68}' fill='none' stroke-width='1.2'/>` +
      `</g>` +
      dots([[-8, 27.5], [0, 28.8], [8, 27.5], [-12, 47.5], [-4, 49], [4, 49], [12, 47.5], [-16, 70.5], [-8, 72], [0, 72.6], [8, 72], [16, 70.5]]);
  }

  function doodleGift(x, y, c, bg) {
    return `<g stroke='${c}' stroke-width='1.8' stroke-linejoin='round' stroke-linecap='round' fill='${bg}'>` +
      `<rect x='${x - 15}' y='${y + 8}' width='30' height='24' rx='1.5'/>` +
      `<rect x='${x - 18}' y='${y}' width='36' height='9' rx='1.5'/>` +
      `<path d='M${x},${y} L${x},${y + 32}' fill='none'/>` +
      `<path d='M${x},${y} C${x - 6},${y - 9} ${x - 13},${y - 4} ${x},${y} C${x + 6},${y - 9} ${x + 13},${y - 4} ${x},${y} Z'/>` +
      `</g>`;
  }

  function doodleSprig(x, y, c) {
    const b = (a, d) => `<circle cx='${x + a}' cy='${y + d}' r='2.4'/>`;
    return `<g stroke='${c}' stroke-width='1.6' stroke-linecap='round' fill='none'>` +
      `<path d='M${x},${y} L${x + 26},${y - 28}'/><path d='M${x + 9},${y - 10} L${x + 2},${y - 20}'/>` +
      `<path d='M${x + 16},${y - 17} L${x + 28},${y - 14}'/><path d='M${x + 20},${y - 21} L${x + 17},${y - 32}'/>` +
      b(2, -22) + b(30, -14) + b(17, -34) + b(27, -30) + `</g>`;
  }

  function dash(x, y, a, c) {
    return `<line x1='${x}' y1='${y}' x2='${(x + 5 * Math.cos(a)).toFixed(1)}' y2='${(y + 5 * Math.sin(a)).toFixed(1)}' stroke='${c}' stroke-width='1.6' stroke-linecap='round'/>`;
  }

  const DESIGNS = {
    // Red line-art doodles on white (tree, gifts, sprigs, stars).
    doodle: {
      label: 'Doodle', paper: '#fffdf8', print: '#b8321f', size: 130,
      svg() {
        const c = '#b8321f', bg = '#fffdf8';
        return `<rect width='160' height='160' fill='${bg}'/>` +
          doodleTree(40, 4, c, bg) +
          doodleGift(120, 98, c, bg) +
          doodleSprig(100, 50, c) +
          `<polygon points='${starPoints(28, 130, 9, 4)}' fill='none' stroke='${c}' stroke-width='1.6' stroke-linejoin='round'/>` +
          `<polygon points='${starPoints(132, 150, 5, 2.2)}' fill='none' stroke='${c}' stroke-width='1.4' stroke-linejoin='round'/>` +
          snowflake(80, 120, 5, c, 1.3) + snowflake(140, 12, 4, c, 1.2) +
          `<circle cx='86' cy='88' r='2.6' fill='none' stroke='${c}' stroke-width='1.4'/>` +
          `<circle cx='10' cy='104' r='2.2' fill='none' stroke='${c}' stroke-width='1.4'/>` +
          `<circle cx='66' cy='148' r='2.2' fill='none' stroke='${c}' stroke-width='1.4'/>` +
          dash(84, 20, 1.1, c) + dash(10, 20, 0.3, c) + dash(150, 72, 2, c) + dash(98, 146, -0.5, c) +
          dash(72, 104, 0.9, c) + dash(8, 76, 1.4, c) + dash(150, 120, 0.4, c) + dash(52, 116, -0.8, c);
      },
    },

    // Cream paper with trees, red gifts, holly, sparkles (image 2).
    jolly: {
      label: 'Holly Jolly', paper: '#fbf6ee', print: '#c8302c', size: 140,
      svg() {
        const tan = '#d6b98f';
        const gift = (x, y) =>
          `<rect x='${x}' y='${y}' width='30' height='24' rx='2' fill='#c8302c'/>` +
          `<rect x='${x}' y='${y}' width='30' height='24' rx='2' fill='url(#gs)' opacity='0.25'/>` +
          `<path d='M${x + 15},${y} L${x + 15},${y + 24} M${x},${y + 9} L${x + 30},${y + 9}' stroke='${tan}' stroke-width='2'/>` +
          `<path d='M${x + 15},${y} C${x + 8},${y - 9} ${x + 2},${y - 3} ${x + 15},${y} C${x + 22},${y - 9} ${x + 28},${y - 3} ${x + 15},${y}' fill='none' stroke='${tan}' stroke-width='1.8'/>` +
          `<path d='${heartPath(x + 15, y + 15, 3.5)}' fill='#fbf6ee'/>`;
        const tree = (x, y) =>
          `<rect x='${x - 2.5}' y='${y + 36}' width='5' height='8' fill='#7a5230'/>` +
          `<path d='M${x},${y} L${x - 16},${y + 37} L${x + 16},${y + 37} Z' fill='#2f6b3a'/>` +
          `<path d='M${x},${y} L${x - 6},${y + 14} Q${x - 2},${y + 11} ${x},${y + 14} Q${x + 3},${y + 11} ${x + 6},${y + 14} Z' fill='#fbf6ee'/>` +
          `<path d='M${x - 6},${y + 22} q4,-2 8,0' stroke='#fbf6ee' stroke-width='1.6' fill='none' stroke-linecap='round'/>`;
        return `<defs><linearGradient id='gs' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#fff'/><stop offset='1' stop-color='#000'/></linearGradient></defs>` +
          `<rect width='160' height='160' fill='#fbf6ee'/>` +
          tree(30, 8) + tree(110, 92) +
          gift(92, 22) + gift(14, 104) +
          candyCane(70, 68, 30, false, 15) + candyCane(150, 40, 26, true, -10) +
          hollySprig(78, 140, 1) + hollySprig(140, 154, 0.7) +
          pineSprig(48, 64, '#2f6b3a', '#c8262c') +
          snowflake(70, 18, 7, tan, 1.3) + snowflake(140, 84, 6, tan, 1.2) +
          sparkle(52, 120, 5, tan) + sparkle(130, 6, 4, tan) + sparkle(98, 76, 4, tan) + sparkle(8, 70, 4, tan) +
          `<path d='${heartPath(60, 96, 4)}' fill='none' stroke='#c8302c' stroke-width='1.4'/>` +
          `<path d='${heartPath(146, 128, 3.5)}' fill='none' stroke='#c8302c' stroke-width='1.4'/>`;
      },
    },

    // Woven red/green tartan with stitched lines (image 3).
    tartan: {
      label: 'Tartan', paper: '#f2e9d8', print: '#b3282d', size: 120,
      svg() {
        const stitch = (x1, y1, x2, y2, c, w) => `<line x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' stroke='${c}' stroke-width='${w}' stroke-dasharray='2 2'/>`;
        return `<rect width='160' height='160' fill='#f2e9d8'/>` +
          `<rect x='0' y='12' width='160' height='34' fill='#b3282d' opacity='0.92'/>` +
          `<rect x='0' y='104' width='160' height='18' fill='#b3282d' opacity='0.92'/>` +
          `<rect x='26' y='0' width='40' height='160' fill='#3f6a4f' opacity='0.85'/>` +
          `<rect x='106' y='0' width='40' height='160' fill='#3f6a4f' opacity='0.85'/>` +
          `<rect x='40' y='0' width='12' height='160' fill='#1f3528' opacity='0.45'/>` +
          `<rect x='120' y='0' width='12' height='160' fill='#1f3528' opacity='0.45'/>` +
          stitch(0, 6, 160, 6, '#fff', 2.4) + stitch(0, 52, 160, 52, '#1d2340', 2.4) +
          stitch(0, 78, 160, 78, '#a51f24', 3.4) + stitch(0, 134, 160, 134, '#fff', 2.4) +
          stitch(10, 0, 10, 160, '#1d2340', 2.4) + stitch(46, 0, 46, 160, '#fff', 2) +
          stitch(86, 0, 86, 160, '#a51f24', 3) + stitch(126, 0, 126, 160, '#1d2340', 2) +
          `<rect width='160' height='160' fill='url(#lin)' opacity='0.14'/>` +
          `<defs><pattern id='lin' width='3' height='3' patternUnits='userSpaceOnUse'><path d='M0,0 L3,3 M3,0 L0,3' stroke='#000' stroke-width='0.5'/></pattern></defs>`;
      },
    },

    // White paper with snowmen, trees, candy canes and script (image 4).
    snowmen: {
      label: 'Snowmen', paper: '#ffffff', print: '#b42f3a', size: 150,
      svg() {
        return `<rect width='160' height='160' fill='#ffffff'/>` +
          snowmanArt(32, 22) + snowmanArt(116, 104) +
          flatTree(118, 10, 0.9, '#3f6b50', '#f2c230') + flatTree(36, 106, 0.9, '#3f6b50', '#f2c230') +
          candyCane(80, 20, 28, false, 12) + candyCane(150, 60, 24, true, -14) + candyCane(78, 118, 26, true, -8) +
          scriptText(40, 86, -12, '#2a2a2a') +
          sparkle(8, 70, 3, '#d6b98f') + sparkle(150, 150, 3, '#d6b98f');
      },
    },

    // Hand-cut green gingham with coral lines (image 5).
    check: {
      label: 'Green Check', paper: '#f8f0db', print: '#5f8b5f', size: 64,
      svg() {
        return `<rect width='160' height='160' fill='#f8f0db'/>` +
          `<path d='M2,0 L78,0 L80,40 L76,80 L79,120 L77,160 L3,160 L0,120 L3,80 L1,40 Z' fill='#6f9768' opacity='0.82'/>` +
          `<path d='M0,2 L40,0 L80,3 L120,1 L160,2 L160,78 L120,80 L80,77 L40,79 L0,78 Z' fill='#6f9768' opacity='0.82'/>` +
          `<path d='M120,0 L121,80 L119,160' stroke='#e2654f' stroke-width='6' fill='none' opacity='0.9'/>` +
          `<path d='M0,120 L80,121 L160,119' stroke='#e2654f' stroke-width='6' fill='none' opacity='0.9'/>`;
      },
    },

    // Cream paper with candy canes, hearts and sparkles.
    candy: {
      label: 'Candy Cane', paper: '#fbf3ea', print: '#d0313a', size: 110,
      svg() {
        const tan = '#d6b98f';
        return `<rect width='160' height='160' fill='#fbf3ea'/>` +
          candyCane(20, 10, 40, false, -18) + candyCane(104, 22, 40, true, 14) +
          candyCane(60, 92, 40, true, -12) + candyCane(140, 104, 40, false, 18) +
          `<path d='${heartPath(66, 40, 6)}' fill='#d0313a'/>` +
          `<path d='${heartPath(18, 120, 5)}' fill='none' stroke='#d0313a' stroke-width='1.6'/>` +
          `<path d='${heartPath(112, 148, 5)}' fill='#d0313a'/>` +
          `<path d='${heartPath(146, 70, 4.5)}' fill='none' stroke='#d0313a' stroke-width='1.6'/>` +
          sparkle(40, 74, 5, tan) + sparkle(96, 72, 4, tan) + sparkle(130, 8, 4, tan) + sparkle(20, 150, 4, tan) + sparkle(150, 150, 4, tan);
      },
    },

    // Deep red paper with cream snowflakes.
    snowfall: {
      label: 'Snowfall', paper: '#a92a2e', print: '#f6ecda', size: 120,
      svg() {
        const cr = '#f6ecda', tan = '#e3c48f';
        return `<rect width='160' height='160' fill='#a92a2e'/>` +
          snowflake(36, 36, 18, cr, 2) + snowflake(118, 112, 18, cr, 2) +
          snowflake(120, 30, 9, cr, 1.5) + snowflake(36, 120, 9, cr, 1.5) + snowflake(80, 78, 6, tan, 1.3) +
          sparkle(80, 18, 4, tan) + sparkle(152, 72, 4, tan) + sparkle(8, 80, 4, tan) + sparkle(80, 146, 4, tan) +
          `<g fill='${cr}' opacity='0.7'><circle cx='64' cy='52' r='1.6'/><circle cx='100' cy='54' r='1.6'/><circle cx='58' cy='104' r='1.6'/><circle cx='98' cy='104' r='1.6'/><circle cx='148' cy='150' r='1.6'/><circle cx='150' cy='4' r='1.6'/></g>`;
      },
    },

    // Evergreen paper with cream doodle trees, sprigs and gold dots.
    evergreen: {
      label: 'Evergreen', paper: '#24472f', print: '#f4ead6', size: 130,
      svg() {
        const cr = '#f4ead6', bg = '#24472f', gold = '#e0b54a';
        return `<rect width='160' height='160' fill='${bg}'/>` +
          doodleTree(120, 58, cr, bg) +
          doodleGift(36, 30, cr, bg) +
          doodleSprig(16, 140, cr) +
          `<polygon points='${starPoints(70, 108, 8, 3.5)}' fill='${gold}'/>` +
          `<polygon points='${starPoints(80, 16, 5, 2.2)}' fill='${gold}'/>` +
          snowflake(140, 22, 6, cr, 1.3) + snowflake(70, 72, 5, cr, 1.2) +
          `<g fill='${gold}'><circle cx='10' cy='90' r='2'/><circle cx='96' cy='46' r='2'/><circle cx='150' cy='150' r='2'/><circle cx='48' cy='150' r='2'/><circle cx='100' cy='130' r='2'/></g>` +
          dash(30, 80, 1.1, cr) + dash(60, 128, 0.3, cr) + dash(100, 6, 2, cr) + dash(12, 10, -0.5, cr);
      },
    },
  };

  // Rendered once per page; the tiles never change colour.
  const designCache = {};
  function designUrl(id) {
    if (!designCache[id]) {
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'>${DESIGNS[id].svg()}</svg>`;
      designCache[id] = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }
    return designCache[id];
  }

  function isDesign(patternId) {
    return Object.prototype.hasOwnProperty.call(DESIGNS, patternId);
  }

  function starSvg(c) {
    return svgUrl(`<path d='M28,8 L32.9,21.5 L47,21.9 L35.6,30.3 L39.8,44 L28,35.8 L16.2,44 L20.4,30.3 L9,21.9 L23.1,21.5 Z' fill='none' stroke='${c}' stroke-width='2'/>`, 56);
  }

  function heartSvg(c) {
    return svgUrl(`<path d='M28,42 C14,32 8,22 8,15 C8,8 14,4 20,6 C24,7.3 27,11 28,14 C29,11 32,7.3 36,6 C42,4 48,8 48,15 C48,22 42,32 28,42 Z' fill='${c}' opacity='0.9'/>`, 56);
  }

  function snowSvg(c) {
    return svgUrl(`<g stroke='${c}' stroke-width='2' stroke-linecap='round'><line x1='25' y1='7' x2='25' y2='43'/><line x1='7' y1='25' x2='43' y2='25'/><line x1='11' y1='11' x2='39' y2='39'/><line x1='39' y1='11' x2='11' y2='39'/></g>`, 50);
  }

  function bowSvg(c) {
    return svgUrl(`<g fill='none' stroke='${c}' stroke-width='2.2' stroke-linejoin='round' stroke-linecap='round'><path d='M36,36 L14,22 C10,30 10,42 14,50 Z'/><path d='M36,36 L58,22 C62,30 62,42 58,50 Z'/><circle cx='36' cy='36' r='4' fill='${c}' stroke='none'/><line x1='36' y1='40' x2='30' y2='56'/><line x1='36' y1='40' x2='42' y2='56'/></g>`, 72);
  }

  function confettiSvg(c) {
    return svgUrl(`<g fill='${c}'><circle cx='10' cy='12' r='2.4'/><rect x='40' y='8' width='8' height='3' rx='1.5' transform='rotate(20 44 9.5)'/><circle cx='55' cy='30' r='2'/><rect x='15' y='40' width='8' height='3' rx='1.5' transform='rotate(-30 19 41.5)'/><circle cx='34' cy='55' r='2.6'/><rect x='55' y='55' width='7' height='3' rx='1.5' transform='rotate(45 58.5 56.5)'/></g>`, 70);
  }

  // Builds the CSS background properties for a wrapper pattern tile.
  function patternStyle(patternId, paper, print) {
    const base = { backgroundColor: paper, backgroundImage: 'none', backgroundSize: 'auto', backgroundPosition: '0 0', backgroundBlendMode: 'normal' };
    if (isDesign(patternId)) {
      const d = DESIGNS[patternId];
      return { ...base, backgroundColor: d.paper, backgroundImage: designUrl(patternId), backgroundSize: `${d.size}px ${d.size}px` };
    }
    switch (patternId) {
      case 'dots':
        return { ...base,
          backgroundImage: `radial-gradient(${print} 20%, transparent 21%), radial-gradient(${print} 20%, transparent 21%)`,
          backgroundSize: '24px 24px',
          backgroundPosition: '0 0, 12px 12px' };
      case 'stripes':
        return { ...base,
          backgroundImage: `repeating-linear-gradient(45deg, ${print} 0, ${print} 10px, transparent 10px, transparent 20px)` };
      case 'gingham':
        return { ...base,
          backgroundImage: `linear-gradient(${hexToRgba(print, 0.45)} 50%, transparent 50%), linear-gradient(90deg, ${hexToRgba(print, 0.45)} 50%, transparent 50%)`,
          backgroundSize: '16px 16px',
          backgroundBlendMode: 'multiply' };
      case 'confetti':
        return { ...base, backgroundImage: confettiSvg(print), backgroundSize: '70px 70px' };
      case 'stars':
        return { ...base, backgroundImage: starSvg(print), backgroundSize: '56px 56px' };
      case 'hearts':
        return { ...base, backgroundImage: heartSvg(print), backgroundSize: '56px 56px' };
      case 'snow':
        return { ...base, backgroundImage: snowSvg(print), backgroundSize: '50px 50px' };
      case 'bows':
        return { ...base, backgroundImage: bowSvg(print), backgroundSize: '72px 72px' };
      case 'plain':
      default:
        return base;
    }
  }

  function applyStyle(el, style) {
    el.style.backgroundColor = style.backgroundColor;
    el.style.backgroundImage = style.backgroundImage;
    el.style.backgroundSize = style.backgroundSize;
    el.style.backgroundPosition = style.backgroundPosition;
    el.style.backgroundBlendMode = style.backgroundBlendMode;
  }

  // Builds the CSS background for a ribbon/bow element given its tied-with style.
  function ribbonStyle(bowStyleId, color) {
    switch (bowStyleId) {
      case 'satin':
        return {
          backgroundColor: color,
          backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.18) 0%, transparent 30%, rgba(255,255,255,0.55) 50%, transparent 70%, rgba(0,0,0,0.18) 100%)`,
          backgroundSize: 'auto', backgroundBlendMode: 'normal',
        };
      case 'gingham':
        return {
          backgroundColor: color,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 50%, transparent 50%), linear-gradient(90deg, rgba(255,255,255,0.5) 50%, transparent 50%)`,
          backgroundSize: '10px 10px', backgroundBlendMode: 'overlay',
        };
      case 'linen':
        return {
          backgroundColor: color,
          backgroundImage: `repeating-linear-gradient(45deg, rgba(0,0,0,0.1) 0 1px, transparent 1px 4px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 4px)`,
          backgroundSize: 'auto', backgroundBlendMode: 'normal',
        };
      case 'bakers-twine':
        return {
          backgroundColor: '#fffaf0',
          backgroundImage: `repeating-linear-gradient(45deg, ${color} 0 4px, #fffaf0 4px 8px)`,
          backgroundSize: 'auto', backgroundBlendMode: 'normal',
        };
      case 'jute':
        return {
          backgroundColor: '#b98a52',
          backgroundImage: `repeating-linear-gradient(45deg, rgba(0,0,0,0.14) 0 2px, transparent 2px 5px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.1) 0 2px, transparent 2px 5px)`,
          backgroundSize: 'auto', backgroundBlendMode: 'normal',
        };
      default:
        return { backgroundColor: color, backgroundImage: 'none', backgroundSize: 'auto', backgroundBlendMode: 'normal' };
    }
  }

  function applyRibbon(els, bowStyleId, color) {
    const style = ribbonStyle(bowStyleId, color);
    els.forEach((el) => {
      if (!el) return;
      el.style.backgroundColor = style.backgroundColor;
      el.style.backgroundImage = style.backgroundImage;
      el.style.backgroundSize = style.backgroundSize;
      el.style.backgroundBlendMode = style.backgroundBlendMode;
    });
  }

  let built = false;
  let els = {};
  let state = null;
  let ctxRef = null;

  function build() {
    if (built) return;
    built = true;

    els.overlay = document.getElementById('wrap-overlay');
    els.close = document.getElementById('wrap-close');
    els.box = document.getElementById('wrap-box');
    els.flaps = [
      document.querySelector('.wrap-flap-top'),
      document.querySelector('.wrap-flap-right'),
      document.querySelector('.wrap-flap-bottom'),
      document.querySelector('.wrap-flap-left'),
    ];
    els.ribbonV = document.getElementById('wrap-ribbon-v');
    els.ribbonH = document.getElementById('wrap-ribbon-h');
    els.bowLoopL = document.querySelector('.bow-loop-l');
    els.bowLoopR = document.querySelector('.bow-loop-r');
    els.bowTailL = document.querySelector('.bow-tail-l');
    els.bowTailR = document.querySelector('.bow-tail-r');
    els.bowKnot = document.querySelector('.bow-knot');
    els.tagFrom = document.getElementById('wrap-tag-from');

    els.patternGrid = document.getElementById('pattern-grid');
    els.paperRow = document.getElementById('paper-color-row');
    els.printRow = document.getElementById('print-color-row');
    els.patternMini = document.getElementById('pattern-mini-preview');

    els.bowChipRow = document.getElementById('bow-style-row');
    els.bowColorRow = document.getElementById('bow-color-row');
    els.bowMini = document.getElementById('bow-mini-preview');

    els.noteFrom = document.getElementById('note-from');
    els.notePreviewFrom = document.getElementById('note-preview-from');

    els.confirmBtn = document.getElementById('confirm-wrap-btn');
    els.doneNote = document.getElementById('wrap-done-note');

    els.tabs = Array.from(document.querySelectorAll('.wrap-tab'));
    els.panels = Array.from(document.querySelectorAll('.wrap-panel'));

    // ----- Tabs -----
    // Opening a tab adds its part to the box: Bow ties the ribbon, Note hangs the tag.
    els.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        els.tabs.forEach((t) => t.classList.toggle('active', t === tab));
        els.panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === tab.dataset.tab));
        revealUpTo(TAB_STAGE[tab.dataset.tab] || 1);
      });
    });

    // The box is hidden while the flying copy from the page lands on it;
    // wrapping starts once it's visible.
    new MutationObserver(kickStages).observe(els.box, { attributes: true, attributeFilter: ['class'] });

    // ----- Christmas papers grid (shown at half scale so a whole motif fits) -----
    els.designGrid = document.getElementById('design-grid');
    els.colorPickers = document.getElementById('wrap-color-pickers');
    Object.keys(DESIGNS).forEach((id) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pattern-swatch';
      btn.dataset.pattern = id;

      const box = document.createElement('span');
      box.className = 'pattern-swatch-box';
      const style = patternStyle(id);
      applyStyle(box, { ...style, backgroundSize: `${DESIGNS[id].size / 2}px ${DESIGNS[id].size / 2}px` });

      const label = document.createElement('span');
      label.className = 'pattern-swatch-label';
      label.textContent = DESIGNS[id].label;

      btn.appendChild(box);
      btn.appendChild(label);
      btn.addEventListener('click', () => {
        state.pattern = id;
        syncPattern();
        syncConfirm();
      });
      els.designGrid.appendChild(btn);
    });

    // ----- Pattern grid -----
    PATTERNS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pattern-swatch';
      btn.dataset.pattern = p.id;

      const box = document.createElement('span');
      box.className = 'pattern-swatch-box';
      applyStyle(box, patternStyle(p.id, '#c94a3a', '#f6efe1'));

      const label = document.createElement('span');
      label.className = 'pattern-swatch-label';
      label.textContent = p.label;

      btn.appendChild(box);
      btn.appendChild(label);
      btn.addEventListener('click', () => {
        state.pattern = p.id;
        syncPattern();
        syncConfirm();
      });
      els.patternGrid.appendChild(btn);
    });

    // ----- Paper / print color rows -----
    PAPER_COLORS.forEach((hex) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'color-swatch';
      sw.style.backgroundColor = hex;
      sw.dataset.color = hex;
      sw.addEventListener('click', () => {
        state.paper = hex;
        syncPattern();
        syncConfirm();
      });
      els.paperRow.appendChild(sw);
    });

    PRINT_COLORS.forEach((hex) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'color-swatch';
      sw.style.backgroundColor = hex;
      sw.dataset.color = hex;
      sw.addEventListener('click', () => {
        state.print = hex;
        syncPattern();
        syncConfirm();
      });
      els.printRow.appendChild(sw);
    });

    // ----- Bow style chips -----
    BOW_STYLES.forEach((b) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'bow-chip';
      chip.textContent = b.label;
      chip.dataset.style = b.id;
      chip.addEventListener('click', () => {
        state.bowStyle = b.id;
        syncBow();
        syncConfirm();
      });
      els.bowChipRow.appendChild(chip);
    });

    TWINE_COLORS.forEach((hex) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'color-swatch';
      sw.style.backgroundColor = hex;
      sw.dataset.color = hex;
      sw.addEventListener('click', () => {
        state.bowColor = hex;
        syncBow();
        syncConfirm();
      });
      els.bowColorRow.appendChild(sw);
    });

    // ----- Note inputs -----
    els.noteFrom.addEventListener('input', () => {
      state.from = els.noteFrom.value;
      syncNote();
      syncConfirm();
    });

    // ----- Close / confirm -----
    els.close.addEventListener('click', close);
    els.overlay.addEventListener('click', (e) => {
      if (e.target === els.overlay) close();
    });
    els.confirmBtn.addEventListener('click', runWrapAnimation);
  }

  function syncPattern() {
    [els.designGrid, els.patternGrid].forEach((grid) => {
      grid.querySelectorAll('.pattern-swatch').forEach((btn) => {
        btn.classList.toggle('selected', btn.dataset.pattern === state.pattern);
      });
    });
    // Christmas papers come in their own colours.
    els.colorPickers.classList.toggle('disabled', isDesign(state.pattern));
    els.paperRow.querySelectorAll('.color-swatch').forEach((sw) => {
      sw.classList.toggle('selected', sw.dataset.color === state.paper);
    });
    els.printRow.querySelectorAll('.color-swatch').forEach((sw) => {
      sw.classList.toggle('selected', sw.dataset.color === state.print);
    });
    els.printRow.classList.toggle('disabled', state.pattern === 'plain');

    const style = patternStyle(state.pattern, state.paper, state.print);
    applyStyle(els.patternMini, style);
    els.flaps.forEach((flap) => applyStyle(flap, style));
  }

  function syncBow() {
    els.bowChipRow.querySelectorAll('.bow-chip').forEach((chip) => {
      chip.classList.toggle('selected', chip.dataset.style === state.bowStyle);
    });
    els.bowColorRow.querySelectorAll('.color-swatch').forEach((sw) => {
      sw.classList.toggle('selected', sw.dataset.color === state.bowColor);
    });
    els.bowColorRow.classList.toggle('disabled', state.bowStyle === 'jute');

    applyRibbon([els.bowMini], state.bowStyle, state.bowColor);
    applyRibbon(
      [els.ribbonV, els.ribbonH, els.bowLoopL, els.bowLoopR, els.bowTailL, els.bowTailR],
      state.bowStyle,
      state.bowColor
    );
  }

  function syncNote() {
    const from = state.from.trim() || 'Your Secret Santa';
    els.notePreviewFrom.textContent = `From ${from}`;
    els.tagFrom.textContent = `From ${from}`;
  }

  function isValid() {
    return Boolean(state.pattern && state.paper && state.bowStyle && state.bowColor && state.from.trim());
  }

  function syncConfirm() {
    els.confirmBtn.disabled = !isValid();
  }

  // ----- Step-by-step wrapping: paper, then bow, then note -----
  const STAGES = ['show-paper', 'show-bow', 'show-note'];
  const STAGE_MS = [1400, 1050, 600]; // how long each step's animation runs
  const TAB_STAGE = { wrapper: 1, bow: 2, note: 3 };
  let stagesShown = 0;
  let stageTarget = 0;
  let stageTimer = null;
  let stageWaiters = [];

  function settleStages() {
    const waiters = stageWaiters;
    stageWaiters = [];
    waiters.forEach((resolve) => resolve());
  }

  function stepStage() {
    stageTimer = null;
    if (stagesShown >= stageTarget) {
      settleStages();
      return;
    }
    if (els.box.classList.contains('arriving')) return; // resumed by the observer
    els.box.classList.add(STAGES[stagesShown]);
    stageTimer = setTimeout(stepStage, STAGE_MS[stagesShown]);
    stagesShown++;
  }

  function kickStages() {
    if (!stageTimer && stagesShown < stageTarget) stepStage();
  }

  // Adds the steps up to n (1-3) one after another; resolves once they've played.
  function revealUpTo(n) {
    stageTarget = Math.max(stageTarget, n);
    const done = new Promise((resolve) => stageWaiters.push(resolve));
    if (!stageTimer) stepStage();
    return done;
  }

  function resetStages() {
    clearTimeout(stageTimer);
    stageTimer = null;
    stagesShown = 0;
    stageTarget = 0;
    els.box.classList.remove(...STAGES);
    settleStages();
  }

  function runWrapAnimation() {
    if (!isValid() || els.confirmBtn.disabled) return;
    els.confirmBtn.disabled = true;
    els.doneNote.classList.add('hidden');

    // Finish any steps not added yet, still one at a time, while saving; the
    // caller (add-gifts.js) stores the wrap on the server so everyone with
    // the link sees it under the tree.
    const wrapped = { ...state, from: state.from.trim(), wrapped: true };
    const saving = Promise.resolve(ctxRef.onWrapped ? ctxRef.onWrapped(wrapped) : null);
    const animating = revealUpTo(STAGES.length);

    Promise.all([saving, animating]).then(
      () => {
        state = wrapped;
        els.doneNote.textContent = '';
        els.doneNote.append('\u{1F381} Gift wrapped! ');
        if (ctxRef.treeUrl) {
          const link = document.createElement('a');
          link.href = ctxRef.treeUrl;
          link.textContent = 'See it under the tree →';
          els.doneNote.append(link);
        }
        els.doneNote.classList.remove('hidden');
        els.confirmBtn.disabled = false;
        window.dispatchEvent(new CustomEvent('giftwrap:done', { detail: { ...state } }));
      },
      () => {
        animating.then(() => {
          els.doneNote.textContent = "Couldn't save your wrapping. Please try again.";
          els.doneNote.classList.remove('hidden');
          els.confirmBtn.disabled = false;
        });
      }
    );
  }

  function close() {
    if (!els.overlay.classList.contains('active')) return;
    els.overlay.classList.remove('active');
    clearTimeout(stageTimer);
    stageTimer = null;
    if (ctxRef && ctxRef.onClose) ctxRef.onClose();
  }

  // ctx: { me, initial (a saved wrap or null), onWrapped(wrap) → Promise, treeUrl, onClose() }
  function open(ctx) {
    build();
    ctxRef = ctx || {};

    const saved = ctxRef.initial;
    state = saved ? { ...saved, from: saved.from || '' } : {
      pattern: 'jolly',
      paper: '#c94a3a',
      print: '#f6efe1',
      bowStyle: 'bakers-twine',
      bowColor: '#b5312f',
      from: (ctxRef.me && ctxRef.me.name) || '',
    };

    els.noteFrom.value = state.from;
    els.noteFrom.placeholder = (ctxRef.me && ctxRef.me.name) || 'Your name';

    syncPattern();
    syncBow();
    syncNote();
    syncConfirm();

    els.doneNote.classList.toggle('hidden', !state.wrapped);
    els.confirmBtn.disabled = !isValid();

    // Always start on the Wrapper tab with a bare box; the paper goes on first.
    els.tabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === 'wrapper'));
    els.panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === 'wrapper'));
    resetStages();
    void els.box.offsetWidth; // so the first step animates in rather than snapping

    els.overlay.classList.add('active');
    // An already-wrapped gift shows all of its parts; a new one only its paper.
    // Wait a frame: the caller may mark the box as still arriving right after open().
    const wantStages = state.wrapped ? STAGES.length : 1;
    requestAnimationFrame(() => {
      if (els.overlay.classList.contains('active')) revealUpTo(wantStages);
    });
  }

  window.GiftWrap = { open, close, patternStyle, ribbonStyle, applyStyle };
})();
