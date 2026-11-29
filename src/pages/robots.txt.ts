import type { APIRoute } from "astro";
import { site } from "../data/site";

// Search engines and the AI search and answer engines that cite and link pages. Always allowed: blocking any of these
// takes the business out of that engine's answers. Bot names and purposes: docs/seo-geo.md.
const searchAgents = ["Googlebot", "Bingbot", "Applebot", "DuckDuckBot", "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"];
// Model training only; none of these affect search or AI answer inclusion. Switched by site.aiTraining.
const trainingAgents = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot"];

const group = (agents: string[], rule: string) => `${agents.map((agent) => `User-agent: ${agent}`).join("\n")}\n${rule}\n`;

export const GET: APIRoute = () =>
  new Response(
    [
      "# Search engines and AI search/answer engines",
      group(searchAgents, "Allow: /"),
      `# AI model training: ${site.aiTraining ? "allowed" : "not allowed"}`,
      group(trainingAgents, site.aiTraining ? "Allow: /" : "Disallow: /"),
      group(["*"], "Allow: /"),
      `Sitemap: ${new URL("/sitemap.xml", site.url)}`,
      "",
    ].join("\n"),
  );
