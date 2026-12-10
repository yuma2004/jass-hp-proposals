/* ==========================================================================
   JASS, inc. — Ver3 Hybrid (Swiss Editorial × selective 2.5D parallax)
   Vanilla JS · zero dependencies · natural scroll (no scroll-jacking)
   ========================================================================== */
(() => {
  'use strict';

  window.__jassReady = true;

  const doc = document.documentElement;
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  let reduced = reduceMQ.matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const params = new URLSearchParams(window.location.search);

  /* ------------------------------------------------------------------
     Shared rAF-throttled scroll / resize bus
     ------------------------------------------------------------------ */
  const scrollSubs = [];
  let ticking = false;
  const flush = () => { ticking = false; scrollSubs.forEach((fn) => fn()); };
  const requestFlush = () => { if (!ticking) { ticking = true; requestAnimationFrame(flush); } };
  window.addEventListener('scroll', requestFlush, { passive: true });
  window.addEventListener('resize', requestFlush);

  /* ------------------------------------------------------------------
     Header — polarity + active nav
     ------------------------------------------------------------------ */
  const header = $('.site-header');
  const darkZones = $$('main [data-theme="dark"], .site-footer');
  const navLinks = $$('[data-nav]');
  const navTargets = navLinks.map((a) => document.getElementById(a.dataset.nav));
  let menuOpen = false;

  function updateHeader() {
    if (!header) return;
    if (menuOpen) { header.dataset.theme = 'menu'; return; }
    const probe = 30;
    let dark = false;
    for (const zone of darkZones) {
      const r = zone.getBoundingClientRect();
      if (r.top <= probe && r.bottom >= probe) { dark = true; break; }
    }
    header.dataset.theme = dark ? 'dark' : 'light';
    header.classList.toggle('is-scrolled', window.scrollY > 8);

    const line = window.innerHeight * 0.4;
    let active = -1;
    navTargets.forEach((sec, i) => {
      if (!sec) return;
      const r = sec.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) active = i;
    });
    navLinks.forEach((a, i) => {
      const on = i === active;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  scrollSubs.push(updateHeader);

  /* ------------------------------------------------------------------
     Full-screen vermilion menu takeover
     ------------------------------------------------------------------ */
  function initMenu() {
    const menu = $('#menu');
    const toggle = $('[data-menu-toggle]');
    const label = $('[data-menu-label]');
    if (!menu || !toggle) return;
    const inertTargets = [$('main'), $('.site-footer'), $('.skip-link'), $('.wordmark'), $('.primary-nav'), $('.header-contact'), $('.header-login')].filter(Boolean);
    let lastFocus = null;
    let hideTimer = 0;
    $$('.menu__nav li > a', menu).forEach((a, i) => a.style.setProperty('--i', String(i)));
    const focusables = () => [toggle, ...$$('a[href], button:not([disabled])', menu)];

    function open() {
      if (menuOpen) return;
      menuOpen = true;
      clearTimeout(hideTimer);
      lastFocus = document.activeElement;
      menu.hidden = false;
      void menu.offsetWidth;
      menu.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'メニューを閉じる');
      if (label) label.textContent = 'Close';
      doc.classList.add('menu-open');
      inertTargets.forEach((el) => { el.inert = true; });
      updateHeader();
      window.setTimeout(() => {
        const first = $('.menu__nav a', menu);
        if (first && menuOpen) first.focus({ preventScroll: true });
      }, reduced ? 0 : 320);
    }
    function close(restore = true) {
      if (!menuOpen) return;
      menuOpen = false;
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.removeAttribute('aria-label');
      if (label) label.textContent = 'Menu';
      doc.classList.remove('menu-open');
      inertTargets.forEach((el) => { el.inert = false; });
      hideTimer = window.setTimeout(() => { if (!menuOpen) menu.hidden = true; }, reduced ? 0 : 820);
      updateHeader();
      if (restore && lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
    }
    toggle.addEventListener('click', () => (menuOpen ? close() : open()));
    menu.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) close(false); });
    document.addEventListener('keydown', (e) => {
      if (!menuOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') {
        const list = focusables();
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ------------------------------------------------------------------
     Reveal choreography (line masks + fade-ups)
     ------------------------------------------------------------------ */
  function initReveals() {
    const els = $$('[data-reveal]');
    els.forEach((el) => {
      if (el.dataset.reveal !== 'mask') return;
      $$('.line > span', el).forEach((s, i) => s.style.setProperty('--d', String(i * 95)));
    });
    $$('.mk__rows, .merits, .dilemma').forEach((list) => {
      Array.from(list.children).forEach((li, i) => li.style.setProperty('--d', String((i % 5) * 70)));
    });
    if (reduced || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------
     Manifesto statement — scroll-scrubbed ink
     ------------------------------------------------------------------ */
  function initScrub() {
    const p = $('[data-scrub]');
    if (!p || reduced) return;
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = p.textContent;
    const vis = document.createElement('span');
    vis.setAttribute('aria-hidden', 'true');
    const chars = [];
    for (const c of p.textContent) {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      vis.appendChild(s);
      chars.push(s);
    }
    p.textContent = '';
    p.append(sr, vis);
    let lit = 0;
    scrollSubs.push(() => {
      const r = p.getBoundingClientRect();
      const vh = window.innerHeight;
      const prog = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.35), 0, 1);
      const n = Math.round(prog * chars.length);
      if (n === lit) return;
      if (n > lit) for (let i = lit; i < n; i++) chars[i].classList.add('is-lit');
      else for (let i = n; i < lit; i++) chars[i].classList.remove('is-lit');
      lit = n;
    });
  }

  /* ------------------------------------------------------------------
     Manifesto 1 : 2× bars — JS fallback for browsers without
     CSS scroll-driven animations
     ------------------------------------------------------------------ */
  function initRatioFallback() {
    const sda = !!(window.CSS && CSS.supports && CSS.supports('(animation-timeline: view()) and (animation-range: entry)'));
    const wrap = $('[data-ratio]');
    if (sda || !wrap) return;
    const bars = $$('[data-ratio-bar]', wrap);
    const figs = $$('.ratio__v', wrap);
    scrollSubs.push(() => {
      if (reduced) { bars.forEach((b) => { b.style.width = ''; }); figs.forEach((f) => { f.style.opacity = ''; }); return; }
      const r = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.top > vh * 1.2 || r.bottom < -vh * 0.2) return;
      bars.forEach((b, i) => {
        const p = clamp((vh - r.top) / (vh * 0.75) - 0.15 - i * 0.1, 0, 1);
        const e = 1 - Math.pow(1 - p, 3);
        b.style.width = `calc(var(--to) * ${e.toFixed(4)})`;
      });
      const fp = clamp((vh - r.top) / (vh * 0.6) - 0.2, 0, 1);
      figs.forEach((f) => { f.style.opacity = fp.toFixed(3); });
    });
  }

  /* ------------------------------------------------------------------
     2.5D multi-plane depth engine (zero dependencies)
     · [data-depth-stage] holds planes marked [data-layer]:
         data-scroll  — drift per stage height across the viewport
                        (+ lags behind = background, − leads = foreground)
         data-pointer — px of pointer parallax (fine pointers only)
         data-tilt    — degrees of perspective tilt (fine pointers only)
         data-scale   — constant scale so drifting planes never show edges
     · One rAF loop, gated by IntersectionObserver: off-screen or hidden
       stages are skipped and the loop sleeps when nothing is moving.
     · transform only; prefers-reduced-motion → static planes.
     ------------------------------------------------------------------ */
  function initDepth() {
    const stages = $$('[data-depth-stage]').map((el) => ({
      el,
      windowPointer: el.dataset.depthPointer === 'window',
      layers: $$('[data-layer]', el).map((l) => ({
        el: l,
        scroll: parseFloat(l.dataset.scroll || '0') || 0,
        pointer: parseFloat(l.dataset.pointer || '0') || 0,
        tilt: parseFloat(l.dataset.tilt || '0') || 0,
        scale: parseFloat(l.dataset.scale || '1') || 1,
      })),
      visible: false, px: 0, py: 0, tx: 0, ty: 0,
    }));
    if (!stages.length) return;

    let raf = 0;
    let running = false;
    let pointer = null;
    const usePointer = () => fineMQ.matches && !reduced;

    const still = () => stages.forEach((s) => s.layers.forEach((L) => {
      L.el.style.transform = L.scale !== 1 ? `scale(${L.scale})` : '';
    }));

    function frame() {
      raf = 0;
      const vh = window.innerHeight;
      const live = stages.filter((s) => s.visible);
      // read phase
      const rects = live.map((s) => s.el.getBoundingClientRect());
      let moving = false;
      // write phase
      live.forEach((s, i) => {
        const r = rects[i];
        if (!r.width || !r.height) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        if (usePointer() && pointer) {
          const inside = s.windowPointer || (pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom);
          s.tx = inside ? clamp((pointer.x - (r.left + r.width / 2)) / (r.width / 2), -1, 1) : 0;
          s.ty = inside ? clamp((pointer.y - (r.top + r.height / 2)) / (r.height / 2), -1, 1) : 0;
        } else { s.tx = 0; s.ty = 0; }
        s.px += (s.tx - s.px) * 0.085;
        s.py += (s.ty - s.py) * 0.085;
        if (Math.abs(s.tx - s.px) > 0.0015 || Math.abs(s.ty - s.py) > 0.0015) moving = true;
        else { s.px = s.tx; s.py = s.ty; }
        for (const L of s.layers) {
          const x = s.px * L.pointer;
          const y = -p * L.scroll * r.height + s.py * L.pointer;
          let t = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
          if (L.tilt) t += ` rotateX(${(-s.py * L.tilt).toFixed(3)}deg) rotateY(${(s.px * L.tilt).toFixed(3)}deg)`;
          if (L.scale !== 1) t += ` scale(${L.scale})`;
          L.el.style.transform = t;
        }
      });
      if (moving) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (running && !raf) raf = requestAnimationFrame(frame); };

    const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const s = stages.find((x) => x.el === en.target);
        if (s) s.visible = en.isIntersecting;
      });
      kick();
    }, { rootMargin: '12% 0px 12% 0px' }) : null;

    function start() {
      running = true;
      if (io) stages.forEach((s) => io.observe(s.el));
      else stages.forEach((s) => { s.visible = true; });
      kick();
    }
    function stop() {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (io) io.disconnect();
      stages.forEach((s) => { s.visible = false; s.px = s.py = s.tx = s.ty = 0; });
      still();
    }

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !usePointer()) return;
      pointer = { x: e.clientX, y: e.clientY };
      kick();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { pointer = null; kick(); });
    reduceMQ.addEventListener('change', (e) => { if (e.matches) stop(); else start(); });
    // a tab panel that was hidden becomes measurable → recompute immediately
    document.addEventListener('jass:stage-shown', kick);

    still();
    if (!reduced) start();
  }

  /* ------------------------------------------------------------------
     Hero — reveal + 3-mode dock (highlights the matching 2.5D card)
     ------------------------------------------------------------------ */
  function initHero() {
    const root = $('[data-hero]');
    if (!root) return;
    const reveal = $('[data-hero-reveal]', root);
    requestAnimationFrame(() => requestAnimationFrame(() => reveal && reveal.classList.add('is-in')));

    const btns = $$('[data-hero-mode]', root);
    const cards = $$('[data-card]', root);
    const capK = $('[data-hero-cap-k]', root);
    const capT = $('[data-hero-cap-t]', root);
    const cap = $('[data-hero-cap]', root);
    const MODES = {
      network: { k: 'DISTRIBUTION', cards: ['b'], t: '多数のメディアと、数千〜数万フォロワーを持つアフィリエイターを通じて、広告を「広く」「深く」届けます。' },
      social: { k: 'SOCIAL DIFFUSION · JASS PALETTE', cards: ['a'], t: 'インフルエンサーや生活者の「第三者の声」が拡散の起点に。購入・契約時にSNS口コミが影響する割合は55%です。' },
      converge: { k: 'CONVERSION POINT', cards: ['b', 'c'], t: 'Web申込・来店・本契約——どこを成果にするかを1社ずつ設計し、成果が出た分だけJASSNETで後払い。' },
    };
    function setMode(m, announce = true) {
      const md = MODES[m];
      if (!md) return;
      root.dataset.mode = m;
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.heroMode === m)));
      cards.forEach((c) => c.classList.toggle('is-active', md.cards.includes(c.dataset.card)));
      if (cap) cap.setAttribute('aria-live', announce ? 'polite' : 'off');
      if (capK) capK.textContent = md.k;
      if (capT) capT.textContent = md.t;
    }
    btns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.heroMode)));
    setMode(root.dataset.mode || 'network', false);
    if (cap) requestAnimationFrame(() => cap.setAttribute('aria-live', 'polite'));

    // vermilion signal curves: Card A → Card B, Card C → Card B (layout px, transform-independent)
    const svg = $('[data-hero-links]', root);
    const visual = svg && svg.parentElement;
    const A = $('[data-card="a"]', root);
    const B = $('[data-card="b"]', root);
    const C = $('[data-card="c"]', root);
    if (!svg || !visual || !A || !B || !C) return;
    const curve = (x1, y1, x2, y2) => {
      const dy = Math.max(24, (y2 - y1) * 0.55);
      return `M${x1.toFixed(1)} ${y1.toFixed(1)} C${x1.toFixed(1)} ${(y1 + dy).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - dy).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    };
    function draw() {
      const w = visual.clientWidth;
      const h = visual.clientHeight;
      if (!w || !h || getComputedStyle(svg).display === 'none') return;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const aD = curve(A.offsetLeft + A.offsetWidth * 0.5, A.offsetTop + A.offsetHeight, B.offsetLeft + B.offsetWidth * 0.26, B.offsetTop - 10);
      const cD = curve(C.offsetLeft + C.offsetWidth * 0.5, C.offsetTop + C.offsetHeight, B.offsetLeft + B.offsetWidth * 0.78, B.offsetTop - 10);
      $$('[data-link="a"]', svg).forEach((p) => p.setAttribute('d', aD));
      $$('[data-link="c"]', svg).forEach((p) => p.setAttribute('d', cD));
    }
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(visual);
    window.addEventListener('resize', draw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    draw();
  }

  /* ------------------------------------------------------------------
     Services — WAI-ARIA tabs (no scroll-jacking)
     ← / → / Home / End on the tablist, prev / next buttons, counter,
     progress bar. Panels animate in with transform + opacity only.
     ------------------------------------------------------------------ */
  function initServices() {
    const root = $('[data-svc]');
    if (!root) return;
    const tabs = $$('[role="tab"]', root);
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const n = tabs.length;
    if (!n || panels.some((p) => !p)) return;
    const prevBtn = $('[data-svc-prev]', root);
    const nextBtn = $('[data-svc-next]', root);
    const fill = $('[data-svc-fill]', root);
    const countEl = $('[data-svc-current]', root);
    const status = $('[data-svc-status]', root);
    const names = tabs.map((t) => ($('.svc__tab-full', t) || t).textContent.trim());
    let active = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));

    function select(i, opts = {}) {
      i = clamp(i, 0, n - 1);
      const changed = i !== active;
      active = i;
      tabs.forEach((t, k) => {
        const on = k === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
        if (!on) panels[k].classList.remove('is-entering');
      });
      if (changed && !reduced) {
        const p = panels[i];
        p.classList.remove('is-entering');
        void p.offsetWidth;
        p.classList.add('is-entering');
      }
      if (countEl) countEl.textContent = String(i + 1).padStart(2, '0');
      if (fill) fill.style.transform = `scaleX(${((i + 1) / n).toFixed(4)})`;
      if (prevBtn) prevBtn.setAttribute('aria-disabled', String(i === 0));
      if (nextBtn) nextBtn.setAttribute('aria-disabled', String(i === n - 1));
      if (opts.focus) tabs[i].focus();
      if (opts.announce && status) status.textContent = `${i + 1} / ${n}：${names[i]}`;
      document.dispatchEvent(new CustomEvent('jass:stage-shown'));
    }
    panels.forEach((p) => p.addEventListener('animationend', (e) => { if (e.target.classList.contains('svc-stage')) p.classList.remove('is-entering'); }));
    tabs.forEach((t, k) => t.addEventListener('click', () => select(k)));
    const tablist = $('[role="tablist"]', root);
    if (tablist) tablist.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      let next = null;
      if (e.key === 'ArrowRight') next = (active + 1) % n;
      else if (e.key === 'ArrowLeft') next = (active - 1 + n) % n;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = n - 1;
      if (next === null) return;
      e.preventDefault();
      select(next, { focus: true });
    });
    if (prevBtn) prevBtn.addEventListener('click', () => { if (active > 0) select(active - 1, { announce: true }); });
    if (nextBtn) nextBtn.addEventListener('click', () => { if (active < n - 1) select(active + 1, { announce: true }); });
    root.__svc = { select, get active() { return active; } };
    select(active);
  }

  /* ------------------------------------------------------------------
     Performance model — conversion ladder
     表示 → クリック → Web申込 → 来店 → 本契約. The chosen gate splits the
     columns into ¥0 (before) / ¥ 後払い (gate) / 対象外 (after).
     Radios are the source of truth; ladder columns are a pointer shortcut.
     ------------------------------------------------------------------ */
  const GATES = { web: 2, visit: 3, contract: 4 };

  function initSim() {
    const sim = $('[data-sim]');
    if (!sim) return;
    const out = $('[data-sim-readout]', sim);
    const ladder = $('[data-ladder]', sim);
    const steps = ladder ? $$('.ladder__step', ladder) : [];
    const cells = ladder ? $$('.ladder__cells li', ladder) : [];
    const CELL = { pre: '¥0', gate: '¥ 発生', post: '—' };
    const radios = $$('input[name="gate"]', sim);
    const COPY = {
      web: { label: 'Web申込', text: '広告が表示・クリックされるだけなら ¥0。Webでの申し込みが1件完了するごとに、広告費を後払いします。' },
      visit: { label: '来店', text: '申し込みまでは ¥0。お客様が実際に来店した1件ごとに、広告費を後払いします。' },
      contract: { label: '本契約', text: '来店までは ¥0。本契約が1件成立するごとに、広告費を後払いします。' },
    };
    const render = (gate) => {
      const c = COPY[gate];
      if (!c) return;
      const gi = GATES[gate];
      sim.dataset.gate = gate;
      const state = (i) => (i < gi ? 'pre' : i === gi ? 'gate' : 'post');
      steps.forEach((el, i) => { el.dataset.s = state(i); });
      cells.forEach((el, i) => { el.dataset.s = state(i); el.textContent = CELL[state(i)]; });
      if (out) {
        out.textContent = '';
        const b = document.createElement('b');
        b.textContent = `成果地点：${c.label}`;
        out.append(b, document.createTextNode(` — ${c.text}`));
      }
    };
    if (ladder) ladder.addEventListener('click', (e) => {
      const hit = e.target.closest('[data-pick]');
      if (!hit) return;
      const r = radios.find((x) => x.value === hit.dataset.pick);
      if (r) r.checked = true;
      render(hit.dataset.pick);
    });
    radios.forEach((input) => input.addEventListener('change', () => { if (input.checked) render(input.value); }));
    if (out) out.setAttribute('aria-live', 'off');
    const checked = radios.find((x) => x.checked);
    render(checked ? checked.value : 'web');
    if (out) requestAnimationFrame(() => out.setAttribute('aria-live', 'polite'));
  }

  /* ------------------------------------------------------------------
     Market — 55 / 100 cells
     ------------------------------------------------------------------ */
  function initCells() {
    const grid = $('[data-cells]');
    if (!grid) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 100; i++) {
      const s = document.createElement('span');
      if (i < 55) { s.className = 'is-on'; s.style.setProperty('--k', String(i)); }
      frag.appendChild(s);
    }
    grid.appendChild(frag);
  }

  /* ------------------------------------------------------------------
     Contact — honest mailto draft + copy builder (never claims "sent")
     ------------------------------------------------------------------ */
  function initContact() {
    const form = $('[data-contact-form]');
    if (!form) return;
    const status = $('[data-form-status]', form);
    const previewText = $('[data-preview-text]', form);
    const copyBtn = $('[data-action="copy"]', form);
    const TO = 'contact@jass-inc.com';
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const read = () => {
      const fd = new FormData(form);
      const v = (k) => String(fd.get(k) || '').trim();
      return {
        topic: v('topic'), about: v('about'), company: v('company'), name: v('name'),
        email: v('email'), tel: v('tel'), message: v('message'), consent: fd.get('consent') !== null,
      };
    };
    const subjectOf = (d) => {
      const head = d.topic ? d.topic.replace(/（.*?）/g, '') : 'ご相談';
      const who = [d.company, d.name ? `${d.name} 様` : ''].filter(Boolean).join(' ');
      return `【お問い合わせ】${head}${who ? ` / ${who}` : ''}`;
    };
    const bodyOf = (d) => [
      '株式会社JASS 御中', '',
      `■ ご相談種別：${d.topic || '（未選択）'}`,
      `■ 関連する事業：${d.about || '指定なし'}`,
      `■ 会社名・媒体名：${d.company || '—'}`,
      `■ お名前：${d.name || '（未入力）'}`,
      `■ メールアドレス：${d.email || '（未入力）'}`,
      `■ 電話番号：${d.tel || '—'}`, '',
      '■ ご相談内容：', d.message || '（未入力）', '',
      '――', 'プライバシーポリシーに同意のうえ送信します。',
    ].join('\n');
    const fullText = (d) => `宛先：${TO}\n件名：${subjectOf(d)}\n\n${bodyOf(d)}`;
    const updatePreview = () => { if (previewText) previewText.textContent = fullText(read()); };

    const setError = (name, msg) => {
      const holder = $(`[data-error-for="${name}"]`, form);
      if (holder) holder.textContent = msg || '';
      if (name === 'topic') {
        const fs = $('.form__group--radio', form);
        if (fs) { if (msg) fs.setAttribute('aria-invalid', 'true'); else fs.removeAttribute('aria-invalid'); }
        return;
      }
      const field = form.elements[name];
      if (field && field.setAttribute) {
        if (msg) field.setAttribute('aria-invalid', 'true');
        else field.removeAttribute('aria-invalid');
      }
    };
    const validate = () => {
      const d = read();
      const errs = [];
      if (!d.topic) errs.push(['topic', 'ご相談種別を選択してください。']);
      if (!d.name) errs.push(['name', 'お名前を入力してください。']);
      if (!d.email) errs.push(['email', 'メールアドレスを入力してください。']);
      else if (!EMAIL_RE.test(d.email)) errs.push(['email', 'メールアドレスの形式をご確認ください（例：name@example.com）。']);
      if (!d.message) errs.push(['message', 'ご相談内容を入力してください。']);
      if (!d.consent) errs.push(['consent', 'プライバシーポリシーへの同意が必要です。']);
      ['topic', 'name', 'email', 'message', 'consent'].forEach((k) => setError(k, ''));
      errs.forEach(([k, m]) => setError(k, m));
      if (!errs.length) return null;
      const firstName = errs[0][0];
      return firstName === 'topic' ? $('input[name="topic"]', form) : form.elements[firstName];
    };
    const setStatus = (state, html) => {
      if (!status) return;
      status.dataset.state = state;
      status.innerHTML = html;
    };

    form.addEventListener('input', (e) => {
      const k = e.target && e.target.name;
      if (k) {
        const holder = $(`[data-error-for="${k}"]`, form);
        if (holder && holder.textContent) setError(k, '');
      }
      updatePreview();
    });
    form.addEventListener('change', updatePreview);

    /* Delivery mode
       · data-endpoint="" (default, static preview): no backend exists, so the
         primary button opens a mailer draft — never a fake "sent" message.
       · data-endpoint="https://…": real in-site submission via fetch POST.
         "送信が完了しました" is shown only after an HTTP 2xx response. */
    const endpoint = String(form.dataset.endpoint || '').trim();
    const submitBtn = $('[data-action="submit"]', form);
    const submitLabel = $('[data-submit-label]', form);
    const submitIcon = $('[data-submit-icon]', form);
    const how = $('[data-form-how]', form);
    if (endpoint) {
      if (submitLabel) submitLabel.textContent = 'この内容で送信する';
      if (submitIcon) submitIcon.textContent = '→';
      if (submitBtn) submitBtn.dataset.cursor = 'SEND';
      if (how) how.textContent = '送信ボタンを押すと、入力内容が株式会社JASSへ送信されます。送信完了の表示が出るまで、画面を閉じずにお待ちください。うまく送信できない場合は、文面のコピーやお電話もご利用いただけます。';
    }

    const openMailer = (d) => {
      const url = `mailto:${TO}?subject=${encodeURIComponent(subjectOf(d))}&body=${encodeURIComponent(bodyOf(d))}`;
      const tooLong = url.length > 1900;
      window.location.href = url;
      setStatus('info',
        '<strong>メールソフトでの下書き作成を開始しました。この時点では、まだ送信されていません。</strong><br>' +
        'メールソフトの画面で内容をご確認のうえ、送信してください。' +
        (tooLong ? '<br>※ ご相談内容が長いため、一部のメールソフトでは本文が途中で切れる場合があります。「問い合わせ内容をコピー」もご利用ください。' : ''));
    };

    let sending = false;
    const postToEndpoint = async (d) => {
      sending = true;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.setAttribute('aria-busy', 'true'); }
      setStatus('info', '<strong>送信しています…</strong> 画面を閉じずにお待ちください。');
      const ctrl = 'AbortController' in window ? new AbortController() : null;
      const timer = ctrl ? window.setTimeout(() => ctrl.abort(), 15000) : 0;
      let ok = false;
      let code = 0;
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            topic: d.topic, about: d.about, company: d.company, name: d.name,
            email: d.email, tel: d.tel, message: d.message, consent: d.consent,
            subject: subjectOf(d), page: window.location.href,
          }),
          signal: ctrl ? ctrl.signal : undefined,
        });
        code = res.status;
        ok = res.status >= 200 && res.status < 300;
      } catch (_) {
        ok = false;
      } finally {
        window.clearTimeout(timer);
        sending = false;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.removeAttribute('aria-busy'); }
      }
      if (ok) {
        setStatus('success',
          '<strong>送信が完了しました。お問い合わせありがとうございます。</strong><br>' +
          '内容を確認のうえ、担当者よりご連絡いたします。');
        form.reset();
        updatePreview();
      } else {
        setStatus('error',
          `<strong>送信できませんでした${code ? `（エラー ${code}）` : ''}。</strong>内容はまだ届いていません。<br>` +
          'お手数ですが、もう一度お試しいただくか、「問い合わせ内容をコピー」して contact@jass-inc.com 宛にお送りいただくか、お電話（050-1721-5801）でご連絡ください。');
      }
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (sending) return;
      const invalid = validate();
      if (invalid) {
        setStatus('error', '入力内容をご確認ください。未入力または形式に誤りのある項目があります。');
        invalid.focus();
        return;
      }
      const d = read();
      if (endpoint) postToEndpoint(d);
      else openMailer(d);
    });

    const copyText = async (text) => {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
      ta.remove();
      return ok;
    };
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const invalid = validate();
        if (invalid) {
          setStatus('error', '入力内容をご確認ください。未入力または形式に誤りのある項目があります。');
          invalid.focus();
          return;
        }
        let ok = false;
        try { ok = await copyText(fullText(read())); } catch (_) { ok = false; }
        if (ok) {
          setStatus('info', '<strong>問い合わせ文面をクリップボードにコピーしました。</strong><br>メールに貼り付け、contact@jass-inc.com 宛に送信してください（まだ送信はされていません）。');
        } else {
          const details = $('.form__preview', form);
          if (details) details.open = true;
          setStatus('error', 'コピーできませんでした。お手数ですが、下記のプレビュー文面を選択してコピーしてください。');
          if (previewText) previewText.focus();
        }
      });
    }

    // Prefill from service / model / hero links
    $$('[data-topic]').forEach((link) => {
      link.addEventListener('click', () => {
        const radio = $(`input[name="topic"][data-topic-key="${link.dataset.topic}"]`, form);
        if (radio) { radio.checked = true; setError('topic', ''); }
        const sel = form.elements.about;
        if (sel && link.dataset.about) sel.value = link.dataset.about;
        updatePreview();
      });
    });
    updatePreview();
  }

  /* ------------------------------------------------------------------
     Custom cursor indicator (fine pointer only)
     ------------------------------------------------------------------ */
  function initCursor() {
    if (!fineMQ.matches || reduced) return;
    const el = $('.cursor');
    if (!el) return;
    const label = $('.cursor__label', el);
    doc.classList.add('has-cursor');
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0, current = null;
    const loop = () => {
      x = lerp(x, tx, 0.24);
      y = lerp(y, ty, 0.24);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = (Math.abs(x - tx) > 0.1 || Math.abs(y - ty) > 0.1) ? requestAnimationFrame(loop) : 0;
    };
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!el.classList.contains('is-ready')) { x = tx; y = ty; el.classList.add('is-ready'); }
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    const INTERACTIVE = '[data-cursor], a[href], button, label, summary, select';
    const set = (t) => {
      current = t;
      if (t && t.dataset && t.dataset.cursor) {
        label.textContent = t.dataset.cursor;
        el.classList.add('is-label');
        el.classList.remove('is-hover');
      } else if (t) {
        el.classList.remove('is-label');
        el.classList.add('is-hover');
      } else {
        el.classList.remove('is-label', 'is-hover');
      }
    };
    document.addEventListener('pointerover', (e) => {
      const t = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
      if (t !== current) set(t);
    });
    document.documentElement.addEventListener('pointerleave', () => el.classList.remove('is-ready'));
    window.addEventListener('pointerdown', () => el.classList.add('is-down'));
    window.addEventListener('pointerup', () => el.classList.remove('is-down'));
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  function boot() {
    initCells();
    initMenu();

    initScrub();
    initRatioFallback();
    initHero();
    initServices();
    initDepth();
    initSim();
    initContact();
    initCursor();
    initReveals();
    updateHeader();
    flush();
  }
  reduceMQ.addEventListener('change', (e) => { reduced = e.matches; });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
