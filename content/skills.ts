import type { SkillArea } from "./types";

// One area per line of the skills stack, whose giant words are English
// graphics in the section itself, solved against the grid (docs/DESIGN.md).
// Each tool here is backed by a role or a project.
export const skills: readonly SkillArea[] = [
  {
    id: "ai",
    name: { en: "AI apps", zh: "AI 应用" },
    summary: {
      en: "Streaming chat grounded in my own content, test sets for it, and an editor panel for local models",
      zh: "我为这个作品集做了根据公开资料回答问题的流式对话，也编写了测试题；还做过在编辑器里调用本地模型的侧栏。",
    },
    tools: ["AI SDK", "DeepSeek", "OpenAI API", "LangChain", "PyTorch"],
  },
  {
    id: "web",
    name: { en: "Full-stack web", zh: "全栈开发" },
    summary: {
      en: "React and Next.js in front, Node, Prisma, PostgreSQL, and Redis behind",
      zh: "我用 React 和 Next.js 做前端，用 Node.js 写后端，通过 Prisma 读写 PostgreSQL，也用 Redis 处理队列。",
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
    name: { en: "Motion & UI", zh: "动效与界面" },
    summary: {
      en: "Scroll-driven product pages, responsive layouts, and art drawn in characters",
      zh: "我做过随滚动播放动画的产品页、适配不同屏幕的布局，也用字符画过会游动的锦鲤。",
    },
    tools: ["GSAP", "ScrollMagic", "Tailwind CSS", "Ant Design"],
  },
];
