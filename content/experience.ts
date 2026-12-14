import type { Education, Role } from "./types";

// Newest first. From George's consolidated profile (2026-11-09): only what
// he confirmed, with no unmeasured numbers.
export const roles: readonly Role[] = [
  {
    id: "starose",
    start: "2026-02",
    end: "2026-08",
    title: {
      en: "AI solutions and technical support",
      zh: "AI 解决方案工程师",
    },
    company: { en: "Starose AI", zh: "星罗雾散科技（自营）" },
    results: [
      {
        en: "Helped clients set up AI API services in tools such as Cherry Studio, Claude Code, and OpenClaw, and troubleshot problems.",
        zh: "负责客户 AI API 服务接入与配置（Cherry Studio、Claude Code、OpenClaw），处理使用中的故障。",
      },
      {
        en: "Gave online and on-site demos of how AI could fit into clients' work.",
        zh: "面向客户进行线上/现场演示，结合业务场景梳理 AI 落地环节。",
      },
      {
        en: "Turned clients' needs into proposals with scope and acceptance criteria.",
        zh: "将客户需求转化为方案，明确范围、交付物与验收标准。",
      },
    ],
    stack: [],
  },
  {
    id: "outlier",
    start: "2024-10",
    end: "2025-07",
    title: { en: "Tier 1 Coder", zh: "AI 编程评测工程师（Tier 1 Coder）" },
    company: { en: "Outlier AI", zh: "Outlier AI" },
    results: [
      {
        en: "Wrote and reviewed programming tasks in Python, JavaScript, and TypeScript for evaluating AI coding.",
        zh: "用 Python / JavaScript / TypeScript 编写并审核编程评测题，参与建设大模型代码能力评测集。",
      },
      {
        en: "Judged AI-written code for correctness, efficiency, readability, and whether it met the task.",
        zh: "从正确性、效率、可读性和指令遵循度评估模型生成代码。",
      },
      {
        en: "Wrote test cases and detailed feedback to find errors and improve the answers.",
        zh: "设计测试用例定位 badcase，并给出具体修改建议。",
      },
    ],
    stack: ["Python", "JavaScript", "TypeScript"],
  },
  {
    id: "seasun",
    start: "2021-09",
    end: "2022-07",
    title: { en: "Software engineer", zh: "软件工程师" },
    company: { en: "Seasun Games", zh: "西山居" },
    results: [
      {
        en: "Built the front and back end of an exhibition admin dashboard: role-based access, search, filters, data management, and Excel export.",
        zh: "负责展会管理后台前后端开发：RBAC 权限、搜索筛选、数据管理、Excel 导出。",
      },
      {
        en: "Built the APIs for posts, likes, and comments in a WeChat mini program, with Redis queues for notifications and events.",
        zh: "开发微信小程序发帖/点赞/评论后端接口，基于 Redis 队列处理通知与事件。",
      },
      {
        en: "Improved the feed so a new post shows straight away after publishing.",
        zh: "优化动态列表刷新逻辑，实现发帖后即时可见。",
      },
      {
        en: "Ran integration testing with an e-contract provider, and coordinated changes to their API fields and docs.",
        zh: "与电子合同服务商完成接口联调，推动字段与文档更新。",
      },
      {
        en: "Helped new colleagues learn the codebase, and kept the team's reference docs.",
        zh: "协助新同事熟悉代码库，维护团队技术文档。",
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
    id: "meizu",
    start: "2020-07",
    end: "2021-06",
    title: { en: "Frontend engineer", zh: "前端开发工程师" },
    company: { en: "Meizu", zh: "魅族" },
    results: [
      {
        en: "Built the Meizu Watch product pages for desktop and mobile, with scroll-triggered animations in GSAP 3.",
        zh: "负责魅族手表 PC 端与移动端产品页，基于 GSAP 3 实现滚动触发动画。",
      },
      {
        en: "Built the Meizu 18 series overview and specification pages, with scroll-driven effects in ScrollMagic.",
        zh: "负责魅族 18 系列概览页与参数页，使用 ScrollMagic 实现滚动动效。",
      },
      {
        en: "Fixed video playback on Android, and loaded the second-level navigation from the back end.",
        zh: "修复 Android 端视频播放兼容问题，对接后端接口渲染二级导航。",
      },
      {
        en: "Worked with designers, back-end engineers, and testers to ship pages that behave the same across devices.",
        zh: "与设计、后端、测试协作交付，保证多端交互一致。",
      },
    ],
    stack: ["React", "JavaScript", "GSAP", "ScrollMagic"],
  },
];

export const education: readonly Education[] = [
  {
    id: "unsw",
    start: "2022-09",
    end: "2024-09",
    degree: {
      en: "Master of Information Technology, in AI",
      zh: "信息技术硕士（人工智能方向）",
    },
    school: { en: "UNSW Sydney", zh: "新南威尔士大学（UNSW）" },
    details: [
      {
        en: "Weighted average 80 out of 100, a Distinction.",
        zh: "加权平均分 80/100，达到 Distinction（优秀）等级。",
      },
      {
        en: "Artificial Intelligence 91, Web Front-end Programming 88, Computer Vision 82, and Machine Learning and Data Mining.",
        zh: "核心课程：人工智能 91、Web 前端开发 88、计算机视觉 82；另修机器学习与数据挖掘。",
      },
    ],
  },
  {
    id: "bit",
    start: "2016-09",
    end: "2020-06",
    degree: {
      en: "Bachelor of Computer Science and Technology",
      zh: "工学学士（计算机科学与技术）",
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
        zh: "2017 年获特等奖学金及一等奖学金，2019 年获一等奖学金，2020 年获评优秀毕业生。",
      },
    ],
  },
  {
    id: "krakow",
    start: "2019-02",
    end: "2019-07",
    degree: {
      en: "Undergraduate exchange in computer science",
      zh: "本科交换生（计算机科学）",
    },
    school: { en: "Cracow University of Technology", zh: "克拉科夫理工大学" },
    details: [
      {
        en: "Studied in Kraków, Poland, on an exchange during my undergraduate degree in Zhuhai.",
        zh: "在北京理工大学珠海学院读本科期间，赴波兰克拉科夫交流学习。",
      },
    ],
    courses: [
      {
        en: "Theoretical Foundations of Computer Science",
        zh: "计算机科学理论基础",
      },
      { en: "Mobile Technologies and Programming", zh: "移动技术与编程" },
      { en: "Macroeconomic Foundations", zh: "宏观经济学基础" },
      {
        en: "Wireless Access Technologies to Internet Network",
        zh: "互联网无线接入技术",
      },
    ],
  },
];
