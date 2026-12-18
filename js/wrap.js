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
    els.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        els.tabs.forEach((t) => t.classList.toggle('active', t === tab));
        els.panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === tab.dataset.tab));
      });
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
    els.patternGrid.querySelectorAll('.pattern-swatch').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.pattern === state.pattern);
    });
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

  function resetBoxVisual() {
    els.box.classList.remove('wrap-anim', 'wrap-anim-done');
    // Force reflow so re-adding the animation class retriggers the transitions.
    void els.box.offsetWidth;
  }

  function runWrapAnimation() {
    if (!isValid() || els.confirmBtn.disabled) return;
    els.confirmBtn.disabled = true;
    els.doneNote.classList.add('hidden');
    resetBoxVisual();
    requestAnimationFrame(() => {
      els.box.classList.add('wrap-anim');
    });

    // Save while the animation plays; the caller (add-gifts.js) stores the
    // wrap on the server so everyone with the link sees it under the tree.
    const wrapped = { ...state, from: state.from.trim(), wrapped: true };
    const saving = Promise.resolve(ctxRef.onWrapped ? ctxRef.onWrapped(wrapped) : null);
    const animating = new Promise((resolve) => setTimeout(resolve, 3000));

    Promise.all([saving, animating]).then(
      () => {
        state = wrapped;
        els.box.classList.add('wrap-anim-done');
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
          resetBoxVisual();
          els.doneNote.textContent = "Couldn't save your wrapping. Please try again.";
          els.doneNote.classList.remove('hidden');
          els.confirmBtn.disabled = false;
        });
      }
    );
  }

  function close() {
    els.overlay.classList.remove('active');
  }

  // ctx: { me, initial (a saved wrap or null), onWrapped(wrap) → Promise, treeUrl }
  function open(ctx) {
    build();
    ctxRef = ctx || {};

    const saved = ctxRef.initial;
    state = saved ? { ...saved, from: saved.from || '' } : {
      pattern: 'bows',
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

    els.box.classList.remove('wrap-anim', 'wrap-anim-done');
    if (state.wrapped) {
      els.box.classList.add('wrap-anim', 'wrap-anim-done');
      els.doneNote.classList.remove('hidden');
    } else {
      els.doneNote.classList.add('hidden');
    }
    els.confirmBtn.disabled = !isValid();

    els.overlay.classList.add('active');
  }

  window.GiftWrap = { open, patternStyle, ribbonStyle, applyStyle };
})();
