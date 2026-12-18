import { json, isValidCode } from '../../../_shared.js';

// GET /api/session/:code/wishlists — every known person's wishlist in one
// call, so the home page's participant list can show everyone's icons
// without one request per person.
export async function onRequestGet({ env, params }) {
  if (!isValidCode(params.code)) return json({ error: 'not_found' }, 404);
  const prefix = `wishlist:${params.code}:`;
  const list = await env.SANTA_KV.list({ prefix });

  const result = {};
  await Promise.all(
    list.keys.map(async (k) => {
      const personId = k.name.slice(prefix.length);
      const raw = await env.SANTA_KV.get(k.name);
      result[personId] = raw ? JSON.parse(raw) : [];
    })
  );
  return json(result);
}
