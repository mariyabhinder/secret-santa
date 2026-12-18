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

// ===== Load setup from the organizer flow, or fall back to demo data =====
const DEMO_DATA = {
  organizer: 'Alex',
  role: 'organize-participate',
  participants: ['Jamie', 'Taylor', 'Morgan', 'Casey'],
  eligibleNames: null,
  exclusions: {},
  exchangeDate: '',
  message: "Can't wait to celebrate with all of you! Keep your drawn name a secret. 🎄",
};

function loadSetup() {
  try {
    const raw = sessionStorage.getItem('secretSantaSetup');
    if (raw) return JSON.parse(raw);
  } catch (err) {
    // fall through to demo data
  }
  return null;
}

const setup = loadSetup() || DEMO_DATA;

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

const eligible = buildEligible(setup);
const exclusions = setup.exclusions || {};

// Which person is viewing this page: ?me=<id>, else the organizer, else the first participant.
const params = new URLSearchParams(window.location.search);
const meParam = params.get('me');
const me =
  eligible.find((p) => p.id === meParam) ||
  eligible.find((p) => p.id === 'organizer') ||
  eligible[0];

// ===== Name-draw assignment (derangement respecting exclusions), persisted for the session =====
function generateAssignment(people, exclusionMap) {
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

function loadOrCreateAssignment() {
  const raw = sessionStorage.getItem('secretSantaAssignments');
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (err) {
      // regenerate below
    }
  }
  const map = generateAssignment(eligible, exclusions);
  sessionStorage.setItem('secretSantaAssignments', JSON.stringify(map));
  return map;
}

const assignment = me ? loadOrCreateAssignment() : {};
const myDrawId = me ? assignment[me.id] : null;
const myDrawName = (eligible.find((p) => p.id === myDrawId) || {}).name || 'a fellow Santa';
const revealKey = `secretSantaRevealed_${me ? me.id : 'guest'}`;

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
