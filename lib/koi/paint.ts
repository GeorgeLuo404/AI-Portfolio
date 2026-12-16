import { CELL_ASPECT } from "@/lib/ascii/tones";
import type { Picture } from "./scene";

// Use the original monospace grid. A row is a single canvas text run so
// changing characters never invalidates page layout.
export function painter(
  canvas: HTMLCanvasElement,
  sample: HTMLElement,
  width: number,
  height: number,
  cols: number,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  // Read the theme and font before changing the canvas dimensions.
  const style = getComputedStyle(sample);
  const bg = style.getPropertyValue("--bg").trim();
  const ink = style.color;
  const family = style.fontFamily;
  const dpr = devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const cw = width / cols;
  const font = cw / CELL_ASPECT;
  ctx.font = `800 ${font}px ${family}`;
  ctx.textBaseline = "middle";
  const advance = ctx.measureText("0").width;
  const stretch = cw / advance;
  const chat = sample.closest(".pond");
  return (frame: Picture) => {
    const { rows, scale, mask, front } = frame;
    const top = (height - rows * font) / 2;
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = bg;
    if (front >= 0) {
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.arc(
        width / 2,
        height / 2,
        Math.max(0, (front - 0.16) * scale * font),
        0,
        2 * Math.PI,
        true,
      );
      ctx.fill();
    }
    // Keep the original dotted water visible between the fish.
    for (let j = 0; j < rows; j++) {
      let i = 0;
      while (i < cols) {
        if (!mask[j * cols + i]) {
          i++;
          continue;
        }
        const start = i++;
        while (i < cols && mask[j * cols + i]) i++;
        ctx.fillRect(
          start * cw,
          top + j * font,
          (i - start) * cw + 0.5,
          font + 0.5,
        );
      }
    }
    // The chat ink follows a CSS transition while the twin is thinking.
    ctx.fillStyle = chat ? style.color : ink;
    ctx.scale(stretch, 1);
    const lines = frame.text.split("\n");
    for (let j = 0; j < rows; j++) {
      const line = lines[j];
      if (!line) continue;
      // Skip shaping the blank water before the first character.
      const run = line.trimStart();
      ctx.fillText(
        run,
        (line.length - run.length) * advance,
        top + (j + 0.5) * font,
      );
    }
  };
}
