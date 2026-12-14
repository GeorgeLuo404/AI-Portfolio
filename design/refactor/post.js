// A paper plane, drawn in the same character cells as the koi.
(() => {
  const art = document.querySelector(".post-art");
  if (!art) return;
  const width = 156;
  const height = 36;
  art.style.setProperty("--cols", width);
  const paper = Array.from({ length: height }, () => Array(width).fill(" "));
  const put = (x, y, c) => {
    if (x >= 0 && x < width && y >= 0 && y < height)
      paper[Math.floor(y)][Math.floor(x)] = c;
  };
  function print(selector) {
    art.querySelector(selector).textContent = paper
      .map((row) => row.join(""))
      .join("\n");
  }
  function fold(a, b, c, ramp) {
    const cross = ([x1, y1], [x2, y2], x, y) =>
      (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1);
    const area = cross(a, b, ...c);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const u = cross(a, b, x, y) / area;
        const v = cross(b, c, x, y) / area;
        const w = 1 - u - v;
        if (Math.min(u, v, w) < 0) continue;
        put(x, y, ramp[Math.round((u + v * 0.28) * (ramp.length - 1))]);
      }
    }
  }
  function star(x, y) {
    put(x, y, "#");
    for (const d of [-1, 1]) {
      put(x + d, y, "+");
      put(x + d * 2, y, ".");
      put(x, y + d, "+");
      put(x, y + 2 * d, ".");
    }
  }
  // The dashed path turns back through its own loop before the last fold.
  for (let i = 0; i <= 500; i++) {
    const t = i / 500;
    const a = 2 * Math.PI * t;
    const x = 6 + 89 * t + 25 * Math.sin(a);
    const y = 25 - 4 * t - (14 * (1 - Math.cos(a))) / 2;
    if (i % 24 < 13) put(x, y, "+");
  }
  star(69, 5);
  star(31, 29);
  star(140, 20);
  const tip = [137, 3];
  fold([71, 13], [93, 18], tip, "@@%##*+==-");
  fold([93, 18], [96, 29], tip, "*+=-:.");
  fold([96, 29], [100, 20], tip, "++*#%@");
  fold([100, 20], [119, 31], tip, "@@%#*+=");
  print(".flight");
})();
