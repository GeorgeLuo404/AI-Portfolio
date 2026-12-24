"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { PixelIcon } from "@/components/ui/pixel-icon";
import { src } from "@/generated/marks/koi.json";
import { cappedLoader } from "@/lib/image-widths";
import type { Art } from "@/lib/koi/engine";
import { POSTER_ROWS } from "@/lib/koi/grid";
import type { Caption, createPlayer } from "@/lib/koi/player";

// Both views draw the same koi and ripples. Only the hero loads a photo.
// Pause off screen and in a hidden tab, and hold still with reduced motion.
export function KoiFigure({
  photo,
  poster,
  thinking = false,
  className = "",
}: {
  poster?: { text: string; count: number };
  thinking?: boolean;
  photo?: { src: string; alt: string; originalWidth: number };
  className?: string;
}) {
  const t = useTranslations("koi");
  const header = useTranslations("header");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const player = useRef<ReturnType<typeof createPlayer> | null>(null);
  const fast = useRef(thinking);
  useEffect(() => {
    fast.current = thinking;
    player.current?.setThinking(thinking);
  }, [thinking]);
  const [caption, setCaption] = useState<Caption>({
    art: "koi",
    photo: false,
    count: poster?.count,
  });
  const [direct, setDirect] = useState(false);
  const { count } = caption;
  const art = direct ? "face" : caption.art;
  const photoShown = direct || caption.photo;

  // What the button will switch to, and what the caption names.
  const [state, setState] = useState<Art>("koi");
  const [tried, setTried] = useState(false);
  const [photoStatus, setPhotoStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const waiting = state === "face" && photoStatus === "loading";
  const showFace = state === "face" && photoStatus === "ready";
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let release: (() => void) | undefined;
    // Reuse the early module and the running canvas without restarting the swim.
    async function connect(canvas: HTMLCanvasElement) {
      try {
        const { mount, unmount }: typeof import("@/lib/koi/browser") =
          await import(/* webpackIgnore: true */ src);
        if (disposed) return;
        const current = mount(canvas);
        release = () => unmount(canvas);
        player.current = current;
        current.setThinking(fast.current);
        current.subscribe(setCaption);
      } catch {
        // An unreachable module leaves the poster and the direct photo toggle.
      }
    }
    void connect(canvas);
    return () => {
      disposed = true;
      release?.();
      player.current = null;
    };
  }, []);

  // A second press while downloading cancels the reveal. Let the download
  // finish in the background so the next press can switch immediately.
  useEffect(() => {
    // A decoded portrait must never wait on a slow worker. Keep the direct
    // reveal until the next press, even if the first frame arrives meanwhile.
    const current = player.current;
    setDirect(showFace && !current?.ready());
    if (current?.ready()) current.toggle(showFace);
  }, [showFace]);

  function onPhotoError() {
    setPhotoStatus("error");
    setState("koi");
  }

  function onClick() {
    setTried(true);
    if (photoStatus === "error") setPhotoStatus("loading");
    setState(state === "koi" ? "face" : "koi");
  }

  return (
    <figure
      data-state={state}
      data-tried={tried ? "" : undefined}
      aria-hidden={!photo || undefined}
      className={`${photo ? "koi-figure dot-grid relative flex flex-col justify-end px-3 pt-4 sm:px-5 sm:pt-0 lg:px-7" : "pond"} ${className}`}
    >
      <script type="module" async src={src} fetchPriority="high" />
      <div
        className={
          photo
            ? "ascii-box relative aspect-5/4 sm:aspect-4/3 lg:aspect-auto lg:min-h-[360px] lg:flex-1"
            : "ascii-box relative size-full"
        }
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden [container-type:size]"
        >
          <canvas
            suppressHydrationWarning
            ref={canvasRef}
            className="absolute inset-0 size-full"
          />
          <pre
            className="ascii koi-poster font-extrabold"
            style={{ fontSize: `calc(min(100cqw, 100cqh) / ${POSTER_ROWS})` }}
          >
            {poster?.text}
          </pre>
        </div>
        {photo && photoStatus !== "error" && (
          <Image
            src={photo.src}
            loader={cappedLoader(photo.originalWidth)}
            alt={photo.alt}
            fill
            loading="eager"
            sizes="(min-width: 1024px) 50vw, calc(100vw - 72px)"
            onLoad={(event) => {
              if (event.currentTarget.naturalWidth) setPhotoStatus("ready");
            }}
            onError={onPhotoError}
            data-shown={photoShown ? "" : undefined}
            className="koi-photo object-cover object-[60%_20%] motion-reduce:transition-none"
          />
        )}
      </div>
      {photo && (
        <figcaption className="z-1 flex items-center justify-between gap-1.5 py-2.5 text-[12px] whitespace-nowrap text-muted sm:order-first">
          <button
            type="button"
            onClick={onClick}
            aria-busy={waiting}
            className="koi-toggle relative inline-flex h-10 sm:h-9 items-center gap-2 bg-signal px-2 text-[12px] font-semibold tracking-[0.05em] whitespace-nowrap text-white uppercase hover:brightness-[0.82]  [&:lang(zh)]:tracking-[0.04em]"
          >
            <PixelIcon name={showFace ? "fish" : "face"} size={16} />
            {waiting
              ? header("loading")
              : showFace
                ? t("hide")
                : tried && photoStatus === "error"
                  ? t("retry")
                  : t("show")}
          </button>
          <span className="koi-caption flex gap-x-2 bg-bg pl-1">
            <b className="font-semibold text-fg">
              {art === "koi" ? t("koiFigure") : t("faceFigure")}
            </b>
            {art === "face" ? (
              t("faceCaption")
            ) : (
              <>
                <span>{t("koiCaption")}</span>
                {count !== undefined && (
                  <span className="koi-count">{t("count", { count })}</span>
                )}
              </>
            )}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
