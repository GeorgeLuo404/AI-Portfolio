import { createPlayer } from "./player";
import { createScene, type Step } from "./scene";

const players = new WeakMap<
  HTMLCanvasElement,
  ReturnType<typeof createPlayer>
>();

// The parser and React can reach this canvas in either order.
export function mount(canvas: HTMLCanvasElement) {
  let player = players.get(canvas);
  if (!player) {
    player = createPlayer(canvas);
    players.set(canvas, player);
  }
  return player;
}

export function unmount(canvas: HTMLCanvasElement) {
  players.get(canvas)?.dispose();
  players.delete(canvas);
}

function start() {
  const canvas = document.querySelector<HTMLCanvasElement>(
    ".koi-figure canvas, .pond canvas",
  );
  if (canvas) mount(canvas);
}

if (typeof document === "undefined") {
  let advance: ReturnType<typeof createScene> | undefined;
  self.onmessage = ({ data }: MessageEvent<Step>) => {
    advance ??= createScene(data);
    self.postMessage(advance(data));
  };
} else if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start, { once: true });
} else {
  start();
}
