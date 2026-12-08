import type { SkillArea } from "./types";

// One area per line of the skills stack, whose giant words are English
// graphics in the section itself, solved against the grid (docs/DESIGN.md).
// Each tool here is backed by a role or a project.
export const skills: readonly SkillArea[] = [
  {
    id: "ai",
    name: { en: "AI apps", zh: "AI 应用开发" },
    summary: {
      en: "Streaming chat grounded in my own content, test sets for it, and an editor panel for local models",
      zh: "LLM 流式对话（公开资料注入 Prompt、评测集、限流）与 VS Code 本地模型侧栏。",
    },
    tools: ["AI SDK", "DeepSeek", "OpenAI API", "LangChain", "PyTorch"],
  },
  {
    id: "web",
    name: { en: "Full-stack web", zh: "全栈开发" },
    summary: {
      en: "React and Next.js in front, Node, Prisma, PostgreSQL, and Redis behind",
      zh: "React / Next.js / TypeScript 前端；Node.js、Prisma、PostgreSQL、Redis 后端；微信小程序与 B 端后台。",
    },
    tools: [
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "Prisma",
      "PostgreSQL",
      "Redis",
    ],
  },
  {
    id: "motion",
    name: { en: "Motion & UI", zh: "动效与 UI" },
    summary: {
      en: "Scroll-driven product pages, responsive layouts, and art drawn in characters",
      zh: "GSAP / ScrollMagic 滚动动效、响应式布局、自研字符动画（锦鲤、图片转字符）。",
    },
    tools: ["GSAP", "ScrollMagic", "Tailwind CSS", "Ant Design"],
  },
];
