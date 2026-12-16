"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import dark from "@/generated/marks/projects-dark.png";
import light from "@/generated/marks/projects-light.png";

export function ProjectShot({
  src,
  alt,
  position,
  sizes,
}: {
  src: string;
  alt: string;
  position: number;
  sizes: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [requested, setRequested] = useState(false);
  useEffect(() => {
    const link = ref.current?.closest("a");
    if (!link || requested) return;
    const reveal = () => setRequested(true);
    if (link.matches(":hover, :focus")) reveal();
    link.addEventListener("pointerenter", reveal);
    link.addEventListener("focus", reveal);
    return () => {
      link.removeEventListener("pointerenter", reveal);
      link.removeEventListener("focus", reveal);
    };
  }, [requested]);
  const pixels =
    "absolute inset-0 size-full object-cover [image-rendering:pixelated]";
  const style = { objectPosition: `center ${position}%` };
  return (
    <div ref={ref} className="relative w-full aspect-8/5">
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
      {/* Let touch browsers discover real screenshots in the HTML. A mouse
          or keyboard reveals the full image only on the intended project. */}
      <picture>
        {!requested && (
          <source
            media="(pointer: fine)"
            srcSet="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
          />
        )}
        <Image
          src={src}
          alt={alt}
          width={1200}
          height={750}
          sizes={sizes}
          className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100"
        />
      </picture>
    </div>
  );
}
