// Screenshots every page in the sitemap (and the 404) at desktop + mobile, records transferred bytes, LCP element,
// layout shift, horizontal overflow and image load state. Run against `bunx astro preview --port 4399`.
//   OUT=shots BASE=http://localhost:4399 bun scripts/shots.cjs
// Needs Playwright: bun add --no-save playwright && bunx playwright install chromium (or set PLAYWRIGHT_MODULE / CHROME_PATH).
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const fs = require("fs");
const OUT = process.env.OUT || "shots";
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || "http://localhost:4399";
const viewports = { d: { width: 1440, height: 900 }, m: { width: 390, height: 844 } };
const name = (r) => (r === "/" ? "home" : r.slice(1).replace(/\//g, "_"));
const sitemapRoutes = async () => [...(await (await fetch(`${BASE}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).concat("/404");

(async () => {
  const routes = await sitemapRoutes();
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const report = [];
  for (const [vk, viewport] of Object.entries(viewports)) {
    for (const route of routes) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: vk === "m" ? 2 : 1, isMobile: vk === "m", hasTouch: vk === "m" });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.enable");
      const sizes = {};
      const urls = {};
      const failed = [];
      cdp.on("Network.requestWillBeSent", (e) => (urls[e.requestId] = e.request.url));
      cdp.on("Network.loadingFinished", (e) => (sizes[e.requestId] = e.encodedDataLength));
      cdp.on("Network.loadingFailed", (e) => failed.push(urls[e.requestId] + " " + e.errorText));
      const consoleErrors = [];
      page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
      page.on("pageerror", (e) => consoleErrors.push(String(e)));
      await page.addInitScript(() => {
        window.__lcp = null;
        window.__cls = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            const el = e.element;
            window.__lcp = { time: Math.round(e.startTime), size: e.size, tag: el && el.tagName, cls: el && String(el.className).slice(0, 80), src: (el && (el.currentSrc || "")) || e.url, text: el && el.textContent.trim().slice(0, 60) };
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
        }).observe({ type: "layout-shift", buffered: true });
      });
      await page.goto(BASE + route, { waitUntil: "networkidle" });
      const initialBytes = Object.values(sizes).reduce((a, b) => a + b, 0);
      const initialReqs = Object.keys(sizes).length;
      const byType = {};
      for (const [id, bytes] of Object.entries(sizes)) {
        const ext = (urls[id].split("?")[0].match(/\.(\w+)$/) || [, "html"])[1];
        byType[ext] = (byType[ext] || 0) + bytes;
      }
      const lcp = await page.evaluate(() => window.__lcp);
      await page.screenshot({ path: `${OUT}/${name(route)}-${vk}-fold.png` });
      // Unlazied state before any scroll: which images have not loaded
      const unscrolled = await page.evaluate(() => [...document.images].filter((i) => !(i.complete && i.naturalWidth > 0)).length);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 500) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(150);
      }
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(400);
      const images = await page.evaluate(() =>
        [...document.images].map((i) => ({ src: i.currentSrc.split("/").pop(), ok: i.complete && i.naturalWidth > 0, natural: `${i.naturalWidth}x${i.naturalHeight}`, shown: `${Math.round(i.getBoundingClientRect().width)}x${Math.round(i.getBoundingClientRect().height)}`, loading: i.loading, alt: i.alt })),
      );
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const cls = await page.evaluate(() => window.__cls);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      await page.screenshot({ path: `${OUT}/${name(route)}-${vk}.png`, fullPage: true });
      const totalBytes = Object.values(sizes).reduce((a, b) => a + b, 0);
      report.push({ route, vk, initialBytes, initialReqs, totalBytes, byType, lcp, cls: +cls.toFixed(4), height, overflow, unscrolled, broken: images.filter((i) => !i.ok), images, failed, consoleErrors });
      await context.close();
    }
  }
  await browser.close();
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
  for (const r of report) {
    console.log(`${r.vk} ${r.route} initial=${(r.initialBytes / 1024).toFixed(0)}KB/${r.initialReqs}req total=${(r.totalBytes / 1024).toFixed(0)}KB h=${r.height} overflowX=${r.overflow} cls=${r.cls} unloadedBeforeScroll=${r.unscrolled} broken=${r.broken.length} failed=${r.failed.length} errs=${r.consoleErrors.length}`);
    console.log(`   LCP ${JSON.stringify(r.lcp)}`);
    console.log(`   types ${JSON.stringify(Object.fromEntries(Object.entries(r.byType).map(([k, v]) => [k, Math.round(v / 1024)])))}`);
    if (r.failed.length) console.log("   failed", r.failed);
    if (r.consoleErrors.length) console.log("   console", r.consoleErrors);
    if (r.broken.length) console.log("   broken", JSON.stringify(r.broken));
  }
})();
