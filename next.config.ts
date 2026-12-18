import type { NextConfig } from "next";
import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} from "next/constants";
import createNextIntlPlugin from "next-intl/plugin";
import { buildKoi } from "./scripts/koi";
import { buildMarks } from "./scripts/marks";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async headers() {
    return [
      {
        source: "/_koi/:hash([0-9a-f]{16}).js",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  // Keep the first paint independent of a second cross-border CSS request.
  experimental: { inlineCss: true },
  // AVIF is about a fifth smaller than WebP, which matters for the photo on
  // mainland mobile networks. Browsers without it get WebP.
  images: {
    // Include the tablet and wide desktop screenshot slots at 2×.
    deviceSizes: [640, 750, 828, 960, 1080, 1200, 1280, 1536, 1920, 2048, 3840],
    formats: ["image/avif", "image/webp"],
  },
};

export default async function config(phase: string) {
  if (phase === PHASE_DEVELOPMENT_SERVER || phase === PHASE_PRODUCTION_BUILD) {
    await Promise.all([buildMarks(), buildKoi()]);
  }
  return createNextIntlPlugin("./i18n/request.ts")(nextConfig);
}
