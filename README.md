# Intext Construction Ltd.

Static marketing site for Intext Construction Ltd. (Winnipeg, MB), built on the Lumiq trade-site engine (Astro 6, Tailwind 4, self-hosted Geist font, one React island for the quote form).

```sh
bun install --frozen-lockfile
bun run dev      # http://localhost:4321
bun run build    # static output in dist/
```

Where things live:
- `src/data/site.ts`: business facts (phone, email, address, hours, service areas, service groups).
- `src/data/content.ts`: all page headlines, copy, process steps and section photo file names.
- `src/data/projects.json`: completed Manitoba projects and accurate per-photo alt descriptions.
- `src/assets/`: optimized photos (`hero.jpg`, `about.jpg`, `logo.png`, `logo-white.png`, `services/`, `projects/`).
- `src/styles/global.css`: brand colour tokens (`brand`, `brand-dark`, `accent`, `accent-hover`, `accent-2`) in `@theme`.
- `scripts/`: `check-seo.mjs` (`bun run seo`, run after `bun run build`), `indexnow.mjs` (`bun run indexnow`, submits pages after a deploy), and the Playwright checks `shots.cjs` and `form.cjs`.
- SEO and AI-search: JSON-LD, robots.txt, sitemap, llms.txt and the IndexNow key file are generated from `site.ts`.
