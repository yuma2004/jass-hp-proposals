/* =========================================================
   JASS, inc. — D案 app.js
   - file:// 直開きで動作（fetch不使用・モジュール不使用）
   - パララックス／スクロールジャックなし
   - 事実厳守：docs/facts.md の範囲外の数値・社名・事例は記述しない
   ========================================================= */
(function () {
  'use strict';

  /* -------------------------------------------------------
     DATA: 取引事例枠（docs/facts.md §7 — 架空事例の捏造禁止）
     実案件を公開する際は published: true とし、
     client / summary / results に公開許諾済みの事実のみを記載する。
     ------------------------------------------------------- */
  var WORKS_SLOTS = [
    {
      id: 'web',
      index: 'W/01',
      model: 'Web申込モデル',
      en: 'WEB APPLICATION MODEL',
      point: 'Web申込',
      pointIndex: 0,
      status: '公開準備中',
      guidance: '個別相談にてご案内',
      published: false,
      client: null,
      summary: null,
      results: null
    },
    {
      id: 'visit',
      index: 'W/02',
      model: '来店モデル',
      en: 'STORE VISIT MODEL',
      point: '来店',
      pointIndex: 1,
      status: '公開準備中',
      guidance: '個別相談にてご案内',
      published: false,
      client: null,
      summary: null,
      results: null
    },
    {
      id: 'contract',
      index: 'W/03',
      model: '本契約モデル',
      en: 'CONTRACT MODEL',
      point: '本契約',
      pointIndex: 2,
      status: '公開準備中',
      guidance: '個別相談にてご案内',
      published: false,
      client: null,
      summary: null,
      results: null
    }
  ];

  /* -------------------------------------------------------
     DATA: お知らせ（事実・公式URLのみで構成。日付は事実のある項目のみ）
     ------------------------------------------------------- */
  var NEWS_ITEMS = [
    {
      date: '2024.06',
      datetime: '2024-06',
      category: 'COMPANY',
      title: '株式会社JASSを設立しました',
      body: '代表取締役 志野 勝登／資本金500万円。東京本社（渋谷区）・大阪支社を拠点に事業を展開しています。'
    },
    {
      date: null,
      category: 'SERVICE',
      title: 'ASPプラットフォーム「JASSNET」公式ポータルのご案内',
      body: '広告主様・メディア／アフィリエイター様はこちらからログインしてください。',
      url: 'https://asp.jass-inc.com/'
    },
    {
      date: null,
      category: 'OFFICIAL',
      title: '公式ブログのご案内',
      url: 'https://www.jass-inc.com/ブログ'
    },
    {
      date: null,
      category: 'OFFICIAL',
      title: '各種利用規約・プライバシーポリシーのご案内',
      links: [
        { label: '利用規約（広告主）', url: 'https://www.jass-inc.com/advertiser-terms' },
        { label: '利用規約（メディア・アフィリエイター）', url: 'https://www.jass-inc.com/affiliate-terms' },
        { label: 'プライバシーポリシー', url: 'https://www.jass-inc.com/プライバシーポリシー' }
      ]
    },
    {
      date: null,
      category: 'OFFICIAL',
      title: 'コーポレートサイトのご案内',
      url: 'https://www.jass-inc.com/'
    }
  ];

  /* -------------------------------------------------------
     DATA: 成果報酬フロー（facts §4・§5 の範囲で記述。架空数値なし）
     ------------------------------------------------------- */
  var FLOW_POINTS = [
    { id: 'web', label: 'Web申込', text: 'Web上での申込を成果地点とするモデルです。' },
    { id: 'visit', label: '来店', text: '店舗などへの来店を成果地点とするモデルです。' },
    { id: 'contract', label: '本契約', text: '本契約の締結を成果地点とするモデルです。' }
  ];

  var FLOW_STEPS = [
    {
      en: 'ADVERTISER',
      title: function (p) { return '広告主：成果地点を「' + p + '」に設定'; },
      text: function (p) { return '売上を伸ばしたい商品・サービスについて、成果地点を「' + p + '」として設定します。広告費は獲得1件ごとの後払いのため、成果に対して費用が発生する設計です。'; },
      adjust: function () { return '「売上を上げたいが広告費が足りない」「売上は伸びているが広告費が足りない」といった課題を起点に、1社1社の状況に合わせて設計します。'; }
    },
    {
      en: 'JASSNET / ASP PLATFORM',
      title: function () { return 'JASSNET：条件と広告費を設計し、伴走'; },
      text: function (p) { return 'JASSNETが広告主様と1社1社向き合い、成果地点「' + p + '」の条件や広告費用を設計。運用しながら状況に応じて柔軟に調整し、伴走します。'; },
      adjust: function () { return '成果地点の条件は運用しながら変更可能です（Web申込・来店・本契約など）。'; }
    },
    {
      en: 'MEDIA / AFFILIATE',
      title: function () { return 'メディア・アフィリエイター：第三者視点で訴求'; },
      text: function () { return '多数のメディアと、数千〜数万フォロワー規模のアフィリエイターを通じて、第三者視点で商品・サービスを訴求。集客チャネルを増やします。'; },
      adjust: function () { return '購入・契約時にSNS口コミが影響する割合は55%（検証済み市場データ）。第三者視点での訴求を活かします。'; }
    },
    {
      en: 'CONVERSION / PAY PER ACQUISITION',
      title: function (p) { return '成果発生：「' + p + '」1件ごとの後払い'; },
      text: function (p) { return '「' + p + '」が成果として発生した分だけ広告費をお支払いいただく後払いモデルです。かけた広告費の約2倍の売上リターンを目標に、最適化を続けます。'; },
      adjust: function () { return '成果の状況を見ながら、成果地点や広告費をJASSNETとともに見直し、約2倍の売上リターンへの最適化を図ります。'; }
    }
  ];

  var CONTACT_EMAIL = 'contact@jass-inc.com';

  /* -------------------------------------------------------
     Utilities
     ------------------------------------------------------- */
  var doc = document;
  var root = doc.documentElement;
  var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function el(tag, attrs, children) {
    var node = doc.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    });
    return node;
  }
  function externalSr() { return el('span', { class: 'sr-only', text: '（新しいタブで開きます）' }); }
  function onReduceChange(fn) {
    if (!mqReduce) return;
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', fn);
    else if (mqReduce.addListener) mqReduce.addListener(fn);
  }

  /* Toast（aria-live polite） */
  var toastEl = $('[data-toast]');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = '';
    toastEl.classList.remove('is-show');
    window.requestAnimationFrame(function () {
      toastEl.textContent = msg;
      toastEl.classList.add('is-show');
    });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-show');
      setTimeout(function () { if (!toastEl.classList.contains('is-show')) toastEl.textContent = ''; }, 450);
    }, 3200);
  }

  /* Clipboard（navigator.clipboard ＋ execCommand フォールバック） */
  function legacyCopy(text) {
    var active = doc.activeElement;
    var ta = doc.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.width = '1px';
    ta.style.height = '1px';
    ta.style.opacity = '0';
    doc.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { ta.setSelectionRange(0, text.length); } catch (e) { /* noop */ }
    var ok = false;
    try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
    doc.body.removeChild(ta);
    if (active && typeof active.focus === 'function') active.focus({ preventScroll: true });
    return ok;
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        if (legacyCopy(text)) return;
        throw new Error('copy failed');
      });
    }
    return legacyCopy(text) ? Promise.resolve() : Promise.reject(new Error('copy failed'));
  }

  /* -------------------------------------------------------
     Header: scrolled state + active section
     ------------------------------------------------------- */
  function initHeader() {
    var header = $('.site-header');
    if (!header) return;
    var ticking = false;
    function update() {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();

    var links = $all('.gnav__link');
    if (!('IntersectionObserver' in window) || !links.length) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-current'); });
        var link = map[entry.target.id];
        if (link) link.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) {
      var sec = doc.getElementById(id);
      if (sec) io.observe(sec);
    });
  }

  /* -------------------------------------------------------
     Mobile drawer: Esc / focus trap / close on link
     ------------------------------------------------------- */
  function initDrawer() {
    var drawer = $('#drawer');
    var openBtn = $('[data-drawer-open]');
    var closeBtn = $('[data-drawer-close]');
    if (!drawer || !openBtn || !closeBtn) return;
    var background = [$('.skip-link'), $('.site-header'), $('#main'), $('.site-footer')].filter(Boolean);
    var isOpen = false;

    function focusables() {
      return $all('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])', drawer)
        .filter(function (n) { return n.offsetParent !== null || n === doc.activeElement; });
    }
    function setInert(on) {
      background.forEach(function (n) {
        if (on) { n.setAttribute('inert', ''); n.setAttribute('aria-hidden', 'true'); }
        else { n.removeAttribute('inert'); n.removeAttribute('aria-hidden'); }
      });
    }
    function open() {
      if (isOpen) return;
      isOpen = true;
      drawer.hidden = false;
      openBtn.setAttribute('aria-expanded', 'true');
      doc.body.classList.add('is-locked');
      setInert(true);
      closeBtn.focus();
      doc.addEventListener('keydown', onKey);
    }
    function close(restoreFocus) {
      if (!isOpen) return;
      isOpen = false;
      drawer.hidden = true;
      openBtn.setAttribute('aria-expanded', 'false');
      doc.body.classList.remove('is-locked');
      setInert(false);
      doc.removeEventListener('keydown', onKey);
      if (restoreFocus) openBtn.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); close(true); return; }
      if (e.key !== 'Tab') return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && (doc.activeElement === first || !drawer.contains(doc.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (doc.activeElement === last || !drawer.contains(doc.activeElement))) {
        e.preventDefault(); first.focus();
      }
    }
    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', function () { close(true); });
    $all('a', drawer).forEach(function (a) {
      a.addEventListener('click', function () {
        var href = a.getAttribute('href') || '';
        close(false);
        if (href.charAt(0) === '#') {
          var target = doc.getElementById(href.slice(1));
          if (target) {
            window.setTimeout(function () {
              if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
              target.focus({ preventScroll: true });
            }, 0);
          }
        }
      });
    });
    if (window.matchMedia) {
      var mqDesk = window.matchMedia('(min-width: 1080px)');
      var onDesk = function (ev) { if (ev.matches) close(false); };
      if (mqDesk.addEventListener) mqDesk.addEventListener('change', onDesk);
      else if (mqDesk.addListener) mqDesk.addListener(onDesk);
    }
  }

  /* -------------------------------------------------------
     Ticker pause toggle（hover停止はCSS）
     ------------------------------------------------------- */
  function initTicker() {
    var ticker = $('[data-ticker]');
    var btn = $('[data-ticker-toggle]');
    var label = $('[data-ticker-label]');
    if (!ticker || !btn) return;
    btn.addEventListener('click', function () {
      var paused = ticker.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      if (label) label.textContent = paused ? '流れる帯を再生' : '流れる帯を一時停止';
    });
  }

  /* -------------------------------------------------------
     Kinetic section words（文字分割 → IntersectionObserverで展開）
     ------------------------------------------------------- */
  function initKinetic() {
    $all('[data-kinetic]').forEach(function (node) {
      var text = node.textContent.trim();
      node.textContent = '';
      var i = 0;
      text.split(' ').forEach(function (word, wi) {
        if (wi > 0) node.appendChild(doc.createTextNode(' '));
        var w = el('span', { class: 'w' });
        Array.prototype.forEach.call(word, function (ch) {
          var s = el('span', { class: 'ch', text: ch });
          s.style.setProperty('--i', String(i++));
          w.appendChild(s);
        });
        node.appendChild(w);
      });
    });
  }

  /* -------------------------------------------------------
     Reveal on view（スクロール連動の位置変化ではなく、一度きりのクラス付与）
     ------------------------------------------------------- */
  function initReveal() {
    var items = $all('[data-reveal]');
    if (!('IntersectionObserver' in window) || mqReduce.matches) {
      items.forEach(function (n) { n.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    items.forEach(function (n) { io.observe(n); });
    // フェイルセーフ：印刷やページ内検索等で未表示のまま残らないように
    window.addEventListener('beforeprint', function () { items.forEach(function (n) { n.classList.add('is-in'); }); });
    onReduceChange(function (e) { if (e.matches) items.forEach(function (n) { n.classList.add('is-in'); }); });
  }

  /* -------------------------------------------------------
     Roving tablist helper（矢印キー／Home／End、自動アクティベーション）
     ------------------------------------------------------- */
  function roving(list, items, onSelect) {
    list.addEventListener('keydown', function (e) {
      var idx = items.indexOf(doc.activeElement);
      if (idx < 0) return;
      var n = items.length;
      var next = null;
      switch (e.key) {
        case 'ArrowRight': case 'ArrowDown': next = (idx + 1) % n; break;
        case 'ArrowLeft': case 'ArrowUp': next = (idx - 1 + n) % n; break;
        case 'Home': next = 0; break;
        case 'End': next = n - 1; break;
        default: return;
      }
      e.preventDefault();
      items[next].focus();
      onSelect(next);
    });
    items.forEach(function (item, i) {
      item.addEventListener('click', function () { onSelect(i); });
    });
  }

  /* -------------------------------------------------------
     Interactive performance flow
     ------------------------------------------------------- */
  function initFlow() {
    var flow = $('[data-flow]');
    if (!flow) return;
    var pointTabs = $all('.flow-tab', flow);
    var pointList = $('.flow__tabs', flow);
    var panel = $('#flow-panel');
    var stepList = $('[data-flow-steps]', flow);
    var stepTabs = $all('.flow-node', flow);
    var diagram = $('[data-flow-diagram]', flow);
    var svg = $('[data-flow-lines]', flow);
    var detail = $('#flow-detail');
    var refs = {
      pointName: $('[data-flow-point-name]', flow),
      pointText: $('[data-flow-point-text]', flow),
      nodePoint: $('[data-flow-node-point]', flow),
      no: $('[data-flow-detail-no]', flow),
      en: $('[data-flow-detail-en]', flow),
      title: $('[data-flow-detail-title]', flow),
      text: $('[data-flow-detail-text]', flow),
      adjust: $('[data-flow-detail-adjust-text]', flow),
      metaPoint: $('[data-flow-meta-point]', flow)
    };
    var state = { point: 0, step: 0 };
    var SVGNS = 'http://www.w3.org/2000/svg';

    function render(animate) {
      var p = FLOW_POINTS[state.point];
      var s = FLOW_STEPS[state.step];
      var no = ('0' + (state.step + 1)).slice(-2);

      pointTabs.forEach(function (t, i) {
        var on = i === state.point;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', pointTabs[state.point].id);

      stepTabs.forEach(function (t, i) {
        var on = i === state.step;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('is-done', i < state.step);
      });
      detail.setAttribute('aria-labelledby', stepTabs[state.step].id);

      refs.pointName.textContent = p.label;
      refs.pointText.textContent = p.text;
      refs.nodePoint.textContent = '— ' + p.label;
      refs.no.textContent = no;
      refs.en.textContent = 'STEP ' + no + ' / ' + s.en;
      refs.title.textContent = s.title(p.label);
      refs.text.textContent = s.text(p.label);
      refs.adjust.textContent = s.adjust(p.label);
      refs.metaPoint.textContent = p.label;

      if (animate && !mqReduce.matches) {
        detail.classList.remove('is-swap');
        void detail.offsetWidth; // restart animation
        detail.classList.add('is-swap');
      }
      if (animate) pulseRequested = true;
      drawLines();
    }

    function f1(n) { return n.toFixed(1); }

    /* 接続線の幾何判定：行・列の双方で判定する
       - 同一列の縦積み（1列モバイル）     → 縦線
       - 同一行の横並び（4列／2列の行内）  → 横線
       - それ以外（2列グリッドの行折り返し）→ 下端中央 → 行間の中点 → 次ノード上端中央 の折れ線 */
    function connector(a, b, box) {
      var ALIGN = 20;
      if (b.top >= a.bottom - 2 && Math.abs(b.left - a.left) < ALIGN) {
        var x = a.left - box.left + 40;
        return { kind: 'vertical', d: 'M' + f1(x) + ' ' + f1(a.bottom - box.top + 2) + ' V' + f1(b.top - box.top - 4) };
      }
      if (b.left >= a.right - 2 && Math.abs(b.top - a.top) < ALIGN) {
        var y = a.top - box.top + a.height / 2;
        return { kind: 'horizontal', d: 'M' + f1(a.right - box.left + 4) + ' ' + f1(y) + ' H' + f1(b.left - box.left - 6) };
      }
      var x1 = a.left - box.left + a.width / 2;
      var x2 = b.left - box.left + b.width / 2;
      var y1 = a.bottom - box.top + 2;
      var y2 = b.top - box.top - 4;
      var my = (y1 + y2) / 2;
      var dir = x2 < x1 ? -1 : 1;
      // 角を小さく丸めた折れ線（行間・水平距離に収まる半径）
      var r = Math.max(0, Math.min(10, Math.abs(x2 - x1) / 2, (y2 - y1) / 2 - 1));
      var d = 'M' + f1(x1) + ' ' + f1(y1) +
        ' V' + f1(my - r) +
        ' Q' + f1(x1) + ' ' + f1(my) + ' ' + f1(x1 + dir * r) + ' ' + f1(my) +
        ' H' + f1(x2 - dir * r) +
        ' Q' + f1(x2) + ' ' + f1(my) + ' ' + f1(x2) + ' ' + f1(my + r) +
        ' V' + f1(y2);
      return { kind: 'wrap', d: d };
    }

    /* SVGパルス：ステップ／成果地点の切替時にだけ、選択ステップへ流れ込む線上を2回流れて静かに消える。
       レイアウト再計測（resize 等）では再生し直さず、再生中なら経路だけ追従させる。 */
    var pulse = null;
    var pulseRequested = false;
    function clearPulse() {
      if (pulse && pulse.dot.parentNode) pulse.dot.parentNode.removeChild(pulse.dot);
      pulse = null;
    }
    function startPulse(d, index) {
      clearPulse();
      if (mqReduce.matches) return;
      var dot = doc.createElementNS(SVGNS, 'circle');
      dot.setAttribute('r', '4.5');
      dot.setAttribute('class', 'fl-pulse');
      dot.setAttribute('opacity', '0');
      var motion = doc.createElementNS(SVGNS, 'animateMotion');
      motion.setAttribute('dur', '1.8s');
      motion.setAttribute('repeatCount', '2');
      motion.setAttribute('fill', 'remove');
      motion.setAttribute('begin', 'indefinite');
      motion.setAttribute('path', d);
      var fade = doc.createElementNS(SVGNS, 'animate');
      fade.setAttribute('attributeName', 'opacity');
      fade.setAttribute('values', '0;1;1;0');
      fade.setAttribute('keyTimes', '0;0.12;0.8;1');
      fade.setAttribute('dur', '1.8s');
      fade.setAttribute('repeatCount', '2');
      fade.setAttribute('fill', 'remove');
      fade.setAttribute('begin', 'indefinite');
      dot.appendChild(motion);
      dot.appendChild(fade);
      svg.appendChild(dot);
      var current = { dot: dot, motion: motion, index: index };
      pulse = current;
      motion.addEventListener('endEvent', function () { if (pulse === current) clearPulse(); });
      // フェイルセーフ（endEvent 非対応環境でも 2 回で必ず消す）
      window.setTimeout(function () { if (pulse === current) clearPulse(); }, 3900);
      try { motion.beginElement(); fade.beginElement(); } catch (e) { clearPulse(); }
    }

    function drawLines() {
      if (!svg || !diagram) return;
      var box = diagram.getBoundingClientRect();
      if (!box.width) return;
      $all('.fl-path', svg).forEach(function (n) { svg.removeChild(n); });
      svg.setAttribute('viewBox', '0 0 ' + f1(box.width) + ' ' + f1(box.height));
      var allVertical = stepTabs.length > 1;
      var paths = [];
      for (var i = 0; i < stepTabs.length - 1; i++) {
        var c = connector(stepTabs[i].getBoundingClientRect(), stepTabs[i + 1].getBoundingClientRect(), box);
        if (c.kind !== 'vertical') allVertical = false;
        paths.push(c.d);
        var done = i < state.step;
        var path = doc.createElementNS(SVGNS, 'path');
        path.setAttribute('d', c.d);
        path.setAttribute('data-kind', c.kind);
        path.setAttribute('class', 'fl-path' + (done ? ' is-done' : ''));
        path.setAttribute('marker-end', done ? 'url(#mk-arrow-coral)' : 'url(#mk-arrow-rule)');
        svg.insertBefore(path, pulse ? pulse.dot : null);
      }
      var pulseIndex = state.step > 0 ? state.step - 1 : 0;
      if (pulseRequested) {
        pulseRequested = false;
        startPulse(paths[pulseIndex], pulseIndex);
      } else if (pulse) {
        if (mqReduce.matches) clearPulse();
        else pulse.motion.setAttribute('path', paths[pulse.index]);
      }
      // 全ノードが1列縦積みのときのみ vertical（4列横並び・2列グリッドは horizontal）
      stepList.setAttribute('aria-orientation', allVertical ? 'vertical' : 'horizontal');
    }

    roving(pointList, pointTabs, function (i) { if (i !== state.point) { state.point = i; render(true); } });
    roving(stepList, stepTabs, function (i) { if (i !== state.step) { state.step = i; render(true); } });

    render(false);
    var raf = null;
    function schedule() {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(drawLines);
    }
    if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(diagram);
    window.addEventListener('resize', schedule);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(schedule);
    // ノードの選択時トランスフォーム終了後に再計測
    stepTabs.forEach(function (t) { t.addEventListener('transitionend', schedule); });
    onReduceChange(schedule);
  }

  /* -------------------------------------------------------
     WORKS rendering（WORKS_SLOTS → 設計図風プレースホルダー枠／SVG不使用）
     ------------------------------------------------------- */
  /* 成果地点マイルストーン（HTML+CSSのみ）：WEB → VISIT → CONTRACT を1本のレールに並べ、
     該当モデルの地点をコーラルで強調する。成果地点そのものは下の spec（dl）でテキスト提示済みのため装飾扱い。 */
  function worksMilestone(slot) {
    var labels = ['WEB', 'VISIT', 'CONTRACT'];
    var list = el('ol', { class: 'milestone', style: '--at: ' + slot.pointIndex });
    labels.forEach(function (label, i) {
      var state = i === slot.pointIndex ? ' is-active' : (i < slot.pointIndex ? ' is-passed' : '');
      list.appendChild(el('li', { class: 'milestone__step' + state }, [
        el('span', { class: 'milestone__label', text: label }),
        el('span', { class: 'milestone__node' })
      ]));
    });
    return el('div', { class: 'blueprint__fig', 'aria-hidden': 'true' }, [
      list,
      el('p', { class: 'milestone__dim', text: 'CONVERSION POINT' })
    ]);
  }

  function renderWorks() {
    var rootEl = $('[data-works-root]');
    if (!rootEl) return;
    WORKS_SLOTS.forEach(function (slot) {
      var li = el('li', { 'data-reveal': '' });
      var art = el('article', { class: 'blueprint', 'aria-labelledby': 'works-' + slot.id + '-title' });
      ['tl', 'tr', 'bl', 'br'].forEach(function (c) { art.appendChild(el('span', { class: 'blueprint__corner blueprint__corner--' + c, 'aria-hidden': 'true' })); });

      art.appendChild(el('div', { class: 'blueprint__top' }, [
        el('span', { class: 'mono-label', text: slot.index }),
        el('span', { class: 'blueprint__status', text: slot.published ? '公開事例' : slot.status })
      ]));
      art.appendChild(el('h3', { class: 'blueprint__title', id: 'works-' + slot.id + '-title', text: slot.model }));
      art.appendChild(el('p', { class: 'blueprint__en mono-label', lang: 'en', text: slot.en }));
      art.appendChild(worksMilestone(slot));

      var spec = el('dl', { class: 'blueprint__spec' });
      function row(k, v) { spec.appendChild(el('div', null, [el('dt', { text: k }), el('dd', { text: v })])); }
      row('CONVERSION', '成果地点：' + slot.point);
      if (slot.published && slot.client) {
        row('CLIENT', slot.client);
        if (slot.results) row('RESULT', slot.results);
      } else {
        row('CLIENT', '—（公式未公開）');
        row('DETAIL', slot.guidance);
      }
      art.appendChild(spec);

      if (slot.published && slot.summary) {
        art.appendChild(el('p', { class: 'blueprint__published-summary', text: slot.summary }));
      } else {
        art.appendChild(el('p', { class: 'blueprint__note', text: '公開準備中／個別相談にてご案内します。' }));
      }
      var link = el('a', { class: 'text-link blueprint__link', href: '#contact' }, [
        slot.model + 'について相談する',
        el('span', { 'aria-hidden': 'true', text: ' →' })
      ]);
      art.appendChild(link);
      li.appendChild(art);
      rootEl.appendChild(li);
    });
  }

  /* -------------------------------------------------------
     NEWS rendering（NEWS_ITEMS → リスト）
     ------------------------------------------------------- */
  function renderNews() {
    var rootEl = $('[data-news-root]');
    if (!rootEl) return;
    NEWS_ITEMS.forEach(function (item) {
      var li = el('li', { class: 'news-item' });
      var dateNode = item.date
        ? el('time', { class: 'news-item__date', datetime: item.datetime || '', text: item.date })
        : el('span', { class: 'news-item__date', text: 'INFO' });
      var cat = el('span', { class: 'news-item__cat', text: item.category });
      var main = el('span', { class: 'news-item__main' });
      main.appendChild(el('span', { class: 'news-item__title', text: item.title }));
      if (item.body) main.appendChild(el('span', { class: 'news-item__body', text: item.body }));

      if (item.url) {
        var a = el('a', { class: 'news-item__row', href: item.url, target: '_blank', rel: 'noopener noreferrer' }, [
          dateNode, cat, main,
          el('span', { class: 'news-item__arrow', 'aria-hidden': 'true', text: '↗' }),
          externalSr()
        ]);
        li.appendChild(a);
      } else {
        var row = el('div', { class: 'news-item__row' }, [dateNode, cat, main, el('span', { class: 'news-item__arrow news-item__arrow--none', 'aria-hidden': 'true' })]);
        if (item.links && item.links.length) {
          var links = el('span', { class: 'news-item__links' });
          item.links.forEach(function (l) {
            links.appendChild(el('a', { class: 'text-link', href: l.url, target: '_blank', rel: 'noopener noreferrer' }, [
              l.label, el('span', { 'aria-hidden': 'true', text: ' ↗' }), externalSr()
            ]));
          });
          main.appendChild(links);
        }
        li.appendChild(row);
      }
      rootEl.appendChild(li);
    });
  }

  /* -------------------------------------------------------
     Copy buttons（メールアドレス ワンクリックコピー）
     ------------------------------------------------------- */
  function initCopyButtons() {
    $all('[data-copy]').forEach(function (btn) {
      var textNode = $('[data-copy-text]', btn);
      var original = textNode ? textNode.textContent : '';
      var timer = null;
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-copy');
        var label = btn.getAttribute('data-copy-label') || '';
        copyText(value).then(function () {
          btn.classList.add('is-copied');
          if (textNode) textNode.textContent = 'コピーしました';
          toast(label + '「' + value + '」をコピーしました');
        }, function () {
          toast('コピーできませんでした。' + value + ' を選択してコピーしてください');
        }).then(function () {
          clearTimeout(timer);
          timer = setTimeout(function () {
            btn.classList.remove('is-copied');
            if (textNode) textNode.textContent = original;
          }, 2200);
        });
      });
    });
  }

  /* -------------------------------------------------------
     Contact form（mailto起動・文面コピー。偽の送信完了表示は行わない）
     ------------------------------------------------------- */
  function initContact() {
    var form = $('[data-contact-form]');
    if (!form) return;
    var status = $('[data-form-status]', form);
    var fallback = $('[data-form-fallback]', form);
    var fallbackArea = $('#f-fallback');
    var fields = {
      name: { input: $('#f-name'), err: $('#f-name-err'), required: '「お名前」を入力してください。' },
      email: { input: $('#f-email'), err: $('#f-email-err'), required: '「メールアドレス」を入力してください。', invalid: 'メールアドレスの形式が正しくありません（例：name@example.com）。' },
      message: { input: $('#f-message'), err: $('#f-message-err'), required: '「ご相談内容」を入力してください。' }
    };
    // ドメインの各ラベルは先頭・末尾がハイフン／ドット不可（例：user@-example.com を拒否）。
    // さらにブラウザネイティブの validity.typeMismatch（HTML5 type=email）とも併用する。
    var EMAIL_RE = /^[^\s@]+@(?:[^\s@.\-](?:[^\s@.]*[^\s@.\-])?\.)+[^\s@.\-]{2,}$/;
    var MAILTO_MAX = 1800;

    function setError(key, msg) {
      var f = fields[key];
      if (msg) {
        f.input.setAttribute('aria-invalid', 'true');
        f.err.textContent = msg;
        f.err.hidden = false;
      } else {
        f.input.removeAttribute('aria-invalid');
        f.err.textContent = '';
        f.err.hidden = true;
      }
    }
    function validateField(key) {
      var f = fields[key];
      var v = f.input.value.trim();
      if (!v) { setError(key, f.required); return false; }
      if (key === 'email' && ((f.input.validity && f.input.validity.typeMismatch) || !EMAIL_RE.test(v))) { setError(key, f.invalid); return false; }
      setError(key, null);
      return true;
    }
    function validateAll() {
      var firstInvalid = null;
      ['name', 'email', 'message'].forEach(function (k) {
        if (!validateField(k) && !firstInvalid) firstInvalid = fields[k].input;
      });
      return firstInvalid;
    }
    Object.keys(fields).forEach(function (k) {
      var f = fields[k];
      f.input.addEventListener('blur', function () { if (f.input.value.trim() || f.input.getAttribute('aria-invalid') === 'true') validateField(k); });
      f.input.addEventListener('input', function () { if (f.input.getAttribute('aria-invalid') === 'true') validateField(k); });
    });

    function values() {
      var typeEl = form.querySelector('input[name="type"]:checked');
      return {
        type: typeEl ? typeEl.value : 'その他お問い合わせ',
        company: $('#f-company').value.trim(),
        name: fields.name.input.value.trim(),
        email: fields.email.input.value.trim(),
        message: fields.message.input.value.trim()
      };
    }
    function compose(v) {
      var subject = '【お問い合わせ】' + v.type + '｜' + (v.company ? v.company + ' ' : '') + v.name + '様';
      var body = [
        '株式会社JASS ご担当者様',
        '',
        '■ ご相談種別：' + v.type,
        '■ 貴社名：' + (v.company || '（未入力）'),
        '■ お名前：' + v.name,
        '■ メールアドレス：' + v.email,
        '',
        '■ ご相談内容：',
        v.message,
        '',
        '――――――――――',
        '本メールは株式会社JASS コーポレートサイトのお問い合わせ補助機能で作成しました。'
      ].join('\n');
      return { subject: subject, body: body };
    }
    function showStatus(html, tone) {
      status.setAttribute('data-tone', tone || 'info');
      status.innerHTML = '';
      // aria-live を確実に発火させるため次フレームで挿入
      window.requestAnimationFrame(function () { status.innerHTML = html; });
    }
    function invalidStatus(first) {
      showStatus('入力内容をご確認ください。必須項目が未入力、または形式が正しくない項目があります。', 'error');
      first.focus();
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); });

    $('[data-action="mailto"]', form).addEventListener('click', function () {
      var first = validateAll();
      if (first) { invalidStatus(first); return; }
      var m = compose(values());
      var url = 'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent(m.subject) +
        '&body=' + encodeURIComponent(m.body.replace(/\n/g, '\r\n'));
      if (url.length > MAILTO_MAX) {
        // 長文はメールアプリ側で本文が切れる恐れがあるため起動せず、手動コピー欄を展開して案内する
        fallbackArea.value = fallbackText(m);
        fallback.hidden = false;
        showStatus('ご相談内容が長いため、メールアプリでの自動作成では本文が途切れるおそれがあります。下の欄の文面をコピーし、<strong>' + CONTACT_EMAIL + '</strong> 宛にお送りください（「お問い合わせ文面をコピー」ボタンもご利用いただけます）。', 'info');
        fallbackArea.focus();
        fallbackArea.select();
        return;
      }
      fallback.hidden = true;
      window.location.href = url;
      showStatus('メール作成画面を開きます。メールアプリが起動したら内容をご確認のうえ送信してください（起動しない場合は「お問い合わせ文面をコピー」ボタンから <strong>' + CONTACT_EMAIL + '</strong> 宛にお送りください）。', 'info');
    });
    function fallbackText(m) { return '宛先：' + CONTACT_EMAIL + '\n件名：' + m.subject + '\n\n' + m.body; }

    $('[data-action="copy"]', form).addEventListener('click', function () {
      var first = validateAll();
      if (first) { invalidStatus(first); return; }
      var m = compose(values());
      var text = fallbackText(m);
      copyText(text).then(function () {
        fallback.hidden = true;
        showStatus('お問い合わせ文面（宛先・件名・本文）をクリップボードにコピーしました。お使いのメールに貼り付けて <strong>' + CONTACT_EMAIL + '</strong> 宛にお送りください。', 'success');
      }, function () {
        fallbackArea.value = text;
        fallback.hidden = false;
        showStatus('自動コピーができませんでした。下の欄の文面を選択してコピーし、<strong>' + CONTACT_EMAIL + '</strong> 宛にお送りください。', 'error');
        fallbackArea.focus();
        fallbackArea.select();
      });
    });
  }

  /* -------------------------------------------------------
     Boot
     ------------------------------------------------------- */
  function boot() {
    renderWorks();
    renderNews();
    initKinetic();
    initHeader();
    initDrawer();
    initTicker();
    initFlow();
    initCopyButtons();
    initContact();
    initReveal();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
