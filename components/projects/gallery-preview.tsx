import Image from "next/image";
import { useTranslations } from "next-intl";
import type { SiteImage } from "@/lib/image-widths";

export type Slide = SiteImage & {
  alt: string;
  caption: string;
};

export function LoadingShot() {
  const t = useTranslations("header");
  return (
    <span className="place-self-center text-sm text-muted [grid-area:1/1]">
      {t("loading")}
    </span>
  );
}

export function Preview({ src, alt }: { src?: string; alt: string }) {
  if (!src) return null;
  return (
    <Image
      unoptimized
      src={src}
      alt={alt}
      width={1200}
      height={750}
      loading="eager"
    />
  );
}
