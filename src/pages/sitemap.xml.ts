import type { APIRoute } from "astro";
import { site } from "../data/site";
import { projectSlug, projects } from "../lib/projects";

export const GET: APIRoute = () => {
  const paths = ["/", ...site.nav.map((item) => item.href), ...projects.map((project) => `/portfolio/${projectSlug(project)}`)];
  const urls = paths.map((path) => `<url><loc>${new URL(path, site.url)}</loc></url>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { "Content-Type": "application/xml" },
  });
};
