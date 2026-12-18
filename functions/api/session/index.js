import { putSession, generateAssignment, generateCode, json } from '../../_shared.js';

// POST /api/session — the organizer finishes setup and this persists the
// group (names, exclusions, date, message) plus a single shared draw
// assignment, so every participant who later joins sees the same event.
export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch (err) {
    return json({ error: 'invalid_body' }, 400);
  }

  const organizerName = String(body.organizerName || '').trim();
  const role = body.role === 'organize-only' ? 'organize-only' : 'organize-participate';
  const eligible = Array.isArray(body.eligible)
    ? body.eligible
        .map((p) => ({ id: String(p && p.id), name: String((p && p.name) || '').trim() }))
        .filter((p) => p.id && p.name)
    : [];
  const exclusions = body.exclusions && typeof body.exclusions === 'object' ? body.exclusions : {};
  const exchangeDate = typeof body.exchangeDate === 'string' ? body.exchangeDate : '';
  const message = typeof body.message === 'string' ? body.message.slice(0, 4000) : '';

  if (!organizerName || eligible.length < 2) {
    return json({ error: 'invalid_session' }, 400);
  }

  const assignment = generateAssignment(eligible, exclusions);

  // A random v4 UUID: unguessable, and collisions are not a practical concern.
  const code = generateCode();

  const session = {
    code,
    organizerName,
    role,
    eligible,
    exclusions,
    exchangeDate,
    message,
    claims: {},
    assignment,
    createdAt: Date.now(),
  };

  await putSession(env, session);
  return json({ code });
}
