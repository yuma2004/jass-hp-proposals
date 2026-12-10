/*
 * JASS, inc. — Editorial Site Data
 * ------------------------------------------------------------
 * このファイルは docs/facts.md の事実情報のみで構成しています。
 * 未公開のKPI・導入企業名・顧客の声・架空のニュースは掲載しないでください。
 *
 * ES module ではなく通常スクリプトとして読み込みます（file:// 直開き対応）。
 * 公開値はすべて window.JASS_DATA にまとめています。
 */
(function (global) {
  'use strict';

  var URLS = {
    corporate: 'https://www.jass-inc.com/',
    portal: 'https://asp.jass-inc.com/',
    blog: 'https://www.jass-inc.com/ブログ',
    advertiserTerms: 'https://www.jass-inc.com/advertiser-terms',
    affiliateTerms: 'https://www.jass-inc.com/affiliate-terms',
    privacy: 'https://www.jass-inc.com/プライバシーポリシー'
  };

  var CONTACT = {
    email: 'contact@jass-inc.com',
    tel: '050-1721-5801',
    telHref: 'tel:05017215801'
  };

  /*
   * 取引事例（CASE_SLOTS）
   * ------------------------------------------------------------
   * 現在、掲載している個別の取引事例はありません。成果地点モデル別の「枠」のみを定義しています。
   * モデル名（type）は docs/facts.md の成果地点3語（Web申込・来店・本契約）に厳密一致させています。
   * 公開許諾を得た実事例を掲載する場合のみ、該当オブジェクトの status を 'published' にし、
   * company / challenge / conversionPoint / publishedAt（YYYY-MM-DD）/ url を記入してください。
   * status が 'published' 以外の場合、未記入項目は「未掲載」と表示されます。
   * ※ index.html 内の <noscript> フォールバックも同じ文言に同期してください。
   */
  var CASE_SLOTS = [
    {
      id: 'model-01',
      model: 'MODEL 01',
      type: 'Web申込型',
      icon: 'web',
      description: 'Web上でのお申込みを成果地点とするモデルの掲載枠です。',
      status: 'slot',
      statusLabel: 'CASE SLOT — 掲載事例なし',
      company: null,
      challenge: null,
      conversionPoint: 'Web申込',
      publishedAt: null,
      url: null
    },
    {
      id: 'model-02',
      model: 'MODEL 02',
      type: '来店型',
      icon: 'visit',
      description: '店舗へのご来店を成果地点とするモデルの掲載枠です。',
      status: 'slot',
      statusLabel: 'CASE SLOT — 掲載事例なし',
      company: null,
      challenge: null,
      conversionPoint: '来店',
      publishedAt: null,
      url: null
    },
    {
      id: 'model-03',
      model: 'MODEL 03',
      type: '本契約型',
      icon: 'contract',
      description: '本契約の締結を成果地点とするモデルの掲載枠です。',
      status: 'slot',
      statusLabel: 'CASE SLOT — 掲載事例なし',
      company: null,
      challenge: null,
      conversionPoint: '本契約',
      publishedAt: null,
      url: null
    }
  ];

  /*
   * お知らせ（NEWS_ITEMS）
   * ------------------------------------------------------------
   * 事実（docs/facts.md）と公式URLのみ。日付が公表されていない項目は date: null とし、
   * 架空の日付は付与しません（表示上は「GUIDE」ラベル）。
   * 新しいお知らせは配列の先頭に追加してください。
   */
  var NEWS_ITEMS = [
    {
      date: '2024.06',
      datetime: '2024-06',
      category: 'COMPANY',
      title: '株式会社JASSを設立しました',
      url: null
    },
    {
      date: null,
      datetime: null,
      category: 'SERVICE',
      title: 'ASP事業「JASSNET」公式ポータル（JASSNETログイン）のご案内',
      url: URLS.portal
    },
    {
      date: null,
      datetime: null,
      category: 'BLOG',
      title: '株式会社JASS 公式ブログのご案内',
      url: URLS.blog
    },
    {
      date: null,
      datetime: null,
      category: 'TERMS',
      title: '利用規約（広告主様向け）のご案内',
      url: URLS.advertiserTerms
    },
    {
      date: null,
      datetime: null,
      category: 'TERMS',
      title: '利用規約（メディア・アフィリエイター様向け）のご案内',
      url: URLS.affiliateTerms
    },
    {
      date: null,
      datetime: null,
      category: 'POLICY',
      title: 'プライバシーポリシーのご案内',
      url: URLS.privacy
    }
  ];

  /*
   * 検証済み市場データ（docs/facts.md §6）
   * 2024・2025年の数値は出典に記載がないため保持しません。
   */
  var MARKET_DATA = {
    points: [
      {
        key: '2023',
        tag: '[ 2023 / ACTUAL ]',
        label: '2023年 国内アフィリエイト市場規模（実績）',
        value: '4,116',
        unit: '億円',
        note: '前年比 ▲7.3%'
      },
      {
        key: '2026',
        tag: '[ 2026 / FORECAST ]',
        label: '2026年 予測市場規模',
        value: '5,639',
        unit: '億円',
        note: '出典記載の予測値'
      }
    ],
    cagr: {
      value: '10.0%',
      label: '2023〜2026年 年平均成長率（CAGR）',
      note: '※4,116億円→5,639億円の単純3年複利は計算上約11.1%のため、2値の算出値ではなく出典記載の予測値として独立注記しています。'
    }
  };

  global.JASS_DATA = {
    URLS: URLS,
    CONTACT: CONTACT,
    CASE_SLOTS: CASE_SLOTS,
    NEWS_ITEMS: NEWS_ITEMS,
    MARKET_DATA: MARKET_DATA
  };
})(window);
