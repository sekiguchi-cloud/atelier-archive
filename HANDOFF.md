# HANDOFF — 世界の真なる状況 / ATELIER ARCHIVE

最終更新: 2026-12-23（PCのDeepSeek向け引き継ぎ）

## 0. いまの状態

`ISSUES` を `index.html` から `issues.js` に分離済み。
**以降の毎朝更新は `issues.js` に1日分を追記するだけ。`index.html` は固定で触らない。**

2026-12-23 に iPhone 用 PWA 対応（manifest・アイコン・Service Worker）を追加し、実データに差し替えて
`sekiguchi-cloud/atelier-archive` を **public** にし、GitHub Pages で公開済み。

- 公開URL: https://sekiguchi-cloud.github.io/atelier-archive/
- 毎日 08:00 JST の自動更新スケジュールを登録済み（§12）。

---

## 1. ファイル構成

```
atelier-archive/
├── index.html            ← UI・ロジック。固定。触らない
├── issues.js             ← ★毎朝ここだけ追記するデータ
├── manifest.webmanifest  ← PWA マニフェスト
├── sw.js                 ← Service Worker（オフライン対応）
├── icons/                ← apple-touch-icon / icon-192 / icon-512 / maskable など
├── favicon.ico
├── scripts/add-issue.mjs           ← 1日分の JSON を先頭に挿入
├── scripts/validate-issues.mjs     ← 構造チェック
├── automation/DAILY_PROMPT.md      ← 毎朝の自動更新の指示書
├── .github/workflows/validate.yml  ← push 時の自動チェック
├── .nojekyll             ← GitHub Pages 用
├── HANDOFF.md            ← この文書（PCのDeepSeekへの引き継ぎ）
└── README.md             ← 任意
```

- `index.html` は末尾の `<script src="issues.js"></script>` でデータを読み、`window.ISSUES` を使う。
- **`issues.js` は `index.html` と同じフォルダに置くこと。** 別フォルダにすると読み込まれない。
- 文字コードは UTF-8 のまま維持する。
- `index.html` は 2026-12-23 に PWA 用の `<link>` 群と Service Worker 登録の `<script>` を追記した。UI・ロジック・表示内容は変えていない。**以後は触らない。**

---

## 2. 毎朝の手順（これだけ）

**通常は毎日 08:00 JST のスケジュールが自動でこの手順を実行する（§12）。**
以下は手動で頼まれたとき・自動化が失敗したとき用。

1. ユーザーが「今日の分」と依頼する。
2. アシスタントが 1 日分を `"YYYY-MM-DD": [ ... ],` の形で返す。
3. 1 日分の JSON を作り、`node scripts/add-issue.mjs /tmp/issue-YYYY-MM-DD.json` を実行する
   （`issues.js` の `window.ISSUES = {` の**直後（先頭）**に挿入される。既存の日付は消さない）。
4. `node scripts/validate-issues.mjs --strict` と表示確認をする（下の「6. ローカル確認」）。
5. コミットして `git push` する（この PC はキーチェーンの GitHub 認証で push 可能）。**公開設定（public 化・Pages 有効化）は勝手に変えない。**

### 挿入のしかた

`window.ISSUES = {` の次の行に新しい日付ブロックを入れる。末尾のカンマを忘れない。

```js
window.ISSUES = {
  "2026-12-24": [
    {id:"w1",cat:"世界",stars:3,media:{type:"image",src:""},
     title:"見出し",
     source:"出典表記",
     context:"背景",
     japan:"国内報道との差",
     src:[["出典名","https://..."]],conf:"複数ソース",confCls:"mid"}
  ],
  "2026-12-23": [
    ...既存のまま残す...
  ],
  ...
};
```

- 新しい日付は先頭に追加すると、そのまま上から読める。
- 既存の日付・記事・`id` は書き換えない。
- 1 日分を返すときは、JSON の配列部分（`"2026-12-24": [ ... ]`）だけを出す。

---

## 3. データ1件のスキーマ

| キー | 内容 | 注意 |
|---|---|---|
| `id` | 記事 ID | **同じ日付の中で一意**。栞キーは `日付\|id` なので、既存の `id` は後から変更しない。例: `w1` `t1` `h1` `c1` |
| `cat` | カテゴリ | `TABS` に完全一致させる: `世界` / `AI` / `戦争` / `株式` / `先端技術`。`すべて` と `★MY` はタブ専用なので入れない |
| `stars` | 重要度 | 整数。1〜3 |
| `media` | 画像・動画 | `{type:"video"\|"image", src:"…", poster:"…"}`。`src` が空ならプレースホルダー表示。`video` のときは `poster` も指定可 |
| `title` | 見出し | `<em>…</em>` で赤い強調になる（HTML として挿入される）。`<` などはデータ側で管理 |
| `source` | 出典表記 | 表示用テキスト |
| `context` | 背景・詳細 | 本文相当。HTML 可 |
| `japan` | 国内報道との差 | サイトの約束として必須 |
| `src` | 出典リンク配列 | `[["ラベル","URL"], ...]`。**1番目が READ SOURCE ボタン**、2番目があればゴーストリンクになる。最低1件 |
| `conf` | 確度ラベル | 表示テキスト（例: `複数ソース` / `要確認`） |
| `confCls` | 確度の見た目 | `ok`（赤枠）/ `mid`（通常枠）/ `low`（赤塗り判子） |

### 確度のルール

- `ok` … 一次ソースで確認済み。確認できたら `confCls` を `"ok"` にし、`conf` の文言も実態に合わせる。
- `mid` … 複数ソースで確認。
- `low` … 要確認・単一ソース。
- **未確認のものを `ok` にしない。**
- `src` は本物の https URL だけ（`#` は禁止。`--strict` で警告になる）。
- サイトの約束: 中東・アフリカ・南米から毎日最低1本（できれば各地域1本）。

---

## 4. やってはいけないこと

- `index.html` を触る（CSS・JS・HTML・文言すべて）。**固定。二度と触らない。**
  - 仕様変更が本当に必要になったら、別件としてユーザーに確認してから。
- 既存の日付・記事・`id` を消す／書き換える。
- `cat` に `TABS` にない値を使う（そのカテゴリはタブに出ない）。
- 同じ日付の中で `id` を重複させる。
- `src` を空配列にする（`READ SOURCE` が壊れる）。
- 未確認情報を一次確認済み（`ok`）にする。
- `issues.js` の `window.ISSUES = { ... };` という形を壊す。

---

## 5. 表示の仕様（コードを触らずに知っておくこと）

- 日付キーは `YYYY-MM-DD`。`Object.keys(ISSUES).sort().reverse()` で新しい順。
- 初期表示は「今日（JST）以前で最新の日付」。**8:00 JST 前は前日の号**が「今日」扱いになる。
  - `todayStr` は JST で計算。ヘッダーは常に今日の JST 日付を表示。
- 日付バーの `‹` は古い号へ、`›` は新しい号へ。
- タブ: `すべて` `世界` `AI` `戦争` `株式` `先端技術` `★MY`。
  - `★MY` は全号横断のお気に入り。
  - カテゴリ絞り込みは `cur===i.cat` の完全一致。
- 栞: `localStorage` キー **`atelier-fav-v3`**。値は `["2026-12-23|w1", ...]`。
  - 旧キー `atelier-fav-v1` / `v2` から移行する処理あり（区切りのない旧 ID は `2026-12-23|id` 扱い）。
- 書き出し: `{app:"atelier-archive", version:3, exportedAt, favs}` の JSON。
  - 読み込みは既存の栞にマージ（重複は除去）。
  - 栞はブラウザのオリジン単位。ドメインや開き方が変わると引き継がれない → 書き出し／読み込みを使う。
- `media.src` が空のときは、赤黒のプレースホルダー（FIG. 表記）になる。
- キャッシュ: 更新後に新しい号が出ないときは再読み込み。GitHub Pages の反映にも少し時間がかかることがある。

---

## 6. ローカル確認

```bash
cd atelier-archive
node scripts/validate-issues.mjs --strict   # 構造チェック（エラー0・警告0）
node --check issues.js                      # 構文チェック
python3 -m http.server 8000                 # → http://localhost:8000/
```

確認すること:
- 最新号が表示される（今日の日付以前の最新）
- 件数・タブ絞り込み・日付バー（前後の号）・栞（★MY）・JSON 書き出し／読み込み
- PWA: マニフェストが読める／Service Worker が activated／オフライン再読み込みで最後の号が出る

> Service Worker は HTTPS または localhost でのみ動く。LAN の `http://192.168.x.x:8000` ではオフライン機能は動かない。

---

## 7. 公開・制約（正直な注意）

- GitHub リポジトリ: `sekiguchi-cloud/atelier-archive`。
- **public**。GitHub Pages は **main ブランチ / ルート** で有効化済み。
  公開URLは `https://sekiguchi-cloud.github.io/atelier-archive/`（`index.html` と `issues.js` は同じ階層）。
- push すると GitHub Pages が自動で再ビルドする（1〜2分）。
- push のたびに `.github/workflows/validate.yml` が `validate-issues.mjs --strict` を実行する。
- iPhone の「ファイル」アプリでローカルに開くと、Safari が外部 JS の読み込みを制限することがある。**GitHub Pages 経由で開く。**
- 更新後のコミット例:

```bash
cd atelier-archive
git add issues.js
git commit -m "issue: 2026-12-24"
git push origin main
```

---

## 8. データの状態（重要）

- 2026-12-23 の号: **11 件**（`confCls`: ok 9 / mid 1 / low 1）。
  UN News / WFP / UNICEF / OCHA / UNHCR / WHO / 米下院書記局など、一次ソースを web で確認して作成。
- 以前のサンプル 15 件（2026-12-21〜23）は削除済み。
- 未確認・単一ソースのものは `low` にする。**未確認のものを `ok` にしない。**
- 2026-12-24 以降は毎朝の自動更新（§12）で追加される。

---

## 9. 引き継ぎ時の最初の依頼文（例）

> `HANDOFF.md` を読んで。`index.html` は触らず、`issues.js` だけ更新して。今日の分はこれから送る。

ユーザーが「今日の分」と送ってきたら、上の形式で 1 日分を返し、`issues.js` の先頭に挿入する。

---

## 10. iPhone / PWA の構成（2026-12-23 追加）

- `manifest.webmanifest`: `display: standalone`、`start_url: ./index.html`、`scope: ./`、テーマ色 `#07090b`、icons は 192 / 512（any）と 512（maskable）。
- `icons/`: `apple-touch-icon.png`(180) `icon-192.png` `icon-512.png` `maskable-512.png` `favicon-32.png` `favicon-48.png` `favicon-64.png`。
- アイコンは 2026-12-23 に「諒」の判子から **皆既日食＋光点** に刷新し、さらに同じ日に **3D 版** へ更新。
  黒曜石の球体・赤いラッカー・光点から漏れる淡い放射光（ベージュ）のモチーフ。
  ヘッダーの `.mark` も同じ紋章の `<img>` に変更。`index.html` のアイコン URL には `?v=3` を付けている。
- `index.html` の `<head>`: manifest、apple-touch-icon、favicon、`apple-mobile-web-app-title`、`mobile-web-app-capable` を追記済み。
  既存の `apple-mobile-web-app-capable` / `apple-mobile-web-app-status-bar-style` / `theme-color` はそのまま。
- `sw.js`: キャッシュ名 `atelier-archive-v3`（アイコン刷新時に順次更新）。SHELL（`./`、`index.html`、`issues.js`、manifest、アイコン）を先読みし、
  同一オリジンの GET は **network-first**（オンラインなら最新を取得してキャッシュ更新、オフラインならキャッシュにフォールバック）。
  ナビゲーションのオフラインfallbackは `index.html`。`skipWaiting()` + `clients.claim()` あり。
- **`issues.js` を毎朝更新するだけでよい。** network-first なので SW のキャッシュ名を上げる必要はない。
- `sw.js` の SHELL やキャッシュ戦略を変えたときだけ `CACHE` 名を上げる（例: `atelier-archive-v4`）。
- Service Worker の登録は `index.html` 末尾。HTTPS または localhost でのみ有効。
- 2026-12-23 UI リニューアル: 背景を赤グローから**石墨＋金属光**に変更。`.stage` の 3D 球体と回転する放射光、
  ガラス調のカード、ホバー時のスポットライトを追加。動きは `prefers-reduced-motion` で停止。
  スクロールの `--sy`、ポインタ光の `--mx/--my`、カード光の `--cx/--cy` は JS が更新する。

### iPhone への入れ方

1. iPhone の Safari で `https://sekiguchi-cloud.github.io/atelier-archive/` を開く。
2. 共有 → 「ホーム画面に追加」→「追加」。
3. ホーム画面の「ATELIER ARCHIVE」アイコンから開く。

- 初回はオンラインで開く（初回読み込み後にオフラインキャッシュができる）。
- オフラインでも最後に読み込んだ号を表示。オンラインで開き直すと新しい号を取得。
- 栞はホーム画面のアイコンから開いた状態で付ける（Safari のタブと保存先が別の場合がある）。
- ドメイン・端末が変わると栞は引き継がれない。画面下部の「書出（JSON）」「読込（JSON）」を使う。

---

## 11. 公開チェックリスト（2026-12-23 完了）

- [x] 実データを `issues.js` に反映し、`validate-issues.mjs --strict` と表示確認
- [x] `src` が本物の URL、`confCls` が実態どおり（未確認を `ok` にしない）
- [x] 変更を commit → push
- [x] リポジトリを public 化し、GitHub Pages（main / root）を有効化
- [x] `https://sekiguchi-cloud.github.io/atelier-archive/` が 200、manifest・SW・オフライン動作を確認
- [x] README の URL が生きていることを確認

---

## 12. 毎朝の自動更新（2026-12-23 設定）

- DeepSeek Harness のスケジュール: **毎日 08:00 JST**（初回 2026-12-24 08:00 JST）。
- スケジュール ID: `schedule-85a5020e-753e-4043-b59b-06a95dfab09c`
- 実行先: 新しいセッション（`target: new`）。作業フォルダは `default-workspace`。
- スケジュールのプロンプトは `automation/DAILY_PROMPT.md` を読んで実行するだけ。
  → 手順を変えたいときはこのファイルを編集すればよい（スケジュールは作り直さなくてよい）。
- 処理: 一次ソース確認 → 5〜8件 → `scripts/add-issue.mjs` → `validate-issues.mjs --strict`
  → 表示確認 → `git commit` → `git push origin main` → GitHub Pages が自動反映。
- 注意: この Mac で DeepSeek Harness が起動していて、スリープしていない必要がある。
  止まっていた場合、次回起動時に最新の 1 回分だけが配信される。
- 手動実行・確認: `schedule_list` で次回時刻を確認できる。手動で頼むときは「今日の分」。
