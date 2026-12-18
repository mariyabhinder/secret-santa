// ===== Shared date helpers =====
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

function formatDateReadable(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${WEEKDAY_NAMES[date.getDay()]}, ${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${y}`;
}

function capitalizeFirst(str) {
  const s = String(str || '').trim();
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ===== Gift idea catalog, shared by the "add gifts" and "wishlist" pages =====
// Amazon blocks automated fetching (bot-detection returns HTTP 503), so photos and
// live prices can't be pulled in here. Each item instead names a real, well-known
// product and links to a live Amazon *search* for it, which always resolves to real,
// current listings rather than a possibly-stale guessed product link.
function amazonSearchUrl(name) {
  return `https://www.amazon.com/s?k=${encodeURIComponent(name)}`;
}

const PRODUCTS = [
  { id: 'echo-dot', name: 'Amazon Echo Dot Smart Speaker', icon: '\u{1F50A}' },
  { id: 'kindle', name: 'Kindle Paperwhite E-reader', icon: '\u{1F4D6}' },
  { id: 'stanley', name: 'Stanley Quencher Tumbler', icon: '\u{1F964}' },
  { id: 'lego', name: 'LEGO Classic Creative Brick Set', icon: '\u{1F9F1}' },
  { id: 'yeti', name: 'YETI Rambler Mug', icon: '☕' },
  { id: 'candle', name: 'Scented Candle Gift Set', icon: '\u{1F56F}️' },
  { id: 'socks', name: 'Fuzzy Socks Gift Set', icon: '\u{1F9E6}' },
  { id: 'codenames', name: 'Codenames Board Game', icon: '\u{1F3B2}' },
  { id: 'cocoa', name: 'Hot Chocolate Bombs Gift Set', icon: '\u{1F36B}' },
  { id: 'earbuds', name: 'Wireless Bluetooth Earbuds', icon: '\u{1F3A7}' },
];

// ===== Demo fallback, used only when there's no ?session= code at all =====
// (e.g. opening the pages straight from js/main.js's old local-only flow,
// such as under the plain Node dev server which has no /api backend).
const DEMO_DATA = {
  organizer: 'Alex',
  role: 'organize-participate',
  participants: ['Jamie', 'Taylor', 'Morgan', 'Casey'],
  eligibleNames: null,
  exclusions: {},
  exchangeDate: '',
  message: "Can't wait to celebrate with all of you! Keep your drawn name a secret. 🎄",
};

function loadLocalSetup() {
  try {
    const raw = sessionStorage.getItem('secretSantaSetup');
    if (raw) return JSON.parse(raw);
  } catch (err) {
    // fall through to demo data
  }
  return null;
}

function buildEligible(data) {
  if (data.eligibleNames && data.eligibleNames.length) {
    return data.eligibleNames.map((p) => ({ ...p, name: capitalizeFirst(p.name) }));
  }
  const list = [];
  if (data.role === 'organize-participate' || !data.role) {
    list.push({ id: 'organizer', name: capitalizeFirst(data.organizer || 'Organizer') });
  }
  (data.participants || []).forEach((name, i) =>
    list.push({ id: `p${i}`, name: capitalizeFirst(name) })
  );
  return list;
}

// Local-only derangement + sessionStorage caching, used only in the no-backend
// demo fallback (a real session always gets its one shared assignment from
// the server, generated once at creation so every viewer agrees).
function generateAssignmentLocally(people, exclusionMap) {
  const ids = people.map((p) => p.id);
  const n = ids.length;
  if (n < 2) return {};

  for (let attempt = 0; attempt < 2000; attempt++) {
    const shuffled = [...ids].sort(() => Math.random() - 0.5);
    let valid = true;
    const map = {};
    for (let i = 0; i < n; i++) {
      const giver = ids[i];
      const receiver = shuffled[i];
      if (receiver === giver || receiver === exclusionMap[giver]) {
        valid = false;
        break;
      }
      map[giver] = receiver;
    }
    if (valid) return map;
  }
  return {};
}

function loadOrCreateLocalAssignment(eligibleList, exclusionMap) {
  const raw = sessionStorage.getItem('secretSantaAssignments');
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (err) {
      // regenerate below
    }
  }
  const map = generateAssignmentLocally(eligibleList, exclusionMap);
  sessionStorage.setItem('secretSantaAssignments', JSON.stringify(map));
  return map;
}

async function fetchJSON(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = new Error('request_failed');
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// ===== Public global: everything home.js / add-gifts.js / wishlist.js need,
// resolved once session + identity are known. =====
const params = new URLSearchParams(window.location.search);
const sessionCode = params.get('session');
const meParam = params.get('me');

const SecretSanta = {
  sessionCode,
  PRODUCTS,
  amazonSearchUrl,
  formatDateReadable,
  capitalizeFirst,
};
window.SecretSanta = SecretSanta;

// The group this browser last opened, so visiting the bare home page takes
// you back to it instead of a blank dashboard.
const LAST_GROUP_KEY = 'secretSantaLastGroup';

function loadLastGroup() {
  try {
    const g = JSON.parse(localStorage.getItem(LAST_GROUP_KEY) || 'null');
    if (g && g.session && g.me) return g;
  } catch (err) {
    // ignore
  }
  return null;
}

function rememberGroup(session, meId) {
  try {
    localStorage.setItem(LAST_GROUP_KEY, JSON.stringify({ session, me: meId }));
    localStorage.setItem(`secretSantaMe_${session}`, meId);
  } catch (err) {
    // ignore
  }
}

function forgetGroup(session) {
  try {
    const g = loadLastGroup();
    if (g && g.session === session) localStorage.removeItem(LAST_GROUP_KEY);
    localStorage.removeItem(`secretSantaMe_${session}`);
  } catch (err) {
    // ignore
  }
}

// Pulls a group code out of whatever was pasted: a full invite link
// (…/join.html?session=<code>) or the bare code itself.
function parseGroupCode(input) {
  const text = String(input || '').trim();
  if (!text) return null;
  const uuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  try {
    const url = new URL(text);
    const fromParam = url.searchParams.get('session');
    if (fromParam && uuid.test(fromParam)) return fromParam.match(uuid)[0];
  } catch (err) {
    // not a URL; try the raw text below
  }
  const m = text.match(uuid);
  return m ? m[0] : null;
}

// Not in any group: on the home page show "Create or join"; on the other
// pages (wishlist, add gifts) there's nothing to show, so go home.
function showNoGroup() {
  const panel = document.getElementById('no-group');
  if (!panel) {
    window.location.href = 'home.html';
    return;
  }
  document.body.classList.add('no-group');
  panel.classList.remove('hidden');

  const form = document.getElementById('no-group-join-form');
  const input = document.getElementById('no-group-join-input');
  const errorEl = document.getElementById('no-group-join-error');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = parseGroupCode(input.value);
    if (!code) {
      errorEl.classList.remove('hidden');
      input.focus();
      return;
    }
    errorEl.classList.add('hidden');
    window.location.href = `join.html?session=${encodeURIComponent(code)}`;
  });
  input.addEventListener('input', () => errorEl.classList.add('hidden'));
}

SecretSanta.ready = (async function bootstrap() {
  let setup;
  let remote = null;

  if (!sessionCode) {
    const last = loadLastGroup();
    if (last) {
      window.location.href = `home.html?session=${encodeURIComponent(last.session)}&me=${encodeURIComponent(last.me)}`;
      return new Promise(() => {});
    }
    // An organizer who just finished setup without a backend (local dev)
    // still gets their local preview; everyone else is asked to create/join.
    if (!loadLocalSetup()) {
      showNoGroup();
      return new Promise(() => {});
    }
  }

  if (sessionCode) {
    // Retry briefly: a just-created group may not have reached this
    // Cloudflare region yet (KV is eventually consistent, ~60s).
    const deadline = Date.now() + 90000;
    for (;;) {
      try {
        remote = await fetchJSON(`/api/session/${encodeURIComponent(sessionCode)}`);
        break;
      } catch (err) {
        remote = null;
        if (Date.now() >= deadline) break;
        await new Promise((r) => setTimeout(r, 4000));
      }
    }

    if (!remote) {
      // A session code is in the URL but the server doesn't recognize it
      // (bad link, or no backend reachable) — nothing to show here.
      forgetGroup(sessionCode);
      window.location.href = 'home.html';
      return new Promise(() => {}); // never resolves; we're navigating away
    }
  }

  if (remote) {
    setup = {
      organizer: remote.organizerName,
      role: remote.role,
      eligibleNames: remote.eligible,
      exclusions: remote.exclusions || {},
      exchangeDate: remote.exchangeDate || '',
      message: remote.message || '',
    };
  } else {
    setup = loadLocalSetup() || DEMO_DATA;
  }

  const eligible = buildEligible(setup);
  const exclusions = setup.exclusions || {};

  let me = null;
  if (meParam) {
    me = eligible.find((p) => p.id === meParam) || null;
  } else if (!sessionCode) {
    // Legacy/demo convenience when there's no real identity in the URL at all.
    me = eligible.find((p) => p.id === 'organizer') || eligible[0] || null;
  }

  // Organizer chose "Only Organize" (not a participant), viewing their own
  // event: valid, just has no draw/gifts/wishlist of their own.
  const isOrganizerOnlyViewer = meParam === 'organizer' && !me;

  if (sessionCode && !me && !isOrganizerOnlyViewer) {
    // No valid identity for this session — send them through the join flow.
    window.location.href = `join.html?session=${encodeURIComponent(sessionCode)}`;
    return new Promise(() => {});
  }

  if (remote) rememberGroup(sessionCode, meParam);

  let myDrawId = null;
  let myDrawName = 'a fellow Santa';

  if (me) {
    if (remote) {
      try {
        const draw = await fetchJSON(
          `/api/session/${encodeURIComponent(sessionCode)}/draw?me=${encodeURIComponent(me.id)}`
        );
        myDrawId = draw.receiverId;
        myDrawName = draw.receiverName;
      } catch (err) {
        // leave the placeholder name; the envelope just won't have a real match
      }
    } else {
      const assignment = loadOrCreateLocalAssignment(eligible, exclusions);
      myDrawId = assignment[me.id] || null;
      myDrawName = (eligible.find((p) => p.id === myDrawId) || {}).name || 'a fellow Santa';
    }
  }

  const revealKey = `secretSantaRevealed_${sessionCode || 'demo'}_${me ? me.id : 'guest'}`;

  async function loadWishlist(personId) {
    if (remote) {
      try {
        return await fetchJSON(
          `/api/session/${encodeURIComponent(sessionCode)}/wishlist?me=${encodeURIComponent(personId)}`
        );
      } catch (err) {
        return [];
      }
    }
    try {
      const raw = sessionStorage.getItem(`secretSantaWishlist_${personId}`);
      if (raw) return JSON.parse(raw);
    } catch (err) {
      // fall through
    }
    return [];
  }

  async function saveWishlist(personId, items) {
    if (remote) {
      try {
        await fetch(
          `/api/session/${encodeURIComponent(sessionCode)}/wishlist?me=${encodeURIComponent(personId)}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(items),
          }
        );
      } catch (err) {
        // best-effort; the UI already reflects the change locally
      }
      return;
    }
    try {
      sessionStorage.setItem(`secretSantaWishlist_${personId}`, JSON.stringify(items));
    } catch (err) {
      // ignore
    }
  }

  async function loadAllWishlists() {
    if (remote) {
      try {
        return await fetchJSON(`/api/session/${encodeURIComponent(sessionCode)}/wishlists`);
      } catch (err) {
        return {};
      }
    }
    const result = {};
    eligible.forEach((p) => {
      try {
        const raw = sessionStorage.getItem(`secretSantaWishlist_${p.id}`);
        result[p.id] = raw ? JSON.parse(raw) : [];
      } catch (err) {
        result[p.id] = [];
      }
    });
    return result;
  }

  // ----- The gift each person makes for their match: { items, wrap } -----
  const giftApi = (personId) =>
    `/api/session/${encodeURIComponent(sessionCode)}/gift?me=${encodeURIComponent(personId)}`;
  const localGiftKey = (personId) => `secretSantaGift_demo_${personId}`;

  async function loadGift(personId) {
    const empty = { items: [], wrap: null };
    if (remote) {
      try {
        return { ...empty, ...(await fetchJSON(giftApi(personId))) };
      } catch (err) {
        return empty;
      }
    }
    try {
      const raw = localStorage.getItem(localGiftKey(personId));
      if (raw) return { ...empty, ...JSON.parse(raw) };
    } catch (err) {
      // fall through
    }
    return empty;
  }

  async function saveGift(personId, gift) {
    if (remote) {
      const res = await fetch(giftApi(personId), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gift),
      });
      if (!res.ok) throw new Error('save_failed');
      return;
    }
    localStorage.setItem(localGiftKey(personId), JSON.stringify(gift));
  }

  // Every wrapped gift in the game, as shown under the tree (looks + "From"
  // note only; the server never says who gave which one).
  async function loadTreeGifts() {
    if (remote) {
      try {
        return await fetchJSON(`/api/session/${encodeURIComponent(sessionCode)}/gifts`);
      } catch (err) {
        return [];
      }
    }
    const gifts = [];
    eligible.forEach((p) => {
      try {
        const g = JSON.parse(localStorage.getItem(localGiftKey(p.id)) || 'null');
        if (g && g.wrap && g.wrap.wrapped && g.items && g.items.length) gifts.push(g.wrap);
      } catch (err) {
        // skip
      }
    });
    return gifts;
  }

  return {
    setup,
    eligible,
    exclusions,
    me,
    isOrganizerOnlyViewer,
    myDrawId,
    myDrawName,
    revealKey,
    sessionCode,
    loadWishlist,
    saveWishlist,
    loadAllWishlists,
    loadGift,
    saveGift,
    loadTreeGifts,
  };
})();
