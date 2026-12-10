const PROPOSALS = [
  {
    id: "plan-a-hybrid",
    code: "Plan A",
    title: "ハイブリッド型（2.5Dパララックス × 白ベース）",
    subtitle: "jass-hp-performance / A案",
    url: "./plans/plan-a-hybrid/index.html",
    description:
      "ファーストビュー上段に3層の2.5Dパララックス演出を配置し、下段は読みやすい白ベースのコーポレート構成にまとめたバランス型。",
    categories: ["parallax", "light"],
    tags: ["上段2.5Dパララックス", "白ベース", "Studio Paper Editorial"],
    colors: [
      { name: "White", hex: "#ffffff" },
      { name: "Cotton", hex: "#f9f6f3" },
      { name: "Ink", hex: "#1a1a23" },
      { name: "Coral", hex: "#fd6262" },
      { name: "Crimson", hex: "#d93838" }
    ],
    colorSummary: "白・コットン地 × 墨色 × コーラル赤",
    fonts: "Zen Kaku Gothic New / Plus Jakarta Sans / Fragment Mono",
    motion: "上段のみ3層2.5Dパララックス、下段は通常スクロール"
  },
  {
    id: "plan-b-parallax",
    code: "Plan B",
    title: "フル・パララックス型（5シーン没入体験）",
    subtitle: "jass-hp-parallax / B案",
    url: "./plans/plan-b-parallax/index.html",
    description:
      "5つのシーン全体で2.5Dパララックスを展開するストーリーテリング型。スクロールに連動した奥行きと没入感でブランドを強く印象づけます。",
    categories: ["parallax", "light"],
    tags: ["フル5シーン2.5D", "没入ストーリー", "Studio Paper Editorial"],
    colors: [
      { name: "Surface", hex: "#ffffff" },
      { name: "Paper", hex: "#f9f6f3" },
      { name: "Sand", hex: "#f4eee8" },
      { name: "Ink", hex: "#1a1a23" },
      { name: "Coral", hex: "#fd6262" }
    ],
    colorSummary: "紙・サンド系グラデーション × 墨色 × コーラル",
    fonts: "Zen Kaku Gothic New / Plus Jakarta Sans / Fragment Mono",
    motion: "全面5シーンの2.5Dパララックス連動スクロール"
  },
  {
    id: "plan-c-editorial",
    code: "Plan C",
    title: "クワイエット・エディトリアル型（非パララックス）",
    subtitle: "jass-hp-editorial / C案",
    url: "./plans/plan-c-editorial/index.html",
    description:
      "博報堂寄りの白ベース×余白×タイポグラフィ主体で構成。パララックスを排し、上質な紙面のような静謐さと信頼感・読みやすさを追求した案。",
    categories: ["static", "light"],
    tags: ["非パララックス", "博報堂寄り", "余白・タイポ主体"],
    colors: [
      { name: "White", hex: "#ffffff" },
      { name: "Cotton", hex: "#f9f6f3" },
      { name: "Ink", hex: "#1a1a23" },
      { name: "Coral", hex: "#fd6262" },
      { name: "Crimson", hex: "#d93838" }
    ],
    colorSummary: "純白・コットン × 濃墨 × 抑制されたクリムゾン",
    fonts: "Zen Kaku Gothic New / Plus Jakarta Sans / Fragment Mono",
    motion: "通常スクロール（静謐なフェード・余白設計）"
  },
  {
    id: "plan-d-graphic",
    code: "Plan D",
    title: "グラフィック＆キネティックタイポ型（非パララックス）",
    subtitle: "jass-hp-graphic / D案",
    url: "./plans/plan-d-graphic/index.html",
    description:
      "GIG寄りの大胆なタイポグラフィ×グラフィック＆インタラクティブ演出。スクロールジャックを使わず、力強い視覚表現で先進性を訴求します。",
    categories: ["static", "light"],
    tags: ["非パララックス", "GIG寄り", "大胆タイポ＆グラフィック"],
    colors: [
      { name: "White", hex: "#ffffff" },
      { name: "Mist", hex: "#fafafa" },
      { name: "Ink", hex: "#1a1a23" },
      { name: "Coral", hex: "#fd6262" },
      { name: "Crimson", hex: "#d93838" }
    ],
    colorSummary: "白・ミスト × 墨色 × シグナルコーラル装飾",
    fonts: "Zen Kaku Gothic New / Plus Jakarta Sans / Fragment Mono",
    motion: "通常スクロール＋キネティックタイポ・ホバー演出"
  },
  {
    id: "plan-e-theatrical",
    code: "Plan E",
    title: "シアトリカル・コバルト＆ネイビー型（JASSNET特化）",
    subtitle: "jass-hp-plan-e / E案",
    url: "./plans/plan-e-theatrical/index.html",
    description:
      "ミッドナイトネイビー×エレクトリックコバルトを基調とした劇場的ブランド体験。ASPサービス「JASSNET」の成果報酬型広告を洗練されたダーク＆クールトーンで表現。",
    categories: ["static", "dark"],
    tags: ["ダーク×コバルト", "シアトリカル", "JASSNET特化"],
    colors: [
      { name: "Void", hex: "#050a16" },
      { name: "Obsidian", hex: "#0d1526" },
      { name: "Cobalt", hex: "#2563eb" },
      { name: "Cyan", hex: "#38bdf8" },
      { name: "Mist", hex: "#e8e8eb" }
    ],
    colorSummary: "ミッドナイトネイビー × エレクトリックコバルト × ミスト",
    fonts: "Inter / Helvetica Neue / Noto Sans JP",
    motion: "劇場的ステージ遷移・グラスモーフィズム演出"
  },
  {
    id: "plan-f-ver3-hybrid",
    code: "Plan F",
    title: "Ver3 Hybrid（Swiss Editorial × 3箇所2.5Dパララックス）",
    subtitle: "jass-hp / Ver3 Hybrid",
    url: "./plans/plan-f-ver3-hybrid/index.html",
    description:
      "12カラムのスイスグリッド＆2px罫線の端正なエディトリアル設計に、Hero・Services・Marketの3箇所だけ広告代理店的な2.5Dパララックスを融合したハイブリッド版。",
    categories: ["parallax", "light"],
    tags: ["Swiss Editorial", "3箇所2.5Dパララックス", "明朝×サンセリフ"],
    colors: [
      { name: "BG", hex: "#fafafc" },
      { name: "Mist", hex: "#f1f2f5" },
      { name: "Dark", hex: "#141416" },
      { name: "Signal", hex: "#fd6262" },
      { name: "Signal Ink", hex: "#c93434" }
    ],
    colorSummary: "クールオフホワイト × 漆黒 × シグナルレッド",
    fonts: "Cormorant Garamond / Shippori Mincho / Inter / Noto Sans JP",
    motion: "自然縦スクロール＋3箇所の選択的2.5Dパララックス"
  }
];

const gridEl = document.getElementById("proposals-grid");
const matrixBodyEl = document.getElementById("matrix-body");
const filterBtns = document.querySelectorAll(".filter-btn");

const modalEl = document.getElementById("preview-modal");
const modalTabsEl = document.getElementById("modal-tabs");
const modalStageEl = document.getElementById("modal-stage");
const modalIframeEl = document.getElementById("modal-iframe");
const modalOpenTabEl = document.getElementById("modal-open-tab");
const modalCloseEl = document.getElementById("modal-close");
const vpBtns = document.querySelectorAll(".vp-btn");

function renderCards(filter = "all") {
  const items =
    filter === "all"
      ? PROPOSALS
      : PROPOSALS.filter((p) => p.categories.includes(filter));

  gridEl.innerHTML = items
    .map(
      (p) => `
      <article class="card">
        <div class="card-preview" data-preview-wrap>
          <span class="plan-badge">${p.code}</span>
          <iframe src="${p.url}" title="${p.title} サムネイル" loading="lazy" tabindex="-1"></iframe>
          <div class="preview-overlay">
            <button class="btn-primary" style="flex:0 0 auto;" data-open-modal="${p.id}">拡大プレビュー</button>
          </div>
        </div>
        <div class="card-body">
          <div class="card-head">
            <h3>${p.title}</h3>
            <p class="card-subtitle">${p.subtitle}</p>
          </div>
          <p class="card-desc">${p.description}</p>
          <div class="tags">
            ${p.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
          </div>
          <div class="design-spec">
            <div class="spec-row">
              <span class="spec-label">Color Palette</span>
              <div class="swatches">
                ${p.colors
                  .map(
                    (c) => `
                  <span class="swatch" title="${c.name} ${c.hex}">
                    <span class="swatch-dot" style="background:${c.hex}"></span>
                    <span>${c.hex}</span>
                  </span>`
                  )
                  .join("")}
              </div>
            </div>
            <div class="spec-row">
              <span class="spec-label">Typography</span>
              <span class="font-meta">${p.fonts}</span>
            </div>
          </div>
          <div class="card-actions">
            <button class="btn-primary" data-open-modal="${p.id}">ここで比較プレビュー</button>
            <a class="btn-secondary" href="${p.url}" target="_blank" rel="noopener noreferrer">別タブで開く ↗</a>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  scalePreviewIframes();
}

function scalePreviewIframes() {
  document.querySelectorAll("[data-preview-wrap]").forEach((wrap) => {
    const iframe = wrap.querySelector("iframe");
    if (!iframe) return;
    const scale = wrap.clientWidth / 1440;
    iframe.style.transform = `scale(${scale})`;
  });
}

function renderMatrix() {
  matrixBodyEl.innerHTML = PROPOSALS.map(
    (p) => `
    <tr>
      <td><strong>${p.code}</strong><br /><span style="font-size:11.5px;color:#6e7280;">${p.subtitle}</span></td>
      <td><strong>${p.title}</strong><br /><span style="color:#4a4d57;font-size:12.5px;">${p.description}</span></td>
      <td>
        <div class="mini-swatches">
          ${p.colors.map((c) => `<span class="mini-swatch" style="background:${c.hex}" title="${c.name} ${c.hex}"></span>`).join("")}
        </div>
        <span style="font-size:12.5px;color:#4a4d57;">${p.colorSummary}</span>
      </td>
      <td style="font-size:12.5px;">${p.fonts}</td>
      <td style="font-size:12.5px;">${p.motion}</td>
      <td>
        <a class="table-link" href="${p.url}" target="_blank" rel="noopener noreferrer">開く ↗</a>
      </td>
    </tr>
  `
  ).join("");
}

function openModal(planId) {
  const plan = PROPOSALS.find((p) => p.id === planId) || PROPOSALS[0];
  modalTabsEl.innerHTML = PROPOSALS.map(
    (p) => `
    <button class="modal-tab ${p.id === plan.id ? "is-active" : ""}" data-switch-plan="${p.id}">
      ${p.code}: ${p.title.split("（")[0]}
    </button>
  `
  ).join("");

  modalIframeEl.src = plan.url;
  modalOpenTabEl.href = plan.url;
  modalEl.hidden = false;
  modalEl.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modalEl.hidden = true;
  modalEl.setAttribute("aria-hidden", "true");
  modalIframeEl.src = "about:blank";
  document.body.style.overflow = "";
}

// Events
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-selected", "true");
    renderCards(btn.dataset.filter);
  });
});

document.addEventListener("click", (e) => {
  const openBtn = e.target.closest("[data-open-modal]");
  if (openBtn) {
    openModal(openBtn.dataset.openModal);
    return;
  }
  const switchBtn = e.target.closest("[data-switch-plan]");
  if (switchBtn) {
    openModal(switchBtn.dataset.switchPlan);
  }
});

vpBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    vpBtns.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    modalStageEl.className = `modal-stage is-${btn.dataset.vp}`;
  });
});

modalCloseEl.addEventListener("click", closeModal);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalEl.hidden) closeModal();
});

window.addEventListener("resize", scalePreviewIframes);

// Init
renderCards("all");
renderMatrix();
