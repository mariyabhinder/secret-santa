import { getSession, json } from '../../../_shared.js';

// GET /api/session/:code/draw?me=<personId> — returns only the one name
// this viewer drew, never the whole assignment map, so a single response
// never reveals anyone else's match.
export async function onRequestGet({ request, env, params }) {
  const url = new URL(request.url);
  const me = url.searchParams.get('me');
  if (!me) return json({ error: 'missing_me' }, 400);

  const session = await getSession(env, params.code);
  if (!session) return json({ error: 'not_found' }, 404);

  const receiverId = session.assignment ? session.assignment[me] : null;
  const receiver = receiverId ? session.eligible.find((p) => p.id === receiverId) : null;
  if (!receiver) return json({ error: 'no_draw' }, 404);

  return json({ receiverId: receiver.id, receiverName: receiver.name });
}
