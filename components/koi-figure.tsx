"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { type SyntheticEvent, useEffect, useRef, useState } from "react";
import type { Art } from "@/lib/koi/engine";
import { koiGrid, POSTER_ROWS } from "@/lib/koi/grid";
import { painter } from "@/lib/koi/paint";
import type { createScene, Picture, Step } from "@/lib/koi/scene";
import { PixelIcon } from "./pixel-icon";

const FPS = 24;

type Controls = { toggle: (toFace: boolean) => void };

// Both views draw the same koi and ripples. Only the hero loads a photo.
// Pause off screen and in a hidden tab, and hold still with reduced motion.
export function KoiFigure({
  photo,
  poster,
  thinking = false,
  intro = true,
  className = "",
}: {
  poster?: { text: string; count: number };
  thinking?: boolean;
  photo?: { src: string; alt: string };
  /** Settle the characters out of noise on load. */
  intro?: boolean;
  className?: string;
}) {
  const t = useTranslations("koi");
  const fast = useRef(thinking);
  useEffect(() => {
    fast.current = thinking;
  }, [thinking]);
  const boxRef = useRef<HTMLDivElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const controlsRef = useRef<Controls | null>(null);
  // Keep the fish visible until the requested photo is ready.
  const pendingRef = useRef(false);

  // What the button will switch to, and what the caption names.
  const [state, setState] = useState<Art>("koi");
  const [art, setArt] = useState<Art>("koi");
  const [photoShown, setPhotoShown] = useState(false);
  const [count, setCount] = useState(poster?.count);
  const [tried, setTried] = useState(false);
  const [wantPhoto, setWantPhoto] = useState(false);
  useEffect(() => {
    const box = boxRef.current;
    const pre = preRef.current;
    const canvas = canvasRef.current;
    if (!box || !pre || !canvas) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let worker: Worker | undefined;
    let advance: ReturnType<typeof createScene> | undefined;
    let paint: ReturnType<typeof painter>;
    let step: Step = { cols: 0, rows: 0, seconds: 0, still, intro };
    let pending = false;
    let moving = !still;
    let disposed = false;
    let face = false;
    let previous: Picture | undefined;

    function receive(frame: Picture) {
      pending = false;
      if (disposed || frame.cols !== step.cols || frame.rows !== step.rows)
        return;
      if (paint) {
        paint(frame);
        if (!previous && pre) pre.style.visibility = "hidden";
      }
      moving = frame.moving;
      if (frame.art !== previous?.art) setArt(frame.art);
      if (frame.photo !== previous?.photo) setPhotoShown(frame.photo);
      // Sample the first swimming frame on each grid. Keep the caption
      // stable during a lap and refresh it on resize or return from the photo.
      if (
        photo &&
        paint &&
        frame.settled &&
        frame.art === "koi" &&
        (!previous?.settled ||
          previous.art !== "koi" ||
          previous.cols !== frame.cols ||
          previous.rows !== frame.rows)
      ) {
        setCount(frame.count);
      }
      previous = frame;
      play();
    }
    function draw(seconds = 0, toFace?: boolean) {
      if (!step.cols || disposed) return;
      step = { ...step, seconds, toFace };
      if (worker) {
        pending = true;
        worker.postMessage(step);
      } else if (advance) {
        receive(advance(step));
      }
    }
    // Production workers already contain the simulation. Load a main-thread
    // copy only for still frames, development or a missing/failed worker.
    async function fallback() {
      pending = true;
      const scene = await import("@/lib/koi/scene").catch(() => null);
      if (disposed) return;
      pending = false;
      if (!scene) {
        // Keep the original poster if the fallback chunk is unreachable.
        moving = false;
        if (pre) pre.style.visibility = "";
        return;
      }
      advance = scene.createScene(step);
      draw(0, face || undefined);
    }
    if (
      !still &&
      typeof Worker !== "undefined" &&
      process.env.NODE_ENV === "production"
    ) {
      try {
        worker = new Worker(new URL("../lib/koi/worker.ts", import.meta.url), {
          type: "module",
        });
        worker.onmessage = ({ data }: MessageEvent<Picture>) => receive(data);
        worker.onerror = () => {
          worker?.terminate();
          worker = undefined;
          void fallback();
        };
      } catch {
        // Restricted browsers use the same scene on the main thread.
        worker = undefined;
      }
    }
    if (!worker) void fallback();

    function measure() {
      if (disposed || !box || !canvas || !pre) return;
      const width = box.clientWidth,
        height = box.clientHeight;
      if (!width || !height) return;
      const { cols, rows } = koiGrid(width, height, Boolean(photo));
      step = { ...step, cols, rows };
      paint = painter(canvas, pre, width, height, cols);
      if (previous?.rows === rows && previous.cols === cols) paint?.(previous);
      else draw();
    }

    let raf = 0;
    let last: number | null = null;
    let speed = 1;
    let visible = true;
    function tick(now: number) {
      raf = 0;
      if (last === null) last = now;
      if (!pending && now - last >= 1000 / FPS) {
        const dt = Math.min(now - last, 100) / 1000;
        speed += ((fast.current ? 3 : 1) - speed) * (1 - Math.exp(-dt * 6));
        last = now;
        draw(dt * speed);
      }
      play();
    }
    function play() {
      if (disposed || raf || pending || !visible || document.hidden || !moving)
        return;
      raf = requestAnimationFrame(tick);
    }
    function pause() {
      cancelAnimationFrame(raf);
      raf = 0;
      last = null;
    }

    controlsRef.current = {
      toggle(toFace) {
        face = toFace;
        draw(0, toFace);
      },
    };

    // ResizeObserver also fires on mount. Skip duplicate setup before the
    // worker has returned its first frame.
    const resize = new ResizeObserver(() => {
      if (
        canvas.width !== Math.round(box.clientWidth * devicePixelRatio) ||
        canvas.height !== Math.round(box.clientHeight * devicePixelRatio)
      )
        measure();
    });
    resize.observe(box);
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else pause();
    });
    onScreen.observe(box);
    const onVisibility = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVisibility);
    // Some embedded browsers show a page without a visibilitychange event,
    // so check once a second whether the koi should be moving.
    const poll = window.setInterval(play, 1000);
    // The portrait's tones and the mask's color follow the theme.
    const retheme = () => measure();
    const themeAttr = new MutationObserver(retheme);
    themeAttr.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", retheme);

    // In development, `KOI.step(seconds)` in the console moves the koi on by
    // hand, for checking frames where the browser runs no animation frames.
    if (process.env.NODE_ENV === "development") {
      Object.assign(window, {
        KOI: {
          step(seconds: number, fps = FPS) {
            for (let t = 0; t < seconds; t += 1 / fps) draw(1 / fps);
            return {
              art: previous?.art,
              photo: previous?.photo,
              settled: previous?.settled,
            };
          },
        },
      });
    }

    measure();
    play();
    // Measure again once the art's font has loaded.
    if (document.fonts?.status === "loading")
      document.fonts.ready.then(measure);
    return () => {
      disposed = true;
      worker?.terminate();
      pause();
      resize.disconnect();
      onScreen.disconnect();
      themeAttr.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      scheme.removeEventListener("change", retheme);
      clearInterval(poll);
      controlsRef.current = null;
    };
  }, [intro, photo]);

  function swap(toFace: boolean) {
    controlsRef.current?.toggle(toFace);
  }

  function onPhotoLoad(event: SyntheticEvent<HTMLImageElement>) {
    imgRef.current = event.currentTarget;
    if (pendingRef.current) {
      pendingRef.current = false;
      swap(true);
    }
  }

  function onPhotoError() {
    // Without the photo, the koi stay.
    pendingRef.current = false;
    imgRef.current = null;
    setWantPhoto(false);
    setState("koi");
  }

  function onClick() {
    setTried(true);
    setWantPhoto(true);
    const toFace = state !== "face";
    setState(toFace ? "face" : "koi");
    if (toFace && !imgRef.current) {
      pendingRef.current = true;
      return;
    }
    if (pendingRef.current) {
      pendingRef.current = false;
      return;
    }
    swap(toFace);
  }

  const reach = () => setWantPhoto(true);

  return (
    <figure
      data-state={state}
      data-tried={tried ? "" : undefined}
      aria-hidden={!photo || undefined}
      className={`${photo ? "koi-figure dot-grid relative flex flex-col justify-end px-3 pt-4 sm:px-5 sm:pt-0 lg:px-7" : "pond"} ${className}`}
    >
      <div
        ref={boxRef}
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
          <canvas ref={canvasRef} className="absolute inset-0 size-full" />
          <pre
            ref={preRef}
            className="ascii koi-poster font-extrabold"
            style={{ fontSize: `calc(min(100cqw, 100cqh) / ${POSTER_ROWS})` }}
          >
            {poster?.text}
          </pre>
        </div>
        {photo && wantPhoto && (
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            loading="eager"
            sizes="(min-width: 1024px) 50vw, calc(100vw - 72px)"
            onLoad={onPhotoLoad}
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
            onPointerEnter={reach}
            onPointerDown={reach}
            onFocus={reach}
            className="koi-toggle relative inline-flex h-10 sm:h-9 items-center gap-2 bg-signal px-2 text-[12px] font-semibold tracking-[0.05em] whitespace-nowrap text-white uppercase hover:brightness-[0.82]  [&:lang(zh)]:tracking-[0.04em]"
          >
            {state === "koi" ? (
              <>
                <PixelIcon name="face" size={16} />
                {t("show")}
              </>
            ) : (
              <>
                <PixelIcon name="fish" size={14} />
                {t("hide")}
              </>
            )}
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
