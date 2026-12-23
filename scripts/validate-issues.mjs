#!/usr/bin/env node
/* 世界の真なる状況 — ATELIER ARCHIVE
   issues.js の構造チェック。
   使い方:
     node scripts/validate-issues.mjs
     node scripts/validate-issues.mjs 2026-12-24
     node scripts/validate-issues.mjs --strict
   エラーがあれば exit 1。--strict は警告もエラー扱いにする。
*/
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "issues.js");
const args = process.argv.slice(2);
const strict = args.includes("--strict");
const onlyDate = args.find(a => /^\d{4}-\d{2}-\d{2}$/.test(a));

const CATS = new Set(["世界", "AI", "戦争", "株式", "先端技術"]);
const CONFS = new Set(["ok", "mid", "low"]);
const errors = [];
const warnings = [];

let issues;
try {
  const code = fs.readFileSync(FILE, "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: FILE });
  issues = sandbox.window.ISSUES;
} catch (e) {
  console.error("✗ issues.js を読み込めません: " + e.message);
  process.exit(1);
}

if (!issues || typeof issues !== "object" || Array.isArray(issues)) {
  console.error("✗ window.ISSUES がオブジェクトではありません");
  process.exit(1);
}

const dates = Object.keys(issues);
if (!dates.length) errors.push("日付が1つもありません");

const sorted = [...dates].sort().reverse();
if (JSON.stringify(dates) !== JSON.stringify(sorted)) {
  errors.push("日付は新しい順（降順）に並べてください: " + dates.join(", "));
}
if (onlyDate && !dates.includes(onlyDate)) {
  errors.push(`${onlyDate} のデータがありません`);
}

for (const date of dates) {
  if (onlyDate && date !== onlyDate) continue;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date + "T00:00:00Z").toISOString().slice(0, 10) !== date) {
    errors.push(`${date}: 日付が YYYY-MM-DD の実在する日付ではありません`);
  }
  const items = issues[date];
  if (!Array.isArray(items) || items.length === 0) {
    errors.push(`${date}: 配列が空です`);
    continue;
  }

  const ids = new Set();
  for (const [idx, it] of items.entries()) {
    const label = `${date} [${idx}] ${it && it.id ? it.id : "(no id)"}`;
    if (!it || typeof it !== "object" || Array.isArray(it)) {
      errors.push(`${label}: オブジェクトではありません`);
      continue;
    }

    for (const key of ["id", "cat", "title", "source", "context", "japan", "conf"]) {
      if (typeof it[key] !== "string" || !it[key].trim()) errors.push(`${label}: ${key} が空です`);
    }
    if (typeof it.id === "string" && !/^[A-Za-z0-9_-]+$/.test(it.id)) {
      errors.push(`${label}: id は英数字・_・- のみ（HTML属性に埋め込まれるため）`);
    }
    if (typeof it.id === "string") {
      if (ids.has(it.id)) errors.push(`${label}: 同じ日付の中で id が重複`);
      ids.add(it.id);
    }
    if (typeof it.cat === "string" && !CATS.has(it.cat)) {
      errors.push(`${label}: cat "${it.cat}" は TABS にありません（${[...CATS].join(", ")}）`);
    }
    if (!Number.isInteger(it.stars) || it.stars < 1 || it.stars > 3) {
      errors.push(`${label}: stars は 1〜3 の整数`);
    }
    if (!CONFS.has(it.confCls)) {
      errors.push(`${label}: confCls は ok / mid / low のどれか`);
    }

    const m = it.media;
    if (!m || typeof m !== "object" || Array.isArray(m)) {
      errors.push(`${label}: media がありません`);
    } else {
      if (m.src !== undefined && typeof m.src !== "string") errors.push(`${label}: media.src は文字列`);
      if (m.type !== "image" && m.type !== "video") errors.push(`${label}: media.type は image / video`);
      if (m.poster !== undefined && typeof m.poster !== "string") errors.push(`${label}: media.poster は文字列`);
    }

    if (!Array.isArray(it.src) || it.src.length === 0) {
      errors.push(`${label}: src が空配列です（READ SOURCE が壊れます）`);
    } else {
      let hasPlaceholder = false;
      it.src.forEach((pair, i) => {
        if (!Array.isArray(pair) || pair.length < 2 || typeof pair[0] !== "string" || !pair[0].trim() || typeof pair[1] !== "string") {
          errors.push(`${label}: src[${i}] は [ラベル, URL] の配列`);
          return;
        }
        const url = pair[1].trim();
        if (url === "#" || !url) {
          hasPlaceholder = true;
          warnings.push(`${label}: src[${i}] が仮リンク（#）のまま`);
          return;
        }
        let parsed;
        try {
          parsed = new URL(url);
        } catch {
          errors.push(`${label}: src[${i}] の URL が不正: ${url}`);
          return;
        }
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          errors.push(`${label}: src[${i}] の URL が http(s) ではありません: ${url}`);
        } else if (parsed.protocol === "http:") {
          warnings.push(`${label}: src[${i}] が http（https 推奨）: ${url}`);
        }
      });
      if (it.confCls === "ok" && hasPlaceholder) {
        errors.push(`${label}: confCls が ok なのに src が仮リンク（#）`);
      }
    }

    if (it.confCls === "low" && it.conf !== "要確認" && it.conf !== "単一ソース") {
      warnings.push(`${label}: confCls が low ですが conf の文言が "${it.conf}" です`);
    }
  }
}

const count = dates.reduce((n, d) => n + (Array.isArray(issues[d]) ? issues[d].length : 0), 0);

if (warnings.length) {
  console.log(`警告 ${warnings.length}件:`);
  for (const w of warnings) console.log("  ⚠ " + w);
}
if (errors.length) {
  console.error(`エラー ${errors.length}件:`);
  for (const e of errors) console.error("  ✗ " + e);
  process.exit(1);
}
if (strict && warnings.length) {
  console.error("--strict: 警告があるため失敗にしました");
  process.exit(1);
}
console.log(`OK: ${dates.length} 日分 / ${count} 件${strict ? "（strict）" : ""}`);
