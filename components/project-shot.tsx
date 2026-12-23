"use client";

import Image from "next/image";
import { useState } from "react";
import { previewLoader, previewQuality } from "@/lib/image-widths";
import { projectPreviews } from "./project-previews";

export function ProjectShot({
  src,
  originalWidth,
  alt,
  sizes,
}: {
  src: string;
  originalWidth: number;
  alt: string;
  sizes: string;
}) {
  // On return the browser may defer even a cached lazy image until after
  // scroll restoration. Keep srcset responsive if the viewport changed.
  const [seen] = useState(() => projectPreviews.has(src));
  return (
    <Image
      src={src}
      loader={previewLoader(originalWidth)}
      quality={previewQuality}
      alt={alt}
      width={1200}
      height={750}
      sizes={sizes}
      loading={seen ? "eager" : "lazy"}
      decoding={seen ? "sync" : "async"}
      fetchPriority="low"
      className="block w-full aspect-8/5 object-cover"
      onLoad={({ currentTarget }) => {
        if (currentTarget.naturalWidth)
          projectPreviews.set(src, currentTarget.currentSrc);
      }}
    />
  );
}
