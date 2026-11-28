import type { ImageMetadata } from "astro";

const imageFiles = import.meta.glob<{ default: ImageMetadata }>("/src/assets/**/*.{png,jpg,jpeg,webp,avif}", { eager: true });

/** The optimisable image at src/assets/<path>, e.g. "services/residential.jpg". Throws at build time if the file is missing. */
export function asset(path: string): ImageMetadata {
  const image = imageFiles[`/src/assets/${path}`];
  if (!image) throw new Error(`Image not found: src/assets/${path}`);
  return image.default;
}
