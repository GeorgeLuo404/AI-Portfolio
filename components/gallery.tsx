"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { cappedLoader, screenshotSizes } from "@/lib/image-widths";
import { PixelIcon } from "./pixel-icon";

type Slide = {
  src: string;
  originalWidth: number;
  alt: string;
  caption: string;
};
export function Gallery({ slides }: { slides: Slide[] }) {
  const t = useTranslations("work");
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [previews, setPreviews] = useState<Record<string, string>>({});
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
          <button
            type="button"
            className="case-slide"
            key={s.src}
            aria-label={t("showShot", { title: s.caption })}
            aria-haspopup="dialog"
            onClick={() => {
              setIndex(i);
              setOpen(true);
              dialog.current?.showModal();
            }}
          >
            <Image
              src={s.src}
              loader={cappedLoader(s.originalWidth)}
              alt={s.alt}
              width={1200}
              height={750}
              loading={i === 0 ? "eager" : "lazy"}
              sizes={screenshotSizes}
              onLoad={({ currentTarget }) => {
                // Reuse the exact candidate the browser has already decoded.
                const url = currentTarget.currentSrc;
                setPreviews((prev) => ({ ...prev, [s.src]: url }));
              }}
            />
          </button>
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
            preview={previews[selected.src]}
          />
        )}
      </dialog>
    </figure>
  );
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
        {preview && status !== "ready" && (
          <Image
            unoptimized
            src={preview}
            alt={slide.alt}
            width={1200}
            height={750}
            loading="eager"
          />
        )}
        {status !== "failed" && (
          <Image
            src={slide.src}
            loader={cappedLoader(slide.originalWidth)}
            alt={slide.alt}
            width={1200}
            height={750}
            sizes="100vw"
            loading="eager"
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
