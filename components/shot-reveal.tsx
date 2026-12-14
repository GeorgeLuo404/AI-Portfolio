"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
export function ShotReveal({
  src,
  alt,
  ratio,
  sizes,
  light,
  dark,
}: {
  src: string;
  alt: string;
  ratio: number;
  sizes: string;
  light: string;
  dark: string;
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
  const pixels = "object-fill [image-rendering:pixelated]";
  return (
    <div ref={ref} className="relative w-full" style={{ aspectRatio: ratio }}>
      <Image
        src={light}
        alt=""
        aria-hidden="true"
        fill
        unoptimized
        className={`${pixels} dark:hidden`}
      />
      <Image
        src={dark}
        alt=""
        aria-hidden="true"
        fill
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
          fill
          sizes={sizes}
          className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100"
        />
      </picture>
    </div>
  );
}
