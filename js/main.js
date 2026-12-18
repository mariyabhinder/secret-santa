// ===== Falling snow (canvas) =====
(function initSnow() {
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');
  let flakes = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function makeFlakes() {
    const count = Math.round((canvas.width * canvas.height) / 18000);
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.2 + 1,
      speedY: Math.random() * 0.6 + 0.3,
      speedX: Math.random() * 0.4 - 0.2,
      drift: Math.random() * Math.PI * 2,
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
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

// ===== String light bulbs =====
(function initBulbs() {
  const container = document.getElementById('bulbs');
  const colors = ['#c97b7b', '#7fa98f', '#e8c074', '#9fb8d9'];
  const count = 26;

  for (let i = 0; i < count; i++) {
    const bulb = document.createElement('span');
    bulb.className = 'bulb';
    const pct = (i / (count - 1)) * 100;
    const wobble = Math.sin((i / count) * Math.PI * 4) * 14;
    bulb.style.left = pct + '%';
    bulb.style.top = (28 + wobble) + 'px';
    bulb.style.background = colors[i % colors.length];
    bulb.style.color = colors[i % colors.length];
    bulb.style.animationDelay = (i * 0.15) + 's';
    container.appendChild(bulb);
  }
})();

// ===== Shared app state across screens =====
const appState = {
  organizer: '',
  role: '',
  participants: [],
  eligibleNames: [],
  exclusions: {},
  exchangeDate: '',
};

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

function formatDateReadable(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${WEEKDAY_NAMES[date.getDay()]}, ${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${y}`;
}

// ===== Screen navigation =====
const screensViewport = document.querySelector('.screens-viewport');
const screensTrack = document.getElementById('screens-track');
const screenEls = [
  document.getElementById('screen-setup'),
  document.getElementById('screen-exclusions'),
  document.getElementById('screen-date'),
  document.getElementById('screen-message'),
];

screensTrack.style.width = screenEls.length * 100 + '%';

let activeScreenIndex = 0;

// The viewport's height must always match only the active screen's card,
// never the taller of the two — otherwise the shorter card's drop shadow
// is left floating in the leftover space below it.
function syncViewportHeight() {
  const active = screenEls[activeScreenIndex];
  if (active) {
    screensViewport.style.height = active.offsetHeight + 'px';
  }
}

if ('ResizeObserver' in window) {
  const resizeObserver = new ResizeObserver(syncViewportHeight);
  screenEls.forEach((el) => el && resizeObserver.observe(el));
} else {
  syncViewportHeight();
}

// Only the screen-to-screen slide eases its height change; everything else
// (e.g. the exclusions table expanding in place) tracks its content's own
// animated height instantly, frame by frame, so the two never fight.
screensViewport.addEventListener('transitionend', (e) => {
  if (e.propertyName === 'height') {
    screensViewport.classList.remove('easing-height');
  }
});

function goToScreen(index) {
  // Clear focus first so a focused field's glow/ring can't linger visually
  // through the slide transition.
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  activeScreenIndex = index;
  screensViewport.classList.add('easing-height');
  const stepPct = 100 / screenEls.length;
  screensTrack.style.transform = `translateX(-${index * stepPct}%)`;
  syncViewportHeight();
}

// Set by their respective screen modules below; called when the step before
// them completes, so each screen can reset/prepare its own state.
let enterExclusionsScreen = function () {};
let enterDateScreen = function () {};
let enterMessageScreen = function () {};

// ===== Screen 1: name, role, participants =====
(function initSetupScreen() {
  const nameInput = document.getElementById('user-name');
  const roleBoth = document.getElementById('role-both');
  const roleOrganize = document.getElementById('role-organize');
  const addNamesBtn = document.getElementById('add-names-btn');
  const namesSection = document.getElementById('names-section');
  const namesList = document.getElementById('names-list');
  const addMoreBtn = document.getElementById('add-more-btn');
  const continueBtn = document.getElementById('continue-btn');

  const INITIAL_FIELDS = 3;

  function rolesChecked() {
    return roleBoth.checked || roleOrganize.checked;
  }

  function updateAddNamesState() {
    addNamesBtn.disabled = !rolesChecked();
  }

  // Only one role can be active at a time
  roleBoth.addEventListener('change', () => {
    if (roleBoth.checked) roleOrganize.checked = false;
    updateAddNamesState();
  });
  roleOrganize.addEventListener('change', () => {
    if (roleOrganize.checked) roleBoth.checked = false;
    updateAddNamesState();
  });

  let hatUid = 0;

  function santaHatSVG() {
    const uid = `nf${hatUid++}`;
    const wrap = document.createElement('div');
    wrap.innerHTML = `<svg class="santa-hat" viewBox="0 0 70 62" aria-hidden="true">
      <defs>
        <linearGradient id="hatRed-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#e8564f"/>
          <stop offset="55%" stop-color="#c73f3f"/>
          <stop offset="100%" stop-color="#a62f32"/>
        </linearGradient>
        <radialGradient id="pomShade-${uid}" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#e6e9ef"/>
        </radialGradient>
        <linearGradient id="furShade-${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#e9ecf2"/>
        </linearGradient>
      </defs>
      <path d="M9,34 C3,16 16,1 32,2 C43,3 51,9 54,17 C57,25 51,29 43,33 C34,38 24,44 15,47 C9,49 6,44 9,34 Z" fill="url(#hatRed-${uid})"/>
      <path d="M32,2 C43,3 51,9 54,17 C56,22 53,26 47,29" fill="none" stroke="#f5938d" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
      <circle cx="54" cy="16" r="9" fill="url(#pomShade-${uid})" stroke="#d8dce3" stroke-width="0.6"/>
      <path d="M2,38 Q2,29 13,29 L24,29 Q35,29 35,38 Q35,47 24,47 L13,47 Q2,47 2,38 Z" fill="url(#furShade-${uid})" stroke="#dde1e8" stroke-width="0.6"/>
      <circle cx="7" cy="30" r="4.2" fill="#ffffff"/>
      <circle cx="14" cy="29" r="4.6" fill="#ffffff"/>
      <circle cx="21" cy="29" r="4.6" fill="#ffffff"/>
      <circle cx="28" cy="29.5" r="4.4" fill="#ffffff"/>
    </svg>`;
    return wrap.firstElementChild;
  }

  function createNameField(index) {
    const wrap = document.createElement('div');
    wrap.className = 'field name-field';

    const hat = santaHatSVG();

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'input';
    input.placeholder = `Participant name ${index}`;
    input.autocomplete = 'off';

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-name';
    removeBtn.innerHTML = '&times;';
    removeBtn.setAttribute('aria-label', 'Remove this name field');
    removeBtn.addEventListener('click', () => {
      wrap.remove();
      renumberFields();
      toggleContinue();
    });

    wrap.appendChild(hat);
    wrap.appendChild(input);
    wrap.appendChild(removeBtn);
    return wrap;
  }

  function renumberFields() {
    namesList.querySelectorAll('.name-field input').forEach((input, i) => {
      input.placeholder = `Participant name ${i + 1}`;
    });
  }

  function toggleContinue() {
    const hasAny = namesList.children.length > 0;
    continueBtn.classList.toggle('visible', hasAny);
  }

  addNamesBtn.addEventListener('click', () => {
    if (addNamesBtn.disabled) return;
    namesList.innerHTML = '';
    for (let i = 1; i <= INITIAL_FIELDS; i++) {
      namesList.appendChild(createNameField(i));
    }
    namesSection.classList.remove('hidden');
    toggleContinue();
    addNamesBtn.style.display = 'none';
    namesList.querySelector('input')?.focus();
  });

  addMoreBtn.addEventListener('click', () => {
    const nextIndex = namesList.children.length + 1;
    const field = createNameField(nextIndex);
    namesList.appendChild(field);
    field.querySelector('input').focus();
    toggleContinue();
  });

  continueBtn.addEventListener('click', () => {
    const organizerName = nameInput.value.trim();
    const names = Array.from(namesList.querySelectorAll('.name-field input'))
      .map((i) => i.value.trim())
      .filter(Boolean);

    if (!organizerName) {
      nameInput.focus();
      nameInput.style.borderColor = 'var(--accent-red)';
      return;
    }
    if (names.length < 2) {
      alert('Please add at least 2 participant names to continue.');
      return;
    }

    appState.organizer = organizerName;
    appState.role = roleBoth.checked ? 'organize-participate' : 'organize-only';
    appState.participants = names;

    enterExclusionsScreen(appState);
    goToScreen(1);
  });

  updateAddNamesState();
})();

// ===== Screen 2: exclusions =====
(function initExclusionsScreen() {
  const backBtn = document.getElementById('back-to-setup-btn');
  const yesCheckbox = document.getElementById('exclusions-yes');
  const noCheckbox = document.getElementById('exclusions-no');
  const skipContinueBtn = document.getElementById('exclusions-continue-btn');
  const tableWrap = document.getElementById('exclusions-table-wrap');
  const listEl = document.getElementById('exclusions-list');
  const bannerEl = document.getElementById('exclusions-banner');
  const saveBtn = document.getElementById('exclusions-save-btn');

  const modalOverlay = document.getElementById('exclusion-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalList = document.getElementById('modal-list');
  const modalCancelBtn = document.getElementById('modal-cancel');
  const modalSaveBtn = document.getElementById('modal-save');

  let eligible = [];        // [{ id, name }]
  let exclusions = {};      // id -> excluded id | null
  let modalPersonId = null;
  let modalSelectedId = null;

  backBtn.addEventListener('click', () => goToScreen(0));

  function buildEligibleList(data) {
    const list = [];
    if (data.role === 'organize-participate') {
      list.push({ id: 'organizer', name: data.organizer });
    }
    data.participants.forEach((name, i) => {
      list.push({ id: `p${i}`, name });
    });
    return list;
  }

  function updateSkipState() {
    skipContinueBtn.disabled = !noCheckbox.checked;
  }

  // Smoothly grows/shrinks the exclusions table instead of popping it via
  // display toggling, so the outer card (and its drop shadow) animates in
  // one continuous motion rather than jumping.
  function expandTableWrap() {
    tableWrap.classList.add('expanded');
    tableWrap.style.maxHeight = tableWrap.scrollHeight + 'px';
    tableWrap.addEventListener('transitionend', function onEnd(e) {
      if (e.propertyName !== 'max-height') return;
      // Once open, stop constraining height so later content changes
      // (banner appearing, a longer name, etc.) never get clipped.
      tableWrap.style.maxHeight = 'none';
      tableWrap.removeEventListener('transitionend', onEnd);
    });
  }

  function collapseTableWrap() {
    // Lock in a concrete pixel height first (it may currently be 'none',
    // which can't animate directly to 0) and force layout to commit it
    // before changing the target, so the collapse actually animates.
    tableWrap.style.maxHeight = tableWrap.scrollHeight + 'px';
    void tableWrap.offsetHeight;
    tableWrap.classList.remove('expanded');
    tableWrap.style.maxHeight = '0px';
  }

  yesCheckbox.addEventListener('change', () => {
    if (yesCheckbox.checked) {
      noCheckbox.checked = false;
      skipContinueBtn.classList.add('hidden');
      renderExclusionRows();
      updateFeasibilityBanner();
      expandTableWrap();
    } else {
      collapseTableWrap();
    }
    updateSkipState();
  });

  noCheckbox.addEventListener('change', () => {
    if (noCheckbox.checked) {
      yesCheckbox.checked = false;
      collapseTableWrap();
      skipContinueBtn.classList.remove('hidden');
    }
    updateSkipState();
  });

  function renderExclusionRows() {
    listEl.innerHTML = '';
    eligible.forEach((person) => {
      const row = document.createElement('div');
      row.className = 'exclusion-row';

      const label = document.createElement('p');
      label.className = 'exclusion-row-name';
      label.textContent = `${person.name} won't draw`;

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = 'exclusion-select';
      selectBtn.dataset.personId = person.id;

      const valueSpan = document.createElement('span');
      valueSpan.className = 'exclusion-select-value';

      const arrowSpan = document.createElement('span');
      arrowSpan.className = 'exclusion-arrow';
      arrowSpan.innerHTML = '&#8250;';

      selectBtn.appendChild(valueSpan);
      selectBtn.appendChild(arrowSpan);
      selectBtn.addEventListener('click', () => openModal(person.id));

      row.appendChild(label);
      row.appendChild(selectBtn);
      listEl.appendChild(row);

      updateRowDisplay(person.id);
    });
  }

  function updateRowDisplay(personId) {
    const selectBtn = listEl.querySelector(`.exclusion-select[data-person-id="${personId}"]`);
    if (!selectBtn) return;
    const valueSpan = selectBtn.querySelector('.exclusion-select-value');
    const excludedId = exclusions[personId];
    const excludedPerson = excludedId ? eligible.find((p) => p.id === excludedId) : null;

    valueSpan.textContent = excludedPerson ? excludedPerson.name : 'Select names to exclude';
    selectBtn.classList.toggle('has-value', !!excludedPerson);
  }

  function openModal(personId) {
    modalPersonId = personId;
    modalSelectedId = exclusions[personId] || null;
    const person = eligible.find((p) => p.id === personId);
    modalTitle.textContent = `${person.name} won't draw`;
    renderModalOptions();
    modalOverlay.classList.remove('hidden');
  }

  function closeModal() {
    modalOverlay.classList.add('hidden');
    modalPersonId = null;
    modalSelectedId = null;
  }

  function renderModalOptions() {
    modalList.innerHTML = '';
    const candidates = eligible.filter((p) => p.id !== modalPersonId);

    candidates.forEach((candidate) => {
      const option = document.createElement('div');
      option.className = 'modal-option';
      if (candidate.id === modalSelectedId) option.classList.add('selected');

      const box = document.createElement('span');
      box.className = 'modal-option-box';

      const labelSpan = document.createElement('span');
      labelSpan.className = 'modal-option-label';
      labelSpan.textContent = candidate.name;

      option.appendChild(box);
      option.appendChild(labelSpan);

      // Single-select: picking a name deselects any other; clicking it again clears it.
      option.addEventListener('click', () => {
        modalSelectedId = modalSelectedId === candidate.id ? null : candidate.id;
        renderModalOptions();
      });

      modalList.appendChild(option);
    });
  }

  modalCancelBtn.addEventListener('click', closeModal);

  modalSaveBtn.addEventListener('click', () => {
    if (modalPersonId == null) return;
    exclusions[modalPersonId] = modalSelectedId;
    updateRowDisplay(modalPersonId);
    closeModal();
    updateFeasibilityBanner();
  });

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  // ---- Exclusion feasibility: can every person still be assigned someone to draw? ----
  // Modeled as bipartite matching between givers and receivers; a full assignment
  // (perfect matching / derangement respecting exclusions) must exist to proceed.
  function maxMatchingSize() {
    const ids = eligible.map((p) => p.id);
    const n = ids.length;
    const adjacency = ids.map((giverId) =>
      ids
        .map((_, j) => j)
        .filter((j) => ids[j] !== giverId && ids[j] !== exclusions[giverId])
    );
    const receiverMatchedTo = new Array(n).fill(-1);

    function tryAugment(giverIdx, visited) {
      for (const recvIdx of adjacency[giverIdx]) {
        if (visited[recvIdx]) continue;
        visited[recvIdx] = true;
        if (receiverMatchedTo[recvIdx] === -1 || tryAugment(receiverMatchedTo[recvIdx], visited)) {
          receiverMatchedTo[recvIdx] = giverIdx;
          return true;
        }
      }
      return false;
    }

    let size = 0;
    for (let i = 0; i < n; i++) {
      if (tryAugment(i, new Array(n).fill(false))) size++;
    }
    return size;
  }

  function updateFeasibilityBanner() {
    const n = eligible.length;
    if (n === 0) return;

    const matchSize = maxMatchingSize();
    const exclusionCount = Object.values(exclusions).filter(Boolean).length;

    if (matchSize < n) {
      bannerEl.textContent =
        "These exclusions make it impossible to draw names fairly. Remove at least one exclusion and try again.";
      bannerEl.className = 'exclusions-banner banner-error';
      bannerEl.classList.remove('hidden');
      saveBtn.disabled = true;
      return;
    }

    saveBtn.disabled = false;

    if (n >= 3 && exclusionCount / n > 0.6) {
      bannerEl.textContent =
        "You've set exclusions for most of the group. Too many restrictions can make the draw tricky — consider leaving a few people open.";
      bannerEl.className = 'exclusions-banner banner-warning';
      bannerEl.classList.remove('hidden');
    } else {
      bannerEl.classList.add('hidden');
    }
  }

  function finishExclusionsStep(finalExclusions) {
    appState.eligibleNames = eligible;
    appState.exclusions = finalExclusions;
    enterDateScreen(appState);
    goToScreen(2);
  }

  skipContinueBtn.addEventListener('click', () => {
    if (skipContinueBtn.disabled) return;
    finishExclusionsStep({});
  });

  saveBtn.addEventListener('click', () => {
    if (saveBtn.disabled) return;
    finishExclusionsStep(exclusions);
  });

  enterExclusionsScreen = function (data) {
    eligible = buildEligibleList(data);
    exclusions = {};
    modalPersonId = null;
    modalSelectedId = null;

    yesCheckbox.checked = false;
    noCheckbox.checked = false;
    // Reset instantly (this runs while screen 2 is still off-screen,
    // before it slides in, so no animation should be visible here).
    tableWrap.classList.remove('expanded');
    tableWrap.style.maxHeight = '0px';
    skipContinueBtn.classList.remove('hidden');
    skipContinueBtn.disabled = true;
    bannerEl.classList.add('hidden');
    listEl.innerHTML = '';
  };
})();

// ===== Screen 3: gift exchange date =====
(function initDateScreen() {
  const backBtn = document.getElementById('back-to-exclusions-btn');
  const monthLabel = document.getElementById('cal-month-label');
  const prevBtn = document.getElementById('cal-prev');
  const nextBtn = document.getElementById('cal-next');
  const gridEl = document.getElementById('cal-grid');
  const selectedLabel = document.getElementById('date-selected-label');
  const continueBtn = document.getElementById('date-continue-btn');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDate = null;

  backBtn.addEventListener('click', () => goToScreen(1));

  function isSameDay(a, b) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  function isViewingCurrentMonth() {
    return viewYear === today.getFullYear() && viewMonth === today.getMonth();
  }

  function renderCalendar() {
    monthLabel.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;
    prevBtn.disabled = isViewingCurrentMonth();

    gridEl.innerHTML = '';

    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < startWeekday; i++) {
      const empty = document.createElement('span');
      empty.className = 'calendar-day empty';
      gridEl.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(viewYear, viewMonth, day);
      const dayBtn = document.createElement('button');
      dayBtn.type = 'button';
      dayBtn.className = 'calendar-day';
      dayBtn.textContent = String(day);

      if (isSameDay(date, today)) dayBtn.classList.add('is-today');
      if (selectedDate && isSameDay(date, selectedDate)) dayBtn.classList.add('selected');

      if (date.getTime() < today.getTime()) {
        dayBtn.disabled = true;
      } else {
        dayBtn.addEventListener('click', () => selectDate(date));
      }

      gridEl.appendChild(dayBtn);
    }
  }

  function selectDate(date) {
    selectedDate = date;
    renderCalendar();
    updateSelectedLabel();
    continueBtn.disabled = false;
  }

  function updateSelectedLabel() {
    if (!selectedDate) {
      selectedLabel.classList.add('hidden');
      return;
    }
    const weekday = WEEKDAY_NAMES[selectedDate.getDay()];
    const month = MONTH_NAMES[selectedDate.getMonth()];
    selectedLabel.textContent =
      `Selected: ${weekday}, ${month} ${selectedDate.getDate()}, ${selectedDate.getFullYear()}`;
    selectedLabel.classList.remove('hidden');
  }

  prevBtn.addEventListener('click', () => {
    if (isViewingCurrentMonth()) return;
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    renderCalendar();
  });

  nextBtn.addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    renderCalendar();
  });

  continueBtn.addEventListener('click', () => {
    if (continueBtn.disabled || !selectedDate) return;

    const y = selectedDate.getFullYear();
    const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const d = String(selectedDate.getDate()).padStart(2, '0');
    appState.exchangeDate = `${y}-${m}-${d}`;

    enterMessageScreen(appState);
    goToScreen(3);
  });

  enterDateScreen = function () {
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();
    selectedDate = null;
    continueBtn.disabled = true;
    selectedLabel.classList.add('hidden');
    renderCalendar();
  };
})();

// ===== Screen 4: invitation message =====
(function initMessageScreen() {
  const backBtn = document.getElementById('back-to-date-btn');
  const messageTextarea = document.getElementById('invite-message');
  const linkInput = document.getElementById('invite-link');
  const copyLinkBtn = document.getElementById('copy-link-btn');
  const copyLinkFeedback = document.getElementById('copy-link-feedback');
  const copyMessageBtn = document.getElementById('copy-message-btn');
  const copyMessageFeedback = document.getElementById('copy-message-feedback');
  const continueBtn = document.getElementById('message-continue-btn');

  let userEditedMessage = false;
  let backendSessionCode = null;
  let backendCreateAttempted = false;

  backBtn.addEventListener('click', () => goToScreen(2));

  messageTextarea.addEventListener('input', () => {
    userEditedMessage = true;
  });

  // Persists the group to the backend (names, exclusions, date, and a single
  // shared draw assignment) so the invite link's join page has something
  // real to show, and so every participant ends up with the same draw.
  // Only ever created once per setup flow; re-entering this screen (e.g. via
  // Back then Continue again) reuses the same code instead of making a
  // second session.
  async function ensureBackendSession() {
    if (backendCreateAttempted) return backendSessionCode;
    backendCreateAttempted = true;
    try {
      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizerName: appState.organizer,
          role: appState.role,
          eligible: appState.eligibleNames,
          exclusions: appState.exclusions,
          exchangeDate: appState.exchangeDate,
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      backendSessionCode = data.code;
    } catch (err) {
      backendSessionCode = null;
    }
    return backendSessionCode;
  }

  function buildInviteLink(code) {
    const basePath = window.location.pathname.replace(/[^/]*$/, '');
    return `${window.location.origin}${basePath}join.html?session=${code}`;
  }

  function buildDefaultMessage() {
    const organizer = appState.organizer || 'Your organizer';
    const dateText = formatDateReadable(appState.exchangeDate) || "a date we'll confirm soon";
    const names = appState.eligibleNames.map((p) => p.name).join(', ');

    return (
      `🎄 Hi everyone!\n\n` +
      `${organizer} has invited you to our Secret Santa! Here's the plan:\n\n` +
      `📅 We'll be exchanging gifts on ${dateText}.\n` +
      `🎁 Draw a name to see who you're gifting.\n` +
      `📝 Create a wishlist for yourself, and one for the person you'll be gifting.\n\n` +
      `Participants: ${names}\n\n` +
      `See you there!`
    );
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (err) {
      // Fallback for browsers/contexts without the async Clipboard API.
    }
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.focus();
    temp.select();
    try {
      document.execCommand('copy');
    } catch (err) {
      // Nothing more we can do; the user can still select & copy manually.
    }
    document.body.removeChild(temp);
  }

  function wireCopyButton(button, feedbackEl, getText) {
    let hideTimer = null;
    button.addEventListener('click', async () => {
      await copyText(getText());
      feedbackEl.classList.remove('hidden');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => feedbackEl.classList.add('hidden'), 2200);
    });
  }

  wireCopyButton(copyLinkBtn, copyLinkFeedback, () => linkInput.value);
  wireCopyButton(
    copyMessageBtn,
    copyMessageFeedback,
    () => `${messageTextarea.value}\n\n${linkInput.value}`
  );

  continueBtn.addEventListener('click', () => {
    appState.message = messageTextarea.value;
    appState.inviteLink = linkInput.value;
    sessionStorage.setItem('secretSantaSetup', JSON.stringify(appState));

    if (backendSessionCode) {
      // The organizer is always identified as 'organizer'; home.js treats
      // that as a non-participant view when the role is "Only Organize".
      window.location.href = `home.html?session=${encodeURIComponent(backendSessionCode)}&me=organizer`;
    } else {
      window.location.href = 'home.html';
    }
  });

  enterMessageScreen = async function () {
    linkInput.value = 'Generating your link…';
    copyLinkFeedback.classList.add('hidden');
    copyMessageFeedback.classList.add('hidden');

    const code = await ensureBackendSession();
    linkInput.value = code
      ? buildInviteLink(code)
      : `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, '')}home.html`;

    if (!userEditedMessage) {
      messageTextarea.value = buildDefaultMessage();
    }
  };
})();
