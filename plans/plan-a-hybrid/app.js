/*
 * 株式会社JASS A案 app.js
 * - 上段: fixed stage + 共有16:9オーバースキャンの3層2.5Dパララックス（nano-banana-parallax §4/§5）
 *   すべての変形・可視性・ヘッダー表示はスクロール位置の純粋な可逆関数。
 * - QA hooks: ?p=<0..1> / ?screenshot=1 / ?reducedMotion=1
 * - 下段: お知らせ・取引事例枠の描画、モバイルドロワー、メール作成支援
 */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var params = new URLSearchParams(window.location.search);

  // Progressive enhancement: without this class the hero is a static in-flow
  // block (see styles.css). Only JS-driven pages get the fixed 2.5D stage.
  root.classList.add("js-enhanced");

  var SHOT = params.get("screenshot") === "1";
  var RM_PARAM = params.get("reducedMotion") === "1";
  var rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fineQuery = window.matchMedia("(pointer: fine)");
  var reduced = RM_PARAM || rmQuery.matches;

  var pParam = null;
  if (params.has("p")) {
    var pv = parseFloat(params.get("p"));
    if (isFinite(pv)) pParam = clamp(pv, 0, 1);
  }

  /* ---------- helpers ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function setInert(el, on) {
    if (!el) return;
    if ("inert" in el) el.inert = on;
    if (on) el.setAttribute("inert", ""); else el.removeAttribute("inert");
  }
  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function raf2(fn) { requestAnimationFrame(function () { requestAnimationFrame(fn); }); }

  /* ---------- elements ---------- */
  var header = $("#site-header");
  var stage = $("#hero-stage");
  var stack = $("#layer-stack");
  var spacer = $(".hero-spacer");
  var main = $("#main");
  var loader = $("#stage-loader");
  var layers = {
    scene: $('[data-layer="scene"]', stack),
    title: $('[data-layer="title"]', stack),
    mid: $('[data-layer="mid"]', stack),
    near: $('[data-layer="near"]', stack)
  };
  var beat0 = $('[data-beat="0"]');
  var beat1 = $('[data-beat="1"]');
  var navLinks = $all("[data-nav]");
  var navSections = navLinks.map(function (a) { return doc.getElementById(a.getAttribute("data-nav")); });

  /* =====================================================================
     Site data (news / cases) from window.JASS_SITE_DATA
     ===================================================================== */
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function newTabHint() {
    var frag = doc.createDocumentFragment();
    var arrow = el("span", null, " ↗");
    arrow.setAttribute("aria-hidden", "true");
    frag.appendChild(arrow);
    frag.appendChild(el("span", "visually-hidden", "（新しいタブで開きます）"));
    return frag;
  }
  function renderSiteData() {
    var data = window.JASS_SITE_DATA;
    if (!data) return; // HTML fallback stays

    var list = $("#news-list");
    if (list && Array.isArray(data.news)) {
      list.textContent = "";
      if (!data.news.length) {
        list.appendChild(el("li", "news-item news-item--empty", "現在掲載しているお知らせはありません。"));
      }
      data.news.forEach(function (item) {
        var li = el("li", "news-item");
        if (item.date && item.dateLabel) {
          var t = el("time", "news-item__date", item.dateLabel);
          t.setAttribute("datetime", item.date);
          li.appendChild(t);
        } else {
          var blank = el("span", "news-item__date news-item__date--none");
          blank.setAttribute("aria-hidden", "true");
          li.appendChild(blank);
        }
        li.appendChild(el("span", "news-item__cat", item.category || "お知らせ"));
        var p = el("p", "news-item__title");
        if (item.url) {
          var a = el("a", "text-link", item.title);
          a.href = item.url;
          if (item.external) {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.appendChild(newTabHint());
          }
          p.appendChild(a);
        } else {
          p.textContent = item.title;
        }
        li.appendChild(p);
        list.appendChild(li);
      });
    }

    var cases = data.cases;
    if (cases) {
      var policy = $("#cases-policy");
      if (policy && cases.policy) policy.textContent = cases.policy;
      var note = $("#cases-contact-note");
      if (note && cases.contactNote) note.textContent = cases.contactNote;
      var grid = $("#case-slots");
      if (grid && Array.isArray(cases.slots)) {
        grid.textContent = "";
        if (!cases.slots.length) {
          grid.appendChild(el("li", "case-slot case-slot--empty",
            "個別の取引事例は現在公開していません。進め方はお問い合わせいただいた際に個別にご案内します。"));
        }
        cases.slots.forEach(function (slot) {
          var li = el("li", "case-slot");
          li.setAttribute("data-slot", slot.id || "");
          li.appendChild(el("span", "case-slot__pattern", slot.pattern));
          li.appendChild(el("h3", "case-slot__title", slot.title));
          li.appendChild(el("p", "case-slot__text", slot.description));
          if (slot.status === "published" && slot.detailUrl) {
            var wrap = el("p", "case-slot__link");
            var a = el("a", "text-link", "事例を見る");
            a.href = slot.detailUrl;
            wrap.appendChild(a);
            li.appendChild(wrap);
          } else {
            li.appendChild(el("p", "case-slot__status", slot.statusLabel || "事例非公開・個別ご案内"));
          }
          grid.appendChild(li);
        });
      }
    }
  }
  renderSiteData();

  /* =====================================================================
     Parallax stage
     ===================================================================== */
  var m = { vw: 1, vh: 1, W: 1, H: 1, ox: 0, oy: 0, heroRange: 1, mobile: false, headerH: 0 };
  var cur = window.scrollY || 0;   // smoothed scroll used for layer motion
  var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  var pointerOn = false;
  var headerShown = null;
  var culled = null;
  var rafId = 0;
  var cleared = false;

  function measure() {
    m.vw = stage.clientWidth || window.innerWidth;
    m.vh = stage.clientHeight || window.innerHeight;
    m.W = stack.offsetWidth;
    m.H = stack.offsetHeight;
    m.ox = Math.max(0, (m.W - m.vw) / 2);   // horizontal overscan per side
    m.oy = Math.max(0, (m.H - m.vh) / 2);   // vertical overscan per side
    m.heroRange = Math.max(1, (spacer ? spacer.offsetHeight : 0) - window.innerHeight);
    m.mobile = m.vw < 640;
    m.headerH = header ? header.offsetHeight : 0;
    pointerOn = !reduced && !SHOT && fineQuery.matches;
    if (!pointerOn) { ptr.x = ptr.y = ptr.tx = ptr.ty = 0; }
  }

  function setHeader(show) {
    if (show === headerShown) return;
    headerShown = show;
    header.classList.toggle("is-visible", show);
    setInert(header, !show);
  }

  function setBeat(node, op, ty) {
    node.style.opacity = op.toFixed(4);
    node.style.transform = "translate3d(0," + ty.toFixed(2) + "px,0)";
    node.style.visibility = op <= 0.002 ? "hidden" : "visible";
    setInert(node, op < 0.5);
  }

  function updateNav() {
    var line = window.innerHeight * 0.35;
    var active = -1;
    for (var i = 0; i < navSections.length; i++) {
      var s = navSections[i];
      if (s && s.getBoundingClientRect().top <= line) active = i;
    }
    navLinks.forEach(function (a, i) {
      if (i === active) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  function clearMotion() {
    if (cleared) return;
    cleared = true;
    [layers.scene, layers.title, layers.mid, layers.near, beat0, beat1].forEach(function (n) {
      n.style.transform = "";
      n.style.opacity = "";
      n.style.visibility = "";
      n.style.willChange = "auto";
    });
    setInert(beat0, false);
    setInert(beat1, true);
  }

  function render() {
    var rawY = window.scrollY || 0;
    var rawHeroP = clamp(rawY / m.heroRange, 0, 1);

    // Header: hidden + inert on the opening cover, visible once scrolling starts.
    setHeader(reduced || rawHeroP > 0.06);
    updateNav();

    if (reduced) {
      clearMotion();
      if (culled !== false) {
        culled = false;
        stage.classList.remove("is-culled");
        setInert(stage, false);
      }
      return;
    }
    cleared = false;

    // Seamless white landing: cull the stage once <main> covers the viewport below the
    // header. In-page jumps (#jassnet etc.) stop at scroll-margin-top = header height;
    // that strip is already white (header + .corporate-main::before fade).
    var isCulled = main.getBoundingClientRect().top <= m.headerH;
    if (isCulled !== culled) {
      culled = isCulled;
      stage.classList.toggle("is-culled", isCulled);
      setInert(stage, isCulled); // keep Tab focus out of the hidden hero behind <main>
      var wc = isCulled ? "auto" : "transform";
      layers.scene.style.willChange = wc;
      layers.mid.style.willChange = wc;
      layers.near.style.willChange = wc;
      layers.title.style.willChange = isCulled ? "auto" : "transform, opacity";
    }
    if (isCulled) return;

    var heroP = clamp(cur / m.heroRange, 0, 1);
    var exitP = clamp((cur - m.heroRange) / m.vh, 0, 1);
    var k = m.mobile ? 0.5 : 1;          // mobile: halve parallax travel
    var px = ptr.x, py = ptr.y;

    // z-scene: opaque base plate, slow push-in, pan clamped inside overscan + zoom headroom.
    var sS = 1 + (0.045 * heroP + 0.03 * exitP) * k;
    var sHx = m.ox + (sS - 1) * m.W / 2 - 1;
    var sHy = m.oy + (sS - 1) * m.H / 2 - 1;
    var sTx = clamp(5 * px, -sHx, sHx);
    var sTy = clamp((-0.022 * heroP - 0.02 * exitP) * m.H * k + 4 * py, -sHy, sHy);
    layers.scene.style.transform =
      "translate3d(" + sTx.toFixed(2) + "px," + sTy.toFixed(2) + "px,0) scale(" + sS.toFixed(4) + ")";

    // Cover title (Plane 2): drifts up at its own mid-depth speed and fades out in Beat 0.
    var tOp = 1 - smooth(0.22, 0.40, heroP);
    var tTy = -0.24 * m.vh * smooth(0, 0.42, heroP) + 6 * py;
    var tTx = 9 * px;
    layers.title.style.transform = "translate3d(" + tTx.toFixed(2) + "px," + tTy.toFixed(2) + "px,0)";
    layers.title.style.opacity = tOp.toFixed(4);
    layers.title.style.visibility = tOp <= 0.002 ? "hidden" : "visible";

    // z-mid: anchored right + bottom. Inward (-tx, -ty) clamped inside overscan, outward free.
    var mS = 1 + 0.08 * heroP * k;
    var mTx = (0.085 * heroP + 0.05 * exitP) * m.W * k - 14 * px;
    var mTy = (0.07 * heroP + 0.04 * exitP) * m.H * k - 10 * py;
    mTx = Math.max(mTx, -(m.ox - 1));
    mTy = Math.max(mTy, -(m.oy - 1));
    layers.mid.style.transform =
      "translate3d(" + mTx.toFixed(2) + "px," + mTy.toFixed(2) + "px,0) scale(" + mS.toFixed(4) + ")";

    // z-near: anchored right + top + bottom. Pushed out to the right 2.8x faster than z-mid.
    var nS = 1 + 0.16 * heroP * k;
    var nTx = (0.24 * heroP + 0.25 * exitP) * m.W * k - 26 * px;
    nTx = Math.max(nTx, -(m.ox - 1));
    var nHy = m.oy + (nS - 1) * m.H / 2 - 1;  // top & bottom both anchored: symmetric clamp
    var nTy = clamp(-18 * py, -nHy, nHy);
    layers.near.style.transform =
      "translate3d(" + nTx.toFixed(2) + "px," + nTy.toFixed(2) + "px,0) scale(" + nS.toFixed(4) + ")";

    // Copy beats (Plane 3) with zero overlap between Beat 0 and Beat 1.
    var b0Op = 1 - smooth(0.24, 0.40, heroP);
    var b0Ty = -0.12 * m.vh * smooth(0.16, 0.42, heroP);
    setBeat(beat0, b0Op, b0Ty);

    var b1Op = smooth(0.46, 0.56, heroP);
    var b1Ty = 28 * (1 - smooth(0.46, 0.6, heroP)) - 0.18 * m.vh * exitP;
    setBeat(beat1, b1Op, b1Ty);
  }

  function tick() {
    rafId = 0;
    var target = window.scrollY || 0;
    var again = false;
    if (SHOT || reduced) {
      cur = target;
    } else {
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.4) cur = target; else again = true;
    }
    if (pointerOn) {
      ptr.x += (ptr.tx - ptr.x) * 0.08;
      ptr.y += (ptr.ty - ptr.y) * 0.08;
      if (Math.abs(ptr.tx - ptr.x) > 0.001 || Math.abs(ptr.ty - ptr.y) > 0.001) again = true;
    }
    render();
    if (again) requestTick();
  }
  function requestTick() { if (!rafId) rafId = requestAnimationFrame(tick); }

  function jumpToP(p) {
    var max = Math.max(0, root.scrollHeight - window.innerHeight);
    var top = Math.round(p * max);
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    try { window.scrollTo({ top: top, left: 0, behavior: "instant" }); }
    catch (e) { window.scrollTo(0, top); }
    root.style.scrollBehavior = prev;
    cur = window.scrollY || 0;
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", function () { measure(); requestTick(); });
  window.addEventListener("pointermove", function (e) {
    if (!pointerOn || e.pointerType !== "mouse") return;
    ptr.tx = clamp((e.clientX / m.vw - 0.5) * 2, -1, 1);
    ptr.ty = clamp((e.clientY / m.vh - 0.5) * 2, -1, 1);
    requestTick();
  }, { passive: true });
  var layerFailed = false;
  function onMotionPrefChange() {
    if (RM_PARAM || layerFailed) return;
    reduced = rmQuery.matches;
    root.classList.toggle("is-reduced", reduced);
    culled = null;
    headerShown = null;
    measure();
    requestTick();
  }
  if (rmQuery.addEventListener) rmQuery.addEventListener("change", onMotionPrefChange);
  if (fineQuery.addEventListener) fineQuery.addEventListener("change", function () { measure(); });

  /* ---------- Boot: layers + fonts, then 2 rAF ---------- */
  // Resolves true when the layer decoded, false on error / timeout.
  // An image that already failed (complete && naturalWidth === 0) resolves
  // false immediately instead of waiting for an error event that never re-fires.
  function waitImg(img) {
    return new Promise(function (resolve) {
      if (img.complete) return resolve(img.naturalWidth > 0);
      var settled = false;
      var finish = function (ok) {
        if (settled) return;
        settled = true;
        resolve(ok);
      };
      img.addEventListener("load", function () { finish(img.naturalWidth > 0); }, { once: true });
      img.addEventListener("error", function () { finish(false); }, { once: true });
      setTimeout(function () { finish(false); }, 10000); // safety valve
    });
  }
  function closeLoader() {
    if (!loader || !loader.classList.contains("is-active")) return;
    if (SHOT || reduced) { loader.classList.remove("is-active", "is-done"); return; }
    loader.classList.add("is-done");
    setTimeout(function () { loader.classList.remove("is-active", "is-done"); }, 600);
  }
  // Missing layer(s): fall back to the static in-flow hero (same layout as reduced motion).
  function fallbackToStatic() {
    layerFailed = true;
    stage.dataset.layerError = "true";
    reduced = true;
    root.classList.add("is-reduced");
    culled = null;
    headerShown = null;
  }

  setInert(header, true);
  measure();
  render();

  var imgs = $all("img", stack);
  // Show the loader only once its dismissal is wired up, and only if a layer is still pending.
  if (loader && !SHOT && !reduced && imgs.some(function (img) { return !img.complete; })) {
    loader.classList.add("is-active");
  }
  var fontsReady = doc.fonts && doc.fonts.ready
    ? Promise.race([doc.fonts.ready, delay(6000)])
    : Promise.resolve();

  Promise.all([Promise.all(imgs.map(waitImg)), fontsReady]).then(function (res) {
    if (res[0].indexOf(false) !== -1) fallbackToStatic();
    measure();
    if (pParam !== null) jumpToP(pParam);
    render();
    raf2(function () {
      if (pParam !== null) {
        measure();
        var want = Math.round(pParam * Math.max(0, root.scrollHeight - window.innerHeight));
        if (Math.abs((window.scrollY || 0) - want) > 1) jumpToP(pParam);
      }
      render();
      closeLoader();
      body.id = "screenshot-ready";
    });
  });

  /* =====================================================================
     Mobile drawer
     ===================================================================== */
  var drawer = $("#mobile-drawer");
  var toggle = $(".menu-toggle");
  var lastFocus = null;

  function focusables(ctx) {
    return $all('a[href], button:not([disabled]), input:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])', ctx);
  }
  function openDrawer() {
    lastFocus = doc.activeElement;
    drawer.classList.add("is-open");
    setInert(drawer, false);
    toggle.setAttribute("aria-expanded", "true");
    root.classList.add("drawer-open");
    var close = $("[data-drawer-close]", drawer);
    if (close) close.focus();
  }
  function closeDrawer(restoreFocus) {
    if (!drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    setInert(drawer, true);
    toggle.setAttribute("aria-expanded", "false");
    root.classList.remove("drawer-open");
    if (restoreFocus && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (drawer && toggle) {
    toggle.addEventListener("click", openDrawer);
    $all("[data-drawer-close]", drawer).forEach(function (b) {
      b.addEventListener("click", function () { closeDrawer(true); });
    });
    $all("a", drawer).forEach(function (a) {
      a.addEventListener("click", function () { closeDrawer(false); });
    });
    drawer.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); closeDrawer(true); return; }
      if (e.key !== "Tab") return;
      var f = focusables(drawer);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1200) closeDrawer(false);
    });
  }

  /* =====================================================================
     Contact: mailto composer + clipboard (no fake "sent" state)
     ===================================================================== */
  var MAIL_TO = "contact@jass-inc.com";
  var MAILTO_SOFT_LIMIT = 1800;
  var form = $("#contact-form");
  var mailtoLink = $("#mailto-link");
  var previewSubject = $("#preview-subject");
  var previewBody = $("#preview-body");
  var warn = $("#mailto-warning");
  var formStatus = $("#form-status");
  var directStatus = $("#direct-status");

  function val(name) {
    var f = form.elements[name];
    return f ? String(f.value || "").trim() : "";
  }
  function inquiryType() {
    var r = form.querySelector('input[name="inquiry"]:checked');
    return r ? r.value : "その他";
  }
  function buildMail() {
    var type = inquiryType();
    var company = val("company");
    var person = val("person");
    var contact = val("contact");
    var message = val("message");
    var none = "（未記入）";
    var subject = "【お問い合わせ】" + type + (company ? "（" + company + "）" : "");
    var lines = [
      "株式会社JASS お問い合わせ窓口 御中",
      "",
      "以下の内容でお問い合わせいたします。",
      "",
      "■ ご相談の種別",
      type,
      "",
      "■ 貴社名",
      company || none,
      "",
      "■ ご担当者名",
      person || none,
      "",
      "■ ご連絡先",
      contact || none,
      "",
      "■ ご相談内容",
      message || none
    ];
    return { subject: subject, body: lines.join("\n") };
  }
  function mailtoHref(mail) {
    return "mailto:" + MAIL_TO +
      "?subject=" + encodeURIComponent(mail.subject) +
      "&body=" + encodeURIComponent(mail.body.replace(/\n/g, "\r\n"));
  }
  function updateMail() {
    var mail = buildMail();
    previewSubject.textContent = mail.subject;
    previewBody.textContent = mail.body;
    var href = mailtoHref(mail);
    mailtoLink.setAttribute("href", href);
    warn.hidden = href.length <= MAILTO_SOFT_LIMIT;
  }
  function announce(node, msg, isError) {
    node.classList.toggle("is-error", !!isError);
    node.textContent = "";
    setTimeout(function () { node.textContent = msg; }, 40);
  }
  function copyText(text) {
    function fallback() {
      return new Promise(function (resolve, reject) {
        var ta = doc.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        ta.style.opacity = "0";
        body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
        body.removeChild(ta);
        if (ok) resolve(); else reject(new Error("copy failed"));
      });
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(fallback);
    }
    return fallback();
  }

  if (form) {
    form.addEventListener("input", updateMail);
    form.addEventListener("change", updateMail);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    updateMail();

    $("#copy-mail").addEventListener("click", function () {
      var mail = buildMail();
      var text = "宛先: " + MAIL_TO + "\n件名: " + mail.subject + "\n\n" + mail.body;
      copyText(text).then(function () {
        announce(formStatus, "宛先と入力内容をコピーしました。メールソフトへ貼り付けてご送信ください。");
      }, function () {
        announce(formStatus, "コピーできませんでした。お手数ですが、プレビュー欄の内容を選択してコピーしてください。", true);
      });
    });

    $all("[data-inquiry-preset]").forEach(function (a) {
      a.addEventListener("click", function () {
        var key = a.getAttribute("data-inquiry-preset");
        var r = form.querySelector('input[name="inquiry"][data-key="' + key + '"]');
        if (r) { r.checked = true; updateMail(); }
      });
    });
  }

  var copyAddress = $("#copy-address");
  if (copyAddress) {
    copyAddress.addEventListener("click", function () {
      copyText(MAIL_TO).then(function () {
        announce(directStatus, "メールアドレス（" + MAIL_TO + "）をコピーしました。");
      }, function () {
        announce(directStatus, "コピーできませんでした。お手数ですが、アドレスを選択してコピーしてください。", true);
      });
    });
  }
})();
