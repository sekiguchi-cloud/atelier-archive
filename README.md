# 世界の真なる状況 — ATELIER ARCHIVE

日本で報じられない国際情勢を、一次ソースから。
iPhone のホーム画面に置いて毎朝読むための個人用アーカイブ（PWA）。

## ファイル構成

```
atelier-archive/
├── index.html            UI・ロジック（固定）
├── issues.js             記事データ（毎朝ここだけ追記）
├── manifest.webmanifest  PWA マニフェスト
├── sw.js                 Service Worker（オフライン対応）
├── icons/                ホーム画面アイコン・favicon
├── favicon.ico
├── .nojekyll             GitHub Pages 用
├── HANDOFF.md            PCのDeepSeekへの引き継ぎ
└── README.md             この文書
```

## 毎朝の更新

1. アシスタントに「今日の分」と送る。
2. 1日分の `"YYYY-MM-DD": [ ... ]` が返ってくる。
3. `issues.js` の `window.ISSUES = {` の直後に挿入（既存の日付は消さない）。
4. 保存してコミット → `git push`。

```js
window.ISSUES = {
  "2026-12-24": [
    {id:"w1",cat:"世界",stars:3,media:{type:"image",src:""},
     title:"見出し <em>強調</em>",
     source:"出典",
     context:"背景・詳細",
     japan:"国内報道との差",
     src:[["出典名","https://example.com/..."]],conf:"複数ソース",confCls:"mid"}
  ],
  "2026-12-23": [ /* 既存はそのまま */ ]
};
```

`index.html` は二度と触りません（PWA 用の追記は 2026-12-23 に完了済み）。

## iPhone で使う

公開URL: **https://sekiguchi-cloud.github.io/atelier-archive/**

1. iPhone の **Safari** で上の URL を開く。
2. 共有ボタン（□↑）→ **「ホーム画面に追加」** → 「追加」。
3. ホーム画面の **ATELIER ARCHIVE** アイコンから開く。

- 初回はオンラインで開いてください（オフライン用キャッシュは初回読み込み後に有効）。
- 一度開けば、オフラインでも最後に読み込んだ号を読めます。オンラインで開き直すと新しい号を取得します。
- 栞はホーム画面のアイコンから開いた状態で付けてください（Safari のタブとは保存先が別の場合があります）。
- 端末・ドメインを変えると栞は引き継がれません。画面下部の「書出（JSON）」「読込（JSON）」を使ってください。

## ローカルで見る

```bash
cd atelier-archive
python3 -m http.server 8000
# http://localhost:8000/
```

`node --check issues.js` でデータの構文チェックができます。
Service Worker（オフライン対応）は HTTPS または localhost でのみ動きます。

## 公開

GitHub: `sekiguchi-cloud/atelier-archive`
実データに差し替えたあと、リポジトリを public にし、GitHub Pages（main ブランチ / ルート）を有効化します。
アシスタントは GitHub にプッシュできますが、公開設定は実データ確認後にユーザーの同意を得てから行います。

## 注意

現在入っている `2026-12-21` 〜 `2026-12-23` の記事は**サンプル**です。すべて「複数ソース」または「要確認」で、`src` のリンクも `#` の仮置きです。**このまま公開しません。** 実データは一次ソースで確認してから入れてください。
