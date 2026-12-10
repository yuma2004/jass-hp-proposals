/*
 * JASS, inc. — Design C : Quiet Editorial (non-parallax)
 * ------------------------------------------------------------
 * 通常スクリプト（defer）。ES module を使わないため file:// 直開きでも動作します。
 * スクロール連動のパララックス効果は一切使用していません。
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var DATA = window.JASS_DATA || {};
  var CONTACT = DATA.CONTACT || { email: 'contact@jass-inc.com' };
  var reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function prefersReducedMotion() {
    return !!(reduceMotionQuery && reduceMotionQuery.matches);
  }

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  function el(tag, attrs, children) {
    var node = doc.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var val = attrs[key];
        if (val === null || val === undefined || val === false) return;
        if (key === 'className') node.className = val;
        else if (key === 'text') node.textContent = val;
        else node.setAttribute(key, val === true ? '' : val);
      });
    }
    (children || []).forEach(function (child) {
      if (child === null || child === undefined) return;
      node.appendChild(typeof child === 'string' ? doc.createTextNode(child) : child);
    });
    return node;
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  function svgIcon(symbolId, className) {
    var svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    if (className) svg.setAttribute('class', className);
    var use = doc.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#' + symbolId);
    svg.appendChild(use);
    return svg;
  }

  /* ----------------------------------------------------------
   * Clipboard (secure context → Clipboard API / fallback → execCommand)
   * ---------------------------------------------------------- */
  function legacyCopy(text) {
    var ta = doc.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    doc.body.appendChild(ta);
    var active = doc.activeElement;
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
    doc.body.removeChild(ta);
    if (active && typeof active.focus === 'function') active.focus({ preventScroll: true });
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  /* ----------------------------------------------------------
   * 1. Data rendering : CASE_SLOTS / NEWS_ITEMS
   * ---------------------------------------------------------- */
  var CASE_ICONS = {
    web:
      '<svg class="case__icon" viewBox="0 0 56 56" aria-hidden="true" focusable="false">' +
      '<rect x="6" y="10" width="44" height="34" rx="2" fill="#f9f6f3" stroke="#1a1a23" stroke-width="1"/>' +
      '<path d="M6 17H50" stroke="#1a1a23" stroke-width="1"/>' +
      '<circle cx="11" cy="13.5" r="1.2" fill="#1a1a23"/><circle cx="15" cy="13.5" r="1.2" fill="#1a1a23"/>' +
      '<rect x="13" y="23" width="30" height="5" fill="#ffffff" stroke="#ccccce"/>' +
      '<rect x="13" y="31" width="30" height="5" fill="#ffffff" stroke="#ccccce"/>' +
      '<rect x="29" y="39" width="14" height="5" rx="1" fill="#fd6262"/>' +
      '</svg>',
    visit:
      '<svg class="case__icon" viewBox="0 0 56 56" aria-hidden="true" focusable="false">' +
      '<path d="M8 46H48" stroke="#1a1a23" stroke-width="1"/>' +
      '<path d="M12 46V22H44V46" fill="#f9f6f3" stroke="#1a1a23" stroke-width="1"/>' +
      '<path d="M9 22L14 12H42L47 22Z" fill="#ffffff" stroke="#1a1a23" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M23 46V34A5 5 0 0 1 33 34V46" fill="#ffffff" stroke="#1a1a23" stroke-width="1"/>' +
      '<circle cx="28" cy="17" r="2.6" fill="#fd6262"/>' +
      '</svg>',
    contract:
      '<svg class="case__icon" viewBox="0 0 56 56" aria-hidden="true" focusable="false">' +
      '<path d="M14 6H36L44 14V50H14Z" fill="#ffffff" stroke="#1a1a23" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M36 6V14H44" fill="#f4eee8" stroke="#1a1a23" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M19 20H38M19 26H38M19 32H30" stroke="#ccccce" stroke-width="1"/>' +
      '<circle cx="35" cy="41" r="5.5" fill="none" stroke="#fd6262" stroke-width="1.5"/>' +
      '<circle cx="35" cy="41" r="2" fill="#fd6262"/>' +
      '</svg>'
  };

  function formatDate(iso) {
    if (!iso) return null;
    var p = String(iso).split('-');
    return p.length >= 2 ? p.slice(0, 3).join('.') : iso;
  }

  function renderCases() {
    var host = $('[data-render="cases"]');
    var slots = DATA.CASE_SLOTS;
    if (!host || !slots || !slots.length) return;

    var list = el('ul', { className: 'cases', role: 'list' });
    slots.forEach(function (slot, i) {
      var published = slot.status === 'published';
      var pending = '未掲載';

      function field(label, value) {
        var has = value !== null && value !== undefined && value !== '';
        return el('div', null, [
          el('dt', { text: label }),
          el('dd', { className: has ? null : 'is-pending', text: has ? value : pending })
        ]);
      }

      var top = el('div', { className: 'case__top' }, [
        el('div', null, [
          el('p', { className: 'case__model', lang: 'en', text: slot.model }),
          el('p', { className: 'case__status', text: published ? 'CASE — 公開中' : slot.statusLabel })
        ])
      ]);
      var iconWrap = doc.createElement('div');
      iconWrap.innerHTML = CASE_ICONS[slot.icon] || '';
      if (iconWrap.firstChild) top.appendChild(iconWrap.firstChild);

      var plate = el('div', { className: 'case__plate' }, [
        el('h3', { className: 'case__type', text: slot.type }),
        el('p', { className: 'case__desc', text: slot.description })
      ]);

      var fields = el('dl', { className: 'case__fields' }, [
        field('社名', published ? slot.company : null),
        field('課題', published ? slot.challenge : null),
        field('成果地点', slot.conversionPoint),
        field('公開日', published ? formatDate(slot.publishedAt) : null)
      ]);

      var children = [top, plate, fields];
      if (published && slot.url) {
        children.push(el('a', {
          className: 'text-link case__link',
          href: slot.url,
          target: '_blank',
          rel: 'noopener noreferrer'
        }, ['事例を読む', el('span', { className: 'text-link__ext', 'aria-hidden': 'true', text: '↗' }), el('span', { className: 'sr-only', text: '（新しいタブで開きます）' })]));
      }

      var item = el('li', {
        className: 'case',
        id: 'case-' + slot.id,
        'data-reveal': true,
        style: '--d:' + i
      }, children);
      list.appendChild(item);
    });

    host.replaceWith(list);
  }

  function renderNews() {
    var host = $('[data-render="news"]');
    var items = DATA.NEWS_ITEMS;
    if (!host || !items || !items.length) return;

    items.forEach(function (item, i) {
      var dateNode = item.date
        ? el('time', { className: 'news__date', datetime: item.datetime || null, text: item.date })
        : el('span', { className: 'news__date is-guide', lang: 'en', text: 'GUIDE' });
      var cells = [
        dateNode,
        el('span', { className: 'news__cat', lang: 'en', text: item.category }),
        el('span', { className: 'news__title', text: item.title })
      ];

      var row;
      if (item.url) {
        var arrow = el('span', { className: 'news__arrow', 'aria-hidden': 'true' });
        arrow.appendChild(svgIcon('ic-ext'));
        cells.push(arrow);
        cells.push(el('span', { className: 'sr-only', text: '（新しいタブで開きます）' }));
        row = el('a', { className: 'news__row', href: item.url, target: '_blank', rel: 'noopener noreferrer' }, cells);
      } else {
        cells.push(el('span', { 'aria-hidden': 'true' }));
        row = el('div', { className: 'news__row' }, cells);
      }
      host.appendChild(el('li', { className: 'news__item', 'data-reveal': true, style: '--d:' + Math.min(i, 5) }, [row]));
    });
  }

  /* ----------------------------------------------------------
   * 2. Reveal (fade-in ≤10px) & hairline growth
   * ---------------------------------------------------------- */
  function initReveal() {
    var targets = $$('[data-reveal], .rule');
    if (!targets.length) return;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      targets.forEach(function (t) { t.classList.add('is-visible'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    targets.forEach(function (t) { io.observe(t); });

    // 安全策：アンカージャンプ等で取りこぼした要素も最終的に表示
    window.addEventListener('load', function () {
      setTimeout(function () {
        targets.forEach(function (t) {
          var r = t.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) t.classList.add('is-visible');
        });
      }, 400);
    });
  }

  /* ----------------------------------------------------------
   * 3. Scroll spy (current section indicator in header)
   * ---------------------------------------------------------- */
  function initScrollSpy() {
    var links = $$('.gnav__link[data-spy]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('data-spy')] = a; });
    var sections = Object.keys(map).map(function (id) { return doc.getElementById(id); }).filter(Boolean);

    function setCurrent(id) {
      links.forEach(function (a) {
        if (a.getAttribute('data-spy') === id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }

    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting;
      });
      var current = null;
      sections.forEach(function (s) { if (visible[s.id]) current = current || s.id; });
      setCurrent(current);
    }, { rootMargin: '-35% 0px -60% 0px', threshold: 0 });

    sections.forEach(function (s) { io.observe(s); });
  }

  /* ----------------------------------------------------------
   * 4. Mobile drawer (Esc / focus trap / scroll lock)
   * ---------------------------------------------------------- */
  function initDrawer() {
    var toggle = $('#menu-toggle');
    var drawer = $('#drawer');
    var closeBtn = $('#drawer-close');
    if (!toggle || !drawer) return;
    var toggleLabel = $('.sr-only', toggle);
    var lastFocus = null;
    var mainEls = [$('#main'), $('.site-footer'), $('#site-header')];

    function focusables() {
      return $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', drawer)
        .filter(function (n) { return n.offsetParent !== null || n === doc.activeElement; });
    }

    function open() {
      lastFocus = doc.activeElement;
      drawer.hidden = false;
      drawer.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      if (toggleLabel) toggleLabel.textContent = 'メニューを閉じる';
      doc.body.classList.add('is-locked');
      mainEls.forEach(function (n) { if (n) n.setAttribute('aria-hidden', 'true'); });
      if (closeBtn) closeBtn.focus();
      doc.addEventListener('keydown', onKey);
    }

    function close(restoreFocus) {
      drawer.hidden = true;
      drawer.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      if (toggleLabel) toggleLabel.textContent = 'メニューを開く';
      doc.body.classList.remove('is-locked');
      mainEls.forEach(function (n) { if (n) n.removeAttribute('aria-hidden'); });
      doc.removeEventListener('keydown', onKey);
      if (restoreFocus !== false && lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab') return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0];
      var last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!drawer.contains(doc.activeElement)) { e.preventDefault(); first.focus(); }
    }

    toggle.addEventListener('click', function () {
      if (drawer.hidden) open(); else close();
    });
    if (closeBtn) closeBtn.addEventListener('click', function () { close(); });

    // In-page links: close, then let the browser navigate to the anchor
    $$('a[href^="#"]', drawer).forEach(function (a) {
      a.addEventListener('click', function () {
        close(false);
        var target = doc.getElementById(a.getAttribute('href').slice(1));
        if (target) {
          setTimeout(function () {
            var heading = target.querySelector('h2, h1');
            if (heading) {
              heading.setAttribute('tabindex', '-1');
              heading.focus({ preventScroll: true });
            }
          }, 0);
        }
      });
    });

    // Close if viewport grows to desktop navigation
    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width: 1120px)');
      var onChange = function (e) { if (e.matches && !drawer.hidden) close(false); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* ----------------------------------------------------------
   * 5. JASSNET ecosystem tabs (WAI-ARIA tabs, automatic activation)
   * ---------------------------------------------------------- */
  function initEcosystem() {
    var wrap = $('[data-eco]');
    if (!wrap) return;
    var tabs = $$('[role="tab"]', wrap);
    var panels = $$('[role="tabpanel"]', wrap);
    var nodes = $$('.eco-node', wrap);
    var links = $$('.eco-link', wrap);

    function activate(step, setFocus) {
      tabs.forEach(function (tab) {
        var on = tab.getAttribute('data-step') === step;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        if (on && setFocus) tab.focus();
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.id !== 'eco-panel-' + step;
      });
      // 選択差は面色・枠線・上辺アクセントバー・影・接続線で表現（文字は常に不透明＝AAコントラスト維持）
      nodes.forEach(function (n) {
        var on = n.getAttribute('data-step') === step;
        n.classList.toggle('is-active', on);
        var plate = n.querySelector('.eco-node__plate');
        var svg = n.ownerSVGElement;
        var shadowId = svg && svg.getAttribute('data-shadow');
        if (plate && shadowId) {
          if (on) plate.setAttribute('filter', 'url(#' + shadowId + ')');
          else plate.removeAttribute('filter');
        }
      });
      links.forEach(function (l) {
        var steps = (l.getAttribute('data-steps') || '').split(/\s+/);
        l.classList.toggle('is-active', steps.indexOf(step) !== -1);
      });
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { activate(tab.getAttribute('data-step'), false); });
      tab.addEventListener('keydown', function (e) {
        var idx = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') idx = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') idx = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') idx = 0;
        else if (e.key === 'End') idx = tabs.length - 1;
        if (idx === null) return;
        e.preventDefault();
        activate(tabs[idx].getAttribute('data-step'), true);
      });
    });

    // Clicking diagram nodes also switches the step (pointer convenience)
    nodes.forEach(function (n) {
      n.style.cursor = 'pointer';
      n.addEventListener('click', function () { activate(n.getAttribute('data-step'), false); });
    });

    activate('1', false);
  }

  /* ----------------------------------------------------------
   * 6. Market chart (hover / click / focus → info bar)
   * ---------------------------------------------------------- */
  function initChart() {
    var chart = $('[data-chart]');
    if (!chart) return;
    var points = (DATA.MARKET_DATA && DATA.MARKET_DATA.points) || [];
    var byKey = {};
    points.forEach(function (p) { byKey[p.key] = p; });

    var bars = $$('.chart__bar', chart);
    var toggles = $$('.chart__toggle', chart);
    var info = {};
    $$('[data-info]', chart).forEach(function (n) { info[n.getAttribute('data-info')] = n; });
    var pinned = '2026';

    function show(key) {
      var p = byKey[key];
      if (!p) return;
      chart.setAttribute('data-active', key);
      bars.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-key') === key); });
      if (info.tag) info.tag.textContent = p.tag;
      if (info.label) info.label.textContent = p.label;
      if (info.value) info.value.textContent = p.value;
      if (info.unit) info.unit.textContent = p.unit;
      if (info.note) info.note.textContent = p.note;
    }

    function pin(key) {
      pinned = key;
      toggles.forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-key') === key ? 'true' : 'false'); });
      show(key);
    }

    bars.forEach(function (b) {
      var key = b.getAttribute('data-key');
      b.addEventListener('mouseenter', function () { show(key); });
      b.addEventListener('mouseleave', function () { show(pinned); });
      b.addEventListener('click', function () { pin(key); });
    });
    toggles.forEach(function (t) {
      var key = t.getAttribute('data-key');
      t.addEventListener('click', function () { pin(key); });
      t.addEventListener('focus', function () { show(key); });
      t.addEventListener('blur', function () { show(pinned); });
      t.addEventListener('mouseenter', function () { show(key); });
      t.addEventListener('mouseleave', function () { if (doc.activeElement !== t) show(pinned); });
    });

    pin(pinned);
  }

  /* ----------------------------------------------------------
   * 7. Copy buttons (email address)
   * ---------------------------------------------------------- */
  function initCopyButtons() {
    $$('[data-copy]').forEach(function (btn) {
      var label = $('span', btn);
      var original = label ? label.textContent : '';
      var timer = null;
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy');
        var status = doc.getElementById(btn.getAttribute('data-status'));
        copyText(text).then(function (ok) {
          if (status) {
            status.textContent = '';
            status.style.color = '';
            // 同一文言の再読み上げのため一度空にしてから設定
            setTimeout(function () {
              if (ok) {
                status.textContent = btn.getAttribute('data-copy-msg') || 'コピーしました。';
              } else {
                status.textContent = 'コピーできませんでした。お手数ですが ' + text + ' を選択してコピーしてください。';
                status.style.color = 'var(--c-error)';
              }
            }, 30);
          }
          if (ok) {
            btn.classList.add('is-done');
            if (label) label.textContent = 'コピー済み';
            clearTimeout(timer);
            timer = setTimeout(function () {
              btn.classList.remove('is-done');
              if (label) label.textContent = original;
            }, 2400);
          }
        });
      });
    });
  }

  /* ----------------------------------------------------------
   * 8. Inquiry message builder (mailto / copy — no fake "sent" state)
   * ---------------------------------------------------------- */
  function initInquiry() {
    var form = $('#inquiry-form');
    if (!form) return;
    var body = $('#inquiry-body');
    var status = $('#form-status');
    var summary = $('#form-summary');
    var fallback = $('#form-fallback');
    var manual = $('#form-manual');
    var manualArea = $('#f-manual');
    var to = CONTACT.email || 'contact@jass-inc.com';
    // エンコード後の mailto: URI がこの長さを超える場合は、途切れを避けるため起動しない
    var MAILTO_MAX = 1800;
    var statusTimer = null;

    var fields = {
      type: { group: $('#field-type'), error: $('#type-error') },
      name: { input: $('#f-name'), error: $('#name-error') },
      email: { input: $('#f-email'), error: $('#email-error') },
      message: { input: $('#f-message'), error: $('#message-error') }
    };

    function values() {
      var checked = $('input[name="type"]:checked', form);
      return {
        type: checked ? checked.value : '',
        company: ($('#f-company').value || '').trim(),
        name: (fields.name.input.value || '').trim(),
        email: (fields.email.input.value || '').trim(),
        message: (fields.message.input.value || '').replace(/\s+$/, '')
      };
    }

    /*
     * メールアドレス検証
     * ブラウザ標準の typeMismatch に加え、連続ドット・先頭/末尾ドット・
     * ドメインラベルの不正（空・ハイフン始まり/終わり）・TLDなしを弾く。
     */
    function emailProblem(value) {
      var input = fields.email.input;
      if (input && input.validity && input.validity.typeMismatch) return true;
      if (/\s/.test(value)) return true;
      var at = value.lastIndexOf('@');
      if (at < 1 || at !== value.indexOf('@') || at === value.length - 1) return true;
      var local = value.slice(0, at);
      var domain = value.slice(at + 1);
      if (value.indexOf('..') !== -1) return true;
      if (local.charAt(0) === '.' || local.charAt(local.length - 1) === '.') return true;
      if (local.length > 64 || value.length > 254) return true;
      var labels = domain.split('.');
      if (labels.length < 2) return true;
      for (var i = 0; i < labels.length; i++) {
        if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(labels[i])) return true;
      }
      if (!/^[A-Za-z]{2,}$/.test(labels[labels.length - 1])) return true;
      return false;
    }

    function setError(key, msg) {
      var f = fields[key];
      if (!f) return;
      if (f.input) {
        if (msg) f.input.setAttribute('aria-invalid', 'true');
        else f.input.removeAttribute('aria-invalid');
      }
      if (f.group) {
        if (msg) f.group.setAttribute('aria-invalid', 'true');
        else f.group.removeAttribute('aria-invalid');
      }
      if (f.error) {
        f.error.textContent = msg || '';
        f.error.hidden = !msg;
      }
    }

    function validate(v) {
      var errors = [];
      if (!v.type) errors.push(['type', '相談種別を選択してください。']);
      if (!v.name) errors.push(['name', 'ご担当者名を入力してください。']);
      if (!v.email) errors.push(['email', 'ご連絡先メールアドレスを入力してください。']);
      else if (emailProblem(v.email)) errors.push(['email', 'メールアドレスの形式が正しくありません（連続したドット「..」などは使用できません）。例：name@example.com の形式でご入力ください。']);
      if (!v.message.trim()) errors.push(['message', 'ご相談内容を入力してください。']);

      ['type', 'name', 'email', 'message'].forEach(function (k) { setError(k, null); });
      errors.forEach(function (e) { setError(e[0], e[1]); });

      if (errors.length) {
        summary.hidden = false;
        summary.textContent = '入力内容をご確認ください（' + errors.length + '項目）。' + errors.map(function (e) { return e[1]; }).join(' ');
        var first = errors[0][0];
        var focusTarget = first === 'type' ? $('input[name="type"]', form) : fields[first].input;
        if (focusTarget) focusTarget.focus();
        return false;
      }
      summary.hidden = true;
      summary.textContent = '';
      return true;
    }

    function compose(v) {
      var subject = '【お問い合わせ】' + v.type + '（' + (v.company || v.name) + '）';
      var lines = [
        '株式会社JASS ご担当者様',
        '',
        '以下の内容でお問い合わせいたします。',
        '',
        '■ 相談種別：' + v.type,
        '■ 貴社名・屋号：' + (v.company || '（未記入）'),
        '■ ご担当者名：' + v.name,
        '■ ご連絡先メールアドレス：' + v.email,
        '',
        '■ ご相談内容：',
        v.message,
        '',
        '――――――――――――――――',
        '※本メールは株式会社JASS コーポレートサイトの相談文面ビルダーで作成しました。'
      ];
      return { subject: subject, body: lines.join('\n') };
    }

    function fullText(c) {
      return '宛先：' + to + '\n件名：' + c.subject + '\n\n' + c.body;
    }

    function setStatus(kind, text) {
      clearTimeout(statusTimer);
      status.className = 'form__status' + (kind ? ' is-' + kind : '');
      status.textContent = '';
      // 同一文言でも再読み上げされるよう、一度空にしてから設定
      statusTimer = setTimeout(function () { status.textContent = text; }, 30);
    }

    function clearStatus() {
      clearTimeout(statusTimer);
      status.textContent = '';
      status.className = 'form__status';
    }

    function hideManual() {
      manual.hidden = true;
      manualArea.value = '';
    }

    function showManual(text) {
      manualArea.value = text;
      manual.hidden = false;
      manualArea.focus();
      manualArea.select();
    }

    // 入力が変わったら、古いステータス・コピー用文面・コピー導線をすべてクリア
    function resetOutputs() {
      clearStatus();
      hideManual();
      fallback.hidden = true;
    }

    function onFieldChange(e) {
      if (e.target === manualArea) return;
      resetOutputs();
      var t = e.target;
      if (t.name === 'type') { setError('type', null); return; }
      ['name', 'email', 'message'].forEach(function (k) {
        if (t === fields[k].input && t.getAttribute('aria-invalid') === 'true') setError(k, null);
      });
    }
    form.addEventListener('input', onFieldChange);
    form.addEventListener('change', onFieldChange);

    function copyComposed() {
      var v = values();
      if (!validate(v)) { resetOutputs(); return; }
      var text = fullText(compose(v));
      copyText(text).then(function (ok) {
        if (ok) {
          hideManual();
          setStatus('success', '宛先・件名・本文をコピーしました。メールソフトに貼り付けて ' + to + ' 宛にお送りください。');
        } else {
          setStatus('error', '自動コピーができませんでした。下の欄の文面をすべて選択してコピーし、' + to + ' 宛にお送りください。');
          showManual(text);
        }
      });
    }

    // Primary : launch mail client（送信完了とは表示しない）
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = values();
      if (!validate(v)) { resetOutputs(); return; }
      var c = compose(v);
      var href = 'mailto:' + to +
        '?subject=' + encodeURIComponent(c.subject) +
        '&body=' + encodeURIComponent(c.body.replace(/\n/g, '\r\n'));

      hideManual();
      fallback.hidden = false;

      if (href.length > MAILTO_MAX) {
        // 長文：不完全な mailto: を開かず、全文コピーへ誘導
        setStatus('info', '入力内容が長文のため、メールソフト側で本文が途切れる場合があります。下のボタンから全文をコピーし、' + to + ' 宛に貼り付けてお送りください。');
        var btn = $('[data-action="copy-full"]', fallback);
        if (btn) btn.focus();
        return;
      }

      window.location.href = href;
      setStatus('info', 'お使いのメールソフトが開きましたら、内容をご確認のうえ送信してください。起動しない場合は、下のボタンから文面をコピーして ' + to + ' 宛にお送りください。');
    });

    // Secondary : copy recipient + subject + body
    var copyBtn = $('[data-action="copy"]', form);
    if (copyBtn) copyBtn.addEventListener('click', copyComposed);
    var fullBtn = $('[data-action="copy-full"]', form);
    if (fullBtn) fullBtn.addEventListener('click', copyComposed);

    // 送信ハンドラー登録完了 → ここで初めて表示・有効化（JS停止時は hidden + disabled のまま）
    if (body) body.disabled = false;
    form.hidden = false;
    $$('.js-only').forEach(function (n) { n.hidden = false; });
  }

  /* ----------------------------------------------------------
   * Boot
   * ---------------------------------------------------------- */
  function boot() {
    root.classList.add('js-ready');
    renderCases();
    renderNews();
    initDrawer();
    initEcosystem();
    initChart();
    initCopyButtons();
    initInquiry();
    initScrollSpy();
    initReveal();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
