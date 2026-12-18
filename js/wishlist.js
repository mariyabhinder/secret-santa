// ===== Falling snow (canvas), same treatment as the other pages =====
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

SecretSanta.ready.then(async (ctx) => {
  const { me, sessionCode, isOrganizerOnlyViewer, loadWishlist, saveWishlist } = ctx;
  const { PRODUCTS, amazonSearchUrl } = SecretSanta;

  if (isOrganizerOnlyViewer) {
    window.location.href = `home.html${sessionCode ? `?session=${encodeURIComponent(sessionCode)}&me=organizer` : ''}`;
    return;
  }

  // ===== Header: back to home, keeping the viewer's identity =====
  const backLink = document.getElementById('back-link');
  if (me) {
    backLink.href = `home.html?${sessionCode ? `session=${encodeURIComponent(sessionCode)}&` : ''}me=${encodeURIComponent(me.id)}`;
  }

  // ===== The wishlist: which product ids this viewer has added =====
  const myId = me ? me.id : 'guest';
  let wishlistItems = await loadWishlist(myId);

  function persistWishlist() {
    saveWishlist(myId, wishlistItems);
  }

  function isInWishlist(id) {
    return wishlistItems.includes(id);
  }

  function toggleWishlist(id) {
    if (isInWishlist(id)) {
      wishlistItems = wishlistItems.filter((itemId) => itemId !== id);
    } else {
      wishlistItems.push(id);
    }
    persistWishlist();
    renderWishlistList();
    syncProductButtons();
  }

  // ===== Render the left column: one rectangle row per added item =====
  const wishlistListEl = document.getElementById('wishlist-list');
  const wishlistCountEl = document.getElementById('wishlist-count');

  function renderWishlistList() {
    wishlistListEl.innerHTML = '';
    wishlistCountEl.textContent =
      wishlistItems.length === 1 ? '1 item in your wishlist' : `${wishlistItems.length} items in your wishlist`;

    if (wishlistItems.length === 0) {
      const hint = document.createElement('p');
      hint.id = 'wishlist-empty-hint';
      hint.className = 'wishlist-empty-hint';
      hint.textContent = 'Nothing added yet — add a gift idea!';
      wishlistListEl.appendChild(hint);
      return;
    }

    wishlistItems.forEach((id) => {
      const product = PRODUCTS.find((p) => p.id === id);
      if (!product) return;

      const row = document.createElement('div');
      row.className = 'wishlist-row';
      row.title = `Click to remove "${product.name}" from your wishlist`;

      const icon = document.createElement('span');
      icon.className = 'wishlist-row-icon';
      icon.textContent = product.icon;

      const name = document.createElement('span');
      name.className = 'wishlist-row-name';
      name.textContent = product.name;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'wishlist-row-remove';
      removeBtn.textContent = '−';
      removeBtn.setAttribute('aria-label', `Remove "${product.name}" from your wishlist`);
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleWishlist(id);
      });

      row.appendChild(icon);
      row.appendChild(name);
      row.appendChild(removeBtn);
      row.addEventListener('click', () => toggleWishlist(id));
      wishlistListEl.appendChild(row);
    });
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

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn-add-box';
    addBtn.dataset.productId = product.id;
    addBtn.addEventListener('click', () => toggleWishlist(product.id));

    const viewLink = document.createElement('a');
    viewLink.className = 'btn-view';
    viewLink.href = amazonSearchUrl(product.name);
    viewLink.target = '_blank';
    viewLink.rel = 'noopener noreferrer';
    viewLink.textContent = 'View';

    actions.appendChild(addBtn);
    actions.appendChild(viewLink);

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
      const inWishlist = isInWishlist(btn.dataset.productId);
      btn.textContent = inWishlist ? 'Added ✓' : 'Add';
      btn.classList.toggle('added', inWishlist);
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

  renderWishlistList();
  syncProductButtons();
});
