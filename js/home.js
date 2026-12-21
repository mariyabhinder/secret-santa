// ===== Falling snow (canvas), tuned for the blush background =====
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
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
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

// Everything below needs the session + identity that js/shared.js resolves
// (fetched from the backend when ?session= is present, so this only runs
// once a real join, or the local demo fallback, is settled).
SecretSanta.ready.then(async (ctx) => {
  const { setup, eligible, me, myDrawName, revealKey, isOrganizerOnlyViewer, sessionCode, loadAllWishlists } = ctx;
  const { PRODUCTS } = SecretSanta;

  let revealed = sessionStorage.getItem(revealKey) === 'true';

  // ===== Share widget: only the organizer gets it, so they can grab the
  // invite link again any time without redoing setup. =====
  (function setupShareWidget() {
    const isOrganizer = (me && me.id === 'organizer') || isOrganizerOnlyViewer;
    if (!isOrganizer || !sessionCode) return;

    const widget = document.getElementById('share-widget');
    const panel = document.getElementById('share-panel');
    const fab = document.getElementById('share-fab');
    const nativeBtn = document.getElementById('invite-native-share');
    const linkInput = document.getElementById('invite-link-input');
    const copyBtn = document.getElementById('invite-copy-btn');
    const feedbackEl = document.getElementById('invite-copy-feedback');

    const basePath = window.location.pathname.replace(/[^/]*$/, '');
    linkInput.value = `${window.location.origin}${basePath}join.html?session=${encodeURIComponent(sessionCode)}`;
    widget.classList.remove('hidden');

    function setOpen(open) {
      panel.classList.toggle('hidden', !open);
      fab.setAttribute('aria-expanded', String(open));
    }
    fab.addEventListener('click', () => setOpen(panel.classList.contains('hidden')));
    document.addEventListener('click', (e) => {
      if (!widget.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });

    if (navigator.share) {
      nativeBtn.classList.remove('hidden');
      nativeBtn.addEventListener('click', () => {
        navigator.share({ title: 'Join our Secret Santa', url: linkInput.value }).catch(() => {});
      });
    }

    async function copyText(text) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch (err) {
        // Fallback for browsers/contexts without the async Clipboard API.
      }
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.focus();
      temp.select();
      try {
        document.execCommand('copy');
      } catch (err) {
        // Nothing more we can do; the user can still select & copy manually.
      }
      document.body.removeChild(temp);
    }

    let hideTimer = null;
    copyBtn.addEventListener('click', async () => {
      await copyText(linkInput.value);
      feedbackEl.classList.remove('hidden');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => feedbackEl.classList.add('hidden'), 2200);
    });
  })();

  // ===== Christmas tree with every wrapped gift underneath it =====
  // Shown to everyone with the link, including an organize-only organizer.
  // Each gift shows only its wrapping and the "From" note its giver chose.
  (function initTree() {
    const section = document.getElementById('tree');
    const giftsEl = document.getElementById('tree-gifts');
    const subtitleEl = document.getElementById('tree-subtitle');
    const GW = window.GiftWrap;
    const SIZES = [
      [74, 60], [58, 50], [84, 66], [62, 56], [52, 44], [70, 62], [60, 48], [78, 58],
    ];
    let lastJson = null;
    let scrolledToHash = false;

    // The customizer's pattern tiles are sized for a big box; halve them so
    // the print still reads on a small gift.
    function halvePx(value) {
      return String(value).replace(/(\d+(?:\.\d+)?)px/g, (_, n) => `${n / 2}px`);
    }

    function buildGift(g, index) {
      const [w, h] = SIZES[index % SIZES.length];
      const giftEl = document.createElement('div');
      giftEl.className = 'tree-gift';
      // --gs (set on the gifts row by fitGifts) shrinks every gift together.
      giftEl.style.setProperty('--w', `calc(${w}px * var(--gs, 1))`);
      giftEl.style.setProperty('--h', `calc(${h}px * var(--gs, 1))`);
      giftEl.style.animationDelay = `${Math.min(index, 12) * 0.08}s`;

      const from = (g.from || '').trim() || 'Secret Santa';
      giftEl.title = `From ${from}`;

      const box = document.createElement('div');
      box.className = 'tree-gift-box';

      const paper = document.createElement('div');
      paper.className = 'tree-gift-paper';
      if (GW) {
        const style = GW.patternStyle(g.pattern, g.paper, g.print);
        GW.applyStyle(paper, {
          ...style,
          backgroundSize: halvePx(style.backgroundSize),
          backgroundPosition: halvePx(style.backgroundPosition),
        });
      } else {
        paper.style.backgroundColor = g.paper;
      }
      box.appendChild(paper);

      const ribbonParts = ['tree-gift-ribbon-v', 'tree-gift-ribbon-h', 'tree-gift-loop-l', 'tree-gift-loop-r'].map(
        (cls) => {
          const el = document.createElement('span');
          el.className = cls;
          box.appendChild(el);
          return el;
        }
      );
      const ribbon = GW
        ? GW.ribbonStyle(g.bowStyle, g.bowColor)
        : { backgroundColor: g.bowColor, backgroundImage: 'none', backgroundSize: 'auto', backgroundBlendMode: 'normal' };
      ribbonParts.forEach((el) => {
        el.style.backgroundColor = ribbon.backgroundColor;
        el.style.backgroundImage = ribbon.backgroundImage;
        el.style.backgroundSize = ribbon.backgroundSize;
        el.style.backgroundBlendMode = ribbon.backgroundBlendMode;
      });

      const tag = document.createElement('span');
      tag.className = 'tree-gift-tag';
      tag.textContent = `From ${from}`;

      giftEl.appendChild(box);
      giftEl.appendChild(tag);
      return giftEl;
    }

    // The tree column never scrolls, so shrink the gifts step by step until
    // the pile in front of the tree base is at most 40% of the tree's height.
    // On phones the page scrolls, so only trim big piles a little.
    const GIFT_SCALES = [1, 0.85, 0.72, 0.62, 0.52, 0.44, 0.38];
    const sceneEl = giftsEl.parentElement;
    function fitGifts() {
      const count = giftsEl.children.length;
      if (window.matchMedia('(max-width: 860px)').matches) {
        giftsEl.style.setProperty('--gs', count > 8 ? '0.8' : '1');
        return;
      }
      const room = sceneEl.clientHeight * 0.4;
      if (!room) {
        giftsEl.style.setProperty('--gs', '1'); // column hidden: nothing to measure
        return;
      }
      for (const s of GIFT_SCALES) {
        giftsEl.style.setProperty('--gs', String(s));
        if (giftsEl.offsetHeight <= room) break;
      }
    }
    let fitTimer;
    window.addEventListener('resize', () => {
      clearTimeout(fitTimer);
      fitTimer = setTimeout(fitGifts, 120);
    });

    function render(gifts) {
      const json = JSON.stringify(gifts);
      if (json === lastJson) return;
      lastJson = json;

      giftsEl.innerHTML = '';
      gifts.forEach((g, i) => giftsEl.appendChild(buildGift(g, i)));
      fitGifts();

      const total = eligible.length;
      subtitleEl.textContent = gifts.length
        ? `${gifts.length} of ${total} ${total === 1 ? 'gift' : 'gifts'} wrapped and waiting` +
          (gifts.length >= total ? ' \u{1F389}' : '')
        : 'No gifts wrapped yet \u2014 be the first!';

      if (!scrolledToHash && window.location.hash === '#tree') {
        scrolledToHash = true;
        requestAnimationFrame(() => section.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }

    async function refresh() {
      render(await ctx.loadTreeGifts());
    }

    refresh();
    // Pick up gifts that other people wrap while this page is open.
    setInterval(() => {
      if (!document.hidden) refresh();
    }, 20000);
  })();

  // ===== Populate the info boxes =====
  const MAX_VISIBLE_WISHLIST_ICONS = 3;
  const allWishlists = await loadAllWishlists();

  const listEl = document.getElementById('participants-list');
  eligible.forEach((p) => {
    const li = document.createElement('li');
    li.className = 'participant-row';

    const nameEl = document.createElement('span');
    nameEl.className = 'participant-name';
    nameEl.textContent = p.name;

    const iconsEl = document.createElement('span');
    iconsEl.className = 'participant-wishlist-icons';

    const items = allWishlists[p.id] || [];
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

    // Anyone can open a participant's wishlist; your own row says "(you)".
    const isMe = me && p.id === me.id;
    if (isMe) {
      const youTag = document.createElement('span');
      youTag.className = 'participant-you';
      youTag.textContent = ' (you)';
      nameEl.appendChild(youTag);
    }
    li.classList.add('is-clickable');
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-label', isMe ? 'View your wishlist' : `View ${p.name}'s wishlist`);
    li.addEventListener('click', () => openWishlistDialog(p));
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openWishlistDialog(p);
      }
    });
    listEl.appendChild(li);
  });

  // ===== Wishlist viewer dialog =====
  function openWishlistDialog(person) {
    const dialog = document.getElementById('wishlist-dialog');
    const titleEl = document.getElementById('wishlist-dialog-title');
    const subEl = document.getElementById('wishlist-dialog-sub');
    const itemsEl = document.getElementById('wishlist-dialog-list');
    const editLink = document.getElementById('wishlist-dialog-edit');
    const isMe = me && person.id === me.id;
    const items = (allWishlists[person.id] || [])
      .map((id) => PRODUCTS.find((prod) => prod.id === id))
      .filter(Boolean);

    titleEl.textContent = isMe ? 'Your Wishlist' : `${person.name}'s Wishlist`;
    if (items.length) {
      subEl.textContent = `${items.length} item${items.length === 1 ? '' : 's'}`;
    } else {
      subEl.textContent = isMe ? "You haven't added anything yet." : `${person.name} hasn't added anything yet.`;
    }

    itemsEl.innerHTML = '';
    items.forEach((product) => {
      const li = document.createElement('li');
      li.className = 'wishlist-item-row';

      const icon = document.createElement('span');
      icon.className = 'wishlist-item-icon';
      icon.textContent = product.icon;

      const name = document.createElement('span');
      name.className = 'wishlist-item-name';
      name.textContent = product.name;

      const view = document.createElement('a');
      view.className = 'wishlist-dialog-view';
      view.href = SecretSanta.amazonSearchUrl(product.name);
      view.target = '_blank';
      view.rel = 'noopener noreferrer';
      view.textContent = 'View';

      li.appendChild(icon);
      li.appendChild(name);
      li.appendChild(view);
      itemsEl.appendChild(li);
    });

    editLink.classList.toggle('hidden', !isMe);
    if (isMe) {
      editLink.href = `wishlist.html?${sessionCode ? `session=${encodeURIComponent(sessionCode)}&` : ''}me=${encodeURIComponent(me.id)}`;
    }

    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  (function initWishlistDialog() {
    const dialog = document.getElementById('wishlist-dialog');
    const close = () => (typeof dialog.close === 'function' ? dialog.close() : dialog.removeAttribute('open'));
    document.getElementById('wishlist-dialog-close').addEventListener('click', close);
    // Clicking the dimmed backdrop (outside the card) closes it.
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) close();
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
  const drawBoxEl = document.getElementById('draw-box');
  const drawTitleEl = document.getElementById('draw-title');
  const drawHintEl = document.getElementById('draw-hint');
  const giftBoxEl = document.querySelector('.gift-box');
  const giftTitleEl = document.getElementById('gift-box-title');
  const wishlistBoxEl = document.querySelector('.wishlist-box');

  const giftBoxLink = document.getElementById('gift-box-link');
  if (giftBoxLink && me) {
    giftBoxLink.href = `add-gifts.html?${ctx.sessionCode ? `session=${encodeURIComponent(ctx.sessionCode)}&` : ''}me=${encodeURIComponent(me.id)}`;
  }

  const wishlistBoxLink = document.getElementById('wishlist-box-link');
  if (wishlistBoxLink && me) {
    wishlistBoxLink.href = `wishlist.html?${ctx.sessionCode ? `session=${encodeURIComponent(ctx.sessionCode)}&` : ''}me=${encodeURIComponent(me.id)}`;
  }

  // The organizer chose "Only Organize" — they have no draw, gift box or
  // wishlist of their own, so those three boxes are disabled rather than
  // wired up to a nonexistent identity.
  if (isOrganizerOnlyViewer) {
    [drawBoxEl, giftBoxEl, wishlistBoxEl].forEach((el) => el && el.classList.add('box-disabled'));
    drawTitleEl.textContent = "You're organizing";
    drawHintEl.textContent = "You're not a participant in this draw, so there's no name to pick.";
    document.getElementById('envelope-spacer')?.classList.add('hidden');
    giftTitleEl.textContent = 'Not participating';
    if (giftBoxLink) {
      giftBoxLink.removeAttribute('href');
      giftBoxLink.classList.add('btn-disabled');
    }
    if (wishlistBoxLink) {
      wishlistBoxLink.removeAttribute('href');
      wishlistBoxLink.classList.add('btn-disabled');
    }
    return; // nothing else on this page applies to a non-participant organizer
  }

  // ===== Wishlist box: preview of items this viewer has already added =====
  (function populateWishlistPreview() {
    const listEl = document.getElementById('wishlist-preview-list');
    const items = allWishlists[me ? me.id : ''] || [];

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

  // ===== Envelope: grow to centre, open flap, letter out; reverse on close =====
  // Every step is driven by timers we own (not transitionend), so a close
  // can interrupt any step and always rewinds cleanly from where it is.
  const envelope = document.getElementById('envelope');
  const slot = document.getElementById('envelope-slot');
  const overlay = document.getElementById('envelope-overlay');
  const overlayLabel = document.getElementById('overlay-label');
  const paperNameEl = document.getElementById('paper-name');

  const GROW_MS = 650;
  const SHRINK_MS = 600;

  let state = 'small'; // small | growing | big | opening | open | closing
  let timers = [];
  let shuffleTimer = null;
  let big = null; // the fixed, centred rect the envelope is laid out in while enlarged

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function stopShuffle() {
    if (shuffleTimer) {
      clearTimeout(shuffleTimer);
      shuffleTimer = null;
    }
  }

  function setLabel(text) {
    if (text) {
      overlayLabel.textContent = text;
      overlayLabel.classList.add('visible');
    } else {
      overlayLabel.classList.remove('visible');
    }
  }

  function bigRect() {
    // The letter rises about one envelope-height above the envelope, so the
    // size is capped by the viewport height too, and the envelope sits a
    // little below centre to keep the whole composition on screen.
    const w = Math.min(380, window.innerWidth * 0.84, ((window.innerHeight * 0.86) / 2.1) * 1.5);
    const h = w / 1.5;
    return {
      top: window.innerHeight / 2 - h / 2 + h * 0.36,
      left: window.innerWidth / 2 - w / 2,
      width: w,
      height: h,
    };
  }

  function placeFixed(r) {
    envelope.style.position = 'fixed';
    envelope.style.top = r.top + 'px';
    envelope.style.left = r.left + 'px';
    envelope.style.width = r.width + 'px';
    envelope.style.height = r.height + 'px';
  }

  // The transform that makes the big fixed envelope cover rect r exactly.
  function transformTo(r) {
    const k = r.width / big.width;
    const dx = r.left + r.width / 2 - (big.left + big.width / 2);
    const dy = r.top + r.height / 2 - (big.top + big.height / 2);
    return `translate(${dx}px, ${dy}px) scale(${k})`;
  }

  function setTransform(t, ms) {
    envelope.style.transition = ms ? `transform ${ms}ms cubic-bezier(0.65, 0, 0.35, 1)` : 'none';
    envelope.style.transform = t;
  }

  function grow() {
    state = 'growing';
    const from = envelope.getBoundingClientRect();
    big = bigRect();
    overlay.classList.add('active');
    document.body.classList.add('no-scroll');

    // Move to <body> so it escapes .home-wrap's stacking context (otherwise
    // the overlay paints over it), lay it out at full size, then FLIP it
    // from the card so only the transform animates (smooth, no re-layout).
    document.body.appendChild(envelope);
    placeFixed(big);
    setTransform(transformTo(from), 0);
    void envelope.offsetWidth;
    setTransform('none', GROW_MS);

    later(() => {
      if (revealed) {
        openEnvelope();
      } else {
        state = 'big';
        envelope.classList.add('await');
        setLabel('Tap the envelope to open it');
      }
    }, GROW_MS + 40);
  }

  function openEnvelope() {
    state = 'opening';
    envelope.classList.remove('await');
    setLabel('');
    if (revealed) paperNameEl.textContent = myDrawName;

    envelope.classList.add('is-open'); // flap swings up (0.65s)
    later(() => envelope.classList.add('letter-out'), 520); // letter slides out (0.85s)
    if (!revealed) later(runShuffle, 820);
    later(() => {
      envelope.classList.add('letter-front'); // letter comes forward to be read
      state = 'open';
      later(() => setLabel('Tap anywhere outside to close'), 700);
    }, 520 + 860);
  }

  function runShuffle() {
    const others = eligible
      .filter((p) => !me || p.id !== me.id)
      .map((p) => p.name);
    if (others.length === 0) others.push(myDrawName);

    const steps = 18;
    let i = 0;
    stopShuffle();

    // Names flick by fast, then slow down like a wheel settling.
    function tick() {
      if (i < steps) {
        paperNameEl.textContent = others[i % others.length];
        const p = i / steps;
        i++;
        shuffleTimer = setTimeout(tick, 60 + p * p * 190);
        return;
      }
      shuffleTimer = null;
      paperNameEl.textContent = myDrawName;
      paperNameEl.classList.remove('pop');
      void paperNameEl.offsetWidth;
      paperNameEl.classList.add('pop');
      revealed = true;
      sessionStorage.setItem(revealKey, 'true');
      syncRevealUI();
    }
    tick();
  }

  // Rewinds from whatever step we're in: letter back up, letter into the
  // pocket, flap shut, envelope back into the card.
  function close() {
    if (state === 'small' || state === 'closing') return;
    state = 'closing';
    clearTimers();
    stopShuffle();
    envelope.classList.remove('await');
    envelope.classList.add('is-closing');
    setLabel('');

    let t = 0;
    if (envelope.classList.contains('letter-front')) {
      envelope.classList.remove('letter-front');
      t += 450;
    }
    if (envelope.classList.contains('letter-out')) {
      later(() => envelope.classList.remove('letter-out'), t);
      t += 330;
    }
    if (envelope.classList.contains('is-open')) {
      later(() => envelope.classList.remove('is-open'), t);
      t += 460;
    }
    later(shrink, t);
  }

  function shrink() {
    overlay.classList.remove('active');
    document.body.classList.remove('no-scroll');
    setTransform(transformTo(slot.getBoundingClientRect()), SHRINK_MS);

    later(() => {
      // Back inside the card, then drop the inline fixed styles so it is
      // anchored by the slot's own layout again.
      slot.appendChild(envelope);
      envelope.removeAttribute('style');
      envelope.classList.remove('is-closing', 'is-open', 'letter-out', 'letter-front');
      paperNameEl.classList.remove('pop');
      if (!revealed) paperNameEl.textContent = '';
      state = 'small';
    }, SHRINK_MS + 20);
  }

  envelope.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state === 'small') grow();
    else if (state === 'big') openEnvelope();
  });

  overlay.addEventListener('click', close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  window.addEventListener('resize', () => {
    if (state === 'small' || state === 'closing') return;
    big = bigRect();
    placeFixed(big);
    setTransform('none', 0);
  });
});
