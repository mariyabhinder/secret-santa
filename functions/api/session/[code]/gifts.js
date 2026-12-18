import { json, getSession } from '../../../_shared.js';

// GET /api/session/:code/gifts — every wrapped gift in the game, for the
// Christmas tree on the home page. Returns only how each gift looks and the
// "From" note its giver chose: never the giver's id, the recipient or the
// contents, so the tree can't be used to work out who drew whom.
export async function onRequestGet({ env, params }) {
  const session = await getSession(env, params.code);
  if (!session) return json({ error: 'not_found' }, 404);

  const prefix = `gift:${params.code}:`;
  const list = await env.SANTA_KV.list({ prefix });

  const gifts = (
    await Promise.all(
      list.keys.map(async (k) => {
        const raw = await env.SANTA_KV.get(k.name);
        return raw ? JSON.parse(raw) : null;
      })
    )
  ).filter((g) => g && g.wrap && g.wrap.wrapped && g.items && g.items.length > 0);

  gifts.sort((a, b) => (a.wrappedAt || 0) - (b.wrappedAt || 0));

  return json(
    gifts.map((g) => {
      const { pattern, paper, print, bowStyle, bowColor, from } = g.wrap;
      return { pattern, paper, print, bowStyle, bowColor, from };
    })
  );
}
