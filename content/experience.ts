import type { Education, Role } from "./types";

// Newest first. From George's consolidated profile (2026-11-09): only what
// he confirmed, with no unmeasured numbers.
export const roles: readonly Role[] = [
  {
    start: "2026-02",
    end: "2026-08",
    title: {
      en: "AI solutions and technical support",
      zh: "AI 解决方案与技术支持",
    },
    company: { en: "Starose AI", zh: "Starose AI" },
    results: [
      {
        en: "Helped clients set up AI API services in tools such as Cherry Studio, Claude Code, and OpenClaw, and troubleshot problems.",
        zh: "我帮客户在 Cherry Studio、Claude Code 和 OpenClaw 等工具中接入 AI 服务，也帮他们排查使用中的问题。",
      },
      {
        en: "Gave online and on-site demos of how AI could fit into clients' work.",
        zh: "我在线上和客户现场做演示，用他们的实际工作举例，说明 AI 可以用在哪些环节。",
      },
      {
        en: "Turned clients' needs into proposals with scope and acceptance criteria.",
        zh: "我把客户需求整理成方案，明确要做哪些工作、怎样验收。",
      },
    ],
    stack: [],
  },
  {
    start: "2024-10",
    end: "2025-07",
    title: { en: "Tier 1 Coder", zh: "编程评测员（Tier 1 Coder）" },
    company: { en: "Outlier AI", zh: "Outlier AI" },
    results: [
      {
        en: "Wrote and reviewed programming tasks in Python, JavaScript, and TypeScript for evaluating AI coding.",
        zh: "我用 Python、JavaScript 和 TypeScript 编写和审核编程题，用于评估 AI 的编程能力。",
      },
      {
        en: "Judged AI-written code for correctness, efficiency, readability, and whether it met the task.",
        zh: "我评审 AI 生成的代码，检查它是否符合题意、结果是否正确，也看效率和可读性。",
      },
      {
        en: "Wrote test cases and detailed feedback to find errors and improve the answers.",
        zh: "我编写测试用例找出错误，再给出具体的修改意见。",
      },
    ],
    stack: ["Python", "JavaScript", "TypeScript"],
  },
  {
    start: "2021-09",
    end: "2022-07",
    title: { en: "Software engineer", zh: "软件工程师" },
    company: { en: "Seasun Games", zh: "Seasun Games" },
    results: [
      {
        en: "Built the front and back end of an exhibition admin dashboard: role-based access, search, filters, data management, and Excel export.",
        zh: "我开发了展会管理后台的前后端，支持按角色分配权限、搜索筛选、数据管理和 Excel 导出。",
      },
      {
        en: "Built the APIs for posts, likes, and comments in a WeChat mini program, with Redis queues for notifications and events.",
        zh: "我为微信小程序开发了发帖、点赞和评论接口，并用 Redis 队列处理通知和事件。",
      },
      {
        en: "Improved the feed so a new post shows straight away after publishing.",
        zh: "我改进了动态列表，用户发帖后就能立即看到新内容。",
      },
      {
        en: "Ran integration testing with an e-contract provider, and coordinated changes to their API fields and docs.",
        zh: "我和电子合同服务商联调接口，协调字段和文档的更新。",
      },
      {
        en: "Helped new colleagues learn the codebase, and kept the team's reference docs.",
        zh: "我带新同事熟悉代码，并维护团队的技术文档。",
      },
    ],
    stack: [
      "React",
      "TypeScript",
      "UmiJS",
      "Ant Design",
      "Node.js",
      "GraphQL",
      "TypeORM",
      "Redis",
    ],
  },
  {
    start: "2020-07",
    end: "2021-06",
    title: { en: "Frontend engineer", zh: "前端工程师" },
    company: { en: "Meizu", zh: "魅族" },
    results: [
      {
        en: "Built the Meizu Watch product pages for desktop and mobile, with scroll-triggered animations in GSAP 3.",
        zh: "我开发了魅族手表在桌面和手机端的产品页，用 GSAP 3 实现随滚动触发的动画。",
      },
      {
        en: "Built the Meizu 18 series overview and specification pages, with scroll-driven effects in ScrollMagic.",
        zh: "我开发了魅族 18 系列的概览页和参数页，用 ScrollMagic 实现滚动效果。",
      },
      {
        en: "Fixed video playback on Android, and loaded the second-level navigation from the back end.",
        zh: "我修复了安卓设备上的视频播放问题，并接入后台数据来展示二级导航。",
      },
      {
        en: "Worked with designers, back-end engineers, and testers to ship pages that behave the same across devices.",
        zh: "我和设计师、后端工程师及测试同事一起上线页面，确保不同设备上的交互一致。",
      },
    ],
    stack: ["React", "JavaScript", "GSAP", "ScrollMagic"],
  },
];

export const education: readonly Education[] = [
  {
    start: "2022-09",
    end: "2024-09",
    degree: {
      en: "Master of Information Technology, in AI",
      zh: "信息技术硕士（人工智能方向）",
    },
    school: { en: "UNSW Sydney", zh: "新南威尔士大学" },
    details: [
      {
        en: "Weighted average 80 out of 100, a Distinction.",
        zh: "加权平均分 80/100，达到 Distinction 等级。",
      },
      {
        en: "Artificial Intelligence 91, Web Front-end Programming 88, Computer Vision 82, and Machine Learning and Data Mining.",
        zh: "人工智能 91 分，Web 前端编程 88 分，计算机视觉 82 分；还修读了机器学习与数据挖掘。",
      },
    ],
  },
  {
    start: "2016-09",
    end: "2020-06",
    degree: {
      en: "Bachelor of Computer Science and Technology",
      zh: "计算机科学与技术学士",
    },
    school: {
      en: "Beijing Institute of Technology, Zhuhai",
      zh: "北京理工大学珠海学院",
    },
    details: [
      {
        en: "GPA 3.79 out of 4, in the top 2% of my program.",
        zh: "GPA 3.79/4，位列专业前 2%。",
      },
      {
        en: "Special Scholarship in 2017, First-Class Scholarships in 2017 and 2019, and Outstanding Graduate in 2020.",
        zh: "2017 年获特等奖学金，2017 年和 2019 年获一等奖学金，2020 年获评优秀毕业生。",
      },
      {
        en: "A computer science exchange at Cracow University of Technology, Poland, from February to July 2019.",
        zh: "2019 年 2 月至 7 月，我在波兰克拉科夫理工大学交流学习计算机科学。",
      },
    ],
  },
];
