"use client";
import { useEffect, useRef } from "react";

const { sin, cos, sqrt, abs } = Math;
const cols = 120;
const rows = 36;
const ink = " .:-=+*#%@";
function picture(time: number) {
  const field = Array.from({ length: rows }, () => Array(cols).fill(" "));
  function dot(x: number, y: number, value: string) {
    const col = Math.round(x);
    const row = Math.round(y * 0.6);
    if (field[row] && col >= 0 && col < cols) field[row][col] = value;
  }
  function shade(level: number) {
    return ink[Math.min(9, Math.max(0, Math.round(9 * level)))];
  }
  function jelly(
    cx: number,
    cy: number,
    scale: number,
    tilt: number,
    t: number,
  ) {
    const pulse = sin(t);
    const radius = 19 + 1.6 * pulse;
    const height = 16 - 1.6 * pulse;
    function paint(x: number, y: number, char: string) {
      dot(
        cx + scale * (cos(tilt) * x - sin(tilt) * y),
        cy + scale * (sin(tilt) * x + cos(tilt) * y - 2 * pulse),
        char,
      );
    }
    // Trailing threads and the thicker, frilled oral arms.
    for (let k = -6; k <= 6; k++) {
      const length = 33 - abs(k) * 2 + 4 * sin(13 * k);
      for (let y = 0; y < length; y += 0.45) {
        const phase = y * 0.33 - t + k * 2;
        const x =
          (k * radius) / 7 + y * 0.17 * sin(k * 3 + t - y / 9) + 2 * sin(phase);
        const fringe =
          abs(k) < 3 ? (1 - y / length) * (1.8 + sin(phase * 2)) : 0;
        for (let u = -fringe; u <= fringe; u += 0.55)
          paint(
            x + u,
            y,
            abs(k) < 3
              ? shade(0.55 + 0.4 * cos(phase + u))
              : cos(phase) > 0
                ? "/"
                : ":",
          );
      }
    }
    for (let x = -radius; x <= radius; x += 0.45) {
      const a = x / radius;
      const arch = sqrt(1 - a * a);
      const top = -height * arch;
      const edge = 2.7 * arch + 0.9 * cos(x * 1.2);
      for (let y = top; y < edge; y += 0.45) {
        const rib = cos(14 * Math.asin(a) + y * 0.11);
        const shine = Math.exp(
          -(((a + 0.4) * 4) ** 2 + ((y + height * 0.68) / 2.3) ** 2),
        );
        const level = 0.45 + 0.23 * rib + 0.22 * a + 0.13 * cos(y * 1.5);
        paint(
          x,
          y,
          y < top + 1.7 || y > edge - 1.6 ? "@" : shade(level - shine),
        );
      }
    }
  }
  for (let i = 0; i < 22; i++) {
    const y = (90 + ((i * 19) % 49) - ((time * 1.2) % 60)) % 60;
    dot(((i * 43 + 11) % 114) + 3, y, i % 5 === 0 ? "°" : ".");
  }
  jelly(76, 21, 1, 0.46, time);
  jelly(30, 30, 0.62, -0.34, time + 2);
  return field.map((row) => row.join("")).join("\n");
}

export function Jellyfish() {
  const ref = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const art = ref.current;
    if (!art) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number | undefined;
    function sync() {
      clearInterval(timer);
      if (visible && !document.hidden && !reduced.matches)
        timer = window.setInterval(() => {
          if (art) art.textContent = picture(performance.now() / 990);
        }, 100);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(art);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);
  return (
    <div className="case-art" aria-hidden="true">
      <div className="ascii-box w-full">
        <pre ref={ref} className="ascii">
          {picture(0)}
        </pre>
      </div>
    </div>
  );
}
