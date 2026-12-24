import type { Project } from "./types";

// Newest first, by start date. The featured projects are the home page's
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
      zh: "星链自动化",
    },
    summary: {
      en: "A company website and admin system for a Shenzhen industrial-automation firm, covering its services, case studies, news, downloads, and enquiries.",
      zh: "为深圳一家工业自动化企业开发官网和管理后台，方便团队发布案例、更新资料和处理客户询盘。",
    },
    part: {
      en: "Client project, solo. I took it from requirements and design to deployment, trained the client, and handed it over.",
      zh: "这个项目由我独立交付，从需求梳理、设计和开发，到上线、客户培训与交接。",
    },
    study: {
      name: {
        en: "Starlink Automation",
        zh: "星链自动化",
      },
      kind: {
        en: "Client project",
        zh: "客户项目",
      },
      span: {
        en: "July – August 2026",
        zh: "2026 年 7 至 8 月",
      },
      caption: {
        en: "Company website",
        zh: "企业官网",
      },
      bullets: [
        {
          en: "Designed and built both the customer-facing site and the tools staff use to publish content and manage enquiries.",
          zh: "设计并开发前台的业务展示页和后台的内容编辑、媒体管理与询盘功能。",
        },
        {
          en: "Handled the project solo, from gathering requirements to training the client and handing over the site.",
          zh: "独立对接客户需求、部署上线，并在交接时培训后台使用人员。",
        },
      ],
      details: [
        {
          en: "Staff can drag services into the order they want on the website. The editor saves the new order as soon as they drop a row.",
          zh: "编辑人员拖动后台的业务条目，松手即保存，官网也会按新的顺序展示。",
        },
        {
          en: "I save all row positions in one PostgreSQL transaction through Prisma. Once it succeeds, Next.js refreshes the public pages.",
          zh: "通过 Prisma 在同一个 PostgreSQL 事务中更新所有条目的顺序，保存成功后再让 Next.js 刷新前台页面。",
        },
      ],
      extra: [
        {
          src: "/projects/starlink-admin.jpg",
          caption: {
            en: "Services editor",
            zh: "业务能力管理",
          },
          alt: {
            en: "The admin table shows the order and publication status of five services.",
            zh: "后台列出五项业务的展示顺序与发布状态。",
          },
        },
      ],
    },
    notes: [
      {
        en: "The client agreed to publish the source code.",
        zh: "客户同意公开源码。",
      },
      {
        en: "Data is in PostgreSQL through Prisma, with session sign-in for editors and configurable file storage.",
        zh: "数据层：Prisma + PostgreSQL；编辑端基于 Session 登录，文件存储可配置。",
      },
      {
        en: "The site is live and in use by the client.",
        zh: "已上线并由客户持续运营。",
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
      zh: "本站即该项目：中英双语，AI 分身基于公开资料作答；测试集覆盖正常提问、无关问题与越狱提问；中国大陆可直连访问。",
    },
    part: {
      en: "Personal project, solo.",
      zh: "这是我独立完成的个人项目。",
    },
    study: {
      name: {
        en: "Portfolio & AI twin",
        zh: "作品集与 AI 分身",
      },
      kind: {
        en: "Personal project",
        zh: "个人项目",
      },
      span: {
        en: "March 2026 – present",
        zh: "2026 年 3 月至今",
      },
      caption: {
        en: "Portfolio home",
        zh: "作品集首页",
      },
      bullets: [
        {
          en: "Built this bilingual portfolio and drew its swimming koi in characters.",
          zh: "独立开发这个双语作品集，用字符绘制游动的锦鲤。",
        },
        {
          en: "Connected the chat to DeepSeek so it can answer from my public profile.",
          zh: "接入 DeepSeek，让 AI 分身根据我的公开资料作答。",
        },
      ],
      details: [
        {
          en: "The full public profile fits in the prompt. The AI SDK streams each answer as it arrives.",
          zh: "公开资料完整放入提示词，使用 AI SDK 逐段输出回答。",
        },
        {
          en: "Test questions cover portfolio facts, unrelated topics and attempts to override the chat’s instructions.",
          zh: "测试集涵盖履历事实、无关话题以及试图覆盖分身指令的问题。",
        },
      ],
      extra: [
        {
          src: "/projects/ai-twin-chat.png",
          caption: {
            en: "AI twin chat",
            zh: "AI 分身对话页",
          },
          alt: {
            en: "The AI twin’s opening message, suggested questions and chat input in dark mode.",
            zh: "深色模式下的 AI 分身开场白、推荐问题和输入框。",
          },
        },
      ],
    },
    notes: [
      {
        en: "I built a first prototype in March 2026, and started the current version in October 2026.",
        zh: "2026 年 3 月完成首个原型，同年 10 月启动现版本。",
      },
      {
        en: "Replies stream from DeepSeek through the AI SDK, with a rate limit on the API. The whole public profile goes in the prompt, without retrieval.",
        zh: "基于 AI SDK 接入 DeepSeek，实现流式输出与 API 限流；全量公开资料注入 Prompt，未用 RAG（资料量小，全量注入更简单），利用上下文缓存控制成本。",
      },
      {
        en: "The site runs on Vercel with functions in Hong Kong. Testers on mainland networks and 316 of 324 probes across the three carriers reached it.",
        zh: "部署于 Vercel 香港节点；三大运营商 324 个探测点中 316 个连通（97.5%）。",
      },
      {
        en: "The ASCII art is made while the site builds, and the koi are drawn in characters in the browser.",
        zh: "静态 ASCII 图案在构建时生成；两条锦鲤由浏览器实时渲染为字符动画。",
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
    title: { en: "Agents demo", zh: "智能体实验集" },
    summary: {
      en: "Notebooks that try out tool-using LLM agents: OpenAI function calling, LangChain agents with memory, and several agents working together in LangGraph.",
      zh: "LLM Agent 实验：OpenAI Function Calling、带记忆的 LangChain Agent、LangGraph 多智能体协作。",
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
      zh: "图片社交网站：登录、发帖、评论、点赞、关注；多图并行上传，滚动分页加载动态。",
    },
    part: { en: "Personal project, solo.", zh: "独立开发的个人全栈项目。" },
    notes: [
      {
        en: "The feed uses cursor pagination and an Intersection Observer. Images go through Cloudinary and Next.js Image for automatic format and quality.",
        zh: "动态流基于 Intersection Observer + 游标分页；图片经 Cloudinary 与 next/image 自动优化格式与质量。",
      },
      {
        en: "Data is in Neon PostgreSQL through Prisma, with documented migrations for development and production.",
        zh: "Prisma + Neon PostgreSQL；整理过开发/生产环境的数据库迁移文档。",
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
    title: {
      en: "CodeArmour",
      zh: "CodeArmour",
    },
    summary: {
      en: "A VS Code extension that flags likely security flaws in code and explains them, using models that run on the developer's own machine.",
      zh: "VS Code 扩展：本地模型静态扫描代码中的潜在漏洞并生成解释。",
    },
    part: {
      en: "UNSW capstone, team of four, with a client. I built the extension's side panel and connected it to the local models.",
      zh: "这是 UNSW 的校企合作毕业设计。我们四人一组，我负责扩展侧边栏及本地模型接口。",
    },
    study: {
      kind: {
        en: "University capstone",
        zh: "毕业设计",
      },
      span: {
        en: "May – August 2024",
        zh: "2024 年 5 至 8 月",
      },
      caption: {
        en: "VS Code side panel",
        zh: "VS Code 侧边栏",
      },
      bullets: [
        {
          en: "Built the VS Code side panel for a four-person UNSW capstone team.",
          zh: "在 UNSW 四人毕业设计团队中负责 VS Code 扩展侧边栏。",
        },
        {
          en: "Connected it to local models that flag potential flaws and explain the findings.",
          zh: "接入本地模型，在编辑器中展示潜在代码漏洞及解释。",
        },
      ],
      details: [
        {
          en: "My TypeScript webview communicates with a local Python service over HTTP. My teammates trained the models.",
          zh: "TypeScript Webview 通过 HTTP 请求 Python 模型服务，模型训练由队友负责。",
        },
      ],
    },
    notes: [
      {
        en: "The extension and its webview are TypeScript, and talk over HTTP to a Python service that runs the models.",
        zh: "扩展与 Webview 使用 TypeScript，通过 HTTP 调用 Python 模型服务。",
      },
      {
        en: "The team's models detect a flaw, classify it by CWE, and write a description, using LineVul, a CodeBERT-based classifier, and CodeT5. I worked on the interface and the model API, not the model training.",
        zh: "团队方案：LineVul 检测、CodeBERT 分类器按 CWE 归类、CodeT5 生成说明；我负责界面与模型接口，模型训练由队友完成。",
      },
      {
        en: "It's a prototype from a course, not a production security scanner.",
        zh: "课程原型，尚未用于生产环境。",
      },
    ],
    stack: ["TypeScript", "VS Code API", "Webview", "Python"],
    links: { source: "https://github.com/GeorgeLuo404/CodeArmour" },
    image: {
      src: "/projects/codearmour.png",
      alt: {
        en: "CodeArmour in VS Code: a C++ file with a flagged line and its hover note, and a side panel listing three vulnerabilities with generated explanations",
        zh: "VS Code 中打开了一个 C++ 文件，一行代码标有悬浮提示，CodeArmour 侧边栏列出三个漏洞及相应解释",
      },
    },
  },
  {
    id: "squad404",
    start: "2024-02",
    end: "2024-05",
    title: {
      en: "Few-shot image classification",
      zh: "小样本图像分类（Few-shot）",
    },
    summary: {
      en: "Image classifiers that learn from 5 to 10 examples per class, across three yes-or-no tasks, comparing prototypical networks on MobileNetV2 and ResNet18.",
      zh: "小样本图像分类：每类 5–10 个样本，在 3 个二分类任务上对比 MobileNetV2 / ResNet18 骨干的原型网络。",
    },
    part: {
      en: "UNSW machine learning course, team of five. I did the preprocessing, data augmentation, and evaluation.",
      zh: "UNSW 机器学习课程项目（5 人团队），负责数据预处理、数据增强与模型评估。",
    },
    stack: ["Python", "PyTorch"],
    links: { source: "https://github.com/GeorgeLuo404/Squad404" },
  },
  {
    id: "visionary-unicorns",
    start: "2023-05",
    end: "2023-08",
    title: { en: "Penguin and turtle detection", zh: "企鹅与海龟目标检测" },
    summary: {
      en: "Detecting and classifying penguins and turtles in photos, comparing eight detector setups on original and augmented data.",
      zh: "目标检测：识别并分类照片中的企鹅与海龟，在原始/增强数据上对比 8 种检测方案。",
    },
    part: {
      en: "UNSW computer vision course, team of five. I converted the labels, and trained and evaluated the YOLOv8 detectors.",
      zh: "UNSW 计算机视觉课程项目（5 人团队），负责标注转换、YOLOv8 训练与评估。",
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
    title: { en: "AI image generator", zh: "DALL·E 2 文生图应用" },
    summary: {
      en: "A full-stack web app I built to try DALL·E 2's text-to-image generation.",
      zh: "接入 DALL·E 2 的全栈文生图 Web 应用。",
    },
    part: {
      en: "Personal project, solo. No longer maintained.",
      zh: "独立开发的个人项目，已停止维护。",
    },
    stack: ["React", "Vite", "Express", "MongoDB", "OpenAI API"],
    links: { source: "https://github.com/GeorgeLuo404/AI-Gen-Image" },
  },
  {
    id: "meizu-watch",
    start: "2021",
    end: "2021",
    featured: true,
    title: {
      en: "Meizu Watch",
      zh: "魅族全智能手表",
    },
    summary: {
      en: "A product page for Meizu Watch. Scrolling through the page reveals the watch face, sensors and fitness features.",
      zh: "魅族全智能手表产品介绍页。随着页面滚动，依次展示表盘、传感器和运动功能。",
    },
    part: {
      en: "At Meizu, I built separate desktop and mobile pages and used GSAP 3 to sync the animations with scrolling.",
      zh: "我在魅族负责桌面端与移动端两个版本的开发，用 GSAP 3 实现跟随滚动播放的动效。",
    },
    study: {
      kind: {
        en: "Meizu · Product website",
        zh: "魅族 · 产品官网",
      },
      span: {
        en: "2021",
        zh: "2021 年",
      },
      caption: {
        en: "Desktop product page",
        zh: "桌面端产品页",
      },
      bullets: [
        {
          en: "Built the desktop and mobile product pages at Meizu.",
          zh: "在魅族负责手表产品介绍页的桌面端和移动端开发。",
        },
        {
          en: "Used React and GSAP 3 to animate product demonstrations as visitors scroll.",
          zh: "使用 React 与 GSAP 3，让产品演示动画随页面滚动播放。",
        },
      ],
      details: [
        {
          en: "The two layouts live at different URLs. This portfolio opens the mobile page on small screens so visitors see the version designed for their device.",
          zh: "两个版本使用独立网址。在小屏幕上点击「访问网站」，作品集会直接打开为手机设计的版本。",
        },
      ],
    },
    stack: ["React", "JavaScript", "GSAP 3", "HTML", "CSS"],
    links: {
      live: "https://www.meizu.com/meizuwatch/summary/",
      mobile: "https://m.meizu.com/meizuwatch/summary/",
    },
    image: {
      src: "/projects/meizu-watch.webp",
      alt: {
        en: "Two Meizu Watches overlap against the black background of the product page.",
        zh: "魅族手表产品页上，两款手表交叠展示在黑色背景上。",
      },
    },
  },
];

/** Keep the same selection and order before and after localization. */
export function featuredProjects<T extends { featured?: boolean }>(
  items: readonly T[],
) {
  return items.filter(
    (item): item is T & { featured: true } => item.featured === true,
  );
}
