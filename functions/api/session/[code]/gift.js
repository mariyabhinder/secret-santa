import { json, resolvePerson, sanitizeGift, emptyGift } from '../../../_shared.js';

// GET/PUT /api/session/:code/gift?me=<personId> — the gift this person is
// making for their match: { items: [productId...], wrap: {...} | null }.
// Only the giver's own link reads this, since the contents and the giver
// together would reveal who drew whom.
export async function onRequestGet({ request, env, params }) {
  const { me, error } = await resolvePerson(env, request, params.code);
  if (error) return error;

  const raw = await env.SANTA_KV.get(`gift:${params.code}:${me}`);
  return json(raw ? JSON.parse(raw) : emptyGift());
}

export async function onRequestPut({ request, env, params }) {
  const { me, error } = await resolvePerson(env, request, params.code);
  if (error) return error;

  let body;
  try {
    body = await request.json();
  } catch (err) {
    return json({ error: 'invalid_body' }, 400);
  }

  const gift = sanitizeGift(body);
  const prevRaw = await env.SANTA_KV.get(`gift:${params.code}:${me}`);
  const prev = prevRaw ? JSON.parse(prevRaw) : null;
  // Keep the first wrap time so a gift's spot under the tree stays stable
  // when it's re-wrapped or its contents change.
  gift.wrappedAt = gift.wrap && gift.wrap.wrapped ? (prev && prev.wrappedAt) || Date.now() : null;

  await env.SANTA_KV.put(`gift:${params.code}:${me}`, JSON.stringify(gift));
  return json({ ok: true });
}
