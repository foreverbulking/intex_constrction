// schema.org JSON-LD for every page, built from site.ts. BaseLayout puts the graph in one <script type="application/ld+json">.
import { site, type ServiceGroup } from "../data/site";

export type Crumb = { name: string; url: string };
type Node = Record<string, unknown>;

/** Absolute URL of a page in its canonical form: the trailing slash the static build serves it at. */
export const pageUrl = (path: string) => new URL(path.endsWith("/") ? path : `${path}/`, site.url).href;

const home = pageUrl("/");
const businessId = `${home}#business`;
const websiteId = `${home}#website`;
const serviceId = (group: ServiceGroup) => `${pageUrl("/services")}#${group.id}`;

const areaServed = [
  ...site.areas.map((name) => ({ "@type": "City", name })),
  ...(site.geo
    ? [
        {
          "@type": "GeoCircle",
          geoMidpoint: { "@type": "GeoCoordinates", latitude: site.geo.latitude, longitude: site.geo.longitude },
          geoRadius: site.geo.radiusMetres,
        },
      ]
    : []),
];

/** The business itself: the most specific LocalBusiness subtype, which is also its Organization entity. */
export function business(logo: string, image: string): Node {
  return {
    "@type": site.schemaType,
    "@id": businessId,
    name: site.name,
    legalName: site.legalName,
    description: site.description,
    url: home,
    logo,
    image,
    telephone: site.phone.tel,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      ...(site.streetAddress !== "" && { streetAddress: site.streetAddress }),
      addressLocality: site.city,
      addressRegion: site.region,
      ...(site.postalCode !== "" && { postalCode: site.postalCode }),
      addressCountry: site.country,
    },
    areaServed,
    ...(site.priceRange !== "" && { priceRange: site.priceRange }),
    openingHoursSpecification: site.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: site.serviceGroups.map((group) => ({ "@id": serviceId(group) })),
    },
    ...(site.social.length > 0 && { sameAs: site.social.map((s) => s.href) }),
  };
}

/** Site name for Google's site-name feature; Google reads it from the home page only. */
export const website: Node = {
  "@type": "WebSite",
  "@id": websiteId,
  url: home,
  name: site.name,
  inLanguage: site.locale,
  publisher: { "@id": businessId },
};

/** One Service per service group, each listing its individual services as offers. */
export const services: Node[] = site.serviceGroups.map((group) => ({
  "@type": "Service",
  "@id": serviceId(group),
  name: group.name,
  serviceType: group.name,
  description: group.summary,
  url: serviceId(group),
  provider: { "@id": businessId },
  areaServed,
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: group.name,
    itemListElement: group.services.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  },
}));

export function webPage(url: string, name: string, description: string, image: string, crumbs: Crumb[]): Node {
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: site.locale,
    isPartOf: { "@id": websiteId },
    about: { "@id": businessId },
    primaryImageOfPage: { "@type": "ImageObject", url: image },
    ...(crumbs.length > 1 && { breadcrumb: { "@id": `${url}#breadcrumb` } }),
  };
}

export function breadcrumbs(url: string, crumbs: Crumb[]): Node {
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, name: crumb.name, item: crumb.url })),
  };
}
