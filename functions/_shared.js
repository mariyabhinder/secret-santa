// Shared helpers for the Secret Santa Pages Functions (KV-backed session storage).

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

// Every game is addressed by a random v4 UUID in its URL (?session=<uuid>).
// Anything else is rejected before touching KV.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidCode(code) {
  return typeof code === 'string' && UUID_RE.test(code);
}

export function generateCode() {
  return crypto.randomUUID();
}

export async function getSession(env, code) {
  if (!isValidCode(code)) return null;
  const raw = await env.SANTA_KV.get(`session:${code}`);
  return raw ? JSON.parse(raw) : null;
}

// Resolves the session plus the ?me= person for per-person endpoints, so
// nothing can be read or written for a game or person that doesn't exist.
// Returns { session, me } or { error: Response }.
export async function resolvePerson(env, request, code) {
  const me = new URL(request.url).searchParams.get('me');
  if (!me) return { error: json({ error: 'missing_me' }, 400) };
  const session = await getSession(env, code);
  if (!session) return { error: json({ error: 'not_found' }, 404) };
  if (!session.eligible.some((p) => p.id === me)) {
    return { error: json({ error: 'unknown_participant' }, 404) };
  }
  return { session, me };
}

// ===== Gift (box contents + wrapping) validation =====
const PATTERNS = [
  'bows', 'stars', 'hearts', 'dots', 'snow', 'stripes', 'gingham', 'confetti', 'plain',
  // Christmas papers
  'doodle', 'jolly', 'tartan', 'snowmen', 'check', 'candy', 'snowfall', 'evergreen',
];
const BOW_STYLES = ['satin', 'gingham', 'linen', 'bakers-twine', 'jute'];
const HEX_RE = /^#[0-9a-f]{6}$/i;

function sanitizeItems(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter((id) => typeof id === 'string' && id.length > 0 && id.length <= 64)
    .slice(0, 50);
}

function sanitizeWrap(wrap) {
  if (!wrap || typeof wrap !== 'object') return null;
  const { pattern, paper, print, bowStyle, bowColor } = wrap;
  if (!PATTERNS.includes(pattern) || !BOW_STYLES.includes(bowStyle)) return null;
  if (![paper, print, bowColor].every((c) => typeof c === 'string' && HEX_RE.test(c))) return null;
  return {
    pattern,
    paper,
    print,
    bowStyle,
    bowColor,
    from: String(wrap.from || '').trim().slice(0, 24),
    wrapped: wrap.wrapped === true,
  };
}

export function sanitizeGift(body) {
  const b = body && typeof body === 'object' ? body : {};
  return { items: sanitizeItems(b.items), wrap: sanitizeWrap(b.wrap) };
}

export function emptyGift() {
  return { items: [], wrap: null };
}

export async function putSession(env, session) {
  await env.SANTA_KV.put(`session:${session.code}`, JSON.stringify(session));
}

// The subset of a session that's safe to hand to any browser holding the
// invite link or an identity param: never includes the full draw assignment,
// since that would reveal everyone's match in one response.
export function publicSession(session) {
  return {
    code: session.code,
    organizerName: session.organizerName,
    role: session.role,
    eligible: session.eligible,
    exclusions: session.exclusions,
    exchangeDate: session.exchangeDate,
    message: session.message,
    claims: session.claims,
  };
}

// Derangement respecting exclusions: giver i is assigned someone who is
// neither themself nor their excluded pick. Mirrors the client-side demo
// version this replaced, so local fallback behavior stays consistent.
export function generateAssignment(people, exclusionMap) {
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
      if (receiver === giver || receiver === (exclusionMap || {})[giver]) {
        valid = false;
        break;
      }
      map[giver] = receiver;
    }
    if (valid) return map;
  }
  return {};
}
