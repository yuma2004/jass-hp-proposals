const PLANS = [
  {
    title: "案1：エディトリアル型",
    note: "白ベース・余白・非パララックス",
    url: "./plans/plan-c-editorial/index.html",
    colors: ["#ffffff", "#f9f6f3", "#1a1a23", "#fd6262"]
  },
  {
    title: "案2：グラフィック・タイポ型",
    note: "大胆なタイポグラフィ・非パララックス",
    url: "./plans/plan-d-graphic/index.html",
    colors: ["#ffffff", "#fafafa", "#1a1a23", "#fd6262"]
  },
  {
    title: "案3：シアトリカル・ダーク型",
    note: "ネイビー×コバルト・JASSNET特化",
    url: "./plans/plan-e-theatrical/index.html",
    colors: ["#050a16", "#0d1526", "#2563eb", "#38bdf8"]
  },
  {
    title: "案4：Ver3 ハイブリッド型",
    note: "Swiss Editorial × 3箇所2.5Dパララックス",
    url: "./plans/plan-f-ver3-hybrid/index.html",
    colors: ["#fafafc", "#141416", "#fd6262", "#c93434"]
  }
];

const grid = document.getElementById("grid");

grid.innerHTML = PLANS.map(
  (p) => `
  <a class="card" href="${p.url}" target="_blank" rel="noopener noreferrer">
    <div class="thumb" data-thumb>
      <iframe src="${p.url}" title="${p.title}" loading="lazy" tabindex="-1"></iframe>
    </div>
    <div class="meta">
      <div class="meta-text">
        <h2>${p.title}</h2>
        <p>${p.note}</p>
      </div>
      <div class="swatches">
        ${p.colors.map((c) => `<span class="dot" style="background:${c}"></span>`).join("")}
      </div>
    </div>
  </a>
`
).join("");

function scaleThumbs() {
  document.querySelectorAll("[data-thumb]").forEach((el) => {
    const iframe = el.querySelector("iframe");
    if (iframe) iframe.style.transform = `scale(${el.clientWidth / 1440})`;
  });
}

window.addEventListener("resize", scaleThumbs);
scaleThumbs();
