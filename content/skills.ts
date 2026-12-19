import type { SkillArea, ToolGroup } from "./types";

// One area per line of the skills stack, whose giant words are English
// graphics in the section itself, solved against the grid (design/README.md).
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

export const toolbox: readonly ToolGroup[] = [
  {
    name: {
      en: "Coding agents",
      zh: "编程智能体",
    },
    tools: [
      {
        name: "Codex",
        icon: "codex",
      },
      {
        name: "Claude Code",
        icon: "claudecode",
      },
      {
        name: "Antigravity",
        icon: "antigravity",
      },
      {
        name: "Cursor",
        icon: "cursor",
      },
      {
        name: "DeepSeek Harness",
        icon: "deepseek",
      },
      {
        name: "WorkBuddy",
        icon: "workbuddy",
      },
    ],
  },
  {
    name: {
      en: "Languages",
      zh: "编程语言",
    },
    tools: [
      {
        name: "Python",
        icon: "python",
      },
      {
        name: "TypeScript",
        icon: "typescript",
      },
      {
        name: "JavaScript",
        icon: "javascript",
      },
    ],
  },
  {
    name: {
      en: "Frameworks",
      zh: "框架与运行时",
    },
    tools: [
      {
        name: "React",
        icon: "react",
      },
      {
        name: "Next.js",
        icon: "nextdotjs",
      },
      {
        name: "Node.js",
        icon: "nodedotjs",
      },
      {
        name: "Express.js",
        icon: "express",
      },
      {
        name: "FastAPI",
        icon: "fastapi",
      },
      {
        name: "GraphQL",
        icon: "graphql",
      },
    ],
  },
  {
    name: {
      en: "Databases",
      zh: "数据库",
    },
    tools: [
      {
        name: "PostgreSQL",
        icon: "postgresql",
      },
      {
        name: "MySQL",
        icon: "mysql",
      },
      {
        name: "Redis",
        icon: "redis",
      },
      {
        name: "MongoDB",
        icon: "mongodb",
      },
      {
        name: "Prisma",
        icon: "prisma",
      },
      {
        name: "Supabase",
        icon: "supabase",
      },
    ],
  },
  {
    name: {
      en: "Cloud & DevOps",
      zh: "云平台与 DevOps",
    },
    tools: [
      {
        name: "Vercel",
        icon: "vercel",
      },
      {
        name: "Hostinger",
        icon: "hostinger",
      },
      {
        name: "Render",
        icon: "render",
      },
      {
        name: "Docker",
        icon: "docker",
      },
      {
        name: "Git",
        icon: "git",
      },
      {
        name: "GitHub Actions",
        icon: "githubactions",
      },
    ],
  },
  {
    name: {
      en: "AI / ML",
      zh: "人工智能与机器学习",
    },
    tools: [
      {
        name: "LLM APIs",
        icon: "llm-apis",
      },
      {
        name: "LangGraph",
        icon: "langgraph",
      },
      {
        name: "RAG",
        icon: "rag",
      },
      {
        name: "PyTorch",
        icon: "pytorch",
      },
      {
        name: "ResNet",
        icon: "resnet",
      },
      {
        name: "YOLO",
        icon: "yolo",
      },
    ],
  },
  {
    name: {
      en: "Testing",
      zh: "测试",
    },
    tools: [
      {
        name: "Jest",
        icon: "jest",
      },
      {
        name: "Cypress",
        icon: "cypress",
      },
    ],
  },
];
