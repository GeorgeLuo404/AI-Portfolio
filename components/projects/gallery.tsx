"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useCanPrefetch } from "@/components/layout/prefetch";
import { PixelIcon } from "@/components/ui/pixel-icon";
import {
  cappedLoader,
  galleryQuality,
  previewLoader,
  previewQuality,
  screenshotSizes,
  secondarySizes,
} from "@/lib/image-widths";
import { GalleryLightbox } from "./gallery-lightbox";
import { LoadingShot, Preview, type Slide } from "./gallery-preview";
import { projectPreviews } from "./project-previews";

export function Gallery({ slides }: { slides: Slide[] }) {
  const t = useTranslations("work");
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [home] = useState(() => new Map(projectPreviews));
  const prepareNext = useCanPrefetch();
  // Missing means pending. On failure, keep the homepage preview or alt text.
  const [previews, setPreviews] = useState<Record<string, string | null>>({});
  const rail = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = slides[index];
  function move(step: number) {
    const next = (index + step + slides.length) % slides.length;
    const el = rail.current;
    if (el) el.scrollLeft = el.clientWidth * next;
    setIndex(next);
  }
  const controls = (
    <>
      <span className="case-caption" aria-live="polite">
        <b>
          {index + 1} / {slides.length}
        </b>
        {selected.caption}
      </span>
      {slides.length > 1 &&
        [-1, 1].map((step) => (
          <button
            key={step}
            type="button"
            aria-label={t(step === 1 ? "nextShot" : "prevShot")}
            data-step={step}
            onClick={() => move(step)}
          >
            <PixelIcon name="send" size={14} />
          </button>
        ))}
    </>
  );
  return (
    <figure id="gallery" className="case-gallery" aria-label={t("gallery")}>
      <div
        ref={rail}
        className="case-rail"
        onScroll={({ currentTarget: e }) =>
          setIndex(
            Math.max(
              0,
              Math.min(
                slides.length - 1,
                Math.round(e.scrollLeft / e.clientWidth),
              ),
            ),
          )
        }
      >
        {slides.map((s, i) => (
          <a
            href={s.src}
            className="case-slide"
            key={s.src}
            aria-label={t("showShot", { title: s.caption })}
            aria-haspopup="dialog"
            onKeyDown={(event) => {
              if (event.key === " ") {
                event.preventDefault();
                event.currentTarget.click();
              }
            }}
            onClick={(event) => {
              // Before hydration, the link opens the source screenshot.
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              setIndex(i);
              setOpen(true);
              dialog.current?.showModal();
            }}
          >
            {home.has(s.src) ? (
              <Preview src={home.get(s.src)} alt={s.alt} />
            ) : (
              <>
                {!s.thumbnail && previews[s.src] === undefined && (
                  <LoadingShot />
                )}
                <Image
                  src={s.src}
                  placeholder={s.thumbnail}
                  loader={
                    i === 0
                      ? previewLoader(s.originalWidth)
                      : cappedLoader(s.originalWidth)
                  }
                  quality={i === 0 ? previewQuality : galleryQuality}
                  alt={s.alt}
                  width={1200}
                  height={750}
                  loading={
                    i === 0 || (i === 1 && prepareNext) ? "eager" : "lazy"
                  }
                  fetchPriority={i === 0 ? "auto" : "low"}
                  sizes={i === 0 ? screenshotSizes : secondarySizes}
                  onError={() =>
                    setPreviews((prev) => ({ ...prev, [s.src]: null }))
                  }
                  onLoad={({ currentTarget }) => {
                    // Reuse the exact candidate the browser has already decoded.
                    const url = currentTarget.currentSrc;
                    if (i === 0) projectPreviews.set(s.src, url);
                    setPreviews((prev) => ({ ...prev, [s.src]: url }));
                  }}
                />
              </>
            )}
          </a>
        ))}
      </div>
      <figcaption>{controls}</figcaption>
      <GalleryLightbox
        dialogRef={dialog}
        slide={open ? selected : null}
        preview={
          previews[selected.src] ?? home.get(selected.src) ?? selected.thumbnail
        }
        controls={controls}
        move={move}
        onClose={() => setOpen(false)}
      />
    </figure>
  );
}
