import Image from "next/image";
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
  const pixels = "object-fill [image-rendering:pixelated]";
  return (
    <div className="relative w-full" style={{ aspectRatio: ratio }}>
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
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100"
      />
    </div>
  );
}
