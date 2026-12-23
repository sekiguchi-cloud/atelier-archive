# 毎朝の自動更新プロンプト（2026-12-23 作成）

毎朝 08:00 JST に DeepSeek Harness のスケジュールから渡される指示書。
作業フォルダは `atelier-archive/`（このファイルは `atelier-archive/automation/DAILY_PROMPT.md`）。

## 最初に読む

- `HANDOFF.md`
- `README.md`
- このファイル

## 絶対に守ること

- **`index.html` / `sw.js` / `manifest.webmanifest` / `icons/` は編集しない。**
- 編集するのは `issues.js` と、`/tmp` の作業ファイルだけ。
- **既存の日付・記事・`id` を消さない・書き換えない。**
- 今日の日付の号がすでに `issues.js` にあれば、何も追加せず「既にあります」と報告して終了する。
- 数値・人名・引用をでっち上げない。確認できないことは書かない。
- `git push` は `main` のみ。強制プッシュ・履歴書き換え・公開設定の変更はしない。
- 確認が取れない・検証に通らない・記事が5本に満たないときは、**`issues.js` を変更せず**理由を報告する。

## 手順

1. JST の今日の日付を確認する。

   ```bash
   TZ=Asia/Tokyo date +%F
   ```

2. 現状の確認（ここでエラーがある場合は触らず報告）。

   ```bash
   node scripts/validate-issues.mjs --strict
   ```

3. 今日の号の記事を **5〜8本** 集める。
   - 過去48時間〜1週間の国際ニュース。
   - 日本の主要メディアでは深掘りされないもの、一次ソースで確認できるもの。
   - カテゴリは `世界` / `AI` / `戦争` / `株式` / `先端技術` のいずれか。
   - **中東・アフリカ・南米から合わせて最低1本**（できれば各地域1本）。
   - 同じ出来事の記事は1本にまとめる。
   - 優先する出典: UN News（https://news.un.org/feed/subscribe/en/news/all/rss.xml ）、
     OCHA、UNHCR、UNICEF、WFP、WHO、OHCHR、HRW、Amnesty、政府発表、
     議会記録、主要通信社の一次報道。
   - `web_search` で見つけただけで終わらず、`web_fetch` で本文を確認する。
   - アクセスできるリンクを `src` に入れる（bot ブロックで開けないサイトは避ける）。

4. 各記事を次のオブジェクトにする。

   | キー | 内容 |
   |---|---|
   | `id` | 同じ日付内で一意。英小文字＋数字（例: `w1`, `t1`） |
   | `cat` | `世界` / `AI` / `戦争` / `株式` / `先端技術` の完全一致 |
   | `stars` | 1〜3 の整数 |
   | `media` | `{"type":"image","src":""}` で固定（画像 URL を勝手に貼らない） |
   | `title` | 日本語。強調は `<em>…</em>` のみ。それ以外の HTML タグ禁止 |
   | `source` | 出典の短い表記 |
   | `context` | 2〜4文。数字・日付は出典の範囲で正確に |
   | `japan` | 日本の報道で見えにくい点を1文 |
   | `src` | `[[ラベル, URL], ...]` 1〜3本。すべて本物の https URL。`#` は禁止 |
   | `conf` | 表示ラベル。例: `一次ソース` / `複数ソース` / `要確認` |
   | `confCls` | `ok`（一次確認済み）/ `mid`（複数ソース）/ `low`（要確認） |

   - `confCls:"ok"` は一次ソースで直接確認できたときだけ。
   - 企業発表や単一の報道しかないものは `要確認` / `low`。
   - レガシーなHTML文字（`&`, `<`）を含めるときはエスケープに注意。`title` の `<em>` だけ例外。

5. 1日分の JSON を `/tmp/issue-YYYY-MM-DD.json` に書く。

   ```json
   {
     "date": "2026-12-24",
     "items": [ { "id": "w1", "...": "..." } ]
   }
   ```

6. `issues.js` 先頭へ追加（同じ日付があれば拒否される）。

   ```bash
   node scripts/add-issue.mjs /tmp/issue-YYYY-MM-DD.json
   ```

7. 厳格検証。**エラー0・警告0** を確認する。

   ```bash
   node scripts/validate-issues.mjs --strict
   ```

8. 表示確認（できれば）。`python3 -m http.server` を立ててヘッドレス Chrome などで
   `#feed .card` の件数と最初のカードを確認する。最低でも `node --check issues.js`。

9. 変更をコミット・push。

   ```bash
   git add issues.js
   git commit -m "issue: YYYY-MM-DD"
   git push origin main
   ```

   push が拒否された場合は `git pull --rebase origin main` を試し、
   既存データを壊さない形で再検証してから push する。

10. 報告: 追加日、件数、見出しの短縮リスト、検証結果、commit hash、push 成否。

## 現在の公開状態

- 2026-12-23 に GitHub Pages を有効化する予定／有効化済み。
  公開 URL: https://sekiguchi-cloud.github.io/atelier-archive/
- 毎朝の `git push` で GitHub Pages が自動的に再ビルドする（1〜2分）。
- リポジトリの公開設定・Pages 設定は変更しない。

## 失敗したとき

- 同じ日付が既にある: 追加せず報告。
- ソースが確認できない: その記事を載せない。5本未満なら全体を中止。
- 検証に通らない: `git checkout -- issues.js` で戻し、原因を報告。
- push できない: 変更をローカルに残し、エラーを報告。
