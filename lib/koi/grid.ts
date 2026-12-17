import { CELL_ASPECT as CELL_W } from "@/lib/ascii/tones";

export const COLS = 180;

// The ring follows the shorter side. Limit its resolution on that axis
// so a narrower window doesn't pack a much denser fish into the same space.
export const POSTER_COLS = 100;
export const POSTER_ROWS = POSTER_COLS * CELL_W;

export function koiGrid(width: number, height: number, hero: boolean) {
  const limit = Math.round((POSTER_COLS * width) / Math.min(width, height));
  const target = hero ? Math.max(96, Math.round(width / 3)) : COLS;
  const cols = Math.min(COLS, limit, target);
  const rows = Math.max(12, Math.floor((height * cols * CELL_W) / width));
  return { cols, rows };
}
