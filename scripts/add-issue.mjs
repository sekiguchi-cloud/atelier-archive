#!/usr/bin/env node
/* 世界の真なる状況 — ATELIER ARCHIVE
   1日分の JSON を issues.js の先頭に挿入する。
   使い方:
     node scripts/add-issue.mjs /path/to/issue.json
   issue.json の形:
     { "date": "2026-12-24", "items": [ { ... }, ... ] }
   または { "2026-12-24": [ { ... } ] } でも可。
   同じ日付がすでにある場合は拒否する（既存データを守るため）。
*/
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "issues.js");
const fileArg = process.argv[2];

function die(msg) {
  console.error("✗ " + msg);
  process.exit(1);
}
if (!fileArg) die("使い方: node scripts/add-issue.mjs <issue.json>");

let input;
try {
  input = JSON.parse(fs.readFileSync(fileArg, "utf8"));
} catch (e) {
  die("JSON を読めません: " + e.message);
}

let date;
let items;
if (input && typeof input === "object" && Array.isArray(input.items)) {
  date = input.date;
  items = input.items;
} else if (input && typeof input === "object" && Object.keys(input).length === 1) {
  date = Object.keys(input)[0];
  items = input[date];
} else {
  die('形は {"date":"YYYY-MM-DD","items":[...]} にしてください');
}

if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "") || new Date(date + "T00:00:00Z").toISOString().slice(0, 10) !== date) {
  die("date は実在する YYYY-MM-DD にしてください");
}
if (!Array.isArray(items) || items.length === 0) die("items が空です");

const text = fs.readFileSync(FILE, "utf8");
const marker = "window.ISSUES = {";
const at = text.indexOf(marker);
if (at < 0) die("issues.js に window.ISSUES = { が見つかりません");
if (text.indexOf(marker, at + marker.length) >= 0) die("window.ISSUES = { が複数あります");
if (text.includes(`"${date}"`)) die(`${date} は issues.js にすでにあります（既存データは上書きしません）`);

const insertAt = at + marker.length;
if (text[insertAt] !== "\n") die('window.ISSUES = { の直後が改行ではありません。手で確認してください');

const pretty = JSON.stringify(items, null, 2).split("\n").map(l => "  " + l).join("\n");
const block = `  ${JSON.stringify(date)}: ${pretty},\n`;
const next = text.slice(0, insertAt + 1) + block + text.slice(insertAt + 1);

fs.writeFileSync(FILE + ".tmp", next, "utf8");
fs.renameSync(FILE + ".tmp", FILE);

try {
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "validate-issues.mjs")], { stdio: "inherit" });
} catch {
  console.error("検証に失敗しました。issues.js を確認してください。");
  process.exit(1);
}
console.log(`✓ ${date} を ${items.length} 件で先頭に追加しました`);
