// ===== Falling snow (canvas), tuned for the cream background =====
(function initSnow() {
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');
  let flakes = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function makeFlakes() {
    const count = Math.round((canvas.width * canvas.height) / 26000);
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 1,
      speedY: Math.random() * 0.5 + 0.25,
      speedX: Math.random() * 0.3 - 0.15,
      drift: Math.random() * Math.PI * 2,
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(140, 150, 170, 0.45)';
    for (const f of flakes) {
      f.drift += 0.01;
      f.y += f.speedY;
      f.x += f.speedX + Math.sin(f.drift) * 0.3;

      if (f.y > canvas.height + 5) {
        f.y = -5;
        f.x = Math.random() * canvas.width;
      }
      if (f.x > canvas.width + 5) f.x = -5;
      if (f.x < -5) f.x = canvas.width + 5;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => {
    resize();
    makeFlakes();
  });

  resize();
  makeFlakes();
  tick();
})();

// setup, eligible, me, myDrawName, revealKey, formatDateReadable, etc. come from js/shared.js
let revealed = sessionStorage.getItem(revealKey) === 'true';

// ===== Populate the info boxes =====
(function populateBoxes() {
  const sentenceEl = document.getElementById('event-sentence');
  if (setup.exchangeDate) {
    sentenceEl.textContent =
      `Mark your calendars — we'll be exchanging gifts on ${formatDateReadable(setup.exchangeDate)}!`;
  }

  const MAX_VISIBLE_WISHLIST_ICONS = 3;

  function loadWishlistFor(personId) {
    try {
      const raw = sessionStorage.getItem(`secretSantaWishlist_${personId}`);
      if (raw) return JSON.parse(raw);
    } catch (err) {
      // fall through to empty wishlist
    }
    return [];
  }

  const listEl = document.getElementById('participants-list');
  eligible.forEach((p) => {
    const li = document.createElement('li');
    li.className = 'participant-row';

    const nameEl = document.createElement('span');
    nameEl.className = 'participant-name';
    nameEl.textContent = p.name;

    const iconsEl = document.createElement('span');
    iconsEl.className = 'participant-wishlist-icons';

    const items = loadWishlistFor(p.id);
    if (items.length === 0) {
      for (let i = 0; i < MAX_VISIBLE_WISHLIST_ICONS; i++) {
        const slot = document.createElement('span');
        slot.className = 'wishlist-mini-slot';
        iconsEl.appendChild(slot);
      }
    } else {
      const visible = items.slice(0, MAX_VISIBLE_WISHLIST_ICONS);
      visible.forEach((id) => {
        const product = PRODUCTS.find((prod) => prod.id === id);
        const icon = document.createElement('span');
        icon.className = 'wishlist-mini-icon';
        icon.textContent = product ? product.icon : '\u{1F381}';
        if (product) icon.title = product.name;
        iconsEl.appendChild(icon);
      });

      const overflow = items.length - visible.length;
      if (overflow > 0) {
        const more = document.createElement('span');
        more.className = 'wishlist-mini-overflow';
        more.textContent = `+${overflow}`;
        iconsEl.appendChild(more);
      }
    }

    li.appendChild(nameEl);
    li.appendChild(iconsEl);
    listEl.appendChild(li);
  });

})();

// ===== Countdown: exact number of days left to the selected date =====
(function initCountdown() {
  const valueEl = document.getElementById('countdown-value');
  const labelEl = document.getElementById('countdown-label');

  function targetDate(isoDate) {
    if (!isoDate) return null;
    const [y, m, d] = isoDate.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  const target = targetDate(setup.exchangeDate);

  function render() {
    if (!target) {
      valueEl.textContent = '—';
      labelEl.textContent = 'Date to be announced';
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((target.getTime() - today.getTime()) / 86400000);

    if (days > 0) {
      valueEl.textContent = String(days);
      labelEl.textContent = days === 1 ? 'day to go' : 'days to go';
    } else if (days === 0) {
      valueEl.textContent = '\u{1F389}';
      labelEl.textContent = "It's today!";
    } else {
      valueEl.textContent = '✓';
      labelEl.textContent = 'Already celebrated';
    }
  }

  render();
  setInterval(render, 60000);
})();

// ===== Draw-your-name box label =====
const drawTitleEl = document.getElementById('draw-title');
const drawHintEl = document.getElementById('draw-hint');
const giftTitleEl = document.getElementById('gift-box-title');

const giftBoxLink = document.getElementById('gift-box-link');
if (giftBoxLink && me) {
  giftBoxLink.href = `add-gifts.html?me=${encodeURIComponent(me.id)}`;
}

// ===== Wishlist box: link to the wishlist page, plus a preview of items already added =====
const wishlistBoxLink = document.getElementById('wishlist-box-link');
if (wishlistBoxLink && me) {
  wishlistBoxLink.href = `wishlist.html?me=${encodeURIComponent(me.id)}`;
}

(function populateWishlistPreview() {
  const listEl = document.getElementById('wishlist-preview-list');
  const wishlistKey = `secretSantaWishlist_${me ? me.id : 'guest'}`;
  let items = [];
  try {
    const raw = sessionStorage.getItem(wishlistKey);
    if (raw) items = JSON.parse(raw);
  } catch (err) {
    items = [];
  }

  if (!items.length) return;

  const wishlistBoxIcon = document.getElementById('wishlist-box-icon');
  if (wishlistBoxIcon) wishlistBoxIcon.classList.add('box-icon-compact');
  listEl.classList.add('has-items');

  items.forEach((id) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    const li = document.createElement('li');
    li.className = 'wishlist-item-row';

    const icon = document.createElement('span');
    icon.className = 'wishlist-item-icon';
    icon.textContent = product.icon;

    const name = document.createElement('span');
    name.className = 'wishlist-item-name';
    name.textContent = product.name;

    li.appendChild(icon);
    li.appendChild(name);
    listEl.appendChild(li);
  });
})();

function syncRevealUI() {
  drawTitleEl.textContent = revealed ? 'Your drawn name is' : 'Draw your name';
  drawHintEl.textContent = revealed
    ? "Tap the envelope anytime to see your match again."
    : "Tap the envelope to see who you're gifting this year.";
  giftTitleEl.textContent = revealed ? `${myDrawName}'s Gift` : "Your Match's Gift";
}
syncRevealUI();

// ===== Envelope: position, open/close, shuffle reveal =====
const envelope = document.getElementById('envelope');
const spacer = document.getElementById('envelope-spacer');
const overlay = document.getElementById('envelope-overlay');
const overlayLabel = document.getElementById('overlay-label');
const paperNameEl = document.getElementById('paper-name');

let state = 'closed-small'; // closed-small | big-closed | big-open
let shuffleTimer = null;

function rectOf(el) {
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

function applyFixedRect(rect, animate) {
  envelope.style.transition = animate
    ? 'top 0.6s cubic-bezier(0.65,0,0.35,1), left 0.6s cubic-bezier(0.65,0,0.35,1), width 0.6s cubic-bezier(0.65,0,0.35,1), height 0.6s cubic-bezier(0.65,0,0.35,1)'
    : 'none';
  envelope.style.position = 'fixed';
  envelope.style.top = rect.top + 'px';
  envelope.style.left = rect.left + 'px';
  envelope.style.width = rect.width + 'px';
  envelope.style.height = rect.height + 'px';
}

function restoreToSpacer() {
  envelope.style.transition = 'none';
  envelope.style.position = '';
  envelope.style.top = '';
  envelope.style.left = '';
  envelope.style.width = '';
  envelope.style.height = '';
}

function bigRect() {
  const w = Math.min(340, window.innerWidth * 0.82);
  const h = w * 0.678;
  return {
    top: window.innerHeight / 2 - h / 2,
    left: window.innerWidth / 2 - w / 2,
    width: w,
    height: h,
  };
}

function onceTransitionEnd(el, prop, cb) {
  function handler(e) {
    if (e.propertyName !== prop) return;
    el.removeEventListener('transitionend', handler);
    cb();
  }
  el.addEventListener('transitionend', handler);
}

function openOverlay() {
  state = 'big-closed';
  overlay.classList.add('active');
  document.body.classList.add('no-scroll');
  overlayLabel.classList.add('visible');

  // FLIP: measure its live on-screen spot first, then move it to <body> so
  // it escapes .home-wrap's own stacking context (otherwise its z-index only
  // wins locally and it ends up painted behind the overlay, invisible), lock
  // it to that exact spot with no jump, then transition to the centered rect.
  const startRect = rectOf(envelope);
  document.body.appendChild(envelope);
  applyFixedRect(startRect, false);
  void envelope.offsetWidth;
  applyFixedRect(bigRect(), true);

  onceTransitionEnd(envelope, 'width', () => {
    if (revealed) openFlap(false);
  });
}

function closeOverlay() {
  if (shuffleTimer) {
    clearInterval(shuffleTimer);
    shuffleTimer = null;
  }
  overlay.classList.remove('active');
  overlayLabel.classList.remove('visible');
  document.body.classList.remove('no-scroll');
  envelope.classList.remove('flap-open', 'shake');
  paperNameEl.textContent = '';
  applyFixedRect(rectOf(spacer), true);

  onceTransitionEnd(envelope, 'width', () => {
    // Move back inside the draw-your-name frame first, then drop the inline
    // fixed styles so it resumes normal flow, perfectly anchored by the
    // spacer's own layout rather than a cached position.
    spacer.appendChild(envelope);
    restoreToSpacer();
    state = 'closed-small';
  });
}

function openFlap(withShuffle) {
  envelope.classList.add('flap-open');
  state = 'big-open';
  if (withShuffle) {
    runShuffle();
  } else {
    paperNameEl.textContent = myDrawName;
  }
}

function runShuffle() {
  const others = eligible
    .filter((p) => !me || p.id !== me.id)
    .map((p) => p.name);
  if (others.length === 0) others.push(myDrawName);

  const stepTime = 85;
  const steps = 16;
  let i = 0;

  shuffleTimer = setInterval(() => {
    paperNameEl.textContent = others[i % others.length];
    i++;
    if (i >= steps) {
      clearInterval(shuffleTimer);
      shuffleTimer = null;
      paperNameEl.textContent = myDrawName;
      envelope.classList.add('shake');
      setTimeout(() => envelope.classList.remove('shake'), 450);
      revealed = true;
      sessionStorage.setItem(revealKey, 'true');
      syncRevealUI();
    }
  }, stepTime);
}

envelope.addEventListener('click', (e) => {
  e.stopPropagation();
  if (state === 'closed-small') {
    openOverlay();
  } else if (state === 'big-closed') {
    openFlap(!revealed);
  }
});

overlay.addEventListener('click', () => {
  if (state !== 'closed-small') closeOverlay();
});
