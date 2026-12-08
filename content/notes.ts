import type { Localized } from "./types";

// Facts that only the AI twin reads. The page doesn't show them, but the
// twin repeats them to anyone, so they're public like everything else here.
export const notes: readonly Localized[] = [
  {
    en: "Starose AI is my own small company. Its AI support work ran from February to August 2026, and it's paused now.",
    zh: "星罗雾散科技（Starose AI）是我的自营公司，工商全称为深圳星罗雾散科技有限公司，AI 解决方案业务在 2026 年 2–8 月开展，目前暂停。",
  },
  {
    en: "My early web work, at Meizu and Seasun Games, was in Zhuhai.",
    zh: "早期在魅族、西山居做 Web 开发，工作地点都在珠海。",
  },
];
