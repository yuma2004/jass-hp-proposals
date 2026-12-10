# 株式会社JASS HP

**株式会社JASS（JASS, inc.）** のコーポレートサイトです。

## デザインバージョンとブランチ

3つのデザイン案をブランチで管理しています。どの案にもいつでも戻せます。

| 版 | ブランチ | コンセプト |
| --- | --- | --- |
| Ver1 | `main` | Swiss Kinetic Editorial（Three.js 3Dネットワーク FV＋横スライド Services） |
| Ver2 | `redesign/nano-banana-parallax` | Nano Banana 2.5D パララックス（全面スクロール演出） |
| **Ver3** | **`redesign/ver3-hybrid`** | **Ver1 の Swiss Editorial × 広告代理店的 2.5D パララックスを3か所だけ選択的に使うハイブリッド** |

### 切り替え・ロールバック手順

```bash
git fetch --all

# Ver1 に戻す（本番ブランチ）
git switch main

# Ver2 を確認する
git switch redesign/nano-banana-parallax

# Ver3 を確認する
git switch redesign/ver3-hybrid
```

- Ver3 を本番に採用する場合：`main` へ `redesign/ver3-hybrid` をマージ（または PR 経由でマージ）します。
- 採用後に Ver1 へ戻す場合：マージコミットを `git revert -m 1 <merge-commit>` で取り消すか、Ver1 時点のコミット（`4b94d42`）へ戻します。
- 作業途中の変更がある状態でブランチを切り替えないでください（`git status` が clean であることを確認）。

## Ver3 の構成

自然な縦スクロールのみ（スクロールジャックなし・扉／壁ワイプなし・主要情報をモーダルに隠さない）。
2.5D の奥行き演出は次の3か所だけに絞り、それ以外は Ver1 の Swiss Editorial を維持しています。

1. **Hero**：左に Ver1 のコピー、右に3面（`z-scene` 写真／`z-watermark`／`z-mid` 広告キャンペーンUIカード×3／`z-near` ガラスの縦桟）のパララックス。下部ドックの3モードで強調カードが切り替わります。
2. **Services**：WAI-ARIA タブ（← / → / Home / End、前後ボタン、`01 / 04` カウンター、プログレスバー）。各事業に 2px 枠・16:10 の3面ステージ。
3. **Market Interlude**：Model と Market Proof をつなぐ全幅パノラマ帯（スクロールは止めません）。

Manifesto / Performance Model / Market Proof / Company は Ver1 の内容・事実をそのまま継承。Contact とフッターは Hero と対になるダークな締めくくりです。

## ディレクトリ構成

```text
jass-hp/
├── index.html                  # トップページ（Ver3 Hybrid）
├── css/
│   └── style.css               # 統合スタイルシート（Swiss grid・2.5D ステージ）
├── js/
│   └── main.js                 # UI と 2.5D 多層エンジン（依存ライブラリなし）
├── assets/
│   └── ver3/                   # 2.5D シーン用 WebP（hero / svc1–4 / market-interlude）
├── docs/
│   ├── jass-brand-and-facts.md # 会社概要・4事業・公式URL・市場データ・ブランド実色
│   ├── BRIEF.md                # 構成仕様（Ver1 時点）
│   └── DESIGN.md               # デザインシステム仕様（Ver1 時点）
└── preview/
    ├── desktop-1440.png        # Hero（1440×900）
    ├── services-1440.png       # Services 2.5D ステージ
    ├── interlude-1440.png      # Market Interlude ＋ Market Proof
    ├── contact-1440.png        # Contact ＋ フッター
    └── mobile-390.png          # モバイル Hero（390×844）
```

## 2.5D エンジン（`js/main.js` → `initDepth()`）

- `[data-depth-stage]` の中の `[data-layer]` を、`data-scroll`（スクロール量）・`data-pointer`（ポインター追従 px）・`data-tilt`（傾き deg）・`data-scale` に従って `transform` だけで動かします。
- スクロール／ポインターのループは `requestAnimationFrame` 1本で、`IntersectionObserver` で画面外・非表示のステージは処理しません。動きが止まるとループも止まります。
- ポインター追従と傾きは `(hover: hover) and (pointer: fine)` の環境のみ。
- `prefers-reduced-motion: reduce` では各面を静止させ、カードの浮き上がりやパルスも無効にします。

## 公開時の注意

- CSS / JS の URL にはキャッシュ回避用のクエリ（`?v=20261209v3`）を付けています。更新時は値を変えてください。
- お問い合わせフォームは `data-endpoint=""`（未接続）の間、メールソフトの下書き作成とコピーのみを行い、「送信完了」は表示しません。受付 API を接続する場合は `data-endpoint` に URL を設定してください（HTTP 2xx の応答後にのみ完了を表示します）。

## ローカル確認

```bash
python -m http.server 4173 --bind 127.0.0.1
# → http://127.0.0.1:4173/
```
