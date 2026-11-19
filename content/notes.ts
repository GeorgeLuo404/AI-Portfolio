import type { Localized } from "./types";

// Facts that only the AI twin reads. The page doesn't show them, but the
// twin repeats them to anyone, so they're public like everything else here.
export const notes: readonly Localized[] = [
  {
    en: "Starose AI is my own small company. Its AI support work ran from February to August 2026, and it's paused now.",
    zh: "Starose AI 是我自己的小公司。AI 技术支持业务从 2026 年 2 月做到 8 月，目前已暂停。",
  },
  {
    en: "My early web work, at Meizu and Seasun Games, was in Zhuhai.",
    zh: "我早期在魅族和 Seasun Games 做 Web 开发时都在珠海。",
  },
];
