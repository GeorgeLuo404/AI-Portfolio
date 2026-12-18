import type { ImageLoaderProps } from "next/image";

// Shared by the Next optimizer and the browser. Include each original's
// full width so enlarging a screenshot never throws away available detail.
export const imageWidths = [
  640, 750, 828, 960, 1040, 1200, 1280, 1440, 1536, 1920, 2400,
];

// The wide project preview and the detail gallery occupy similar slots.
// Use the same candidate at each desktop width, including 2x screens.
export const screenshotSizes =
  "(min-width: 1440px) 761px, (min-width: 1024px) 53vw, (min-width: 640px) calc(100vw - 128px), calc(100vw - 64px)";

// Next's optimizer won't upscale, but each requested width has a different
// cache key. Reuse the largest useful URL for all larger candidates.
export function cappedLoader(originalWidth: number) {
  const max =
    imageWidths.findLast((width) => width <= originalWidth) ?? imageWidths[0];
  return ({ src, width, quality }: ImageLoaderProps) =>
    `/_next/image?url=${encodeURIComponent(src)}&w=${Math.min(width, max)}&q=${quality ?? 75}`;
}
