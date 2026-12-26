// Fails when the built site links to a page, file or #section that does not exist.
// Outside links that do not answer are listed, but do not fail the check.
// Run after a build: node scripts/check-links.mjs
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const out = "out";
const site = readFileSync("app/site.ts", "utf8").match(/"(https:[^"]+)"/)[1];
const rewrites = JSON.parse(readFileSync("vercel.json", "utf8")).rewrites ?? [];
const proxied = rewrites.map((r) => r.source.split("/:")[0]);
const pages = readdirSync(out, { recursive: true }).map(String).filter((f) => f.endsWith(".html"));
const broken = [], outside = new Set();

for (const page of pages) {
  const html = readFileSync(join(out, page), "utf8");
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (link.startsWith(site)) continue; // our own address, maybe not published yet
    if (/^https?:/.test(link)) { outside.add(link.replaceAll("&amp;", "&")); continue; }
    if (/^(mailto|tel|data|javascript):/.test(link)) continue;
    if (link.startsWith("#")) { if (link.length > 1 && !ids.has(link.slice(1))) broken.push(`${page}: ${link}`); continue; }
    let path;
    try { path = decodeURIComponent(new URL(link.replaceAll("&amp;", "&"), `${site}/${page.replaceAll("\\", "/")}`).pathname); }
    catch { broken.push(`${page}: ${link} is not a valid address`); continue; }
    if (proxied.some((p) => path === p || path.startsWith(`${p}/`))) continue;
    const file = join(out, path);
    const found = [file, `${file}.html`, join(file, "index.html")].some((f) => existsSync(f) && statSync(f).isFile());
    if (!found) broken.push(`${page}: ${link}`);
  }
}

const quiet = await Promise.all([...outside].map(async (url) => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(10_000), headers: { "user-agent": "Mozilla/5.0" } });
    return r.status === 404 || r.status === 410 || (r.status >= 500 && r.status !== 999) ? `${r.status} ${url}` : "";
  } catch { return `no answer ${url}`; }
}));
const dead = quiet.filter(Boolean);
console.log(`${pages.length} pages, ${outside.size} outside links.`);
if (dead.length) console.log(`Check these outside links by hand:\n${dead.join("\n")}`);
if (broken.length) { console.error(`Broken links inside the site:\n${broken.join("\n")}`); process.exit(1); }
