# 世界の真なる状況 — ATELIER ARCHIVE

日本で報じられない国際情勢を、一次ソースから。自分だけのための静的なアーカイブ。

## ファイル構成

```
atelier-archive/
├── index.html   UI・ロジック（固定。触らない）
├── issues.js    記事データ（毎朝ここだけ追記）
├── HANDOFF.md   PCのDeepSeekへの引き継ぎ
└── README.md    この文書
```

`issues.js` は `index.html` と同じフォルダに置いてください。`index.html` が `window.ISSUES` を読み込みます。

## 毎朝の更新

1. アシスタントに「今日の分」と送る。
2. 1日分の `"YYYY-MM-DD": [ ... ]` が返ってくる。
3. `issues.js` の `window.ISSUES = {` の直後に挿入（既存の日付は消さない）。
4. 保存してコミット。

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

`index.html` は二度と触りません。

## データの決まり

- `cat` はタブにある `世界` / `AI` / `戦争` / `株式` / `先端技術` のいずれか。
- `id` は同じ日付の中で一意。既存の `id` は変更しない（栞が `日付|id` で紐づくため）。
- `confCls` は `ok`（一次確認済み）/ `mid`（複数ソース）/ `low`（要確認）。
- `src` の1番目が READ SOURCE、2番目があれば追加リンク。
- 詳しいスキーマと運用は [HANDOFF.md](HANDOFF.md) を参照。

## ローカルで見る

```bash
cd atelier-archive
python3 -m http.server 8000
# http://localhost:8000/
```

`node --check issues.js` でデータの構文チェックができます。

## 公開

GitHub Pages にアップロードします（`index.html` と同じ階層に `issues.js`）。
アシスタントは GitHub にプッシュできないため、アップロードと Pages 設定は手元で行ってください。

- iPhone の「ファイル」アプリからローカルに開くと、Safari が外部 JS を読み込めないことがあります。GitHub Pages 経由で開いてください。
- 栞はブラウザの localStorage に保存されます。端末やドメインが変わると引き継がれないため、画面下部の「書出（JSON）」／「読込（JSON）」を使ってください。

## 注意

現在入っている `2026-12-21` 〜 `2026-12-23` の記事は**サンプル**です。すべて「複数ソース」または「要確認」で、`src` のリンクも `#` の仮置きです。実データは一次ソースで確認してから入れてください。
