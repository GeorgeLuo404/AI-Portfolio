import { createKoi } from "./engine";

export type Step = {
  cols: number;
  rows: number;
  seconds: number;
  toFace?: boolean;
  still: boolean;
  fromPoster: boolean;
};

// The worker and the synchronous fallback advance exactly the same simulation.
export function createScene({ still, fromPoster }: Step) {
  const koi = createKoi({ still, fromPoster });
  return ({ rows, cols, seconds, toFace }: Step) => {
    const field = koi.resize(rows, cols);
    if (toFace !== undefined) koi.toggle(toFace);
    if (seconds > 0) koi.update(seconds);
    const frame = koi.frame();
    if (!frame) throw new Error("Missing koi field");
    return {
      ...frame,
      cols,
      rows,
      scale: field.s,
      front: koi.front,
      art: koi.art,
      photo: koi.photo,
      moving: koi.moving,
      settled: koi.settled,
    };
  };
}

export type Picture = ReturnType<ReturnType<typeof createScene>>;
