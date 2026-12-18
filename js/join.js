// ===== Falling snow (canvas), same treatment as the other pages =====
(function initSnow() {
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');
  let flakes = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function makeFlakes() {
    const count = Math.round((canvas.width * canvas.height) / 26000);
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 1,
      speedY: Math.random() * 0.5 + 0.25,
      speedX: Math.random() * 0.3 - 0.15,
      drift: Math.random() * Math.PI * 2,
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(140, 150, 170, 0.45)';
    for (const f of flakes) {
      f.drift += 0.01;
      f.y += f.speedY;
      f.x += f.speedX + Math.sin(f.drift) * 0.3;

      if (f.y > canvas.height + 5) {
        f.y = -5;
        f.x = Math.random() * canvas.width;
      }
      if (f.x > canvas.width + 5) f.x = -5;
      if (f.x < -5) f.x = canvas.width + 5;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => {
    resize();
    makeFlakes();
  });

  resize();
  makeFlakes();
  tick();
})();

// ===== Join flow =====
(function initJoin() {
  const params = new URLSearchParams(window.location.search);
  const sessionCode = params.get('session');

  const titleEl = document.getElementById('join-title');
  const subtitleEl = document.getElementById('join-subtitle');
  const listEl = document.getElementById('join-list');
  const errorEl = document.getElementById('join-error');
  const continueBtn = document.getElementById('join-continue-btn');

  function showFatalError(message) {
    subtitleEl.textContent = message;
    listEl.classList.add('hidden');
    continueBtn.classList.add('hidden');
  }

  if (!sessionCode) {
    showFatalError("This invite link is missing its session code. Ask your organizer to resend it.");
    return;
  }

  const meStorageKey = `secretSantaMe_${sessionCode}`;
  const existingMe = localStorage.getItem(meStorageKey);
  if (existingMe) {
    window.location.href = `home.html?session=${encodeURIComponent(sessionCode)}&me=${encodeURIComponent(existingMe)}`;
    return;
  }

  let session = null;
  let selectedId = null;
  let pollTimer = null;

  function showInlineError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
  }

  function clearInlineError() {
    errorEl.classList.add('hidden');
  }

  function claimableList() {
    return (session.eligible || []).filter((p) => p.id !== 'organizer');
  }

  function render() {
    const people = claimableList();
    listEl.innerHTML = '';

    people.forEach((person) => {
      const taken = !!session.claims[person.id];

      const option = document.createElement('div');
      option.className = 'modal-option join-option';
      if (taken) option.classList.add('taken');
      if (selectedId === person.id) option.classList.add('selected');

      const box = document.createElement('span');
      box.className = 'modal-option-box';

      const label = document.createElement('span');
      label.className = 'modal-option-label';
      label.textContent = person.name;

      option.appendChild(box);
      option.appendChild(label);

      if (taken) {
        const takenLabel = document.createElement('span');
        takenLabel.className = 'join-option-taken-label';
        takenLabel.textContent = 'Taken';
        option.appendChild(takenLabel);
      } else {
        option.addEventListener('click', () => {
          selectedId = selectedId === person.id ? null : person.id;
          clearInlineError();
          render();
        });
      }

      listEl.appendChild(option);
    });

    continueBtn.disabled = !selectedId;
  }

  async function loadSession() {
    const res = await fetch(`/api/session/${encodeURIComponent(sessionCode)}`);
    if (!res.ok) {
      if (res.status === 404) throw new Error('not_found');
      throw new Error('load_failed');
    }
    return res.json();
  }

  async function refreshSession({ preserveSelection } = {}) {
    try {
      const fresh = await loadSession();
      session = fresh;
      if (preserveSelection && selectedId && session.claims[selectedId]) {
        // Someone else claimed our pending selection while we waited.
        selectedId = null;
        showInlineError('That name was just taken — pick another.');
      }
      render();
    } catch (err) {
      // Keep showing the last good list; a transient refresh failure
      // shouldn't interrupt someone mid-pick.
    }
  }

  continueBtn.addEventListener('click', async () => {
    if (!selectedId || continueBtn.disabled) return;
    continueBtn.disabled = true;
    clearInlineError();

    try {
      const res = await fetch(`/api/session/${encodeURIComponent(sessionCode)}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participantId: selectedId }),
      });

      if (res.status === 409) {
        showInlineError('That name was just taken — pick another.');
        selectedId = null;
        await refreshSession();
        return;
      }
      if (!res.ok) {
        showInlineError("Couldn't join right now — please try again.");
        continueBtn.disabled = !selectedId;
        return;
      }

      const data = await res.json();
      localStorage.setItem(meStorageKey, data.participantId);
      if (pollTimer) clearInterval(pollTimer);
      window.location.href = `home.html?session=${encodeURIComponent(sessionCode)}&me=${encodeURIComponent(data.participantId)}`;
    } catch (err) {
      showInlineError("Couldn't join right now — please check your connection and try again.");
      continueBtn.disabled = !selectedId;
    }
  });

  // A brand-new group can take up to ~60s to reach every Cloudflare region
  // (KV is eventually consistent, and a miss is cached at the edge for ~60s).
  // So someone opening the invite right after it's sent may briefly get a
  // 404 — keep retrying for a while before calling the link bad.
  async function loadSessionWithRetry() {
    const deadline = Date.now() + 90000;
    for (;;) {
      try {
        return await loadSession();
      } catch (err) {
        if (Date.now() >= deadline) throw err;
        if (err.message === 'not_found') {
          subtitleEl.textContent = 'Getting your Secret Santa group ready… this can take up to a minute for new groups.';
        }
        await new Promise((r) => setTimeout(r, 4000));
      }
    }
  }

  (async function start() {
    try {
      session = await loadSessionWithRetry();
    } catch (err) {
      if (err.message === 'not_found') {
        showFatalError("We couldn't find this Secret Santa group. Ask your organizer for a fresh invite link.");
      } else {
        showFatalError("Couldn't reach the server right now. Please check your connection and reload.");
      }
      return;
    }

    titleEl.textContent = `${session.organizerName}'s Secret Santa`;
    subtitleEl.textContent = "Which name on this list is you?";
    listEl.classList.remove('hidden');
    continueBtn.classList.remove('hidden');
    render();

    pollTimer = setInterval(() => refreshSession({ preserveSelection: true }), 4000);
  })();
})();
