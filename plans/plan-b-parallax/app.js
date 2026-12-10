/* =====================================================================
   株式会社JASS : Plan B 5-Scene 2.5D Scroll Storytelling Engine
   - Fixed full-viewport stage over a tall scroll spacer
   - Shared 16:9 cover-sized overscan plates (8%)
   - Pure reversible render(p) with asymmetric edge clamps
   - Physical one-way wipes (doors / column / ledge) + strict culling
   - Deterministic QA hooks: ?p=, ?screenshot=1, ?reducedMotion=1
   ===================================================================== */
(() => {
  'use strict';

  /* ---------------- Query hooks ---------------- */
  const qs = new URLSearchParams(location.search);
  const SHOT = qs.get('screenshot') === '1';
  const FORCE_REDUCED = qs.get('reducedMotion') === '1';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const clamp01 = (v) => clamp(v, 0, 1);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const range = (p, a, b) => clamp01((p - a) / (b - a));

  const qpRaw = qs.has('p') ? parseFloat(qs.get('p')) : NaN;
  const QP = Number.isFinite(qpRaw) ? clamp01(qpRaw) : null;

  const root = document.documentElement;
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqCoarse = window.matchMedia('(pointer: coarse)');
  const isReduced = () => FORCE_REDUCED || mqReduce.matches;

  if (SHOT) root.classList.add('is-shot');
  if (FORCE_REDUCED) root.classList.add('is-reduced');

  const loader = document.getElementById('stage-loader');
  if (SHOT && loader) loader.style.display = 'none';

  /* ---------------- DOM ---------------- */
  const stage = document.getElementById('stage');
  const header = document.getElementById('site-header');
  const rail = document.getElementById('depth-rail');
  const railFill = document.getElementById('rail-fill');
  const railDots = Array.from(document.querySelectorAll('.rail-dot'));
  const coverStack = document.getElementById('cover-stack');
  const wipePlate = document.getElementById('wipe-plate');
  const doorL = document.getElementById('wipe-door-left');
  const doorR = document.getElementById('wipe-door-right');
  const column = document.getElementById('wipe-column');
  const ledge = document.getElementById('wipe-ledge');

  /* ---------------- Timeline ---------------- */
  const OVERSCAN = 1.08;
  const T1 = [0.14, 0.20], T1_SWAP = 0.17;
  const T2 = [0.36, 0.42];
  const T3 = [0.58, 0.64];
  const T4 = [0.80, 0.86], T4_SWAP = 0.83;
  const JUMP_P = [0, 0.28, 0.5, 0.72, 1];

  // Measured opaque bounds of the wipe props (plate fractions)
  const COLUMN_X = [0.3315, 0.6685];
  const LEDGE_Y = [0.3440, 0.6546];

  // Layer specs: cut = plate-fraction positions of hard image borders that
  // must never enter the viewport; box = measured alpha bounds (alpha > 8 on
  // the 3840px sources) used for culling. Boxes must never be tighter than
  // the real alpha, or a visible sliver gets culled (e.g. s3-near's tall
  // right-edge wedge reaches up to y = 0.3213).
  const SPEC = {
    'scene':   { cut: { l: 0, r: 1, t: 0, b: 1 }, box: [0, 1, 0, 1] },
    's1-mid':  { cut: { r: 0.8997, b: 0.9995 }, box: [0.3151, 0.9000, 0.6750, 1], baseTx: 0.035 },
    's1-near': { cut: { l: 0, r: 1, b: 1 }, box: [0, 1, 0, 1] },
    's2-mid':  { cut: { r: 0.9997, b: 0.9995 }, box: [0.5398, 1, 0.3097, 1] },
    's2-near': { cut: { r: 0.9997, b: 0.9995 }, box: [0.8003, 1, 0.7523, 1], hug: 'xy' },
    's3-mid':  { cut: { r: 0.9997, b: 0.9995 }, box: [0.7094, 1, 0.7500, 1], hug: 'xy' },
    's3-near': { cut: { r: 0.9997, b: 0.9995 }, box: [0.8583, 1, 0.3213, 1], hug: 'xy' },
    's4-mid':  { cut: { l: 0, b: 0.9995 }, box: [0, 0.4523, 0.5722, 1] },
    's4-near': { cut: { l: 0, b: 0.9995 }, box: [0, 0.1221, 0.8032, 1], hug: 'xy' },
    's5-mid':  { cut: { l: 0, r: 1, b: 1 }, box: [0, 1, 0.7699, 1], hug: 'y' },
    's5-near': { cut: { l: 0, r: 1, t: 0, b: 1 }, box: [0, 1, 0, 1] },
  };
  const MAX_LIVE = 6; // hard 4K texture budget (scenes + props + wipes)

  // Pointer parallax depth (plate fractions): z-scene drifts with the
  // pointer, z-mid / z-near oppose it at increasing amplitude.
  const POINTER = { scene: 0.004, mid: -0.008, near: -0.016 };

  const SCENES = Array.from(document.querySelectorAll('.scene')).map((el, i) => {
    const plate = el.querySelector('.plate');
    const layers = Array.from(plate.querySelectorAll('.layer')).map((img) => {
      const key = img.dataset.layer;
      const role = key === 'scene' ? 'scene' : key.endsWith('-mid') ? 'mid' : 'near';
      return { img, key, role, spec: SPEC[key], live: null };
    });
    return {
      el, plate, layers, index: i,
      copies: Array.from(el.querySelectorAll('[data-copy]')),
      pan: [0, 0.35, 0.5, 0, 0][i] || 0, // portrait-only horizontal pan toward the focal props
      active: null, clip: '',
      plateLeft: 0, plateTop: 0,
    };
  });

  // Motion window per scene (local u in 0..1)
  const MOTION = [[0, T1_SWAP], [T1[0], T2[1]], [T2[0], T3[1]], [T3[0], T4[1]], [T4[0], 1]];
  // Settled pose of each scene (local u) — mobile parallax is halved around it.
  const REST_U = [0, 0.6, 0.6, 0.6, 1];
  const MOBILE_PARALLAX = 0.5; // DESIGN.md §5: < 640px → 50% parallax travel

  /* ---------------- Layout ---------------- */
  let W = 0, H = 0, PW = 0, PH = 0, baseLeft = 0, baseTop = 0, portrait = false, mobile = false;

  function layout() {
    W = stage.clientWidth || window.innerWidth;
    H = stage.clientHeight || window.innerHeight;
    const cover = Math.max(W, (H * 16) / 9);
    PW = cover * OVERSCAN;
    PH = (PW * 9) / 16;
    baseLeft = (W - PW) / 2;
    baseTop = (H - PH) / 2;
    portrait = W / H < 1;
    mobile = W < 640;
    // Cover Z-sandwich: s1-mid's arch is pinned by its right hard-cut clamp, which
    // shifts it as the plate goes from height-bound (16:10) to width-bound (16:9).
    const coverK = clamp01((W / H - 1.6) / (16 / 9 - 1.6));
    root.style.setProperty('--cover-k', (coverK * coverK).toFixed(4));
    const slack = PW - W;
    for (const s of SCENES) {
      s.plateLeft = baseLeft - (portrait ? s.pan * slack * 0.5 : 0);
      s.plateTop = baseTop;
      setPlate(s.plate, s.plateLeft, s.plateTop);
    }
    setPlate(wipePlate, baseLeft, baseTop);
  }

  function setPlate(el, left, top) {
    el.style.width = `${PW}px`;
    el.style.height = `${PH}px`;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }

  /* ---------------- Scene motion (plate fractions) ---------------- */
  function sceneMotion(i, u, reduced) {
    const z = sceneMotionRaw(i, u, reduced);
    if (reduced || !mobile) return z;
    // Mobile: halve every scroll-driven delta (translate + scale) around the settled pose.
    const rest = sceneMotionRaw(i, REST_U[i], false);
    for (const role of ['scene', 'mid', 'near']) {
      const a = z[role], r = rest[role];
      a.tx = r.tx + (a.tx - r.tx) * MOBILE_PARALLAX;
      a.ty = r.ty + (a.ty - r.ty) * MOBILE_PARALLAX;
      a.s = r.s + (a.s - r.s) * MOBILE_PARALLAX;
    }
    return z;
  }

  function sceneMotionRaw(i, u, reduced) {
    const z = { scene: { tx: 0, ty: 0, s: 1 }, mid: { tx: 0, ty: 0, s: 1 }, near: { tx: 0, ty: 0, s: 1 } };
    if (reduced) {
      if (i > 0) z.scene.s = 1.02;
      if (i === 0) z.near.s = 0.86;
      if (i === 4) z.near.s = 0.88;
      return z;
    }
    const e = smooth(u);
    switch (i) {
      case 0: // Opening: louvers widen, arch drops away, foreground pushes past the camera
        z.scene = { tx: 0, ty: -0.012 * e, s: 1 + 0.03 * e };
        z.mid = { tx: 0, ty: 0.07 * e, s: 1 + 0.05 * e };
        z.near = { tx: 0, ty: 0.025 * e, s: lerp(0.86, 1.14, e) };
        break;
      case 1: // Camera trucks right-to-left & rises: props settle in from the right
      case 2: {
        const k = 0.6 - u;
        const o = smooth((0.62 - u) / 0.62); // outward-only, settles by mid-rest
        z.scene = { tx: 0.012 * k, ty: 0.01 * k, s: 1.02 };
        z.mid = { tx: 0.05 * o, ty: 0.045 * o, s: 1 };
        z.near = { tx: 0.11 * o, ty: 0.09 * o, s: 1 };
        break;
      }
      case 3: { // Left-anchored props settle in from the left
        const k = 0.6 - u;
        const o = smooth((0.62 - u) / 0.62);
        z.scene = { tx: -0.012 * k, ty: 0.01 * k, s: 1.02 };
        z.mid = { tx: -0.05 * o, ty: 0.045 * o, s: 1 };
        z.near = { tx: -0.11 * o, ty: 0.09 * o, s: 1 };
        break;
      }
      case 4: // Finale: gallery frame settles inward as the doors open
        z.scene = { tx: 0, ty: 0.01 * (0.5 - u), s: 1.02 };
        z.mid = { tx: 0, ty: 0.06 * (1 - e), s: 1 };
        z.near = { tx: 0, ty: 0, s: lerp(1.1, 0.88, e) };
        break;
      default:
    }
    return z;
  }

  /* Asymmetric edge clamp: inward travel is limited so cut borders stay
     offscreen; outward tucking is unrestricted. Returns px translation. */
  function clampLayer(spec, plateLeft, plateTop, s, tx, ty) {
    const c = spec.cut;
    // Minimum scale: layers cut on two opposite borders must span the viewport.
    let sMin = 0;
    if (c.l !== undefined && c.r !== undefined) sMin = Math.max(sMin, W / (PW * (c.r - c.l)));
    if (c.t !== undefined && c.b !== undefined) sMin = Math.max(sMin, H / (PH * (c.b - c.t)));
    if (sMin > 0) s = Math.max(s, sMin * 1.015);
    const ex = (f) => plateLeft + PW * (0.5 + (f - 0.5) * s);
    const ey = (f) => plateTop + PH * (0.5 + (f - 0.5) * s);
    // Edge-hug: single-side props slide their anchored border to (near) the
    // viewport edge so they read the same on 16:10 and 16:9.
    if (spec.hug) {
      const HUG = 0.85;
      if (spec.hug.includes('x')) {
        if (c.r !== undefined && c.l === undefined) tx += HUG * Math.min(0, W - ex(c.r));
        if (c.l !== undefined && c.r === undefined) tx += HUG * Math.max(0, -ex(c.l));
      }
      if (spec.hug.includes('y')) {
        if (c.b !== undefined && c.t === undefined) ty += HUG * Math.min(0, H - ey(c.b));
        if (c.t !== undefined && c.b === undefined) ty += HUG * Math.max(0, -ey(c.t));
      }
    }
    let lo = -Infinity, hi = Infinity;
    if (c.l !== undefined) hi = Math.min(hi, -ex(c.l));
    if (c.r !== undefined) lo = Math.max(lo, W - ex(c.r));
    tx = lo > hi ? (lo + hi) / 2 : clamp(tx, lo, hi);
    lo = -Infinity; hi = Infinity;
    if (c.t !== undefined) hi = Math.min(hi, -ey(c.t));
    if (c.b !== undefined) lo = Math.max(lo, H - ey(c.b));
    ty = lo > hi ? (lo + hi) / 2 : clamp(ty, lo, hi);
    return { tx, ty, ex, ey, s };
  }

  /* ---------------- State ---------------- */
  let pTarget = QP ?? 0;
  let pCur = pTarget;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  let lastKey = '';

  function getScrollP() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? clamp01(window.scrollY / max) : 0;
  }
  function scrollToP(p, smoothScroll) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.round(p * max), behavior: smoothScroll && !isReduced() ? 'smooth' : 'auto' });
  }

  function setLive(img, on) {
    if (img._live === on) return;
    img._live = on;
    img.classList.toggle('is-live', on);
    if (!on) {
      img.style.willChange = 'auto';
      img.style.filter = 'none';
    } else {
      img.style.willChange = '';
    }
  }

  function setVisible(el, on) {
    if (el._vis === on) return;
    el._vis = on;
    el.classList.toggle('is-live', on);
    if (!on) { el.style.willChange = 'auto'; el.style.filter = 'none'; } else { el.style.willChange = ''; }
  }

  /* ---------------- Render: pure function of p ---------------- */
  function render(p) {
    const reduced = isReduced();
    const px = reduced ? 0 : ptr.x;
    const py = reduced ? 0 : ptr.y;

    // --- Which scenes are active
    const act = reduced
      ? [p < 0.17, p >= 0.17 && p < 0.39, p >= 0.39 && p < 0.61, p >= 0.61 && p < 0.83, p >= 0.83]
      : [p < T1_SWAP, p >= T1_SWAP && p < T2[1], p >= T2[0] && p < T3[1], p >= T3[0] && p < T4_SWAP, p >= T4_SWAP];

    // --- Wipes
    const doorsOn = !reduced && ((p >= T1[0] && p < T1[1]) || (p >= T4[0] && p < T4[1]));
    const colOn = !reduced && p >= T2[0] && p < T2[1];
    const ledgeOn = !reduced && p >= T3[0] && p < T3[1];

    if (doorsOn) {
      const t0 = p < 0.5 ? T1[0] : T4[0];
      const t1 = p < 0.5 ? T1[1] : T4[1];
      const mid = p < 0.5 ? T1_SWAP : T4_SWAP;
      const hold = 0.004;
      const d = p < mid ? smooth(range(p, t0, mid - hold)) : 1 - smooth(range(p, mid + hold, t1));
      // Closed: scale(1.12) + left +6% / right -6% seals the seam and both outer edges
      const off = lerp(-56, 6, d);
      doorL.style.transform = `translate3d(${off}%, 0, 0) scale(1.12)`;
      doorR.style.transform = `translate3d(${-off}%, 0, 0) scale(1.12)`;
    }
    setVisible(doorL, doorsOn);
    setVisible(doorR, doorsOn);

    let colGeom = null;
    if (colOn) {
      const t = range(p, T2[0], T2[1]);
      const e = 0.5 * t + 0.5 * smooth(t);
      const txF = lerp(0.85, -0.85, e);
      column.style.transform = `translate3d(${txF * 100}%, 0, 0)`;
      colGeom = {
        c0: baseLeft + PW * (COLUMN_X[0] + txF),
        c1: baseLeft + PW * (COLUMN_X[1] + txF),
        mid: baseLeft + PW * (0.5 + txF),
      };
    }
    setVisible(column, colOn);

    let ledgeGeom = null;
    if (ledgeOn) {
      const t = range(p, T3[0], T3[1]);
      const e = 0.5 * t + 0.5 * smooth(t);
      const tyF = lerp(0.85, -0.85, e);
      ledge.style.transform = `translate3d(0, ${tyF * 100}%, 0)`;
      ledgeGeom = {
        l0: baseTop + PH * (LEDGE_Y[0] + tyF),
        l1: baseTop + PH * (LEDGE_Y[1] + tyF),
        mid: baseTop + PH * (0.5 + tyF),
      };
    }
    setVisible(ledge, ledgeOn);

    // --- Scenes
    // Any wipe in flight covers part of both scenes: every scene stays inert
    // (no click / Tab through the doors, column or ledge) until it settles.
    const transitioning = doorsOn || colOn || ledgeOn;
    const wipeLive = (doorsOn ? 2 : 0) + (colOn ? 1 : 0) + (ledgeOn ? 1 : 0);
    const candidates = [];
    for (const s of SCENES) {
      const i = s.index;
      // Uncovered viewport region of this scene, always clamped to the viewport.
      const region = { x0: 0, x1: W, y0: 0, y1: H };
      let clip = '';
      if (act[i]) {
        if (colGeom && i === 1) region.x1 = clamp(colGeom.c0, 0, W);
        if (colGeom && i === 2) {
          region.x0 = clamp(colGeom.c1, 0, W);
          clip = `inset(0 0 0 ${clamp((colGeom.mid / W) * 100, 0, 100).toFixed(3)}%)`;
        }
        if (ledgeGeom && i === 2) region.y1 = clamp(ledgeGeom.l0, 0, H);
        if (ledgeGeom && i === 3) {
          region.y0 = clamp(ledgeGeom.l1, 0, H);
          clip = `inset(${clamp((ledgeGeom.mid / H) * 100, 0, 100).toFixed(3)}% 0 0 0)`;
        }
      }
      // During the column wipe the outgoing scene is only visible left of the column,
      // the incoming one only right of it, so the scene itself may be fully hidden.
      let showScene = act[i];
      if (showScene && colGeom && i === 2 && colGeom.mid >= W) showScene = false;
      if (showScene && ledgeGeom && i === 3 && ledgeGeom.mid >= H) showScene = false;
      // Fully occluded by the wipe prop: keep the scene active (clip continuity) but cull every layer.
      const regionEmpty = region.x1 <= region.x0 || region.y1 <= region.y0;

      if (s.active !== showScene) {
        s.active = showScene;
        s.el.classList.toggle('is-active', showScene);
        s.el.setAttribute('aria-hidden', showScene ? 'false' : 'true');
      }
      const interactive = showScene && !transitioning;
      if (s.interactive !== interactive) {
        s.interactive = interactive;
        s.el.inert = !interactive;
        s.el.classList.toggle('is-covered', !interactive);
      }
      if (s.clip !== clip) {
        s.clip = clip;
        s.el.style.clipPath = clip || '';
      }

      const [m0, m1] = MOTION[i];
      const u = range(p, m0, m1);
      const z = sceneMotion(i, u, reduced);

      for (const L of s.layers) {
        if (!showScene || regionEmpty) { setLive(L.img, false); continue; }
        let m = z[L.role];
        // Portrait phones: shrink the finale plinths to the plate's minimum
        // cover scale so both sculpted bottom corners stay in frame.
        if (L.key === 's5-mid' && mobile && portrait) m = { tx: m.tx, ty: m.ty, s: 0 };
        const spec = L.spec;
        const desiredTx = PW * ((spec.baseTx || 0) + m.tx + POINTER[L.role] * px);
        const desiredTy = PH * ((spec.baseTy || 0) + m.ty + POINTER[L.role] * 0.6 * py);
        const { tx, ty, ex, ey, s: sc } = clampLayer(spec, s.plateLeft, s.plateTop, m.s, desiredTx, desiredTy);
        const vx0 = Math.max(region.x0, ex(spec.box[0]) + tx), vx1 = Math.min(region.x1, ex(spec.box[1]) + tx);
        const vy0 = Math.max(region.y0, ey(spec.box[2]) + ty), vy1 = Math.min(region.y1, ey(spec.box[3]) + ty);
        if (vx1 > vx0 && vy1 > vy0) {
          candidates.push({ L, area: (vx1 - vx0) * (vy1 - vy0), transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(5)})` });
        } else {
          setLive(L.img, false);
        }
      }

      // Copy drift (mid-depth speed) for story scenes
      if (showScene && i > 0) {
        const drift = reduced ? 0 : lerp(18, -18, u) * (mobile ? MOBILE_PARALLAX : 1);
        for (const c of s.copies) c.style.setProperty('--drift', `${drift.toFixed(2)}px`);
      }
    }

    // Strict texture budget: if geometry ever leaves more than MAX_LIVE 4K planes
    // in view, drop the smallest visible slivers first (never expected to trigger).
    let budgetCulled = 0;
    if (wipeLive + candidates.length > MAX_LIVE) {
      candidates.sort((a, b) => b.area - a.area);
      while (wipeLive + candidates.length > MAX_LIVE) { setLive(candidates.pop().L.img, false); budgetCulled++; }
    }
    for (const c of candidates) {
      c.L.img.style.transform = c.transform;
      setLive(c.L.img, true);
    }
    const liveCount = wipeLive + candidates.length;

    // --- Cover title: drift up & fade at its own mid-depth speed
    if (coverStack) {
      const fade = reduced ? 1 : 1 - smooth(range(p, 0.07, 0.135));
      const lift = reduced ? 0 : -smooth(range(p, 0, 0.17)) * 0.07 * PH;
      coverStack.style.opacity = fade.toFixed(4);
      coverStack.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0)`;
      coverStack.style.visibility = fade <= 0.001 ? 'hidden' : '';
    }

    // --- Header + rail: hidden & inert at the opening cover
    const chrome = p > 0.03;
    if (header._on !== chrome) {
      header._on = chrome;
      header.classList.toggle('is-visible', chrome);
      header.inert = !chrome;
      rail.classList.toggle('is-visible', chrome);
      rail.inert = !chrome;
    }
    railFill.style.transform = `scaleY(${p.toFixed(4)})`;
    const cur = p < 0.17 ? 0 : p < 0.39 ? 1 : p < 0.61 ? 2 : p < 0.83 ? 3 : 4;
    railDots.forEach((b, i) => {
      if (i === cur) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });

    root.dataset.liveTextures = String(liveCount);
    root.dataset.budgetCulled = String(budgetCulled);
  }

  /* ---------------- Loop ---------------- */
  // Everything render() depends on: progress, pointer, viewport (and its
  // mobile / portrait buckets) and the live reduced-motion state.
  const renderKey = (reduced) =>
    `${pCur.toFixed(5)}|${ptr.x.toFixed(4)}|${ptr.y.toFixed(4)}|${W}x${H}|${mobile ? 'm' : 'd'}${portrait ? 'p' : 'l'}|${reduced ? 'r' : 'f'}`;

  function frame(now) {
    const reduced = isReduced();
    const dt = Math.min(64, now - (frame.last || now));
    frame.last = now;
    if (reduced || SHOT) {
      pCur = pTarget;
      ptr.x = 0; ptr.y = 0;
    } else {
      const k = 1 - Math.pow(1 - 0.14, dt / 16.67);
      pCur += (pTarget - pCur) * k;
      if (Math.abs(pTarget - pCur) < 0.00005) pCur = pTarget;
      const kp = 1 - Math.pow(1 - 0.08, dt / 16.67);
      ptr.x += (ptr.tx - ptr.x) * kp;
      ptr.y += (ptr.ty - ptr.y) * kp;
    }
    const key = renderKey(reduced);
    if (key !== lastKey) {
      lastKey = key;
      render(pCur);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- Events ---------------- */
  window.addEventListener('scroll', () => {
    if (SHOT) return;
    pTarget = getScrollP();
  }, { passive: true });

  window.addEventListener('resize', () => {
    layout();
    lastKey = '';
    if (SHOT) render(pCur);
  });

  window.addEventListener('pointermove', (e) => {
    if (SHOT || isReduced() || mqCoarse.matches || e.pointerType !== 'mouse') return;
    ptr.tx = clamp((e.clientX / W - 0.5) * 2, -1, 1);
    ptr.ty = clamp((e.clientY / H - 0.5) * 2, -1, 1);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr.tx = 0; ptr.ty = 0; });

  // Live prefers-reduced-motion toggle: snap to the static state immediately
  // (clears any wipe in flight) instead of waiting for the next scroll.
  const onReduceChange = () => {
    if (isReduced()) { pCur = pTarget; ptr.x = ptr.y = ptr.tx = ptr.ty = 0; }
    lastKey = '';
    render(pCur);
    lastKey = renderKey(isReduced());
  };
  if (typeof mqReduce.addEventListener === 'function') mqReduce.addEventListener('change', onReduceChange);
  else if (typeof mqReduce.addListener === 'function') mqReduce.addListener(onReduceChange);

  /* ---------------- Modals ---------------- */
  function openModal(id, opener) {
    const dlg = document.getElementById(id);
    if (!dlg || typeof dlg.showModal !== 'function') return;
    let restore = opener;
    const host = opener && opener.closest('dialog[open]');
    if (host) {
      restore = host._opener || null;
      host._silent = true;
      host.close();
    }
    for (const d of document.querySelectorAll('dialog[open]')) { d._silent = true; d.close(); }
    dlg._opener = restore;
    dlg.showModal();
    root.classList.add('has-modal');
    if (id === 'modal-contact') updateMail();
  }

  for (const dlg of document.querySelectorAll('dialog')) {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close(); // backdrop click
    });
    dlg.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) root.classList.remove('has-modal');
      if (dlg._silent) { dlg._silent = false; return; }
      const back = dlg._opener;
      if (back && document.contains(back) && !back.closest('[inert]')) {
        back.focus({ preventScroll: true });
      } else if (header._on) {
        header.querySelector('.brand-mark').focus({ preventScroll: true });
      }
    });
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open], [data-close], [data-jump], [data-action], [data-copy-text]');
    if (!t) return;
    if (t.hasAttribute('data-open')) {
      e.preventDefault();
      openModal(t.getAttribute('data-open'), t);
    } else if (t.hasAttribute('data-close')) {
      t.closest('dialog')?.close();
    } else if (t.hasAttribute('data-jump')) {
      const i = Number(t.getAttribute('data-jump'));
      scrollToP(JUMP_P[i] ?? 0, true);
    } else if (t.getAttribute('data-action') === 'top') {
      scrollToP(0, true);
    } else if (t.hasAttribute('data-copy-text')) {
      const what = t.getAttribute('data-copy-text');
      const text = what === 'address' ? MAIL : buildMail().text;
      copyText(text);
    }
  });

  /* ---------------- Inquiry helper (mailto + clipboard, no fake send) ---------------- */
  const MAIL = 'contact@jass-inc.com';
  const form = document.getElementById('inquiry-form');
  const mailLink = document.getElementById('mailto-link');
  const preview = document.getElementById('mail-preview');
  const status = document.getElementById('copy-status');

  function buildMail() {
    const fd = new FormData(form);
    const topic = String(fd.get('topic') || 'お問い合わせ');
    const company = String(fd.get('company') || '').trim();
    const person = String(fd.get('person') || '').trim();
    const memo = String(fd.get('memo') || '').trim();
    const subject = `【お問い合わせ】${topic}`;
    const lines = [
      '株式会社JASS ご担当者様',
      '',
      `ご用件：${topic}`,
      `会社名：${company || '（未記入）'}`,
      `お名前：${person || '（未記入）'}`,
      '',
      'ご相談内容：',
      memo || '（ご相談内容をご記入ください）',
      '',
      'どうぞよろしくお願いいたします。',
    ];
    const body = lines.join('\n');
    return { subject, body, text: `件名：${subject}\n宛先：${MAIL}\n\n${body}` };
  }

  function updateMail() {
    if (!form) return;
    const { subject, body } = buildMail();
    mailLink.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    preview.textContent = `件名：${subject}\n\n${body}`;
  }

  let statusTimer = 0;
  function announce(msg) {
    status.textContent = '';
    window.clearTimeout(statusTimer);
    window.setTimeout(() => { status.textContent = msg; }, 30);
    statusTimer = window.setTimeout(() => { status.textContent = ''; }, 4000);
  }

  async function copyText(text) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (_) { ok = false; }
    if (!ok) {
      const prevFocus = document.activeElement;
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.setAttribute('aria-hidden', 'true');
      ta.tabIndex = -1;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      (document.querySelector('dialog[open]') || document.body).appendChild(ta);
      try {
        ta.focus({ preventScroll: true });
        ta.select();
        ok = document.execCommand('copy');
      } catch (_) {
        ok = false;
      } finally {
        ta.remove();
        if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function' && document.contains(prevFocus)) {
          prevFocus.focus({ preventScroll: true });
        }
      }
    }
    announce(ok ? 'コピーしました' : 'コピーできませんでした。お手数ですが手動で選択してコピーしてください');
  }

  if (form) {
    form.addEventListener('input', updateMail);
    form.addEventListener('change', updateMail);
    form.addEventListener('submit', (e) => e.preventDefault());
    updateMail();
  }

  /* ---------------- Image readiness ---------------- */
  const imgReady = (img) => img.complete && img.naturalWidth > 0;
  function waitImg(img, ms) {
    if (img.complete) return Promise.resolve();
    return new Promise((res) => {
      const done = () => { img.removeEventListener('load', done); img.removeEventListener('error', done); res(); };
      img.addEventListener('load', done);
      img.addEventListener('error', done);
      window.setTimeout(done, ms);
    });
  }
  const wait = (ms) => new Promise((r) => window.setTimeout(r, ms));
  const raf2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  function effectivelyVisible(el) {
    for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
      const cs = getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    }
    return true;
  }

  /* ---------------- Boot ---------------- */
  layout();

  if (SHOT) {
    pTarget = pCur = QP ?? 0;
    render(pCur);
    (async () => {
      const visible = Array.from(document.querySelectorAll('img')).filter(effectivelyVisible);
      await Promise.all(visible.map((img) => waitImg(img, 15000)));
      await Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), wait(10000)]);
      layout();
      render(pCur);
      await raf2();
      const still = Array.from(document.querySelectorAll('img')).filter(effectivelyVisible);
      await Promise.all(still.map((img) => waitImg(img, 8000)));
      await raf2();
      document.body.id = 'screenshot-ready';
    })();
    return;
  }

  if (QP !== null) {
    scrollToP(QP, false);
    pTarget = pCur = QP;
  } else {
    pTarget = pCur = getScrollP();
  }
  render(pCur);
  requestAnimationFrame(frame);

  // Gate the loader on Beat-0 layers (complete && naturalWidth > 0) + fonts, with timeouts.
  const beat0 = Array.from(SCENES[0].plate.querySelectorAll('img'));
  Promise.all([
    Promise.all(beat0.map((img) => waitImg(img, 9000))),
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), wait(4000)]),
  ]).then(() => {
    if (loader) {
      loader.classList.add('is-done');
      window.setTimeout(() => { loader.style.display = 'none'; }, 700);
    }
    lastKey = '';
    // Warm-decode every offscreen 4K layer asynchronously after Beat 0 boots.
    const rest = Array.from(document.querySelectorAll('img')).filter((img) => !beat0.includes(img));
    const decodeNext = () => {
      const img = rest.shift();
      if (!img) return;
      const go = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve());
      (imgReady(img) ? go() : waitImg(img, 15000).then(go)).then(() => window.setTimeout(decodeNext, 16));
    };
    decodeNext();
  });
})();
