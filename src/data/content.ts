// Every headline, lead and paragraph the pages show. Business facts come from site.ts; images are file names in src/assets.
import { site } from "./site";

const since = site.foundingYear ? `Since ${site.foundingYear}` : "For years";

export const content = {
  home: {
    meta: { title: `${site.name} | ${site.city} General Contractor` },
    hero: {
      image: "hero.jpg",
      imageAlt: "A three-person crew in hard hats and hi-vis vests installing metal flashing on a single-storey brick building from a guarded scaffold",
      eyebrow: `${site.city} General Contractor`,
      title: "Building and renovating",
      highlight: "across Manitoba.",
      lead: `${site.name} is a ${site.credentials} ${site.trade}. ${since} we have renovated schools, restaurants, offices and homes, inside and out.`,
      photos: [
        {
          file: "projects/macneill-corridor-doors.jpg",
          alt: "Renovated École MacNeill corridor with new wood doors and dark steel frames",
          badge: "INT",
          label: "École MacNeill",
          href: "/portfolio/ecole-macneill-interior-renovation",
        },
        {
          file: "projects/frontier-collegiate-exterior.jpg",
          alt: "Frontier Collegiate brick exterior entrance with dark metal parapet cap",
          badge: "EXT",
          label: "Frontier Collegiate",
          href: "/portfolio/frontier-collegiate-exterior-and-interior-renovation",
          position: "object-right",
        },
        {
          file: "projects/kfc-pembina-counter.jpg",
          alt: "Refreshed KFC Pembina front counter with wood face, red tile and new flooring",
          badge: "INT",
          label: "KFC Pembina",
          href: "/portfolio/kfc-pembina-interior-refresh",
        },
      ] as [
        { file: string; alt: string; badge: string; label: string; href: string; position?: string },
        { file: string; alt: string; badge: string; label: string; href: string; position?: string },
        { file: string; alt: string; badge: string; label: string; href: string; position?: string },
      ],
    },
    services: {
      title: "What we do.",
      lead: "Most of our work is renovation: new floors, walls and ceilings inside, and parapets, doors and flashing outside.",
    },
    process: {
      title: "How a job runs.",
      lead: "One contractor from first walkthrough to final sign-off.",
      steps: [
        { title: "Site visit", text: "We walk the building with you and look at what needs doing." },
        { title: "Scope and quote", text: "You get the scope and the price in writing before work starts." },
        { title: "Build", text: "Our crew and trades do the work, and you hear from one person throughout." },
        { title: "Handover", text: "We walk it with you again and fix what is left before we call it done." },
      ],
    },
    projectsTitle: "Recent work in Manitoba.",
  },
  services: {
    meta: {
      title: `Services | ${site.name} — ${site.city}`,
      description: `Interior renovations, building envelope work and general contracting from ${site.name} in ${site.city} and across Manitoba.`,
    },
    hero: {
      title: "Inside the building and out.",
      lead: "Three kinds of work. Pick the one closest to your job.",
    },
    cta: {
      title: "Not sure where your job fits?",
      lead: "Tell us what the building needs and we will sort it out.",
    },
  },
  about: {
    meta: {
      title: `About | ${site.name} — ${site.city} General Contractor`,
      description: `Who ${site.name} is and how we work: a ${site.credentials} Manitoba ${site.trade}${site.foundingYear ? ` since ${site.foundingYear}` : ""}.`,
    },
    heroTitle: site.foundingYear ? `A Manitoba contractor since ${site.foundingYear}.` : "A Manitoba general contractor.",
    image: "about.jpg",
    imageAlt: "Renovated school corridor with new wood doors, dark steel frames and acoustic ceiling",
    title: "Who we are.",
    paragraphs: [
      `${site.name} is a ${site.credentials} ${site.trade} based in ${site.city}. We have been building and renovating across Manitoba${site.foundingYear ? ` since ${site.foundingYear}` : ""}.`,
      "Our work covers school renovations, restaurant interiors, offices and homes. On most jobs we handle both the interior finishes and the building envelope.",
      "You deal with one contractor from the first site visit to the final walkthrough.",
    ],
    credentialsNote: site.certificationStatus ?? "",
    valuesTitle: "What we hold ourselves to.",
    values: [
      { title: "Craftsmanship", text: "Work that looks right and holds up." },
      { title: "Safety", text: "A safe site for our crew, your staff and the public." },
      { title: "Integrity", text: "Straight answers, and we do what we said we would." },
    ],
  },
  portfolio: {
    meta: {
      title: `Our Work | ${site.name} — Manitoba Projects`,
      description: `Completed school, restaurant and office renovations by ${site.name} across Manitoba.`,
    },
    hero: {
      title: "Jobs we have finished.",
      lead: "Schools, a restaurant and offices renovated across Manitoba.",
    },
    ctaTitle: "Have a building that needs work?",
  },
  contact: {
    meta: {
      title: `Get a Free Quote | ${site.name} — ${site.city} General Contractor`,
      description: `Request a free quote from ${site.name} for interior renovations, building envelope work or general contracting in Manitoba.`,
    },
    hero: {
      title: "Tell us about the job.",
      lead: "Three quick steps. We will reply by email, or call if we need a closer look.",
    },
    formStepOne: "What kind of work is it?",
    talkTitle: "Rather talk?",
  },
  notFound: {
    meta: { title: `Page not found | ${site.name}` },
    title: "This page is not here.",
    lead: "The link may be old or mistyped.",
  },
  cta: {
    title: "Got a project coming up?",
    lead: "Send a few details and we will follow up with a clear quote, or call and talk it through.",
  },
  footer: `${site.tagline} ${site.credentials[0].toUpperCase()}${site.credentials.slice(1)} ${site.trade} in ${site.city}, ${site.region}.`,
};
