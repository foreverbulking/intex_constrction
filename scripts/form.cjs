// Walks the 3-step quote form on a 390px touch viewport and captures the mailto link without sending anything (every request to a
// host other than BASE, including the quote endpoint and Turnstile, is aborted), checks the
// mobile menu, and reports horizontal overflow at 390/360/320px on every page in the sitemap.
//   OUT=shots BASE=http://localhost:4399 bun scripts/form.cjs
// Needs Playwright: bun add --no-save playwright && bunx playwright install chromium (or set PLAYWRIGHT_MODULE / CHROME_PATH).
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const fs = require("fs");
const OUT = process.env.OUT || "shots";
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || "http://localhost:4399";

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.route((url) => url.origin !== new URL(BASE).origin, (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const navAttempts = [];
  page.on("request", (r) => r.isNavigationRequest() && navAttempts.push(r.url()));
  page.on("framenavigated", (f) => navAttempts.push("navigated:" + f.url()));

  // Home -> quote: tap the hero CTA
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.locator("main a[href='/contact']").first().tap();
  await page.waitForURL("**/contact");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  const state = async (label) => {
    const info = await page.evaluate(() => {
      const visible = [...document.querySelectorAll("form fieldset")].findIndex((f) => !f.hidden);
      const heading = document.querySelector("form fieldset:not([hidden]) h2")?.textContent;
      const active = document.activeElement;
      const h = document.querySelector("form fieldset:not([hidden]) h2")?.getBoundingClientRect();
      return { visible, heading, focus: `${active.tagName}:${(active.textContent || "").trim().slice(0, 30)}`, headingTop: h && Math.round(h.top), scrollY: Math.round(scrollY), current: document.querySelector("[aria-current=step]")?.textContent };
    });
    console.log(label, JSON.stringify(info));
    await page.screenshot({ path: `${OUT}/form-${label}.png` });
  };
  await state("0-start");
  console.log("continue disabled at start:", await page.locator("fieldset:not([hidden]) button.btn-primary").isDisabled());

  const firstGroup = await page.locator("input[name=groupId]").first().getAttribute("value");
  await page.locator("fieldset:not([hidden]) label.choice").first().tap();
  await page.waitForTimeout(400);
  await state("1-service");
  const options = await page.locator("fieldset:not([hidden]) label.choice").allTextContents();
  console.log("service options:", options.length, options.join(" | "));
  const targets = await page.evaluate(() => [...document.querySelectorAll("fieldset:not([hidden]) label.choice")].map((l) => Math.round(l.getBoundingClientRect().height)));
  console.log("option heights:", targets.join(","));

  await page.locator("fieldset:not([hidden]) label.choice").first().tap();
  await page.waitForTimeout(400);
  await state("2-details");

  // Empty submit: native validation should block
  await page.locator("button[type=submit]").tap();
  await page.waitForTimeout(300);
  const invalid = await page.evaluate(() => [...document.querySelectorAll("form :invalid")].map((e) => e.name || e.tagName));
  console.log("invalid after empty submit:", invalid.join(","), "| still on form:", await page.locator("form").count());
  await page.screenshot({ path: `${OUT}/form-2b-empty-submit.png` });

  // Bad email / junk phone
  await page.fill("#name", "Test Person");
  await page.fill("#phone", "abc");
  console.log("phone 'abc' valid:", await page.evaluate(() => document.getElementById("phone").validity.valid));
  await page.fill("#phone", "(204) 555-0100");
  await page.fill("#email", "test@example.com");
  await page.fill("#address", "1 Example St & Unit #2");
  await page.fill("#message", "Line one.\nSymbols? 100% & ready = yes");
  const inputTypes = await page.evaluate(() => ["name", "phone", "email", "address"].map((id) => `${id}:${document.getElementById(id).type}/${document.getElementById(id).inputMode || "-"}/${document.getElementById(id).autocomplete}`));
  console.log("inputs:", inputTypes.join(" "));
  await page.screenshot({ path: `${OUT}/form-2c-filled.png`, fullPage: true });

  // Back keeps values?
  await page.locator("fieldset:not([hidden]) button", { hasText: "Back" }).tap();
  await page.waitForTimeout(200);
  await page.locator("fieldset:not([hidden]) button", { hasText: "Continue" }).tap();
  await page.waitForTimeout(200);
  console.log("name kept after back/forward:", await page.inputValue("#name"));

  await page.locator("button[type=submit]").tap();
  await page.waitForTimeout(800);
  const href = await page.locator("a", { hasText: "Open email app" }).getAttribute("href").catch(() => null);
  console.log("result heading:", await page.locator("main h2").first().textContent());
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  await page.locator("button", { hasText: "Copy message" }).tap().catch((e) => console.log("copy button missing", e.message));
  await page.waitForTimeout(300);
  console.log("copy button now:", await page.locator("main button.btn-primary").first().textContent().catch(() => null));
  console.log("clipboard starts:", JSON.stringify((await page.evaluate(() => navigator.clipboard.readText()).catch(() => "")).slice(0, 60)));
  console.log("call link:", await page.locator("main a[href^='tel:']").first().getAttribute("href").catch(() => null));
  console.log("mailto href:", href);
  if (href) {
    const url = new URL(href);
    console.log("to:", url.pathname);
    console.log("subject:", url.searchParams.get("subject"));
    console.log("body:\n" + url.searchParams.get("body"));
    console.log("href length:", href.length);
  }
  await page.screenshot({ path: `${OUT}/form-3-sent.png` });
  console.log("nav attempts:", navAttempts.filter((u) => !u.startsWith("navigated:http")).join(" , "));
  console.log("url after submit:", page.url());

  // Deep link preselect
  await page.goto(`${BASE}/contact?type=${firstGroup}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await state("4-preselect");

  // Mobile menu
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.locator("#menu-toggle").tap();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/menu-open.png` });
  const menu = await page.evaluate(() => ({ hidden: document.getElementById("mobile-menu").hidden, expanded: document.getElementById("menu-toggle").getAttribute("aria-expanded"), bodyScrollable: getComputedStyle(document.body).overflow, menuH: Math.round(document.getElementById("mobile-menu").getBoundingClientRect().height) }));
  console.log("menu:", JSON.stringify(menu));
  // Menu after client-side navigation: listeners re-added on every astro:page-load
  await page.locator("#mobile-menu a[href='/services']").tap();
  await page.waitForURL("**/services");
  await page.waitForTimeout(600);
  const afterNav = await page.evaluate(() => document.getElementById("mobile-menu").hidden);
  console.log("menu closed after nav:", afterNav);
  await page.locator("#menu-toggle").tap();
  await page.waitForTimeout(200);
  console.log("menu opens on 2nd page:", !(await page.evaluate(() => document.getElementById("mobile-menu").hidden)));
  await page.keyboard.press("Escape");
  // Anchor from services page hero chips: does the heading clear the sticky header
  await page.goto(`${BASE}/services#${firstGroup}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  console.log(`anchor #${firstGroup} top:`, await page.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), firstGroup), "header h:", await page.evaluate(() => document.getElementById("site-header").offsetHeight));

  // Narrow phones: horizontal overflow
  for (const width of [390, 360, 320]) {
    const p = await (await browser.newContext({ viewport: { width, height: 700 }, isMobile: true, hasTouch: true })).newPage();
    const routes = [...(await (await fetch(`${BASE}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).concat("/404");
    for (const route of routes) {
      await p.goto(BASE + route, { waitUntil: "networkidle" });
      const res = await p.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const wide = [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > vw + 1 && getComputedStyle(e).position !== "fixed").slice(0, 3).map((e) => `${e.tagName}.${String(e.className).slice(0, 40)}=${Math.round(e.getBoundingClientRect().right)}`);
        return { overflow: document.documentElement.scrollWidth - vw, wide };
      });
      console.log(`w${width} ${route} overflowX=${res.overflow} ${res.wide.join(" ; ")}`);
    }
  }
  console.log("errors:", errors.join(" | ") || "none");
  await browser.close();
})();
