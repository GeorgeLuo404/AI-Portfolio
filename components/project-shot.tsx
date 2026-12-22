"use client";

import Image from "next/image";
import { previewLoader, previewQuality } from "@/lib/image-widths";
import { projectPreviews } from "./project-previews";

export function ProjectShot({
  src,
  originalWidth,
  alt,
  sizes,
  first,
}: {
  src: string;
  originalWidth: number;
  alt: string;
  sizes: string;
  first: boolean;
}) {
  return (
    <Image
      src={src}
      loader={previewLoader(originalWidth)}
      quality={previewQuality}
      alt={alt}
      width={1200}
      height={750}
      sizes={sizes}
      loading={first ? "eager" : "lazy"}
      fetchPriority="low"
      className="block w-full aspect-8/5 object-cover"
      onLoad={({ currentTarget }) => {
        if (currentTarget.naturalWidth)
          projectPreviews.set(src, currentTarget.currentSrc);
      }}
    />
  );
}
