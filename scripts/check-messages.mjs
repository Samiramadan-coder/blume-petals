#!/usr/bin/env node
// Checks the translation files in messages/:
//   1. every locale has exactly the same set of keys;
//   2. every literal key used in code via useTranslations/getTranslations exists.
// Run with `npm run check:messages`. Exits 1 on any problem.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const messagesDir = path.join(root, "messages");
const codeDirs = ["app", "components", "hooks", "lib", "providers"];

function flatten(obj, prefix = "", out = new Set()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") flatten(v, key, out);
    else out.add(key);
  }
  return out;
}

const locales = fs
  .readdirSync(messagesDir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => ({
    locale: path.basename(f, ".json"),
    keys: flatten(JSON.parse(fs.readFileSync(path.join(messagesDir, f), "utf8"))),
  }));

const problems = [];

// 1. Parity between locales.
const allKeys = new Set(locales.flatMap((l) => [...l.keys]));
for (const { locale, keys } of locales) {
  const missing = [...allKeys].filter((k) => !keys.has(k)).sort();
  for (const k of missing) problems.push(`[${locale}] missing key: ${k}`);
}

// 2. Literal keys used in code. Namespace-level prefixes (e.g. t("Fields")
//    used with t.rich / objects) are accepted when any key lives under them.
function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, files);
    else if (/\.(tsx?|jsx?)$/.test(e.name)) files.push(p);
  }
  return files;
}

const exists = (key) =>
  allKeys.has(key) || [...allKeys].some((k) => k.startsWith(`${key}.`));

const bindRe =
  /(?:const|let)\s+(\w+)\s*=\s*(?:await\s+)?(?:useTranslations|getTranslations)\(\s*(?:["'`]([\w.]+)["'`]|\{[^}]*namespace:\s*["'`]([\w.]+)["'`][^}]*\})?\s*\)/g;

for (const file of codeDirs.flatMap((d) => walk(path.join(root, d)))) {
  // Strip comments so commented-out code is ignored.
  const src = fs
    .readFileSync(file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  // A name can be bound more than once per file (e.g. `t` in generateMetadata
  // and again in the page), so accept a key under any of its namespaces.
  const bindings = new Map();
  for (const m of src.matchAll(bindRe)) {
    if (!bindings.has(m[1])) bindings.set(m[1], new Set());
    bindings.get(m[1]).add(m[2] ?? m[3] ?? "");
  }
  for (const [name, namespaces] of bindings) {
    const callRe = new RegExp(
      `(?<![\\w.])${name}(?:\\.(?:rich|markup|raw|has))?\\(\\s*["'\`]([\\w.-]+)["'\`]`,
      "g",
    );
    for (const m of src.matchAll(callRe)) {
      if (/\.has\($/.test(src.slice(m.index, m.index + name.length + 5))) continue;
      const candidates = [...namespaces].map((ns) => (ns ? `${ns}.${m[1]}` : m[1]));
      if (!candidates.some(exists)) {
        const key = candidates.join(" | ");
        const line = src.slice(0, m.index).split("\n").length;
        problems.push(`[code] ${path.relative(root, file)}:${line} uses missing key: ${key}`);
      }
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} translation problem(s) found.`);
  process.exit(1);
}
console.log(
  `Translations OK: ${locales.map((l) => l.locale).join(", ")} share ${allKeys.size} keys; all literal keys used in code exist.`,
);
