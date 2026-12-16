import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// Node's TypeScript loader doesn't resolve Next's @/ import alias.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "@/lib/ascii/tones") {
      return next(
        new URL("../lib/ascii/tones.ts", import.meta.url).href,
        context,
      );
    }
    return next(specifier, context);
  },
});
const { createKoi, koiGrid, POSTER_COLS, POSTER_ROWS, stillKoi } = await import(
  "../lib/koi/engine.ts"
);
hooks.deregister();

function checkFrame({ text, count }) {
  assert.equal(count, text.replace(/\s/g, "").length);
  assert(count > 0 && count < 2000, `Unexpected koi count: ${count}`);
}

test("the square HTML poster carries its own nonblank character count", () => {
  assert.equal(POSTER_COLS * 0.6, POSTER_ROWS);
  checkFrame(stillKoi(POSTER_ROWS, POSTER_COLS));
});

// CSS drawing areas measured with docked DevTools, a wide desktop,
// a tablet and a phone. Sample the whole orbit, including the waves.
for (const [width, height] of [
  [607, 516],
  [785, 482],
  [343, 257],
  [384, 307],
]) {
  test(`koi stay within budget at ${width} × ${height}`, () => {
    const { cols, rows } = koiGrid(width, height, true);
    const koi = createKoi({ still: false, intro: false });
    koi.resize(rows, cols);
    for (let i = 0; i < 26 * 4; i++) {
      checkFrame(koi.frame());
      koi.update(0.25);
    }
  });
}
