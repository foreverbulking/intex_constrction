import type { APIRoute } from "astro";
import { spawnSync } from "node:child_process";
import { site } from "../data/site";
import { pageUrl } from "../lib/schema";
import { projectSlug, projects } from "../lib/projects";

// Every page is built from the same data and components, so a page's last change is the last commit touching src/.
// Outside a git checkout (or with no commits yet) it falls back to the build date.
// ponytail: one date for the whole site; per-page dates would need a map of which files feed each page.
const git = spawnSync("git", ["log", "-1", "--format=%cs", "--", "src"], { encoding: "utf8" });
const lastmod = git.stdout?.trim() || new Date().toISOString().slice(0, 10);

export const GET: APIRoute = () => {
  const paths = ["/", ...site.nav.map((item) => item.href), ...projects.map((project) => `/portfolio/${projectSlug(project)}`)];
  const urls = paths.map((path) => `<url><loc>${pageUrl(path)}</loc><lastmod>${lastmod}</lastmod></url>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { "Content-Type": "application/xml" },
  });
};
