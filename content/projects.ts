import type { Project } from "./types";

// Newest first, by start date. The three featured ones are the home page's
// Selected work, in this order. The rest are for the AI twin, and Selected
// work links to GitHub for them.
// Each part says plainly what George did, especially in team projects.
export const projects: readonly Project[] = [
  {
    id: "starlink",
    start: "2026-07",
    end: "2026-08",
    featured: true,
    title: {
      en: "Starlink Automation website",
      zh: "Starlink Automation 企业官网",
    },
    summary: {
      en: "A company website and admin system for a Shenzhen industrial-automation firm, covering its services, case studies, news, downloads, and enquiries.",
      zh: "我为深圳一家工业自动化公司开发了官网和管理后台。访客可以查看服务、案例和新闻，下载资料，也可以直接提交咨询。",
    },
    part: {
      en: "Client project, solo. I took it from requirements and design to deployment, trained the client, and handed it over.",
      zh: "这是我独立完成的客户项目。从梳理需求、设计和开发，到上线、培训和交接，都由我负责。",
    },
    notes: [
      {
        en: "The client agreed to publish the source code.",
        zh: "客户同意公开项目源代码。",
      },
      {
        en: "Data is in PostgreSQL through Prisma, with session sign-in for editors and configurable file storage.",
        zh: "我用 Prisma 读写 PostgreSQL 数据库。编辑登录后通过会话保持登录状态，文件的存储方式可以配置。",
      },
      {
        en: "The site is live and in use by the client.",
        zh: "网站已上线，客户目前仍在使用。",
      },
    ],
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Tailwind CSS"],
    links: {
      live: "https://starlinkautomation.space/",
      source: "https://github.com/GeorgeLuo404/starlink-automation",
    },
    image: {
      src: "/projects/starlink.png",
      alt: {
        en: "The Starlink Automation home page: the company's slogan over a dark network of points, with its services listed below",
        zh: "Starlink Automation 首页，深色点阵背景上是公司标语，下方列出各项服务",
      },
    },
  },
  {
    id: "ai-twin",
    start: "2026-03",
    featured: true,
    title: {
      en: "This portfolio and its AI twin",
      zh: "这个作品集和我的 AI 分身",
    },
    summary: {
      en: "This site, in English and Chinese, with a chat that answers as me from my public profile. It's tested against on-topic, off-topic, and jailbreak questions, and it loads in mainland China without a VPN.",
      zh: "你现在看到的就是这个项目。网站支持中英文，AI 分身根据我的公开资料回答问题。我用相关问题、无关问题和试图绕过指令的问题测试过它，在中国大陆也可以直接访问。",
    },
    part: { en: "Personal project, solo.", zh: "我独立完成的个人项目。" },
    notes: [
      {
        en: "I built a first prototype in March 2026, and started the current version in October 2026.",
        zh: "我在 2026 年 3 月做了第一个原型，10 月开始开发现在这个版本。",
      },
      {
        en: "Replies stream from DeepSeek through the AI SDK, with a rate limit on the API. The whole public profile goes in the prompt, without retrieval.",
        zh: "我通过 AI SDK 接收 DeepSeek 的流式回复，并给 API 加了限流。公开资料全部放在提示词里，无需另外检索。",
      },
      {
        en: "The site runs on Vercel with functions in Hong Kong. Testers on mainland networks and 316 of 324 probes across the three carriers reached it.",
        zh: "网站部署在 Vercel，函数运行在香港。大陆网络的测试者可以正常访问，覆盖三大运营商的 324 个探测点中有 316 个能连通。",
      },
      {
        en: "The ASCII art is made while the site builds, and the koi are drawn in characters in the browser.",
        zh: "页面上的静态 ASCII 图案在构建时生成，两条锦鲤则由浏览器用字符画出来。",
      },
    ],
    stack: ["Next.js", "TypeScript", "AI SDK", "DeepSeek", "next-intl"],
    links: {
      live: "https://georgeluo.dev/",
      source: "https://github.com/GeorgeLuo404/AI-Portfolio",
    },
    image: {
      src: "/projects/ai-twin.png",
      alt: {
        en: "This site's hero: the AI / Web Engineer headline on its grid, the intro, and the two koi in characters",
        zh: "本站首页，网格上是 AI / Web Engineer 标题、自我介绍和两条用字符画成的锦鲤",
      },
    },
  },
  {
    id: "agents-demo",
    start: "2025-05",
    end: "2025-06",
    title: { en: "Agents demo", zh: "智能体实验笔记" },
    summary: {
      en: "Notebooks that try out tool-using LLM agents: OpenAI function calling, LangChain agents with memory, and several agents working together in LangGraph.",
      zh: "我用一组笔记本实验大模型怎样调用工具，包括 OpenAI 的函数调用、带记忆的 LangChain 智能体，以及用 LangGraph 让多个智能体协作。",
    },
    part: { en: "Personal learning project.", zh: "个人学习项目。" },
    stack: ["Python", "OpenAI API", "LangChain", "LangGraph"],
    links: { source: "https://github.com/GeorgeLuo404/Agents-Demo" },
  },
  {
    id: "pigstar",
    start: "2025-03",
    end: "2025-07",
    title: { en: "PigStar", zh: "PigStar" },
    summary: {
      en: "A social site for photo posts, with sign-in, comments, likes, and follows, multi-image uploads that run in parallel, and a feed that loads more as you scroll.",
      zh: "一个分享照片的社交网站，可以登录、发帖、评论、点赞和关注。我做了多图并行上传，向下滚动就能继续浏览动态。",
    },
    part: { en: "Personal project, solo.", zh: "我独立完成的个人项目。" },
    notes: [
      {
        en: "The feed uses cursor pagination and an Intersection Observer. Images go through Cloudinary and Next.js Image for automatic format and quality.",
        zh: "动态列表通过 Intersection Observer 触发加载，按游标分页。图片通过 Cloudinary 和 Next.js Image 自动选择格式和画质。",
      },
      {
        en: "Data is in Neon PostgreSQL through Prisma, with documented migrations for development and production.",
        zh: "我用 Prisma 读写 Neon PostgreSQL，并为开发和生产环境整理了数据库迁移文档。",
      },
    ],
    stack: [
      "Next.js",
      "TypeScript",
      "Prisma",
      "PostgreSQL",
      "Clerk",
      "Cloudinary",
    ],
    links: { source: "https://github.com/GeorgeLuo404/pigstar" },
  },
  {
    id: "codearmour",
    start: "2024-05",
    end: "2024-08",
    featured: true,
    title: { en: "CodeArmour", zh: "CodeArmour" },
    summary: {
      en: "A VS Code extension that flags likely security flaws in code and explains them, using models that run on the developer's own machine.",
      zh: "一款 VS Code 扩展，能标出代码中可能存在的安全问题，并给出解释。模型运行在开发者自己的电脑上。",
    },
    part: {
      en: "UNSW capstone, team of four, with a client. I built the extension's side panel and connected it to the local models.",
      zh: "这是我们四个人在新南威尔士大学为客户做的毕业项目。我负责扩展的侧栏，以及侧栏与本地模型之间的接口。",
    },
    notes: [
      {
        en: "The extension and its webview are TypeScript, and talk over HTTP to a Python service that runs the models.",
        zh: "扩展和内嵌界面都用 TypeScript 编写，通过 HTTP 调用运行模型的 Python 服务。",
      },
      {
        en: "The team's models detect a flaw, classify it by CWE, and write a description, using LineVul, a CodeBERT-based classifier, and CodeT5. I worked on the interface and the model API, not the model training.",
        zh: "团队用 LineVul 检测问题，用基于 CodeBERT 的分类器按 CWE 分类，再用 CodeT5 生成说明。我负责界面和模型接口，模型训练由队友完成。",
      },
      {
        en: "It's a prototype from a course, not a production security scanner.",
        zh: "这是课程原型，还未用于生产环境的安全扫描。",
      },
    ],
    stack: ["TypeScript", "VS Code API", "Webview", "Python"],
    links: { source: "https://github.com/GeorgeLuo404/CodeArmour" },
    image: {
      src: "/projects/codearmour.png",
      alt: {
        en: "CodeArmour in VS Code: a C++ file with a flagged line and its hover note, and a side panel listing three vulnerabilities with generated explanations",
        zh: "VS Code 中打开了一个 C++ 文件，一行代码标有悬浮提示，CodeArmour 侧栏列出三个问题及相应解释",
      },
    },
  },
  {
    id: "squad404",
    start: "2024-02",
    end: "2024-05",
    title: { en: "Few-shot image classification", zh: "小样本图像分类" },
    summary: {
      en: "Image classifiers that learn from 5 to 10 examples per class, across three yes-or-no tasks, comparing prototypical networks on MobileNetV2 and ResNet18.",
      zh: "在三个二分类任务中，每类只给 5 至 10 张样本。我们比较了以 MobileNetV2 和 ResNet18 为骨干网络的原型网络的分类效果。",
    },
    part: {
      en: "UNSW machine learning course, team of five. I did the preprocessing, data augmentation, and evaluation.",
      zh: "这是新南威尔士大学的机器学习课程项目，五人一组。我负责数据预处理、数据增强和模型评估。",
    },
    stack: ["Python", "PyTorch"],
    links: { source: "https://github.com/GeorgeLuo404/Squad404" },
  },
  {
    id: "visionary-unicorns",
    start: "2023-05",
    end: "2023-08",
    title: { en: "Penguin and turtle detection", zh: "企鹅与海龟检测" },
    summary: {
      en: "Detecting and classifying penguins and turtles in photos, comparing eight detector setups on original and augmented data.",
      zh: "我们训练模型，在照片中找出企鹅和海龟并区分类别，用原始数据和增强数据比较了八种检测方案。",
    },
    part: {
      en: "UNSW computer vision course, team of five. I converted the labels, and trained and evaluated the YOLOv8 detectors.",
      zh: "这是新南威尔士大学的计算机视觉课程项目，五人一组。我负责转换标注，以及训练和评估 YOLOv8 检测模型。",
    },
    stack: ["Python", "YOLOv8", "Google Colab"],
    links: {
      source: "https://github.com/GeorgeLuo404/Visionary-Unicorns-Project",
    },
  },
  {
    id: "ai-gen-image",
    start: "2023-03",
    end: "2023-03",
    title: { en: "AI image generator", zh: "AI 图像生成器" },
    summary: {
      en: "A full-stack web app I built to try DALL·E 2's text-to-image generation.",
      zh: "为了试用 DALL·E 2 的文生图功能，我做了这个全栈 Web 应用。",
    },
    part: {
      en: "Personal project, solo. No longer maintained.",
      zh: "我独立完成的个人项目，目前已停止维护。",
    },
    stack: ["React", "Vite", "Express", "MongoDB", "OpenAI API"],
    links: { source: "https://github.com/GeorgeLuo404/AI-Gen-Image" },
  },
];
