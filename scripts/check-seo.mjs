#!/usr/bin/env bun
// Checks the built site in dist/ for what search and AI engines read: every sitemap page has one h1, a title, a description,
// a canonical matching its sitemap URL, Open Graph tags and a JSON-LD @graph that parses with the expected @types; robots.txt,
// sitemap lastmod, llms.txt and the IndexNow key file are present. Run after `bun run build`; exits 1 on any failure.
import { existsSync, readFileSync } from "node:fs";
import { site } from "../src/data/site.ts";

const read = (path) => readFileSync(`dist/${path}`, "utf8");
const failures = [];
const check = (ok, message) => ok || failures.push(message);

const sitemap = read("sitemap.xml");
const entries = [...sitemap.matchAll(/<url><loc>(.*?)<\/loc>(?:<lastmod>(.*?)<\/lastmod>)?<\/url>/g)];
check(entries.length > 0, "sitemap.xml lists no pages");

// @types each kind of page must carry, beyond the business and its WebPage on every page
const expected = (path) => {
  if (path === "/") return ["WebSite", "Service"];
  if (path === "/services/") return ["BreadcrumbList", "Service"];
  return ["BreadcrumbList"];
};

for (const [, loc, lastmod] of entries) {
  const path = new URL(loc).pathname;
  check(/^\d{4}-\d{2}-\d{2}/.test(lastmod ?? ""), `${path}: sitemap entry has no lastmod`);
  const htmlPath = `${path.slice(1)}index.html`;
  if (!existsSync(`dist/${htmlPath}`)) {
    failures.push(`${path}: dist/${htmlPath} is missing`);
    continue;
  }
  const html = read(htmlPath);
  const meta = (attr, name) => html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1];
  check((html.match(/<h1[\s>]/g) ?? []).length === 1, `${path}: needs exactly one <h1>`);
  check(/<title>[^<]+<\/title>/.test(html), `${path}: no <title>`);
  check(meta("name", "description"), `${path}: no meta description`);
  check(html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] === loc, `${path}: canonical does not match the sitemap URL ${loc}`);
  for (const property of ["og:title", "og:description", "og:url", "og:image"]) check(meta("property", property), `${path}: no ${property}`);

  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  check(blocks.length === 1, `${path}: expected one JSON-LD block, found ${blocks.length}`);
  let graph = [];
  try {
    graph = JSON.parse(blocks[0]?.[1] ?? "{}")["@graph"] ?? [];
  } catch (error) {
    failures.push(`${path}: JSON-LD does not parse: ${error.message}`);
  }
  const types = new Set(graph.map((node) => node["@type"]));
  for (const type of [site.schemaType, "WebPage", ...expected(path)]) check(types.has(type), `${path}: JSON-LD has no ${type}`);
  const business = graph.find((node) => node["@type"] === site.schemaType);
  check(business?.name && business?.address?.addressLocality && business?.telephone, `${path}: ${site.schemaType} lacks name, address or telephone`);
  console.log(`${path.padEnd(40)} ${[...types].join(", ")}`);
}

const robots = read("robots.txt");
check(robots.includes(`Sitemap: ${new URL("/sitemap.xml", site.url)}`), "robots.txt has no Sitemap line");
for (const agent of ["Googlebot", "Bingbot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"]) check(robots.includes(`User-agent: ${agent}`), `robots.txt does not name ${agent}`);
check(/\nUser-agent: \*\nAllow: \/\n/.test(robots), "robots.txt does not allow every other crawler");
check(read("llms.txt").startsWith(`# ${site.name}\n`), "llms.txt does not start with the business name");
if (site.indexNowKey) check(existsSync(`dist/${site.indexNowKey}.txt`) && read(`${site.indexNowKey}.txt`) === site.indexNowKey, "IndexNow key file is missing or wrong");

for (const failure of failures) console.error(`FAIL ${failure}`);
console.log(failures.length ? `${failures.length} problem(s)` : `OK: ${entries.length} pages, robots.txt, sitemap.xml, llms.txt${site.indexNowKey ? ", IndexNow key" : ""}`);
process.exit(failures.length ? 1 : 0);
