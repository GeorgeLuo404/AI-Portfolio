// Turning tones into characters, shared by the build-time art and the
// animated koi in the browser. A tone is how much ink a character cell
// holds, from 0 (blank) to 1 (solid).

/** Light to dark. */
export const RAMP = " .:-=+*#%@";

/** JetBrains Mono advances 0.6em, and the art sets line-height to 1. */
export const CELL_ASPECT = 0.6;

export const clamp = (x: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, x));

export function smooth(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

export const toChar = (tone: number) =>
  tone < 0.06 ? " " : RAMP[clamp(Math.round(tone * 9 + 0.2), 1, 9)];
