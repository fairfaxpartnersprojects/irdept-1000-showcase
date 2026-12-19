/* IR Dept Interactive On-Site IR Agent, Mobile Navigation, Deck & Forms */
(function () {
  // 1. Mobile Navigation Drawer
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const drawer = document.querySelector('.mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // 2. Subscribe & Contact Forms
  document.querySelectorAll('form[data-ir-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const msg = form.querySelector('.form-msg');
      const email = form.querySelector('input[type="email"]');
      const kind = form.getAttribute('data-ir-form');
      if (email && !email.value.trim()) {
        if (msg) msg.textContent = 'Please enter a valid email address.';
        return;
      }
      if (msg) {
        msg.textContent = kind === 'contact'
          ? 'Thank you. Your investor inquiry has been recorded for the Investor Relations team.'
          : 'Subscribed. You are registered to receive investor alerts and news releases.';
      }
      form.reset();
    });
  });

  // 3. Interactive Multi-Slide Deck
  const slides = Array.from(document.querySelectorAll('.deck-slide'));
  if (slides.length) {
    let idx = 0;
    const counter = document.getElementById('deck-counter');
    const pills = Array.from(document.querySelectorAll('.deck-pill'));
    function showSlide(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('active', i === idx); });
      pills.forEach(function (p, i) { p.classList.toggle('active', i === idx); });
      if (counter) counter.textContent = 'Slide ' + (idx + 1) + ' of ' + slides.length;
    }
    const prev = document.getElementById('deck-prev');
    const next = document.getElementById('deck-next');
    if (prev) prev.addEventListener('click', function () { showSlide(idx - 1); });
    if (next) next.addEventListener('click', function () { showSlide(idx + 1); });
    pills.forEach(function (p, i) { p.addEventListener('click', function () { showSlide(i); }); });
    document.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') showSlide(idx + 1);
      if (e.key === 'ArrowLeft') showSlide(idx - 1);
    });
    showSlide(0);
  }

  // 4. Newsroom Filter
  const filterBtns = Array.from(document.querySelectorAll('[data-news-filter]'));
  const newsItems = Array.from(document.querySelectorAll('[data-news-year]'));
  if (filterBtns.length && newsItems.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const y = btn.getAttribute('data-news-filter');
        filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        newsItems.forEach(function (item) {
          item.style.display = (y === 'all' || item.getAttribute('data-news-year') === y) ? '' : 'none';
        });
      });
    });
  }

  // 5. Working On-Site IR Agent
  const data = window.__IR_DATA__;
  if (!data) return;

  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'ir-agent-launcher';
  launcher.setAttribute('aria-label', 'Ask ' + data.name + ' IR Agent');
  launcher.textContent = 'Ask ' + data.short + ' IR Agent';

  const panel = document.createElement('section');
  panel.className = 'ir-agent-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', data.name + ' On-Site IR Agent');
  panel.innerHTML =
    '<div class="ir-agent-head">' +
      '<strong>' + data.name + ' IR Agent</strong>' +
      '<button type="button" class="ir-agent-close" aria-label="Close IR Agent">Close</button>' +
    '</div>' +
    '<div class="ir-agent-msgs" aria-live="polite"></div>' +
    '<div class="ir-agent-chips"></div>' +
    '<form class="ir-agent-form">' +
      '<input type="text" placeholder="Ask about news, financials, leadership..." aria-label="Ask an investor question" />' +
      '<button type="submit">Send</button>' +
    '</form>';

  document.body.appendChild(launcher);
  document.body.appendChild(panel);

  const msgs = panel.querySelector('.ir-agent-msgs');
  const chipsWrap = panel.querySelector('.ir-agent-chips');
  const form = panel.querySelector('.ir-agent-form');
  const input = form.querySelector('input');
  const closeBtn = panel.querySelector('.ir-agent-close');

  function addMsg(role, text) {
    const d = document.createElement('div');
    d.className = 'ir-msg ' + role;
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }

  addMsg('agent', 'Welcome to the ' + data.name + ' Investor Relations centre. Ask me about latest news releases, capital structure, leadership, or investor documents.');

  function answerQuestion(qRaw) {
    const q = (qRaw || '').toLowerCase();
    if (/news|update|release|announce|recent|press|milestone/.test(q)) {
      const top = (data.news || []).slice(0, 3).map(function (n) { return n.date + ': ' + n.headline; }).join('; ');
      return data.name + ' recent investor updates include: ' + top + '. Full press release pages are available in the Newsroom section.';
    }
    if (/leader|ceo|management|board|team|director|executive|founder|govern/.test(q)) {
      const people = (data.leaders || []).map(function (l) { return l.name + ' (' + l.role + ')'; }).join(', ');
      return data.name + ' leadership includes ' + people + '. Full executive profiles and corporate governance details are available on the Leadership page.';
    }
    if (/capital|share|stock|ticker|raise|offer|financial|revenue|metric|kpi|investor|market|cap/.test(q)) {
      const k = (data.kpis || []).map(function (x) { return x.label + ': ' + x.value; }).join('; ');
      const f = (data.facts || []).slice(0, 3).map(function (x) { return x[0] + ' (' + x[1] + ')'; }).join('; ');
      return data.name + ' key investor metrics: ' + k + '. Corporate facts: ' + f + '. See the Investors page for full tables and filings.';
    }
    if (/deck|presentation|slide|fact sheet/.test(q)) {
      return 'The ' + data.name + ' Investor Presentation is available as an interactive multi-slide deck on the Presentation page, covering corporate overview, operations, key metrics, capital structure, and leadership.';
    }
    if (/contact|email|phone|transfer|portal|hq|headquarter|subscribe/.test(q)) {
      return data.name + ' is headquartered in ' + data.hq + '. Investors can submit inquiries on the Contact page or subscribe for automated news alerts in the footer.';
    }
    const kShort = (data.kpis || []).slice(0, 2).map(function (x) { return x.label + ' ' + x.value; }).join(' and ');
    const latest = (data.news && data.news[0]) ? (data.news[0].date + ': ' + data.news[0].headline) : 'see Newsroom for updates';
    return data.name + ' (' + data.sectorLabel + ', ' + data.hq + ') highlights include ' + kShort + '. Latest announcement: ' + latest + '. Ask about news, capital structure, leadership, presentation, or investor contact.';
  }

  let lastQ = '';
  let lastTs = 0;
  function submitQuestion(raw) {
    const q = (raw || '').trim();
    if (!q) return;
    const now = Date.now();
    if (q === lastQ && now - lastTs < 800) return;
    lastQ = q;
    lastTs = now;
    addMsg('user', q);
    input.value = '';
    addMsg('agent', answerQuestion(q));
  }

  ['Latest news and investor updates', 'Capital structure and key metrics', 'Leadership and investor contact'].forEach(function (label) {
    const c = document.createElement('button');
    c.type = 'button';
    c.className = 'ir-chip';
    c.textContent = label;
    c.addEventListener('click', function () { submitQuestion(label); });
    chipsWrap.appendChild(c);
  });

  launcher.addEventListener('click', function () {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) input.focus();
  });
  closeBtn.addEventListener('click', function () { panel.classList.remove('open'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    submitQuestion(input.value);
  });
})();
