/*
 * JASS サイト編集用データ（window.JASS_SITE_DATA）
 *
 * - <script src="data/site-data.js"> で読み込むため、file:// でもローカルHTTPでも動作します。
 * - 掲載できるのは docs/facts.md に記載された事実のみです。
 *   架空の日付・ニュース・社名・ロゴ・KPI・顧客の声は追加しないでください。
 *
 * お知らせ（news）の書式:
 *   {
 *     date: "2024-06",          // <time datetime> 用。日付が公式に確定していない案内は null
 *     dateLabel: "2024年6月",   // 画面表示用。date が null の場合は null
 *     category: "会社情報",     // 短い分類名
 *     title: "本文",            // 1行で読める見出し
 *     url: null,                // リンク先（任意）
 *     external: false           // 外部リンクなら true（新規タブ + rel="noopener noreferrer"）
 *   }
 *
 * 取引事例枠（cases.slots）の書式:
 *   {
 *     id: "web",                // 一意なID
 *     pattern: "成果地点の例",  // 枠の種別ラベル
 *     title: "Web申込",         // 枠の見出し（成果地点）
 *     description: "...",       // 枠の説明
 *     status: "draft",          // "draft" = 事例非公開（差し替え枠） / "published" = 公開済みの実事例
 *     statusLabel: "事例非公開・個別ご案内",
 *     detailUrl: null           // 実事例へ差し替える際に事例ページURLを設定（任意）
 *   }
 *   公開許諾を得た事例を掲載する場合のみ status を "published" にし、
 *   広告主様の承認を得た内容だけを description / detailUrl に記載してください。
 *
 * 空配列の扱い:
 *   news: [] にすると「現在掲載しているお知らせはありません。」と表示します。
 *   cases.slots: [] にすると枠を消し、個別ご案内の文言のみを表示します。
 */
window.JASS_SITE_DATA = {
  news: [
    {
      date: "2024-06",
      dateLabel: "2024年6月",
      category: "会社情報",
      title: "株式会社JASSを設立しました。",
      url: null,
      external: false
    },
    {
      date: null,
      dateLabel: null,
      category: "ご案内",
      title: "JASSNET公式ポータル（広告主・メディア向けログイン）のご案内",
      url: "https://asp.jass-inc.com/",
      external: true
    },
    {
      date: null,
      dateLabel: null,
      category: "ご案内",
      title: "公式ブログのご案内",
      url: "https://www.jass-inc.com/%E3%83%96%E3%83%AD%E3%82%B0",
      external: true
    }
  ],

  cases: {
    policy:
      "個別の取引事例（社名・ロゴ・成果数値）は現在公開していません。JASSNETで設計できる成果地点の例をもとに、貴社に合わせた進め方を個別にご案内します。",
    contactNote:
      "貴社の業種や成果地点に近い進め方については、お問い合わせいただいた際に個別にご案内します。",
    slots: [
      {
        id: "web",
        pattern: "成果地点の例",
        title: "Web申込",
        description:
          "Web上での申込完了を成果地点として設計する進め方の例です。",
        status: "draft",
        statusLabel: "事例非公開・個別ご案内",
        detailUrl: null
      },
      {
        id: "visit",
        pattern: "成果地点の例",
        title: "来店",
        description:
          "店舗への来店を成果地点として設計する進め方の例です。",
        status: "draft",
        statusLabel: "事例非公開・個別ご案内",
        detailUrl: null
      },
      {
        id: "contract",
        pattern: "成果地点の例",
        title: "本契約",
        description:
          "本契約の締結を成果地点として設計する進め方の例です。",
        status: "draft",
        statusLabel: "事例非公開・個別ご案内",
        detailUrl: null
      }
    ]
  }
};
