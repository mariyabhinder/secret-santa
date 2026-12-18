import { json } from '../../_shared.js';

// GET /api/admin/stats — totals for the admin dashboard (admin.html).
// Protected with HTTP Basic auth. Set ADMIN_USER / ADMIN_PASS as Pages
// secrets to override the defaults below.
const DEFAULT_USER = 'mariyah';
const DEFAULT_PASS = 'admiin';

function safeEqual(a, b) {
  const x = new TextEncoder().encode(String(a));
  const y = new TextEncoder().encode(String(b));
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

function isAuthorized(request, env) {
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Basic ')) return false;
  let decoded;
  try {
    decoded = atob(header.slice(6));
  } catch (err) {
    return false;
  }
  const sep = decoded.indexOf(':');
  if (sep < 0) return false;
  const user = decoded.slice(0, sep);
  const pass = decoded.slice(sep + 1);
  // Evaluate both so timing doesn't reveal which part was wrong.
  const userOk = safeEqual(user, env.ADMIN_USER || DEFAULT_USER);
  const passOk = safeEqual(pass, env.ADMIN_PASS || DEFAULT_PASS);
  return userOk && passOk;
}

async function listAllKeys(env, prefix) {
  const keys = [];
  let cursor;
  do {
    const page = await env.SANTA_KV.list({ prefix, cursor });
    keys.push(...page.keys.map((k) => k.name));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return keys;
}

// Read many KV values with bounded concurrency.
async function getMany(env, keys, limit = 25) {
  const out = new Array(keys.length);
  let next = 0;
  async function worker() {
    while (next < keys.length) {
      const i = next++;
      const raw = await env.SANTA_KV.get(keys[i]);
      try {
        out[i] = raw ? JSON.parse(raw) : null;
      } catch (err) {
        out[i] = null;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, keys.length) }, worker));
  return out;
}

export async function onRequestGet({ request, env }) {
  if (!isAuthorized(request, env)) {
    return json({ error: 'unauthorized' }, 401);
  }

  const [sessionKeys, giftKeys] = await Promise.all([
    listAllKeys(env, 'session:'),
    listAllKeys(env, 'gift:'),
  ]);
  const [sessions, gifts] = await Promise.all([
    getMany(env, sessionKeys),
    getMany(env, giftKeys),
  ]);

  // Gifts per group, keyed by session code (gift:<code>:<personId>).
  const giftsByCode = {};
  let giftsStarted = 0;
  let giftsWrapped = 0;
  giftKeys.forEach((key, i) => {
    const g = gifts[i];
    if (!g || !Array.isArray(g.items) || g.items.length === 0) return;
    const code = key.split(':')[1];
    const entry = (giftsByCode[code] = giftsByCode[code] || { started: 0, wrapped: 0 });
    entry.started++;
    giftsStarted++;
    if (g.wrap && g.wrap.wrapped) {
      entry.wrapped++;
      giftsWrapped++;
    }
  });

  const organizers = new Set();
  let participants = 0;
  let joined = 0;
  const groups = sessions
    .filter(Boolean)
    .map((s) => {
      organizers.add(String(s.organizerName || '').trim().toLowerCase());
      const size = (s.eligible || []).length;
      // The organizer is identified automatically, so count them as joined.
      const claimed =
        Object.keys(s.claims || {}).length +
        ((s.eligible || []).some((p) => p.id === 'organizer') ? 1 : 0);
      participants += size;
      joined += claimed;
      const g = giftsByCode[s.code] || { started: 0, wrapped: 0 };
      return {
        organizerName: s.organizerName,
        role: s.role,
        participants: size,
        joined: claimed,
        giftsStarted: g.started,
        giftsWrapped: g.wrapped,
        exchangeDate: s.exchangeDate || '',
        createdAt: s.createdAt || null,
      };
    })
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  return json({
    totals: {
      groups: groups.length,
      organizers: organizers.size,
      participants,
      joined,
      giftsStarted,
      giftsWrapped,
    },
    groups,
    generatedAt: Date.now(),
  });
}
