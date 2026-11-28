// Every business fact the site shows. Pages, header, footer, JSON-LD and the quote form all read from here,
// so a new trade business starts by editing this file and the page copy in content.ts.

export type ServiceGroup = {
  // Anchor on /services and the ?type= value the quote form preselects
  id: string;
  name: string;
  // File name in src/assets/services/
  image: string;
  // Optional Tailwind object-position class for square thumbnails (defaults to object-center)
  imagePosition?: string;
  summary: string;
  services: string[];
};

export type OpeningHours = {
  label: string;
  days: string[];
  opens: string;
  closes: string;
};

export type Site = {
  name: string;
  legalName: string;
  url: string;
  tagline: string;
  description: string;
  // What the business is, as it reads after "a" or "an": "plumber", "electrical contractor"
  trade: string;
  // As it reads after "by a": "licensed, fully insured"
  credentials: string;
  // schema.org LocalBusiness subtype: https://schema.org/LocalBusiness#subtypes
  schemaType: string;
  // Browser UI colour on mobile; keep in step with --color-brand in global.css
  themeColor: string;
  phone: { display: string; tel: string };
  email: string;
  streetAddress?: string;
  city: string;
  region: string;
  country: string;
  foundingYear?: number;
  certificationStatus?: string;
  // Centre and radius of the service area for search engines; null leaves it out
  geo: { latitude: number; longitude: number; radiusMetres: number } | null;
  areas: string[];
  hours: OpeningHours[];
  trust: string[];
  // POST target for the quote form, e.g. https://forms.lumiq.ca/<siteId>. Empty sends the request through the visitor's
  // mail app instead.
  formEndpoint: string;
  // Cloudflare Turnstile site key the form shows when formEndpoint is set; the endpoint verifies the token. Empty shows none.
  turnstileSiteKey: string;
  social: { label: string; href: string }[];
  nav: { label: string; href: string }[];
  serviceGroups: ServiceGroup[];
};

export const site: Site = {
  "name": "Intext Construction",
  "legalName": "Intext Construction Ltd.",
  "url": "https://www.intextconstruction.ca",
  "tagline": "Proudly building Manitoba, together.",
  "description": "Intext Construction Ltd. is a registered and insured Winnipeg general contractor serving Manitoba since 2017 for interior renovations, building envelope work, and commercial, institutional and residential projects.",
  "trade": "general contractor",
  "credentials": "registered and insured",
  "schemaType": "GeneralContractor",
  "themeColor": "#2e2b40",
  "phone": {
    "display": "(431) 999-3129",
    "tel": "+14319993129"
  },
  "email": "admin@intextconstruction.ca",
  "streetAddress": "39 Lloyd McKinnon Way",
  "city": "Winnipeg",
  "region": "MB",
  "country": "CA",
  "foundingYear": 2017,
  "certificationStatus": "SECOR certification in process.",
  "geo": {
    "latitude": 49.8951,
    "longitude": -97.1384,
    "radiusMetres": 50000
  },
  "areas": [
    "Winnipeg",
    "Cranberry Portage",
    "Manitoba"
  ],
  "hours": [
    {
      "label": "Every day",
      "days": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ],
      "opens": "00:00",
      "closes": "23:59"
    }
  ],
  "trust": [
    "Registered and insured",
    "Building since 2017",
    "Schools, restaurants and offices",
    "Free quotes"
  ],
  "formEndpoint": "https://forms.lumiq.ca/intext",
  "turnstileSiteKey": "0x4AAAAAAGXj9Fczl-vhUMN5",
  "social": [],
  "nav": [
    {
      "label": "Services",
      "href": "/services"
    },
    {
      "label": "Our work",
      "href": "/portfolio"
    },
    {
      "label": "About",
      "href": "/about"
    },
    {
      "label": "Contact",
      "href": "/contact"
    }
  ],
  "serviceGroups": [
    {
      "id": "interiors",
      "name": "Interior renovations",
      "image": "interiors.jpg",
      "summary": "New floors, walls and ceilings for schools, restaurants, offices and homes.",
      "services": [
        "Flooring replacement",
        "Wall and ceiling renovation",
        "Interior door replacement",
        "Washroom renovations",
        "Office and reception areas"
      ]
    },
    {
      "id": "envelope",
      "name": "Building envelope and exterior",
      "image": "envelope.jpg",
      "summary": "Roof edges, openings and entrances that keep the Manitoba weather out.",
      "services": [
        "Parapet construction",
        "Wall opening additions",
        "Window flashing replacement",
        "Exterior door replacement",
        "Vestibule renovation"
      ]
    },
    {
      "id": "general-contracting",
      "name": "General contracting",
      "image": "general-contracting.jpg",
      "imagePosition": "object-right",
      "summary": "One contractor running the whole job, from first site visit to handover.",
      "services": [
        "Schools and public buildings",
        "Restaurants and shops",
        "Offices and tenant spaces",
        "Homes and residential renovations",
        "Trade coordination and scheduling"
      ]
    }
  ]
};

// "07:00"/"18:30" -> "7 am"/"6:30 pm"
const clock = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, "0")}` : ""} ${hour < 12 ? "am" : "pm"}`;
};

/** Opening hours as shown on the page, e.g. "7 am – 6 pm". */
export const hoursText = (hours: OpeningHours) =>
  hours.opens === "00:00" && hours.closes === "23:59" ? "24 hours" : `${clock(hours.opens)} – ${clock(hours.closes)}`;

export const mailto = (subject = "", body = "") =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
