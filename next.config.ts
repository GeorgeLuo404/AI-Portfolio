import type { NextConfig } from "next";
import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} from "next/constants";
import createNextIntlPlugin from "next-intl/plugin";
import {
  galleryQuality,
  imageWidths,
  previewQuality,
} from "./lib/image-widths";
import { buildKoi } from "./scripts/koi";
import { buildMarks } from "./scripts/marks";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Keep the Next.js badge out of design reviews. Normal dev keeps its tools.
  devIndicators:
    process.env.npm_lifecycle_event === "design" ? false : undefined,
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
  // AVIF is about a fifth smaller than WebP, which matters for the photo on
  // mainland mobile networks. Browsers without it get WebP.
  images: {
    deviceSizes: imageWidths,
    qualities: [previewQuality, galleryQuality, 75],
    // Small fixed icons are SVGs. Keep their widths out of photo srcsets.
    imageSizes: [16, 32, 48, 64, 96, 128],
    formats: ["image/avif", "image/webp"],
  },
};

export default async function config(phase: string) {
  if (phase === PHASE_DEVELOPMENT_SERVER || phase === PHASE_PRODUCTION_BUILD) {
    await Promise.all([buildMarks(), buildKoi()]);
  }
  return createNextIntlPlugin({
    requestConfig: "./i18n/request.ts",
    experimental: {
      messages: {
        path: "./messages",
        format: "json",
        locales: "infer",
        precompile: true,
      },
    },
  })(nextConfig);
}
