/* ==========================================================================
   JASSNET / 株式会社JASS  ASP Service Site
   Vanilla JS, no build step. All visuals are Canvas / CSS / SVG.
   ========================================================================== */
(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => reduceMotionQuery.matches;

  const $ = (sel, ctx = doc) => ctx.querySelector(sel);
  const $$ = (sel, ctx = doc) => Array.from(ctx.querySelectorAll(sel));

  /* ------------------------------------------------------------------------
     1. Atmospheric orbital cobalt-navy glow canvas
     ------------------------------------------------------------------------ */
  const SAPPHIRE = [30, 58, 138];
  const COBALT = [37, 99, 235];
  const CYAN = [56, 189, 248];
  const INDIGO = [49, 46, 129];

  // Volumetric halo clouds + sweeping circular light arcs over midnight navy.
  const AURA_PRESETS = {
    hero: {
      base: '#040814',
      orbs: [
        { color: SAPPHIRE, x: 0.56, y: 0.36, rx: 0.72, ry: 0.62, alpha: 0.88, driftX: 0.05, driftY: 0.04, speed: 0.11, phase: 0.2 },
        { color: COBALT, x: 0.66, y: 0.3, rx: 0.48, ry: 0.44, alpha: 0.74, driftX: 0.06, driftY: 0.05, speed: 0.14, phase: 1.8 },
        { color: CYAN, x: 0.76, y: 0.24, rx: 0.34, ry: 0.3, alpha: 0.36, driftX: 0.05, driftY: 0.04, speed: 0.16, phase: 3.1 },
        { color: INDIGO, x: 0.24, y: 0.52, rx: 0.56, ry: 0.5, alpha: 0.58, driftX: 0.04, driftY: 0.05, speed: 0.09, phase: 4.4 },
      ],
      arcs: [
        { color: COBALT, cx: 0.82, cy: 0.86, r: 0.74, width: 0.15, alpha: 0.52, speed: 0.1, phase: 0.4, tilt: 0.08 },
        { color: CYAN, cx: 0.84, cy: 0.88, r: 0.68, width: 0.055, alpha: 0.58, speed: 0.13, phase: 1.5, tilt: 0.08 },
        { color: SAPPHIRE, cx: 0.18, cy: -0.1, r: 0.68, width: 0.18, alpha: 0.46, speed: 0.08, phase: 2.8, tilt: -0.06 },
      ],
      vignette: [
        { x: 0.0, y: 1.02, r: 0.54, a: 0.82 },
        { x: 1.0, y: 0.0, r: 0.38, a: 0.42 },
      ],
    },
    closing: {
      base: '#040814',
      orbs: [
        { color: SAPPHIRE, x: 0.5, y: 0.32, rx: 0.76, ry: 0.58, alpha: 0.9, driftX: 0.05, driftY: 0.03, speed: 0.1, phase: 0.9 },
        { color: COBALT, x: 0.42, y: 0.36, rx: 0.48, ry: 0.42, alpha: 0.72, driftX: 0.06, driftY: 0.04, speed: 0.13, phase: 2.3 },
        { color: CYAN, x: 0.62, y: 0.28, rx: 0.32, ry: 0.28, alpha: 0.34, driftX: 0.05, driftY: 0.04, speed: 0.15, phase: 3.9 },
      ],
      arcs: [
        { color: COBALT, cx: 0.5, cy: 1.18, r: 0.86, width: 0.18, alpha: 0.5, speed: 0.09, phase: 1.1, tilt: 0.0 },
        { color: CYAN, cx: 0.5, cy: 1.18, r: 0.82, width: 0.05, alpha: 0.54, speed: 0.12, phase: 2.4, tilt: 0.0 },
      ],
      vignette: [
        { x: 0.0, y: 0.0, r: 0.36, a: 0.68 },
        { x: 1.0, y: 0.0, r: 0.36, a: 0.68 },
        { x: 0.5, y: 1.15, r: 0.58, a: 0.75 },
      ],
    },
  };

  class AuraField {
    constructor(canvas, preset) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.preset = preset;
      this.scale = window.innerWidth > 1400 ? 0.42 : 0.52;
      this.visible = false;
      this.running = false;
      this.raf = 0;
      this.lastFrame = 0;
      this.start = performance.now() - 8000;
      this.tick = this.tick.bind(this);

      this.resize();
      this.draw(this.time());
      canvas.classList.add('is-ready');

      if ('ResizeObserver' in window) {
        this.ro = new ResizeObserver(() => {
          this.resize();
          this.draw(this.time());
        });
        this.ro.observe(canvas.parentElement);
      }
      if ('IntersectionObserver' in window) {
        this.io = new IntersectionObserver((entries) => {
          this.visible = entries[0].isIntersecting;
          this.update();
        });
        this.io.observe(canvas.parentElement);
      }
    }

    time() {
      return prefersReducedMotion() ? 12 : (performance.now() - this.start) / 1000;
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * this.scale));
      const h = Math.max(1, Math.round(rect.height * this.scale));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }

    update() {
      const shouldRun = this.visible && !doc.hidden && !prefersReducedMotion();
      if (shouldRun && !this.running) {
        this.running = true;
        this.raf = requestAnimationFrame(this.tick);
      } else if (!shouldRun && this.running) {
        this.running = false;
        cancelAnimationFrame(this.raf);
      }
      if (!shouldRun) this.draw(this.time());
    }

    tick(now) {
      if (!this.running) return;
      if (now - this.lastFrame > 32) {
        this.lastFrame = now;
        this.draw(this.time());
      }
      this.raf = requestAnimationFrame(this.tick);
    }

    draw(t) {
      const { ctx, canvas, preset } = this;
      const W = canvas.width;
      const H = canvas.height;
      const diag = Math.hypot(W, H);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = preset.base;
      ctx.fillRect(0, 0, W, H);

      // 1. Soft drifting volumetric aura orbs
      ctx.globalCompositeOperation = 'screen';
      for (const orb of preset.orbs) {
        const ox = (orb.x + Math.sin(t * orb.speed + orb.phase) * orb.driftX) * W;
        const oy = (orb.y + Math.cos(t * orb.speed * 0.85 + orb.phase) * orb.driftY) * H;
        const rx = orb.rx * Math.max(W, H * 1.15);
        const ry = orb.ry * Math.max(H, W * 0.7);
        const [r, g, b] = orb.color;

        ctx.save();
        ctx.translate(ox, oy);
        ctx.scale(1, ry / rx);
        const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        rg.addColorStop(0, `rgba(${r},${g},${b},${orb.alpha})`);
        rg.addColorStop(0.45, `rgba(${r},${g},${b},${orb.alpha * 0.42})`);
        rg.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Smooth orbital light arcs (concentric radial ring bands)
      ctx.globalCompositeOperation = 'lighter';
      for (const arc of preset.arcs) {
        const cx = (arc.cx + Math.sin(t * arc.speed + arc.phase) * 0.025) * W;
        const cy = (arc.cy + Math.cos(t * arc.speed * 0.8 + arc.phase) * 0.025) * H;
        const radius = arc.r * Math.min(W, H * 1.28);
        const band = arc.width * Math.min(W, H * 1.28);
        const rIn = Math.max(1, radius - band);
        const rOut = radius + band;
        const [r, g, b] = arc.color;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(arc.tilt + Math.sin(t * 0.06 + arc.phase) * 0.03);
        ctx.scale(1.18, 0.92);
        const rg = ctx.createRadialGradient(0, 0, rIn, 0, 0, rOut);
        rg.addColorStop(0, `rgba(${r},${g},${b},0)`);
        rg.addColorStop(0.32, `rgba(${r},${g},${b},${arc.alpha * 0.28})`);
        rg.addColorStop(0.5, `rgba(${r},${g},${b},${arc.alpha})`);
        rg.addColorStop(0.68, `rgba(${r},${g},${b},${arc.alpha * 0.28})`);
        rg.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(0, 0, rOut, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Soft midnight shadow pools for high text contrast
      ctx.globalCompositeOperation = 'source-over';
      for (const v of preset.vignette) {
        const vx = v.x * W;
        const vy = v.y * H;
        const vr = v.r * diag;
        const rg = ctx.createRadialGradient(vx, vy, 0, vx, vy, vr);
        rg.addColorStop(0, `rgba(4,8,20,${v.a})`);
        rg.addColorStop(0.55, `rgba(4,8,20,${v.a * 0.52})`);
        rg.addColorStop(1, 'rgba(4,8,20,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
      }
    }
  }

  const beamFields = [];
  function initBeams() {
    $$('canvas[data-beams]').forEach((canvas) => {
      const preset = AURA_PRESETS[canvas.dataset.beams];
      if (!preset || !canvas.getContext) return;
      try {
        beamFields.push(new AuraField(canvas, preset));
      } catch (err) {
        // Canvas unavailable: the CSS gradient fallback remains visible.
        canvas.remove();
      }
    });
    doc.addEventListener('visibilitychange', () => beamFields.forEach((f) => f.update()));
    const onMotionChange = () => beamFields.forEach((f) => f.update());
    if (reduceMotionQuery.addEventListener) reduceMotionQuery.addEventListener('change', onMotionChange);
    else if (reduceMotionQuery.addListener) reduceMotionQuery.addListener(onMotionChange);
  }

  /* ------------------------------------------------------------------------
     2. Adaptive header polarity + scroll spy
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = $('[data-header]');
    if (!header) return;
    const themed = $$('main > [data-theme], footer[data-theme]');
    const navLinks = $$('[data-nav]');
    const drawerLinks = $$('[data-drawer-link]');
    const spyIds = navLinks.map((a) => a.getAttribute('href').slice(1));
    const spySections = spyIds.map((id) => doc.getElementById(id)).filter(Boolean);
    let ticking = false;
    let currentId = '';

    function probeY() {
      const bar = $('.glass-nav', header);
      const toggle = $('.menu-toggle', header);
      const el = bar && bar.offsetParent !== null ? bar : toggle;
      if (!el) return 60;
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2;
    }

    function update() {
      ticking = false;
      const y = probeY();
      let theme = 'dark';
      for (const sec of themed) {
        const r = sec.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) {
          theme = sec.dataset.theme;
          break;
        }
      }
      if (header.dataset.theme !== theme) header.dataset.theme = theme;

      const line = window.innerHeight * 0.35;
      let active = spySections[0] ? spySections[0].id : '';
      for (const sec of spySections) {
        if (sec.getBoundingClientRect().top <= line) active = sec.id;
      }
      // At the very bottom, the last section is current
      if (window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 2 && spySections.length) {
        active = spySections[spySections.length - 1].id;
      }
      if (active !== currentId) {
        currentId = active;
        [...navLinks, ...drawerLinks].forEach((a) => {
          if (a.getAttribute('href') === `#${active}`) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
      }
    }

    const request = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }

  /* ------------------------------------------------------------------------
     3. Mobile obsidian glass drawer
     ------------------------------------------------------------------------ */
  const drawerApi = { close: () => {} };

  function initDrawer() {
    const drawer = $('[data-drawer]');
    const openBtn = $('[data-menu-open]');
    const closeBtn = $('[data-menu-close]');
    if (!drawer || !openBtn || !closeBtn) return;
    const main = $('#main');
    const footer = $('.site-footer');
    let lastFocus = null;

    const focusables = () =>
      $$('a[href], button:not([disabled])', drawer).filter((el) => el.offsetParent !== null || el === closeBtn);

    function setInert(on) {
      [main, footer].forEach((el) => {
        if (!el) return;
        if (on) el.setAttribute('inert', '');
        else el.removeAttribute('inert');
      });
    }

    function open() {
      lastFocus = doc.activeElement;
      drawer.dataset.open = 'true';
      openBtn.setAttribute('aria-expanded', 'true');
      doc.body.classList.add('is-locked');
      setInert(true);
      requestAnimationFrame(() => closeBtn.focus());
    }

    function close({ restoreFocus = true } = {}) {
      if (drawer.dataset.open !== 'true') return;
      drawer.dataset.open = 'false';
      openBtn.setAttribute('aria-expanded', 'false');
      doc.body.classList.remove('is-locked');
      setInert(false);
      if (restoreFocus && lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }
    drawerApi.close = close;

    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', () => close());
    $$('[data-drawer-link]', drawer).forEach((a) =>
      a.addEventListener('click', () => close({ restoreFocus: false }))
    );

    drawer.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && doc.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && doc.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    const wide = window.matchMedia('(min-width: 1001px)');
    const onWide = () => {
      if (wide.matches) close({ restoreFocus: false });
    };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
    else if (wide.addListener) wide.addListener(onWide);
  }

  /* ------------------------------------------------------------------------
     4. Accessible tabs (Strengths: vertical / Flow: horizontal)
     ------------------------------------------------------------------------ */
  function initTablist(tablist, onChange) {
    const tabs = $$('[role="tab"]', tablist);
    if (!tabs.length) return;
    const vertical = tablist.getAttribute('aria-orientation') === 'vertical';
    const panelOf = (tab) => doc.getElementById(tab.getAttribute('aria-controls'));

    function select(tab, { focus = false } = {}) {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
        const panel = panelOf(t);
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
      if (onChange) onChange(tab, panelOf(tab));
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        if (tab.getAttribute('aria-selected') !== 'true') select(tab);
      });
    });

    tablist.addEventListener('keydown', (e) => {
      const current = tabs.indexOf(doc.activeElement);
      if (current < 0) return;
      const prevKeys = vertical ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft', 'ArrowUp'];
      const nextKeys = vertical ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight', 'ArrowDown'];
      let next = -1;
      if (nextKeys.includes(e.key)) next = (current + 1) % tabs.length;
      else if (prevKeys.includes(e.key)) next = (current - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next < 0) return;
      e.preventDefault();
      select(tabs[next], { focus: true });
    });
  }

  function initTabs() {
    const capList = $('.capabilities__list[role="tablist"]');
    if (capList) initTablist(capList);

    const flowList = $('#flow [role="tablist"]');
    const flowWrap = $('.flow-panels');
    let flowSeen = false;

    const drawSteps = (panel) => {
      if (!panel) return;
      $$('.flow-panel', flowWrap).forEach((p) => p.classList.remove('is-drawn'));
      // force reflow so the stroke animation replays on every switch
      void panel.offsetWidth;
      panel.classList.add('is-drawn');
    };

    if (flowList) {
      initTablist(flowList, (tab, panel) => {
        if (flowSeen) drawSteps(panel);
      });
    }

    if (flowWrap) {
      const visiblePanel = () => $$('.flow-panel', flowWrap).find((p) => !p.hidden);
      if ('IntersectionObserver' in window && !prefersReducedMotion()) {
        const io = new IntersectionObserver(
          (entries) => {
            if (entries[0].isIntersecting) {
              flowSeen = true;
              drawSteps(visiblePanel());
              io.disconnect();
            }
          },
          { threshold: 0.35 }
        );
        io.observe(flowWrap);
      } else {
        flowSeen = true;
        drawSteps(visiblePanel());
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. Reveal on scroll
     ------------------------------------------------------------------------ */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!items.length) return;

    // Gentle stagger among siblings
    const groups = new Map();
    items.forEach((el) => {
      const list = groups.get(el.parentElement) || [];
      list.push(el);
      groups.set(el.parentElement, list);
    });
    groups.forEach((list) => {
      list.forEach((el, i) => {
        if (i > 0) el.style.transitionDelay = `${Math.min(i, 4) * 90}ms`;
      });
    });

    const showAll = () => items.forEach((el) => el.classList.add('is-in'));
    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      showAll();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Closing CTA: expandable ASP inquiry form
     ------------------------------------------------------------------------ */
  const TOPICS = {
    advertiser: [
      '新規出稿のご相談',
      '成果地点・報酬単価の設計について',
      '計測タグ設置・計測テストについて',
      '掲載中の広告の運用について',
      'その他',
    ],
    publisher: [
      '会員登録について',
      '案件選定・提携について',
      '報酬・ポイント換金について',
      '専用リンクの掲載・訴求方法について',
      'その他',
    ],
  };

  function initInquiry() {
    const reveal = $('[data-form-reveal]');
    const toggle = $('[data-form-toggle]');
    const form = $('[data-inquiry-form]');
    const done = $('[data-form-done]');
    if (!reveal || !toggle || !form || !done) return;

    const contact = $('#contact');
    const summary = $('[data-form-summary]', form);
    const submitBtn = $('[data-submit]', form);
    const submitLabel = $('[data-submit-label]', form);
    const counter = $('[data-count]', form);
    const doneTitle = $('[data-done-title]', done);
    const resetBtn = $('[data-form-reset]', done);
    const topicSelect = form.elements.topic;
    const orgInput = form.elements.org;
    const orgReq = $('[data-org-req]', form);
    const touched = new Set();

    /* --- expand / collapse --- */
    const isOpen = () => reveal.dataset.open === 'true';
    function setOpen(open) {
      reveal.dataset.open = String(open);
      toggle.setAttribute('aria-expanded', String(open));
    }
    setOpen(false);
    toggle.addEventListener('click', () => setOpen(!isOpen()));

    /* --- segment (advertiser / publisher) --- */
    const currentType = () => (form.elements.type.value || 'advertiser');
    function applyType(type) {
      const isAdv = type !== 'publisher';
      $$('[data-label-adv]', form).forEach((el) => (el.hidden = !isAdv));
      $$('[data-label-pub]', form).forEach((el) => (el.hidden = isAdv));
      orgInput.required = isAdv;
      if (orgReq) orgReq.hidden = !isAdv;

      const prev = topicSelect.value;
      const list = TOPICS[isAdv ? 'advertiser' : 'publisher'];
      topicSelect.length = 1; // keep placeholder option
      list.forEach((label) => topicSelect.add(new Option(label, label)));
      topicSelect.value = list.includes(prev) ? prev : '';

      if (touched.has('org')) validateField('org');
      if (touched.has('topic')) validateField('topic');
    }
    $$('input[name="type"]', form).forEach((r) =>
      r.addEventListener('change', () => applyType(currentType()))
    );
    applyType(currentType());

    function setType(type) {
      const radio = $(`input[name="type"][value="${type}"]`, form);
      if (radio && !radio.checked) {
        radio.checked = true;
        applyType(type);
      }
    }

    /* --- links that open the form (nav Contact, cards, pill CTA) --- */
    doc.addEventListener('click', (e) => {
      const link = e.target.closest('[data-open-form]');
      if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (link.closest('[data-drawer]')) drawerApi.close({ restoreFocus: false });
      if (link.dataset.inquiry && !done.hidden) showForm();
      if (link.dataset.inquiry) setType(link.dataset.inquiry);
      setOpen(true);
      if (history.replaceState) history.replaceState(null, '', '#contact');
      contact.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      toggle.focus({ preventScroll: true });
    });

    /* --- validation --- */
    const toHalfWidth = (s) => s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const RULES = {
      type: () => (form.elements.type.value ? '' : 'お問い合わせ区分を選択してください。'),
      org: () => {
        const v = orgInput.value.trim();
        if (orgInput.required && !v) return '会社名・屋号を入力してください。';
        return '';
      },
      name: () => (form.elements.name.value.trim() ? '' : 'お名前を入力してください。'),
      email: () => {
        const v = form.elements.email.value.trim();
        if (!v) return 'メールアドレスを入力してください。';
        if (!EMAIL_RE.test(v)) return 'メールアドレスの形式が正しくありません（例：name@example.com）。';
        return '';
      },
      tel: () => {
        const v = toHalfWidth(form.elements.tel.value.trim());
        if (!v) return '';
        if (!/^[0-9+\-()\s]+$/.test(v)) return '電話番号は数字とハイフンで入力してください。';
        const digits = v.replace(/\D/g, '').length;
        if (digits < 10 || digits > 15) return '電話番号の桁数をご確認ください。';
        return '';
      },
      url: () => {
        const v = form.elements.url.value.trim();
        if (!v) return '';
        try {
          const u = new URL(v);
          if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('protocol');
          return '';
        } catch (err) {
          return 'URLは https:// から始まる形式で入力してください。';
        }
      },
      topic: () => (topicSelect.value ? '' : 'ご相談内容を選択してください。'),
      message: () => {
        const v = form.elements.message.value.trim();
        if (!v) return 'お問い合わせ内容を入力してください。';
        if (v.length < 10) return 'お問い合わせ内容は10文字以上でご入力ください。';
        return '';
      },
      consent: () => (form.elements.consent.checked ? '' : '個人情報の取り扱いへの同意が必要です。'),
    };

    const controlsOf = (name) => {
      const el = form.elements[name];
      if (!el) return [];
      return el instanceof RadioNodeList ? Array.from(el) : [el];
    };

    function validateField(name) {
      const message = RULES[name] ? RULES[name]() : '';
      const err = doc.getElementById(`err-${name}`);
      if (err) err.textContent = message;
      controlsOf(name).forEach((c) => {
        if (message) c.setAttribute('aria-invalid', 'true');
        else c.removeAttribute('aria-invalid');
      });
      return !message;
    }

    Object.keys(RULES).forEach((name) => {
      controlsOf(name).forEach((c) => {
        const evt = c.type === 'radio' || c.type === 'checkbox' || c.tagName === 'SELECT' ? 'change' : 'blur';
        c.addEventListener(evt, () => {
          touched.add(name);
          validateField(name);
        });
        if (evt === 'blur') {
          c.addEventListener('input', () => {
            if (c.getAttribute('aria-invalid') === 'true') validateField(name);
          });
        }
      });
    });

    const message = form.elements.message;
    const max = Number(message.getAttribute('maxlength')) || 2000;
    const updateCount = () => {
      if (counter) counter.textContent = `${message.value.length} / ${max}`;
    };
    message.addEventListener('input', updateCount);
    updateCount();

    /* --- submit --- */
    const endpoint = (form.dataset.endpoint || '').trim();

    async function deliver(payload) {
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return;
      }
      // No endpoint configured yet: resolve locally so the UX can be reviewed.
      await new Promise((resolve) => setTimeout(resolve, 700));
    }

    function setBusy(busy) {
      submitBtn.disabled = busy;
      submitBtn.setAttribute('aria-busy', String(busy));
      submitLabel.textContent = busy ? '送信中…' : '送信する';
    }

    function showForm() {
      done.hidden = true;
      form.hidden = false;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      summary.textContent = '';
      const names = Object.keys(RULES);
      names.forEach((n) => touched.add(n));
      const invalid = names.filter((n) => !validateField(n));
      if (invalid.length) {
        summary.textContent = `入力内容をご確認ください（${invalid.length}件）。`;
        const first = controlsOf(invalid[0])[0];
        if (first) first.focus();
        return;
      }

      const data = Object.fromEntries(new FormData(form).entries());
      data.consent = true;
      setBusy(true);
      try {
        await deliver(data);
        form.hidden = true;
        done.hidden = false;
        doneTitle.focus();
      } catch (err) {
        summary.textContent =
          '送信できませんでした。時間をおいて再度お試しいただくか、contact@jass-inc.com までご連絡ください。';
      } finally {
        setBusy(false);
      }
    });

    resetBtn.addEventListener('click', () => {
      form.reset();
      touched.clear();
      Object.keys(RULES).forEach((n) => {
        const err = doc.getElementById(`err-${n}`);
        if (err) err.textContent = '';
        controlsOf(n).forEach((c) => c.removeAttribute('aria-invalid'));
      });
      summary.textContent = '';
      applyType(currentType());
      updateCount();
      showForm();
      const firstRadio = $('input[name="type"]:checked', form);
      if (firstRadio) firstRadio.focus();
    });

    // Deep link: open the form when arriving at #contact
    if (location.hash === '#contact') setOpen(true);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    initBeams();
    initHeader();
    initDrawer();
    initTabs();
    initReveal();
    initInquiry();
    requestAnimationFrame(() => doc.body.classList.add('is-loaded'));
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
