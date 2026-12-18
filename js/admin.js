// Admin dashboard: signs in with HTTP Basic credentials (checked by the
// server in functions/api/admin/stats.js) and renders the stats it returns.
(function () {
  const AUTH_KEY = 'secretSantaAdminAuth';
  const $ = (id) => document.getElementById(id);

  function show(view) {
    $('login-view').hidden = view !== 'login';
    $('dash-view').hidden = view !== 'dash';
  }

  function fmtDate(ms) {
    if (!ms) return '—';
    return new Date(ms).toLocaleString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  function fmtExchange(iso) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return '—';
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  }

  function cell(text, cls) {
    const td = document.createElement('td');
    td.textContent = text;
    if (cls) td.className = cls;
    return td;
  }

  function render(data) {
    const t = data.totals;
    $('s-groups').textContent = t.groups;
    $('s-organizers').textContent = t.organizers;
    $('s-participants').textContent = t.participants;
    $('s-joined').textContent = `${t.joined} joined`;
    $('s-gifts').textContent = t.giftsStarted;
    $('s-wrapped').textContent = `${t.giftsWrapped} wrapped`;
    $('updated').textContent = `Updated ${new Date(data.generatedAt).toLocaleTimeString()}`;

    const body = $('groups-body');
    body.replaceChildren();
    data.groups.forEach((g) => {
      const tr = document.createElement('tr');
      tr.append(
        cell(fmtDate(g.createdAt)),
        cell(g.organizerName || '—'),
        cell(g.participants, 'num'),
        cell(g.joined, 'num'),
        cell(g.giftsStarted, 'num'),
        cell(g.giftsWrapped, 'num'),
        cell(fmtExchange(g.exchangeDate))
      );
      body.appendChild(tr);
    });
    $('empty').hidden = data.groups.length > 0;
  }

  async function load(auth) {
    const res = await fetch('/api/admin/stats', {
      headers: { Authorization: `Basic ${auth}` },
      cache: 'no-store',
    });
    if (res.status === 401) {
      const err = new Error('unauthorized');
      err.status = 401;
      throw err;
    }
    if (!res.ok) throw new Error('failed');
    return res.json();
  }

  async function open(auth) {
    const data = await load(auth);
    sessionStorage.setItem(AUTH_KEY, auth);
    render(data);
    show('dash');
  }

  $('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('login-btn');
    const errEl = $('login-error');
    errEl.hidden = true;
    btn.disabled = true;
    const auth = btoa(unescape(encodeURIComponent(`${$('username').value.trim()}:${$('password').value}`)));
    try {
      await open(auth);
      $('password').value = '';
    } catch (err) {
      errEl.textContent =
        err.status === 401 ? 'Wrong username or password.' : 'Could not load stats. Try again.';
      errEl.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  $('refresh-btn').addEventListener('click', async () => {
    const btn = $('refresh-btn');
    btn.disabled = true;
    try {
      render(await load(sessionStorage.getItem(AUTH_KEY)));
    } catch (err) {
      if (err.status === 401) logout();
    } finally {
      btn.disabled = false;
    }
  });

  function logout() {
    sessionStorage.removeItem(AUTH_KEY);
    show('login');
  }
  $('logout-btn').addEventListener('click', logout);

  const saved = sessionStorage.getItem(AUTH_KEY);
  if (saved) {
    open(saved).catch(() => logout());
  } else {
    show('login');
  }
})();
