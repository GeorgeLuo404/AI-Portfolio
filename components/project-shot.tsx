"use client";

import Image from "next/image";
import { useState } from "react";
import dark from "@/generated/marks/projects-dark.png";
import light from "@/generated/marks/projects-light.png";
import { cappedLoader } from "@/lib/image-widths";
import { projectPreviews } from "./project-previews";

export function ProjectShot({
  src,
  originalWidth,
  alt,
  position,
  sizes,
  first,
}: {
  src: string;
  originalWidth: number;
  alt: string;
  position: number;
  sizes: string;
  first: boolean;
}) {
  const [ready, setReady] = useState(false);
  const pixels =
    "absolute inset-0 size-full object-cover [image-rendering:pixelated]";
  const style = { objectPosition: `center ${position}%` };
  return (
    <div className="relative w-full aspect-8/5">
      <Image
        src={light}
        alt=""
        aria-hidden="true"
        style={style}
        unoptimized
        className={`${pixels} dark:hidden`}
      />
      <Image
        src={dark}
        alt=""
        aria-hidden="true"
        style={style}
        unoptimized
        className={`${pixels} hidden dark:block`}
      />
      {/* The browser can start before hydration. Keep the pixels visible
          until next/image finishes decoding the real screenshot. */}
      <Image
        src={src}
        loader={cappedLoader(originalWidth)}
        alt={alt}
        width={1200}
        height={750}
        sizes={sizes}
        loading={first ? "eager" : "lazy"}
        fetchPriority={first ? "low" : "auto"}
        onLoad={({ currentTarget }) => {
          if (!currentTarget.naturalWidth) return;
          projectPreviews.set(src, currentTarget.currentSrc);
          setReady(true);
        }}
        onError={() => setReady(false)}
        className={`absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 motion-reduce:transition-none ${ready ? "group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100" : ""}`}
      />
    </div>
  );
}
