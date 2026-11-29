import type { APIRoute } from "astro";
import { hoursSummary, listText, site } from "../data/site";
import { pageUrl } from "../lib/schema";
import { projectSlug, projects } from "../lib/projects";

// /llms.txt (https://llmstxt.org): the business facts, services, projects and FAQ as plain Markdown for AI tools that
// read it. Google Search ignores it; it costs nothing and stays in step with the site because it is built from the same data.
export const GET: APIRoute = () => {
  const address = [site.streetAddress, site.city, `${site.region} ${site.postalCode}`.trim(), site.country].filter(Boolean).join(", ");
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `- Business: ${site.legalName}, ${site.credentials} ${site.trade}`,
    `- Address: ${address}`,
    `- Phone: ${site.phone.display} (${site.phone.tel})`,
    `- Email: ${site.email}`,
    `- Service area: ${listText(site.areas)}`,
    `- Hours: ${hoursSummary()}`,
    ...(site.priceRange ? [`- Price range: ${site.priceRange}`] : []),
    `- Quotes: ${pageUrl("/contact")}`,
    "",
    "## Services",
    "",
    ...site.serviceGroups.map((group) => `- [${group.name}](${pageUrl("/services")}#${group.id}): ${group.summary} Services: ${listText(group.services)}.`),
    "",
    "## Projects",
    "",
    ...projects.map((project) => `- [${project.locationName}: ${project.projectName}](${pageUrl(`/portfolio/${projectSlug(project)}`)}): ${project.shortDescription}`),
    "",
    "## Pages",
    "",
    ...site.nav.map((item) => `- [${item.label}](${pageUrl(item.href)})`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
