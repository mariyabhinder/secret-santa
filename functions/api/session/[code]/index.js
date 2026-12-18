import { getSession, publicSession, json } from '../../../_shared.js';

// GET /api/session/:code — public session info for the join page and for
// home/add-gifts/wishlist to resolve who's who. Never includes the full
// draw assignment (see draw.js).
export async function onRequestGet({ env, params }) {
  const session = await getSession(env, params.code);
  if (!session) return json({ error: 'not_found' }, 404);
  return json(publicSession(session));
}
