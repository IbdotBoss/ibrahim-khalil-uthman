// Opens the built site at phone and laptop size, the way a visitor would, and fails on anything broken.
// Run after a build: npm run look. Pictures of every page go to a temporary folder.
import { createReadStream, existsSync, mkdtempSync, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { chromium } from "playwright-core";

const out = "out", pictures = mkdtempSync(join(tmpdir(), "site-look-")), problems = new Set();
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const isFile = (f) => existsSync(f) && statSync(f).isFile();

// Vercel serves /blog from blog.html, and finds the page data that Next.js keeps in nested folders. This does the same.
const server = createServer((request, response) => {
  const path = join(out, decodeURIComponent(new URL(request.url, "http://x").pathname));
  const nested = path.replace(/__next\.(.+)\.__PAGE__\.txt$/, (_, folders) => `__next.${folders.replaceAll(".", "/")}/__PAGE__.txt`);
  const file = [path, `${path}.html`, join(path, "index.html"), nested].find(isFile);
  response.writeHead(file ? 200 : 404, { "content-type": types[extname(file ?? "")] ?? "application/octet-stream", "cache-control": "max-age=600" });
  if (file) createReadStream(file).pipe(response); else response.end();
});
await new Promise((ready) => { server.listen(0, "127.0.0.1", ready); });
const site = `http://127.0.0.1:${server.address().port}`;

const pages = readdirSync(out, { recursive: true }).map((f) => `/${String(f).replaceAll("\\", "/")}`)
  .filter((f) => f.endsWith(".html") && !/^\/(404|_)/.test(f)).map((f) => f.replace(/\/index\.html$|\.html$/, "") || "/");
if (!pages.length) { console.error("There are no pages in the out folder. Run npm run build first."); process.exit(1); }
const channel = process.platform === "win32" ? "msedge" : "chrome";
const browser = await chromium.launch({ channel });

async function visit(address, name, size) {
  const page = await browser.newPage({ viewport: size, reducedMotion: "reduce" });
  const report = (text) => problems.add(`${address} on ${name}: ${text}`);
  page.on("pageerror", (error) => report(`script error, ${error.message}`));
  page.on("console", (message) => { if (message.type() === "error") report(`browser error, ${message.text()}`); });
  page.on("response", (r) => { if (r.url().startsWith(site) && r.status() >= 400) report(`missing file ${r.url().slice(site.length)}`); });
  await page.goto(site + address, { waitUntil: "load" });
  // Scroll to the end so that images further down load too.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((next) => { setTimeout(next, 30); }); }
    scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  const seen = await page.evaluate(() => ({
    wider: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    heading: document.querySelectorAll("h1").length,
    blank: [...document.images].values().filter((image) => image.complete && !image.naturalWidth).map((image) => image.getAttribute("src")).toArray(),
    links: [...document.querySelectorAll("a[href^='/'], a[href^='#']")].values().filter((a) => a.checkVisibility({ visibilityProperty: true })).map((a) => a.getAttribute("href")).toArray(),
  }));
  if (seen.wider > 0) report(`runs ${seen.wider}px off the side`);
  if (seen.heading !== 1) report(`has ${seen.heading} main headings`);
  for (const image of seen.blank) report(`image does not show, ${image}`);
  await page.screenshot({ path: join(pictures, `${name}${address.replaceAll("/", "-")}.png`), fullPage: true });
  return { page, report, links: [...new Set(seen.links)] };
}

// Clicks each link inside the site and checks that it goes where it says.
async function click({ page, report, links }, address) {
  for (const href of links) {
    const [target, place] = href.split("#");
    if (target && !pages.includes(target.split("?")[0])) continue; // check-links.mjs covers files, dead links and other hosts
    await page.goto(site + address, { waitUntil: "domcontentloaded" });
    try {
      const link = page.locator(`a[href="${href}"]:visible`).first(), box = await link.boundingBox();
      // A skip link sits off the screen until someone reaches it with the keyboard.
      if (box.y + box.height <= 0 || box.x + box.width <= 0) await link.press("Enter"); else await link.click({ timeout: 5000 });
      if (target) await page.waitForURL(site + href, { timeout: 5000 });
      if (place) await page.waitForFunction((id) => { const box = document.getElementById(id)?.getBoundingClientRect(); return box ? box.top < innerHeight && box.bottom >= 0 : id === "top" && scrollY === 0; }, place, { timeout: 5000 });
    } catch { report(`clicking ${href} does not get there`); }
  }
}

const sizes = { phone: { width: 375, height: 812 }, laptop: { width: 1280, height: 800 } };
await Promise.all(Object.entries(sizes).flatMap(([name, size]) => pages.map(async (address) => {
  const visited = await visit(address, name, size);
  await click(visited, address);
  await visited.page.close();
})));
await browser.close(); server.close();
console.log(`${pages.length} pages at ${Object.keys(sizes).length} sizes. Pictures: ${pictures}`);
if (problems.size) { console.error([...problems].join("\n")); process.exit(1); }
