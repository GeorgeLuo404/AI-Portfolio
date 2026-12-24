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
  type SiteImage,
  screenshotSizes,
  secondarySizes,
} from "@/lib/image-widths";
import { projectPreviews } from "./project-previews";

type Slide = SiteImage & {
  alt: string;
  caption: string;
};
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
    <figure className="case-gallery" aria-label={t("gallery")}>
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
      <dialog
        className="case-lightbox"
        aria-label={t("gallery")}
        ref={dialog}
        onClose={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            move(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <div className="case-toolbar">
          {controls}
          <button
            type="button"
            aria-label={t("close")}
            onClick={() => dialog.current?.close()}
          >
            <PixelIcon name="close" size={14} />
          </button>
        </div>
        {open && (
          <Zoom
            key={selected.src}
            slide={selected}
            preview={
              previews[selected.src] ??
              home.get(selected.src) ??
              selected.thumbnail
            }
          />
        )}
      </dialog>
    </figure>
  );
}

function LoadingShot() {
  const t = useTranslations("header");
  return (
    <span className="place-self-center text-sm text-muted [grid-area:1/1]">
      {t("loading")}
    </span>
  );
}

function Preview({ src, alt }: { src?: string; alt: string }) {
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

// Removing an img alone can leave its request competing with the next route.
// Check after React commits so ref reassignment never cancels a mounted image.
function cancelOnRemoval(image: HTMLImageElement | null) {
  if (!image) return;
  return () => {
    queueMicrotask(() => {
      if (image.isConnected || image.complete) return;
      image.removeAttribute("srcset");
      image.removeAttribute("src");
    });
  };
}

// Keyed per slide so a late download cannot replace the current screenshot.
function Zoom({ slide, preview }: { slide: Slide; preview?: string }) {
  const t = useTranslations("work");
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  return (
    <div className="relative">
      <div className="case-zoom-image" aria-busy={status === "loading"}>
        {status === "loading" && !preview && <LoadingShot />}
        {status !== "ready" && <Preview src={preview} alt={slide.alt} />}
        {status !== "failed" && (
          <Image
            ref={cancelOnRemoval}
            src={slide.src}
            loader={cappedLoader(slide.originalWidth)}
            quality={galleryQuality}
            alt={slide.alt}
            width={1200}
            height={750}
            sizes="100vw"
            loading="eager"
            fetchPriority="low"
            className={status === "ready" ? "" : "invisible"}
            onLoad={() => setStatus("ready")}
            onError={() => setStatus("failed")}
          />
        )}
      </div>
      {status === "failed" && (
        <button
          type="button"
          className="btn btn-signal absolute bottom-3 left-1/2 -translate-x-1/2"
          onClick={(event) => {
            // Keep arrow keys inside the dialog as the retry button unmounts.
            event.currentTarget
              .closest("dialog")
              ?.focus({ preventScroll: true });
            setStatus("loading");
          }}
        >
          {t("retryZoom")}
        </button>
      )}
    </div>
  );
}
