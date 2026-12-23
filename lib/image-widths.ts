import type { ImageLoaderProps } from "next/image";

export type SiteImage = {
  src: string;
  originalWidth: number;
  thumbnail?: `data:image/${string}`;
};

// The lightbox is at most 1600 CSS pixels wide. Keep extra detail for
// dense displays without sending a 2400px screenshot.
export const imageWidths = [
  640, 750, 828, 960, 1040, 1200, 1280, 1440, 1536, 1920,
];

// Gallery slides and zoom share a quality so identical widths reuse a URL.
export const galleryQuality = 70;
export const previewQuality = 65;
export function previewLoader(originalWidth: number) {
  return cappedLoader(Math.min(originalWidth, 1040));
}

// The wide project preview and the detail gallery occupy similar slots.
// Use the same candidate at each desktop width, including 2x screens.
export const screenshotSizes =
  "(min-width: 1440px) 761px, (min-width: 1024px) 53vw, (min-width: 640px) calc(100vw - 128px), calc(100vw - 64px)";

// The phone gallery and its lightbox are nearly the same width. Let the
// second slide reuse one download even if the visitor zooms immediately.
export const secondarySizes = `(max-width: 759px) 100vw, ${screenshotSizes}`;

// Next's optimizer won't upscale, but each requested width has a different
// cache key. Reuse the largest useful URL for all larger candidates.
export function cappedLoader(originalWidth: number) {
  const max =
    imageWidths.findLast((width) => width <= originalWidth) ?? imageWidths[0];
  return ({ src, width, quality }: ImageLoaderProps) =>
    `/_next/image?url=${encodeURIComponent(src)}&w=${Math.min(width, max)}&q=${quality ?? 75}`;
}
