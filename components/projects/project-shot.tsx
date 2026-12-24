"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCanPrefetch } from "@/components/layout/prefetch";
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
  const image = useRef<HTMLImageElement>(null);
  const allowed = useCanPrefetch();
  const [nearby, setNearby] = useState(false);
  // Give the screenshot a head start as its article approaches. Until
  // hydration, or with Data Saver, the browser handles lazy loading.
  useEffect(() => {
    const article = image.current?.closest("article");
    if (!allowed || seen || !article || image.current?.naturalWidth) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setNearby(true);
      },
      { rootMargin: "1800px 0px" },
    );
    observer.observe(article);
    return () => observer.disconnect();
  }, [allowed, seen]);
  return (
    <Image
      ref={image}
      src={src}
      loader={previewLoader(originalWidth)}
      quality={previewQuality}
      alt={alt}
      width={1200}
      height={750}
      sizes={sizes}
      loading={seen || nearby ? "eager" : "lazy"}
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
