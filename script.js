// Utility: qs/qsa
const qs = (s, el=document) => el.querySelector(s);
const qsa = (s, el=document) => Array.from(el.querySelectorAll(s));

// Navbar: mobile toggle
(() => {
  const navToggle = qs('#navToggle');
  const navLinks = qs('#navLinks');
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }
  qsa('#navLinks a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));
})();

// Smooth scroll
qsa('[data-scroll], .nav-links a, .back-top').forEach(el => {
  el.addEventListener('click', e => {
    const href = el.getAttribute('href') || el.getAttribute('data-scroll');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const target = qs(href);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// Navbar scroll shadow + active link indicator
(() => {
  const header = qs('.navbar');
  const links = qsa('.nav-links a');
  const sections = ['home','features','demo','calendar','map','about','contact'].map(id => ({ id, el: qs('#'+id) })).filter(s => s.el);
  function onScroll() {
    if (window.scrollY > 4) header.classList.add('scrolled'); else header.classList.remove('scrolled');
    const fromTop = window.scrollY + 80;
    let current = sections[0]?.id;
    sections.forEach(s => {
      const rect = s.el.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      if (top <= fromTop) current = s.id;
    });
    links.forEach(a => a.classList.toggle('active', (a.getAttribute('href')||'').slice(1) === current));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', onScroll);
})();

// Tabs
(() => {
  const tabs = qsa('.tab');
  const panels = qsa('.tab-panel');
  function activate(tabKey) {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabKey));
    panels.forEach(p => p.classList.toggle('active', p.id === `tab-${tabKey}`));
  }
  tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.tab)));
})();

// Accordion
(() => {
  qsa('.acc-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.nextElementSibling;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      next.classList.toggle('open');
    });
  });
})();

// 360 viewer embedded via iframe now; pannellum logic removed

// AI Search (simulated)
const dummyCorpus = [
  { type: 'manuscript', title: 'Kangyur Volume III', tags: ['ritual', 'history'] },
  { type: 'chant', title: 'Morning Sutra Recitation', tags: ['audio', 'daily'] },
  { type: 'image', title: 'Thangka of Avalokiteshvara', tags: ['art', 'image'] },
  { type: 'video', title: 'Monastic Dance Festival 2023', tags: ['festival', 'video'] },
  { type: 'manuscript', title: 'Prajnaparamita Texts', tags: ['philosophy'] },
  { type: 'image', title: 'Prayer Wheel Close-up', tags: ['artifact'] },
  { type: 'video', title: 'Temple Drumming Session', tags: ['music'] },
];
function runAiSearch() {
  const q = (qs('#aiQuery').value || '').toLowerCase().trim();
  const f = {
    manuscript: qs('#fManuscripts').checked,
    chant: qs('#fChants').checked,
    image: qs('#fImages').checked,
    video: qs('#fVideos').checked,
  };
  const resultsEl = qs('#aiResults');
  resultsEl.innerHTML = '';
  const filtered = dummyCorpus.filter(item => {
    if (!f[item.type]) return false;
    if (!q) return true;
    return item.title.toLowerCase().includes(q) || item.tags.some(t => t.includes(q));
  });
  if (filtered.length === 0) {
    resultsEl.innerHTML = '<li>No results. Try a broader query.</li>';
    return;
  }
  filtered.slice(0, 8).forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${item.title}</strong> <span style="opacity:.7">• ${item.type}</span>`;
    resultsEl.appendChild(li);
  });
}
qs('#aiSearch')?.addEventListener('click', runAiSearch);
qs('#aiQuery')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); runAiSearch(); }});

// Calendar
const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
let cal = { year: new Date().getFullYear(), month: new Date().getMonth() };
const sampleEvents = {
  3: { title: 'Morning Prayer', time: '07:00', place: 'Main Hall' },
  8: { title: 'Guided Tour', time: '10:00', place: 'Courtyard' },
  15: { title: 'Chham Dance', time: '16:00', place: 'Festival Ground' },
  21: { title: 'Scripture Reading', time: '14:00', place: 'Library' },
};
function renderCalendar() {
  const grid = qs('#calendarGrid');
  grid.innerHTML = '';
  qs('#calMonth').textContent = monthNames[cal.month];
  qs('#calYear').textContent = String(cal.year);
  const first = new Date(cal.year, cal.month, 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(cal.year, cal.month+1, 0).getDate();
  const prevMonthDays = new Date(cal.year, cal.month, 0).getDate();
  const weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  weekdays.forEach(d => {
    const hd = document.createElement('div');
    hd.className = 'day';
    hd.style.background = 'transparent';
    hd.style.border = 'none';
    hd.innerHTML = `<div class="num" style="font-weight:700">${d}</div>`;
    grid.appendChild(hd);
  });
  for (let i=0;i<startDay;i++) {
    const d = document.createElement('div');
    d.className = 'day off';
    d.innerHTML = `<div class="num">${prevMonthDays - startDay + 1 + i}</div>`;
    grid.appendChild(d);
  }
  for (let day=1; day<=daysInMonth; day++) {
    const d = document.createElement('div');
    d.className = 'day';
    d.innerHTML = `<div class="num">${day}</div>`;
    const evt = sampleEvents[day];
    if (evt) {
      const b = document.createElement('button');
      b.className = 'evt';
      b.textContent = evt.title;
      b.addEventListener('click', () => openEventModal({ ...evt, date: `${day} ${monthNames[cal.month]} ${cal.year}` }));
      d.appendChild(b);
    }
    grid.appendChild(d);
  }
}
qs('#prevMonth')?.addEventListener('click', () => { cal.month--; if (cal.month<0){ cal.month=11; cal.year--; } renderCalendar(); });
qs('#nextMonth')?.addEventListener('click', () => { cal.month++; if (cal.month>11){ cal.month=0; cal.year++; } renderCalendar(); });
renderCalendar();

// Map Hotspots
const hotspots = [
  { name: 'Rumtek Monastery', x: 58, y: 42, info: 'Largest monastery in Sikkim.' },
  { name: 'Pemayangtse Monastery', x: 22, y: 60, info: 'Historic gompa near Pelling.' },
  { name: 'Tashiding Monastery', x: 30, y: 65, info: 'Sacred site on a hilltop.' },
  { name: 'Ralong Monastery', x: 50, y: 70, info: 'Known for annual festivals.' },
];
function renderMap() {
  const map = qs('#mapCanvas');
  map.innerHTML = '';
  hotspots.forEach(h => {
    const dot = document.createElement('div');
    dot.className = 'hotspot';
    dot.style.left = `${h.x}%`;
    dot.style.top = `${h.y}%`;
    const tip = document.createElement('div');
    tip.className = 'tooltip';
    tip.style.left = '50%';
    tip.style.top = '-6px';
    tip.textContent = h.name;
    tip.style.display = 'none';
    dot.addEventListener('mouseenter', ()=> tip.style.display='block');
    dot.addEventListener('mouseleave', ()=> tip.style.display='none');
    dot.addEventListener('click', () => {
      openEventModal({ title: h.name, time: '—', place: 'Map Hotspot', extra: h.info });
    });
    dot.appendChild(tip);
    map.appendChild(dot);
  });
}
renderMap();

// Modals (Event, Payment, Login)
function openModal(id) {
  const m = qs(id);
  if (!m) return;
  m.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}
function closeModal(id) {
  const m = qs(id);
  if (!m) return;
  m.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
}
qsa('[data-modal-close]').forEach(el => el.addEventListener('click', () => {
  const mod = el.closest('.modal');
  if (mod) closeModal(`#${mod.id}`);
}));

function openEventModal(evt) {
  qs('#modalTitle').textContent = evt.title || 'Event Details';
  qs('#modalBody').innerHTML = `
    <p><strong>Date:</strong> ${evt.date || '—'}</p>
    <p><strong>Time:</strong> ${evt.time || '—'}</p>
    <p><strong>Place:</strong> ${evt.place || '—'}</p>
    ${evt.extra ? `<p>${evt.extra}</p>` : ''}
  `;
  openModal('#eventModal');
}
qs('#bookNow')?.addEventListener('click', () => {
  if (!isLoggedIn()) {
    closeModal('#eventModal');
    openModal('#loginModal');
    return;
  }
  closeModal('#eventModal');
  openModal('#paymentModal');
});
qs('#payNow')?.addEventListener('click', () => {
  const method = qs('#paymentMethod').value;
  const notes = qs('#paymentNotes').value.trim();
  alert(`Payment simulated via ${method.toUpperCase()}\nNotes: ${notes || '—'}\nStatus: SUCCESS`);
  closeModal('#paymentModal');
});

// Auth (localStorage session)
const STORAGE_KEY = 'sikkim_user';
function isLoggedIn() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return !!raw && JSON.parse(raw)?.email;
  } catch { return false; }
}
function getUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function login(email, remember) {
  const user = { name: email.split('@')[0], email };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  if (!remember) {
    window.addEventListener('beforeunload', () => localStorage.removeItem(STORAGE_KEY), { once: true });
  }
  updateAuthUI();
}
function logout() {
  localStorage.removeItem(STORAGE_KEY);
  updateAuthUI();
}
function updateAuthUI() {
  const user = getUser();
  const chip = qs('#userChip');
  const logoutBtn = qs('#logoutBtn');
  const loginBtn = qs('#openLogin');
  if (user) {
    chip.textContent = `Hi, ${user.name}`;
    chip.hidden = false;
    logoutBtn.hidden = false;
    if (loginBtn) loginBtn.hidden = true;
  } else {
    chip.hidden = true;
    logoutBtn.hidden = true;
    if (loginBtn) loginBtn.hidden = false;
  }
}
updateAuthUI();

// Login modal actions
qs('#openLogin')?.addEventListener('click', () => openModal('#loginModal'));
qs('#logoutBtn')?.addEventListener('click', logout);
qs('#loginSubmit')?.addEventListener('click', () => {
  const emailEl = qs('#loginEmail');
  const passEl = qs('#loginPassword');
  const remember = qs('#rememberMe').checked;

  let ok = true;
  const setErr = (id, text) => { qs(id).textContent = text; if (text) ok=false; };
  setErr('#errLoginEmail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value) ? '' : 'Enter a valid email.');
  setErr('#errLoginPassword', (passEl.value || '').length >= 6 ? '' : 'Password must be at least 6 characters.');

  if (!ok) return;
  login(emailEl.value.trim(), remember);
  closeModal('#loginModal');
});

// Contact Form Validation
qs('#contactForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const name = qs('#name');
  const email = qs('#email');
  const message = qs('#message');
  let ok = true;
  const setErr = (id, text) => { qs(id).textContent = text; if (text) ok=false; };
  setErr('#errName', name.value.trim() ? '' : 'Please enter your name.');
  setErr('#errEmail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? '' : 'Enter a valid email.');
  setErr('#errMessage', message.value.trim().length >= 10 ? '' : 'Minimum 10 characters.');
  if (!ok) return;
  qs('#formStatus').textContent = 'Thanks! Your feedback was submitted.';
  (e.target).reset();
  setTimeout(() => qs('#formStatus').textContent = '', 3000);
});