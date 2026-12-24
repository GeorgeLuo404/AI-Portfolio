import Image from "next/image";
import { useTranslations } from "next-intl";
import { type ReactNode, type RefObject, useState } from "react";
import { PixelIcon } from "@/components/ui/pixel-icon";
import { cappedLoader, galleryQuality } from "@/lib/image-widths";
import { LoadingShot, Preview, type Slide } from "./gallery-preview";

export function GalleryLightbox({
  dialogRef,
  slide,
  preview,
  controls,
  move,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  slide: Slide | null;
  preview?: string;
  controls: ReactNode;
  move: (step: number) => void;
  onClose: () => void;
}) {
  const t = useTranslations("work");
  return (
    <dialog
      className="case-lightbox"
      aria-label={t("gallery")}
      ref={dialogRef}
      onClose={onClose}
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
          onClick={() => dialogRef.current?.close()}
        >
          <PixelIcon name="close" size={14} />
        </button>
      </div>
      {slide && <Zoom key={slide.src} slide={slide} preview={preview} />}
    </dialog>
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
