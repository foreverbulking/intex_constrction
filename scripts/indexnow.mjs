#!/usr/bin/env bun
// Tells the IndexNow search engines (Bing, Yandex, Seznam, Naver, Yep; not Google) which pages changed. Run after a deploy,
// once /<key>.txt is live on site.url.
//   bun run indexnow                      every page in dist/sitemap.xml
//   bun run indexnow /services/ /about/   only these paths
import { readFileSync } from "node:fs";
import { site } from "../src/data/site.ts";

if (!site.indexNowKey) fail("site.indexNowKey is empty: IndexNow is off for this site");
if (new URL(site.url).hostname === "example.com") fail("site.url is still example.com: set the live domain first");

const paths = process.argv.slice(2);
const urls = paths.length
  ? paths.map((path) => new URL(path, site.url).href)
  : [...readFileSync("dist/sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(site.url).host, key: site.indexNowKey, keyLocation: new URL(`/${site.indexNowKey}.txt`, site.url).href, urlList: urls }),
});
// 200 accepted, 202 accepted while the key file is checked; 403 key file not found, 422 URLs not on this host
console.log(`IndexNow ${response.status} for ${urls.length} URL(s)`);
if (response.status !== 200 && response.status !== 202) fail(await response.text());

function fail(message) {
  console.error(message);
  process.exit(1);
}
