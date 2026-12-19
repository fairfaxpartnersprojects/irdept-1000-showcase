/* IR Dept Interactive On-Site Demo IR Agent, Mobile Navigation, Deck & Forms */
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

  // 2. Subscribe & Contact Forms (Demo Only)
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
          ? 'Demo form only: inquiry captured locally for preview testing (not connected to live issuer email systems).'
          : 'Demo form only: subscription preview recorded locally (not connected to live issuer distribution lists).';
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

  // 5. Working On-Site Demo IR Agent (Grounded in Page Disclosures)
  const data = window.__IR_DATA__;
  if (!data) return;

  const isSim = data.mode === 'simulation';
  const scopeText = isSim
    ? 'Demo IR Agent: Answers are grounded strictly in this simulated issuer profile (fictional company and synthetic data). Not connected to live systems.'
    : 'Demo IR Agent: Answers are grounded strictly in this preview page\'s public disclosures. Not connected to live issuer systems.';

  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'ir-agent-launcher';
  launcher.setAttribute('aria-label', 'Ask ' + data.name + ' Demo IR Agent');
  launcher.textContent = 'Ask ' + data.short + ' IR Agent';

  const panel = document.createElement('section');
  panel.className = 'ir-agent-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', data.name + ' On-Site Demo IR Agent');
  panel.innerHTML =
    '<div class="ir-agent-head">' +
      '<strong>' + data.name + ' Demo IR Agent</strong>' +
      '<button type="button" class="ir-agent-close" aria-label="Close IR Agent">Close</button>' +
    '</div>' +
    '<div class="ir-agent-scope"><strong>Preview Scope:</strong> ' +
      (isSim
        ? 'Grounded strictly in this simulated issuer profile (fictional data). Not connected to live systems.'
        : 'Grounded strictly in this preview page&#39;s public disclosures. Not connected to live issuer systems.') +
    '</div>' +
    '<div class="ir-agent-msgs" aria-live="polite"></div>' +
    '<div class="ir-agent-chips"></div>' +
    '<form class="ir-agent-form">' +
      '<input type="text" placeholder="Ask what ' + data.short + ' does, news, metrics, leadership..." aria-label="Ask an investor question" />' +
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

  addMsg(
    'agent',
    (isSim
      ? 'Welcome to the ' + data.name + ' simulated IR preview. '
      : 'Welcome to the ' + data.name + ' unofficial IR preview. ') +
    'Ask me what ' + data.name + ' does, or ask about news releases, key metrics, leadership, or the investor presentation. ' +
    scopeText
  );

  // Build searchable corpus from structured page disclosures
  function buildSnippets() {
    const out = [];
    if (data.thesis) out.push({ tag: 'overview', text: data.thesis });
    (data.about || []).forEach(function (p) { if (p) out.push({ tag: 'about', text: p }); });
    (data.points || []).forEach(function (p) { if (p) out.push({ tag: 'operations', text: p }); });
    (data.projects || []).forEach(function (p) { if (p) out.push({ tag: 'project', text: 'Core asset / project: ' + p }); });
    (data.highlights || []).forEach(function (p) { if (p) out.push({ tag: 'highlight', text: p }); });
    (data.news || []).forEach(function (n) {
      out.push({ tag: 'news', text: (n.date ? n.date + ': ' : '') + n.headline + (n.summary ? '. ' + n.summary : '') });
    });
    (data.kpis || []).forEach(function (k) {
      out.push({ tag: 'kpi', text: k.label + ': ' + k.value + (k.sub ? ' (' + k.sub + ')' : '') });
    });
    (data.facts || []).forEach(function (f) {
      out.push({ tag: 'fact', text: f[0] + ': ' + f[1] });
    });
    (data.leaders || []).forEach(function (l) {
      out.push({ tag: 'leader', text: l.name + ', ' + l.role });
    });
    return out;
  }

  const STOP = new Set([
    'what','does','do','is','are','the','a','an','of','to','in','for','on','with','about','tell','me',
    'can','you','how','who','where','when','why','their','its','this','that','and','or','by','at','from'
  ]);

  function tokenize(str) {
    return (str || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter(function (w) {
      return w.length >= 3 && !STOP.has(w);
    });
  }

  function overviewAnswer() {
    const parts = [];
    if (data.about && data.about.length) {
      parts.push(data.about[0]);
      if (data.about.length > 1) parts.push(data.about[1]);
    } else if (data.thesis) {
      parts.push(data.thesis);
    } else {
      parts.push(data.name + ' operates in ' + data.sectorLabel + ' and is headquartered in ' + data.hq + '.');
    }
    if (data.points && data.points.length) {
      parts.push('Key disclosed highlights: ' + data.points.slice(0, 2).join(' '));
    } else if (data.projects && data.projects.length) {
      parts.push('Simulated core assets include: ' + data.projects.join(', ') + '.');
    }
    parts.push(isSim
      ? '(Scope note: fictional issuer profile built for IR Dept architecture simulation; not a live company.)'
      : '(Scope note: grounded in publicly available disclosures published on this preview page; not connected to live issuer systems.)');
    return parts.join(' ');
  }

  function answerQuestion(qRaw) {
    const q = (qRaw || '').trim().toLowerCase();
    const tokens = tokenize(q);

    // 1. Direct "what does <company> do" / company overview / business / technology / operations
    if (
      /whats+(does|do|is)/.test(q) ||
      /tells+mes+about|whos+iss+thes+company|companys+overview|businesss+model|whats+theys+do|abouts+thes+company/.test(q) ||
      (/(overview|about|business|technology|product|products|mission|operations|projects)/.test(q) && !/news|release|leader|ceo|deck|slide|contact|price|share|stock/.test(q))
    ) {
      // Check if they asked "what is the share price / stock / ticker / raise / news / ceo"
      if (/price|share|stock|ticker|market cap|raise|offering|valuation/.test(q)) {
        // fall through to capital/metrics
      } else if (/ceo|founder|president|chairman|leader|management/.test(q)) {
        // fall through to leadership
      } else {
        return overviewAnswer();
      }
    }

    // 2. Specific news item keyword match (e.g. "Trafigura", "U.S. Army", "Eni", "Lonestar")
    const newsList = data.news || [];
    if (tokens.length) {
      const matchedNews = newsList.filter(function (n) {
        const hay = ((n.headline || '') + ' ' + (n.summary || '')).toLowerCase();
        return tokens.some(function (t) { return t.length >= 4 && hay.indexOf(t) !== -1; });
      });
      if (matchedNews.length && (/news|release|deal|contract|partner|update|announce|recent|press|milestone/.test(q) || matchedNews.length === 1)) {
        const lines = matchedNews.slice(0, 2).map(function (n) {
          return n.date + ' - ' + n.headline + (n.summary ? ': ' + n.summary : '');
        });
        return 'From the ' + data.name + ' preview Newsroom: ' + lines.join(' | ') + '. (Grounded in preview page disclosures only.)';
      }
    }

    // 3. General newsroom query
    if (/news|update|release|announce|recent|press|milestone/.test(q)) {
      const top = newsList.slice(0, 3).map(function (n) {
        return n.date + ': ' + n.headline + (n.summary ? ' (' + n.summary + ')' : '');
      }).join('; ');
      return data.name + ' preview newsroom items: ' + top + '. Full release summaries are available in the Newsroom section. (Preview scope only.)';
    }

    // 4. Leadership / management / board
    if (/leader|ceo|management|board|team|director|executive|founder|govern|chairman|president/.test(q)) {
      const people = (data.leaders || []).map(function (l) { return l.name + ' (' + l.role + ')'; }).join(', ');
      const note = data.leaderNote ? ' Note: ' + data.leaderNote : '';
      return data.name + ' leadership listed on this page: ' + people + '.' + note + ' (Preview scope only.)';
    }

    // 5. Capital structure / metrics / KPIs / offering / share price
    if (/capital|share|stock|ticker|raise|offer|financial|revenue|metric|kpi|investor|market|cap|price|valuation|dealmaker|funding/.test(q)) {
      const k = (data.kpis || []).map(function (x) {
        return x.label + ': ' + x.value + (x.sub ? ' (' + x.sub + ')' : '');
      }).join('; ');
      const f = (data.facts || []).slice(0, 4).map(function (x) { return x[0] + ': ' + x[1]; }).join('; ');
      const prefix = isSim ? '[Simulated Market Data - Fictional Issuer] ' : '';
      const note = data.factsNote ? ' Source note: ' + data.factsNote : '';
      return prefix + data.name + ' disclosed metrics: ' + k + '. Corporate facts: ' + f + '.' + note;
    }

    // 6. Investor deck / presentation
    if (/deck|presentation|slide|fact sheet/.test(q)) {
      return 'The ' + data.name + ' Investor Presentation is available as an interactive 9-slide deck on the Presentation page (deck.html), covering corporate overview, operations, key metrics, news milestones, leadership, and investor contact.';
    }

    // 7. Contact / HQ / phone / email / subscribe
    if (/contact|email|phone|transfer|portal|hq|headquarter|location|where|subscribe/.test(q)) {
      return data.name + ' is listed as headquartered in ' + data.hq + '. This staged preview includes demonstration contact and subscribe forms only; it is not connected to live issuer telephony, email inboxes, or transfer agents.';
    }

    // 8. Keyword-scored search over all page disclosures
    if (tokens.length) {
      const snippets = buildSnippets();
      const scored = snippets.map(function (s) {
        const low = s.text.toLowerCase();
        let score = 0;
        tokens.forEach(function (t) {
          if (low.indexOf(t) !== -1) score += (t.length >= 5 ? 2 : 1);
        });
        return { score: score, text: s.text };
      }).filter(function (x) { return x.score > 0; }).sort(function (a, b) { return b.score - a.score; });

      if (scored.length) {
        return 'Based on this preview page\'s disclosures for ' + data.name + ': ' +
          scored.slice(0, 2).map(function (x) { return x.text; }).join(' ') +
          ' (Demo IR Agent scope: page disclosures only.)';
      }
    }

    // 9. Honest out-of-scope disclosure (never fabricate)
    return 'That question is outside the scope of this ' + (isSim ? 'simulated issuer profile' : 'preview page\'s public disclosures') +
      ' for ' + data.name + '. I can only answer from the content published on this page (what ' + data.name +
      ' does, disclosed metrics, news releases, leadership, presentation, and headquarters). Not connected to live issuer systems.';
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

  ['What does ' + data.short + ' do?', 'Latest news and updates', 'Key metrics and facts'].forEach(function (label) {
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
