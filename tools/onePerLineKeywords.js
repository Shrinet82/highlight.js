#!/usr/bin/env node
/**
 * Expand `keywords: { keyword: ... }` into a bare one-per-line array
 * when that is the only scope (default `keyword`). Usage:
 *   node tools/onePerLineKeywords.js src/languages/cpp.js
 */
const fs = require("fs");
const path = require("path");

const file = process.argv[2];
if (!file) {
  console.error("usage: node tools/onePerLineKeywords.js <grammar.js>");
  process.exit(1);
}

const languageDir = fs.realpathSync(path.resolve(__dirname, "../src/languages"));
const requested = path.resolve(file);
const targetName = fs.readdirSync(languageDir).find((name) =>
  path.resolve(languageDir, name) === requested
);
if (!targetName) {
  console.error("grammar file must be inside src/languages");
  process.exit(1);
}
const candidate = path.join(languageDir, targetName);
const target = fs.realpathSync(candidate);
const relative = path.relative(languageDir, target);
if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
  console.error("grammar file must be inside src/languages");
  process.exit(1);
}

const src = fs.readFileSync(target, "utf8");
const re = /keywords:\s*\{\s*keyword:\s*(?:((?:'[^']*'\s*\+\s*)*'[^']*')|\[([^\]]*)\])\s*\}/g;

let count = 0;
const out = src.replace(re, (_m, strings, listBody) => {
  count += 1;
  const raw = strings || listBody;
  const words = [...raw.matchAll(/'([^']*)'/g)]
    .map((x) => x[1])
    .join(" ")
    .trim()
    .split(/\s+/);
  const items = words.map((w) => `      '${w}'`).join(",\n");
  return `keywords: [\n${items}\n    ]`;
});

if (count === 0) {
  console.error(`no single-scope keyword lists found in ${file}`);
  process.exit(1);
}

fs.writeFileSync(target, out);
console.error(`expanded ${count} keyword list(s) in ${file}`);
