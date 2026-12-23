# 世界の真なる状況 — ATELIER ARCHIVE

日本で報じられない国際情勢を、一次ソースから。
iPhone のホーム画面に置いて毎朝読むための個人用アーカイブ（PWA）。

公開URL: **https://sekiguchi-cloud.github.io/atelier-archive/**

## ファイル構成

```
atelier-archive/
├── index.html                     UI・ロジック（固定）
├── issues.js                      記事データ（毎朝ここに追記）
├── manifest.webmanifest           PWA マニフェスト
├── sw.js                          Service Worker（オフライン対応）
├── icons/                         ホーム画面アイコン・favicon
├── favicon.ico
├── scripts/add-issue.mjs          1日分の JSON を先頭に挿入
├── scripts/validate-issues.mjs    データの構造チェック
├── automation/DAILY_PROMPT.md     毎朝の自動更新の指示書
├── .github/workflows/validate.yml push 時の自動チェック
├── .nojekyll                      GitHub Pages 用
├── HANDOFF.md                     PCのDeepSeekへの引き継ぎ
└── README.md                      この文書
```

## 毎朝の自動更新

**毎日 08:00 JST** に DeepSeek Harness のスケジュールが新しいセッションを起動し、
[automation/DAILY_PROMPT.md](automation/DAILY_PROMPT.md) の手順で自動実行します。

1. 一次ソースを web で確認し、記事を5〜8件集める
2. `scripts/add-issue.mjs` で `issues.js` の先頭に追加
3. `scripts/validate-issues.mjs --strict` で検証
4. `git commit` → `git push` → GitHub Pages が自動反映

- 手動で頼むときは「今日の分」と送るだけ。
- スケジュールの実行には、この Mac で DeepSeek Harness が起動している必要があります。
  Mac がスリープ等で止まっていた場合は、次回起動時に最新の1回分だけが配信されます。
- 確認できない情報しか集まらなかった場合は、無理に載せずに `issues.js` を変更しません。

## iPhone で使う

1. iPhone の **Safari** で https://sekiguchi-cloud.github.io/atelier-archive/ を開く。
2. 共有ボタン（□↑）→ **「ホーム画面に追加」** → 「追加」。
3. ホーム画面の **ATELIER ARCHIVE** アイコンから開く。

- 初回はオンラインで開いてください（オフライン用キャッシュは初回読み込み後に有効）。
- 一度開けば、オフラインでも最後に読み込んだ号を読めます。オンラインで開き直すと新しい号を取得します。
- 栞はホーム画面のアイコンから開いた状態で付けてください（Safari のタブとは保存先が別の場合があります）。
- 端末・ドメインを変えると栞は引き継がれません。画面下部の「書出（JSON）」「読込（JSON）」を使ってください。

## ローカルで見る

```bash
cd atelier-archive
node scripts/validate-issues.mjs --strict
python3 -m http.server 8000
# http://localhost:8000/
```

`node --check issues.js` でデータの構文チェックもできます。
Service Worker（オフライン対応）は HTTPS または localhost でのみ動きます。

## 公開

- GitHub: `sekiguchi-cloud/atelier-archive`（public）
- GitHub Pages: `main` ブランチ / ルート。push すると自動で再ビルドされます（1〜2分）。
- 毎朝の自動 push のたびに `.github/workflows/validate.yml` が `issues.js` を厳格検証します。

## データ

- 2026-12-23 の号は、UN News / WFP / UNICEF / OCHA / UNHCR / 米下院書記局など一次ソースで確認した **11件**。
  `confCls` は ok 9件・mid 1件・low 1件。
- 以前のサンプル記事（2026-12-21〜23）は削除済み。
- 実データは一次ソースで確認してから入れてください。未確認のものを `ok` にしません。
