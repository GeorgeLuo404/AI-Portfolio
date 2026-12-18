import type { Art } from "./engine";
import { koiGrid } from "./grid";
import { painter } from "./paint";
import { createScene, type Picture, type Step } from "./scene";

const FPS = 24;
export type Caption = { art: Art; photo: boolean; count?: number };

export function createPlayer(canvas: HTMLCanvasElement) {
  const box = canvas.parentElement;
  const pre = box?.querySelector("pre");
  if (!box || !pre) throw new Error("Missing koi drawing area");
  const fromPoster = !!canvas.closest(".koi-figure");
  let caption: Caption | undefined;
  let listener: ((v: Caption) => void) | undefined;
  let fast = false;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let worker: Worker | undefined;
  let advance: ReturnType<typeof createScene> | undefined;
  let paint: ReturnType<typeof painter>;
  let step: Step = { cols: 0, rows: 0, seconds: 0, still, fromPoster };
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
      if (!previous) {
        canvas.dataset.painted = "";
        canvas.dispatchEvent(new Event("koi:paint"));
      }
    }
    moving = frame.moving;
    // Only changes to the label need to reach React.
    const sample =
      fromPoster &&
      frame.settled &&
      frame.art === "koi" &&
      (!previous?.settled ||
        previous.cols !== frame.cols ||
        previous.rows !== frame.rows);
    if (
      sample ||
      frame.art !== previous?.art ||
      frame.photo !== previous?.photo
    ) {
      caption = {
        art: frame.art,
        photo: frame.photo,
        count: sample ? frame.count : caption?.count,
      };
      listener?.(caption);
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
  function fallback() {
    worker?.terminate();
    worker = undefined;
    pending = false;
    advance = createScene(step);
    if (!disposed) draw(0, face || undefined);
  }
  if (
    !still &&
    typeof Worker !== "undefined" &&
    process.env.NODE_ENV === "production"
  ) {
    try {
      // Reuse the module already fetched by the page, including its simulation.
      worker = new Worker(import.meta.url, { type: "module" });
      worker.onmessage = ({ data }: MessageEvent<Picture>) => receive(data);
      worker.onerror = fallback;
    } catch {
      // Restricted browsers can still run the same simulation locally.
    }
  }
  if (!worker) fallback();

  const measure = () => {
    if (disposed) return;
    const width = box.clientWidth,
      height = box.clientHeight;
    if (!width || !height) return;
    const { cols, rows } = koiGrid(width, height, fromPoster);
    step = { ...step, cols, rows };
    paint = painter(canvas, pre, width, height, cols);
    if (previous?.rows === rows && previous.cols === cols) paint?.(previous);
    else draw();
  };

  let raf = 0;
  let last: number | null = null;
  // Ease the still pair into its orbit. Chat starts swimming immediately.
  let speed = fromPoster ? 0 : 1;
  let visible = true;
  function tick(now: number) {
    raf = 0;
    if (last === null) last = now;
    if (!pending && now - last >= 1000 / FPS) {
      const dt = Math.min(now - last, 100) / 1000;
      speed += ((fast ? 3 : 1) - speed) * (1 - Math.exp(-dt * 6));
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

  const controls = {
    ready() {
      return !!previous && !!paint && !still;
    },
    setThinking(value: boolean) {
      fast = value;
    },
    subscribe(onChange: (v: Caption) => void) {
      listener = onChange;
      if (caption) onChange(caption);
    },
    toggle(toFace: boolean) {
      if (face === toFace) return;
      face = toFace;
      speed = 1;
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
  if (document.fonts?.status === "loading") document.fonts.ready.then(measure);
  return {
    ...controls,
    dispose() {
      disposed = true;
      worker?.terminate();
      pause();
      resize.disconnect();
      onScreen.disconnect();
      themeAttr.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      scheme.removeEventListener("change", retheme);
      clearInterval(poll);
      listener = undefined;
      delete canvas.dataset.painted;
    },
  };
}
