import { json, resolvePerson } from '../../../_shared.js';

// GET/PUT /api/session/:code/wishlist?me=<personId> — one person's own
// wishlist, stored as an array of product ids.
export async function onRequestGet({ request, env, params }) {
  const { me, error } = await resolvePerson(env, request, params.code);
  if (error) return error;

  const raw = await env.SANTA_KV.get(`wishlist:${params.code}:${me}`);
  return json(raw ? JSON.parse(raw) : []);
}

export async function onRequestPut({ request, env, params }) {
  const { me, error } = await resolvePerson(env, request, params.code);
  if (error) return error;

  let items;
  try {
    items = await request.json();
  } catch (err) {
    return json({ error: 'invalid_body' }, 400);
  }
  if (!Array.isArray(items)) return json({ error: 'invalid_body' }, 400);
  items = items.filter((id) => typeof id === 'string' && id.length <= 64).slice(0, 50);

  await env.SANTA_KV.put(`wishlist:${params.code}:${me}`, JSON.stringify(items));
  return json({ ok: true });
}
