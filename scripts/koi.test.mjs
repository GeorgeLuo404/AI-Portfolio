import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// Node's TypeScript loader needs file extensions and the @/ alias resolved.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "./grid") return next("./grid.ts", context);
    if (specifier === "@/lib/ascii/tones") {
      return next(
        new URL("../lib/ascii/tones.ts", import.meta.url).href,
        context,
      );
    }
    return next(specifier, context);
  },
});
const { createKoi, stillKoi } = await import("../lib/koi/engine.ts");
const { koiGrid, POSTER_COLS, POSTER_ROWS } = await import(
  "../lib/koi/grid.ts"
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

test("the hero starts in the poster pose and only swims with motion enabled", () => {
  const poster = stillKoi(POSTER_ROWS, POSTER_COLS);
  for (const still of [false, true]) {
    const koi = createKoi({ still, fromPoster: true });
    koi.resize(POSTER_ROWS, POSTER_COLS);
    assert.equal(koi.frame().text, poster.text);
    assert.equal(koi.moving, !still);
    if (koi.moving) {
      koi.update(1 / 24);
      assert.notEqual(koi.frame().text, poster.text);
    }
  }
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
    const koi = createKoi({ still: false, fromPoster: true });
    koi.resize(rows, cols);
    for (let i = 0; i < 26 * 4; i++) {
      checkFrame(koi.frame());
      koi.update(0.25);
    }
  });
}

test("background strips cover exactly the fish and noise during transitions", () => {
  const koi = createKoi({ still: false, fromPoster: true });
  const { cols, rows } = koiGrid(343, 257, true);
  const { bg, cov } = koi.resize(rows, cols);
  for (let frame = 0; frame < 80; frame++) {
    if (frame === 15) koi.toggle(true);
    if (frame === 45) koi.toggle(false);
    koi.update(0.1);
    const { mask } = koi.frame();
    const painted = new Uint8Array(cols * rows);
    for (let i = 0; i < mask.length; i += 3) {
      const [row, start, length] = mask.slice(i, i + 3);
      assert(row >= 0 && row < rows);
      assert(start >= 0 && length > 0 && start + length <= cols);
      const offset = row * cols + start;
      painted.fill(1, offset, offset + length);
    }
    const expected = Uint8Array.from(cov, (coverage, i) =>
      Number(coverage > 0.05 || bg[i] < 0),
    );
    assert.deepEqual(painted, expected);
  }
});
