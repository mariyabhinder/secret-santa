// ===== Falling snow (canvas), same treatment as the home page =====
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
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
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

SecretSanta.ready.then(async (ctx) => {
  const { me, myDrawName, sessionCode, isOrganizerOnlyViewer, loadGift, saveGift } = ctx;
  const { PRODUCTS, amazonSearchUrl } = SecretSanta;

  if (isOrganizerOnlyViewer) {
    window.location.href = `home.html${sessionCode ? `?session=${encodeURIComponent(sessionCode)}&me=organizer` : ''}`;
    return;
  }

  // ===== Header: who this page is for =====
  document.getElementById('drawn-name-box').textContent = myDrawName;

  const backLink = document.getElementById('back-link');
  const homeUrl = me
    ? `home.html?${sessionCode ? `session=${encodeURIComponent(sessionCode)}&` : ''}me=${encodeURIComponent(me.id)}`
    : 'home.html';
  backLink.href = homeUrl;

  // ===== Gift ideas =====
  // PRODUCTS and amazonSearchUrl come from js/shared.js, shared with the wishlist page.

  // ===== The gift: which product ids are in the box, plus how it's wrapped.
  // Stored on the server (per game, per giver) so it survives across devices. =====
  const gift = me ? await loadGift(me.id) : { items: [], wrap: null };
  let boxItems = gift.items;
  let wrap = gift.wrap;

  // Saves are queued so a fast run of clicks can't land out of order.
  let saveChain = Promise.resolve();
  function persistGift() {
    if (!me) return Promise.resolve();
    const snapshot = { items: [...boxItems], wrap };
    const next = saveChain.then(() => saveGift(me.id, snapshot));
    saveChain = next.catch(() => {});
    return next;
  }

  function saveBox() {
    persistGift().catch(() => {
      // Best-effort: the box on screen already shows the change, and the
      // next successful save carries the full current contents.
    });
  }

  function isInBox(id) {
    return boxItems.includes(id);
  }

  function toggleBox(id) {
    // The box is shut (and on its way to be wrapped): leave it as it is.
    if (document.getElementById('gift-box-open').classList.contains('lid-on')) return;
    if (isInBox(id)) {
      boxItems = boxItems.filter((itemId) => itemId !== id);
    } else {
      boxItems.push(id);
    }
    saveBox();
    renderBox();
    syncProductButtons();
  }

  // ===== Render the cardboard box's contents =====
  const giftBoxEl = document.getElementById('gift-box-open');
  const boxInsideEl = document.getElementById('box-inside');
  const boxCountEl = document.getElementById('box-count');
  const wrapGiftBtn = document.getElementById('wrap-gift-btn');
  const wrapFeedbackEl = document.getElementById('wrap-feedback');
  const MAX_VISIBLE_CHIPS = 6;

  function renderBox() {
    boxInsideEl.innerHTML = '';
    boxCountEl.textContent = boxItems.length === 1 ? '1 gift in the box' : `${boxItems.length} gifts in the box`;
    wrapGiftBtn.disabled = boxItems.length === 0;

    if (boxItems.length === 0) {
      const hint = document.createElement('p');
      hint.className = 'box-empty-hint';
      hint.textContent = 'Empty for now — add a gift!';
      boxInsideEl.appendChild(hint);
      return;
    }

    const visible = boxItems.slice(0, MAX_VISIBLE_CHIPS);
    const overflow = boxItems.length - visible.length;

    visible.forEach((id) => {
      const product = PRODUCTS.find((p) => p.id === id);
      if (!product) return;
      const chip = document.createElement('span');
      chip.className = 'gift-chip';
      chip.title = `${product.name} — click to remove`;
      chip.textContent = product.icon;
      chip.addEventListener('click', () => toggleBox(id));
      boxInsideEl.appendChild(chip);
    });

    if (overflow > 0) {
      const more = document.createElement('span');
      more.className = 'gift-chip gift-chip-more';
      more.textContent = `+${overflow} more`;
      boxInsideEl.appendChild(more);
    }
  }

  // ===== Render the product cards =====
  const productsGrid = document.getElementById('products-grid');

  function buildProductCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.name = product.name.toLowerCase();

    const icon = document.createElement('div');
    icon.className = 'product-icon';
    icon.textContent = product.icon;

    const name = document.createElement('h4');
    name.className = 'product-name';
    name.textContent = product.name;

    const note = document.createElement('p');
    note.className = 'product-note';
    note.textContent = 'See current price on Amazon';

    const actions = document.createElement('div');
    actions.className = 'product-actions';

    const viewLink = document.createElement('a');
    viewLink.className = 'btn-view';
    viewLink.href = amazonSearchUrl(product.name);
    viewLink.target = '_blank';
    viewLink.rel = 'noopener noreferrer';
    viewLink.textContent = 'View on Amazon';

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn-add-box';
    addBtn.dataset.productId = product.id;
    addBtn.addEventListener('click', () => toggleBox(product.id));

    actions.appendChild(viewLink);
    actions.appendChild(addBtn);

    card.appendChild(icon);
    card.appendChild(name);
    card.appendChild(note);
    card.appendChild(actions);

    return card;
  }

  PRODUCTS.forEach((product) => {
    productsGrid.appendChild(buildProductCard(product));
  });

  function syncProductButtons() {
    productsGrid.querySelectorAll('.btn-add-box').forEach((btn) => {
      const inBox = isInBox(btn.dataset.productId);
      btn.textContent = inBox ? 'Added ✓' : 'Add to Box';
      btn.classList.toggle('added', inBox);
    });
  }

  // ===== Search filter =====
  const searchInput = document.getElementById('search-input');
  const noResultsEl = document.getElementById('no-results');

  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    productsGrid.querySelectorAll('.product-card').forEach((card) => {
      const matches = card.dataset.name.includes(query);
      card.classList.toggle('hidden', !matches);
      if (matches) visibleCount++;
    });

    noResultsEl.classList.toggle('hidden', visibleCount !== 0);
  });

  let wrapFeedbackTimer = null;
  function showWrapFeedback() {
    wrapFeedbackEl.classList.remove('hidden');
    clearTimeout(wrapFeedbackTimer);
    wrapFeedbackTimer = setTimeout(() => wrapFeedbackEl.classList.add('hidden'), 2600);
  }

  // ===== Wrap: the lid drops onto the box, then the closed box flies into
  // the wrap widget, where it gets wrapped. =====
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const LID_DROP_MS = 650;   // matches the .box-lid transition in add-gifts.css
  const MODAL_SETTLE_MS = 380; // the wrap modal's own 0.35s entrance
  const FLY_MS = 850;
  let wrapRun = 0;           // bumps on every open/close, so a stale run stops
  let flyingBox = null;

  function endFlight() {
    if (flyingBox) {
      flyingBox.remove();
      flyingBox = null;
    }
    const wrapBox = document.getElementById('wrap-box');
    if (wrapBox) wrapBox.classList.remove('arriving');
  }

  // Back on the page, the box opens again so more gifts can go in.
  function reopenBox() {
    wrapRun++;
    endFlight();
    giftBoxEl.style.visibility = '';
    giftBoxEl.classList.remove('lid-on');
    renderBox();
  }

  function openWrapWidget() {
    window.GiftWrap.open({
      me,
      initial: wrap,
      treeUrl: `${homeUrl}#tree`,
      onWrapped(newWrap) {
        const previous = wrap;
        wrap = newWrap;
        return persistGift().catch((err) => {
          wrap = previous;
          throw err;
        });
      },
      onClose: reopenBox,
    });
  }

  async function closeBoxAndWrap() {
    const run = ++wrapRun;
    wrapGiftBtn.disabled = true;

    if (reduceMotion.matches) {
      giftBoxEl.classList.add('lid-on');
      openWrapWidget();
      return;
    }

    // 1. The lid comes down onto the box.
    giftBoxEl.classList.add('lid-on');
    await wait(LID_DROP_MS + 150);
    if (run !== wrapRun) return;

    // 2. A copy of the closed box lifts above the page while the wrap widget
    //    opens underneath it, with its own box hidden until the copy lands.
    const from = giftBoxEl.getBoundingClientRect();
    const lidFrom = giftBoxEl.querySelector('.box-lid').getBoundingClientRect();
    flyingBox = giftBoxEl.cloneNode(true);
    flyingBox.removeAttribute('id');
    flyingBox.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    flyingBox.classList.add('gift-box-flying');
    Object.assign(flyingBox.style, {
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
    });
    document.body.appendChild(flyingBox);
    giftBoxEl.style.visibility = 'hidden';

    openWrapWidget();
    const wrapBox = document.getElementById('wrap-box');
    wrapBox.classList.add('arriving');
    await wait(MODAL_SETTLE_MS);
    if (run !== wrapRun) return;

    // 3. Fly it in: the lid lands exactly on the wrap widget's box.
    const to = wrapBox.getBoundingClientRect();
    if (!to.width || !lidFrom.width) {
      endFlight();
      return;
    }
    const scale = to.width / lidFrom.width;
    const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    const midScale = ((1 + scale) / 2) * 1.08;

    const flight = flyingBox.animate([
      { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(${midScale}) rotate(-5deg)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(0deg)` },
    ], { duration: FLY_MS, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'forwards' });

    try {
      await flight.finished;
    } catch (_) {
      return; // cancelled because the widget was closed mid-flight
    }
    if (run !== wrapRun) return;
    endFlight();
  }

  wrapGiftBtn.addEventListener('click', () => {
    if (wrapGiftBtn.disabled) return;
    if (window.GiftWrap) {
      closeBoxAndWrap();
    } else {
      showWrapFeedback();
    }
  });

  window.addEventListener('giftwrap:done', showWrapFeedback);

  renderBox();
  syncProductButtons();
});
