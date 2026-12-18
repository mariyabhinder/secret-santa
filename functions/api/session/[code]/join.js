import { getSession, putSession, json } from '../../../_shared.js';

// POST /api/session/:code/join  { participantId }
// Claims a participant name on behalf of whoever opened the invite link.
// The organizer's own name is never claimable here — they're identified
// automatically when they finish setup.
export async function onRequestPost({ request, env, params }) {
  let body;
  try {
    body = await request.json();
  } catch (err) {
    return json({ error: 'invalid_body' }, 400);
  }

  const participantId = String(body.participantId || '');
  const session = await getSession(env, params.code);
  if (!session) return json({ error: 'not_found' }, 404);

  if (!participantId || participantId === 'organizer') {
    return json({ error: 'cannot_claim_organizer' }, 400);
  }
  const person = session.eligible.find((p) => p.id === participantId);
  if (!person) return json({ error: 'unknown_participant' }, 400);
  if (session.claims[participantId]) {
    return json({ error: 'taken' }, 409);
  }

  session.claims[participantId] = true;
  await putSession(env, session);
  return json({ ok: true, participantId, name: person.name });
}
