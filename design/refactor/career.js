(() => {
  // Dates are YYYY-MM, inclusive.
  const careers = [
    {
      id: "starose",
      org: ["Starose AI", "星罗雾散科技（自营）"],
      title: ["AI solutions and technical support", "AI 解决方案工程师"],
      period: ["2026-02", "2026-08"],
      summary: [
        "Helped clients connect AI APIs to their tools and troubleshoot integrations through my own company.",
        "通过自营公司为客户接入 AI API，配置工具并排查集成问题。",
      ],
      more: [
        [
          "Configured Cherry Studio, Claude Code, and OpenClaw for clients.",
          "为客户配置 Cherry Studio、Claude Code 和 OpenClaw。",
        ],
        [
          "Gave online and on-site demos and turned client needs into proposals with a scope and acceptance criteria.",
          "线上和现场演示 AI 工具，将客户需求整理为包含交付范围和验收标准的方案。",
        ],
      ],
    },
    {
      id: "outlier",
      stack: ["Python", "JavaScript", "TypeScript"],
      org: ["Outlier AI", "Outlier AI"],
      title: ["Tier 1 Coder", "AI 编程评测工程师（Tier 1 Coder）"],
      period: ["2024-10", "2025-07"],
      summary: [
        "Wrote and reviewed programming tasks in Python, JavaScript, and TypeScript to evaluate AI-generated code.",
        "用 Python、JavaScript 和 TypeScript 编写并审核编程题，评测 AI 生成的代码。",
      ],
      more: [
        [
          "Reviewed correctness, efficiency, readability, and how well each answer followed the instructions.",
          "从正确性、效率、可读性和指令遵循度评估代码。",
        ],
        [
          "Wrote test cases to pinpoint errors and explained how to fix them.",
          "编写测试用例定位错误，并给出具体修改建议。",
        ],
      ],
    },
    {
      id: "seasun",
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
      org: ["Seasun Games", "西山居"],
      title: ["Software engineer", "软件工程师"],
      period: ["2021-09", "2022-07"],
      summary: [
        "Built both sides of an exhibition management dashboard, from role-based access to search, filters, and Excel exports.",
        "开发展会管理后台的前后端，支持权限控制、数据搜索、筛选和 Excel 导出。",
      ],
      more: [
        [
          "Built WeChat mini program APIs for posts, likes, and comments. Used Redis queues for notifications and events.",
          "开发微信小程序的发帖、点赞和评论接口，通过 Redis 队列处理通知与事件。",
        ],
        [
          "Made newly published posts appear immediately and worked with an e-contract provider on API integration testing.",
          "优化动态列表，实现发帖后即时可见，并与电子合同服务商完成接口联调。",
        ],
      ],
    },
    {
      id: "meizu",
      stack: ["React", "JavaScript", "GSAP", "ScrollMagic"],
      org: ["Meizu", "魅族"],
      title: ["Frontend engineer", "前端开发工程师"],
      period: ["2020-07", "2021-06"],
      summary: [
        "Built the desktop and mobile Meizu Watch product pages, using GSAP 3 for scroll-triggered animation.",
        "开发魅族手表 PC 端和移动端产品页，使用 GSAP 3 实现滚动动效。",
      ],
      more: [
        [
          "Built the Meizu 18 series overview and specifications pages, with scroll effects in ScrollMagic.",
          "开发魅族 18 系列概览页和参数页，使用 ScrollMagic 实现滚动特效。",
        ],
        [
          "Fixed Android video playback and integrated the second-level navigation with the back end.",
          "修复 Android 端的视频播放问题，对接后端接口渲染二级导航。",
        ],
      ],
    },
  ];

  const studies = [
    {
      id: "unsw",
      org: ["UNSW Sydney", "新南威尔士大学（UNSW）"],
      title: ["Master of Information Technology", "信息技术硕士"],
      period: ["2022-09", "2024-09"],
      summary: [
        "Specialised in artificial intelligence. Graduated with a weighted average of 80/100 (Distinction).",
        "主修人工智能，加权平均分 80/100，达到 Distinction（优秀）等级。",
      ],
      more: [
        [
          "Course results included Artificial Intelligence (91), Web Front-end Programming (88), and Computer Vision (82).",
          "人工智能 91 分、Web 前端开发 88 分、计算机视觉 82 分。",
        ],
        [
          "Also studied Machine Learning and Data Mining.",
          "另修机器学习与数据挖掘。",
        ],
      ],
    },
    {
      id: "bit",
      org: ["Beijing Institute of Technology, Zhuhai", "北京理工大学珠海学院"],
      title: [
        "Bachelor of Computer Science and Technology",
        "工学学士（计算机科学与技术）",
      ],
      period: ["2016-09", "2020-06"],
      summary: [
        "Graduated in the top 2% of my program with a GPA of 3.79/4.0.",
        "GPA 3.79/4.0，位列专业前 2%。",
      ],
      more: [
        [
          "Received a Special Scholarship in 2017 and First-Class Scholarships in 2017 and 2019.",
          "2017 年获特等奖学金及一等奖学金，2019 年获一等奖学金。",
        ],
        ["Named an Outstanding Graduate in 2020.", "2020 年获评优秀毕业生。"],
      ],
    },
    {
      id: "krakow",
      org: ["Cracow University of Technology", "克拉科夫理工大学"],
      title: [
        "Undergraduate exchange in computer science",
        "本科交换生（计算机科学）",
      ],
      period: ["2019-02", "2019-07"],
      summary: [
        "Studied in Kraków, Poland, on an exchange during my undergraduate degree in Zhuhai.",
        "在北京理工大学珠海学院读本科期间，赴波兰克拉科夫交流学习。",
      ],
      more: [["Related Courses", "相关课程"]],
      courses: [
        ["Theoretical Foundations of Computer Science", "计算机科学理论基础"],
        ["Mobile Technologies and Programming", "移动技术与编程"],
        ["Macroeconomic Foundations", "宏观经济学基础"],
        [
          "Wireless Access Technologies to Internet Network",
          "互联网无线接入技术",
        ],
      ],
    },
  ];

  const monthLabel = (raw, lang) => {
    const [year, month] = raw.split("-");
    return lang === "zh"
      ? `${year} 年 ${Number(month)} 月`
      : `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(month) - 1]} ${year}`;
  };

  const monthNumber = (date) =>
    Number(date.slice(0, 4)) * 12 + Number(date.slice(5)) - 1;

  function chronology(records, lang, titleId) {
    const firstYear = Math.min(
      ...records.map((record) => Number(record.period[0].slice(0, 4))),
    );
    const lastYear = Math.max(
      ...records.map((record) => Number(record.period[1].slice(0, 4))),
    );
    const cells = (lastYear - firstYear + 1) * 12;

    return `<nav class="career-timeline" aria-labelledby="${titleId}">
      <div class="career-axis" aria-hidden="true"><span>${firstYear}</span><span>${lastYear}</span></div>
      <div class="career-tracks" style="--timeline-years:${lastYear - firstYear + 1}">${records
        .map((record) => {
          const [start, end] = record.period.map(monthNumber);
          const org = record.org[lang === "zh" ? 1 : 0];
          return `<button type="button" class="career-track" aria-controls="career-${record.id}" aria-expanded="${record === records[0]}"><span>${org}</span>
          <span class="career-lane" aria-hidden="true"><i style="left:${(100 * (start - firstYear * 12)) / cells}%;width:${(100 * (end - start + 1)) / cells}%"></i></span></button>`;
        })
        .join("")}</div></nav>`;
  }

  function row(record, lang, first) {
    const i = lang === "zh" ? 1 : 0;
    const dates = record.period
      .map(
        (date) => `<time datetime="${date}">${monthLabel(date, lang)}</time>`,
      )
      .join(" – ");
    const skills = record.stack
      ? `<ul class="chips">${record.stack.map((tool) => `<li class="chip chip--muted">${tool}</li>`).join("")}</ul>`
      : "";
    const courses = record.courses
      ? `<div><p class="career-course-label">${record.more[0][i]}</p><ul>${record.courses.map((course) => `<li>${course[i]}</li>`).join("")}</ul></div>`
      : "";
    const points = record.courses
      ? [record.summary]
      : [record.summary, ...record.more];
    return `<details class="role career-entry" id="career-${record.id}" ${first ? "open" : ""}>
      <summary>
        <span class="career-mark"><img src="assets/org/${record.id}.webp" alt="" width="120" height="72" loading="lazy"></span>
        <span class="career-who"><span class="role__title">${record.title[i]}</span><span class="role__org">${record.org[i]}</span></span>
        <span class="role__dates">${dates}</span>
        <span class="role__toggle" aria-hidden="true"></span>
      </summary>
      <div class="role__body">
        <ul>${points.map((point) => `<li>${point[i]}</li>`).join("")}</ul>
        ${courses}${skills}
      </div>
    </details>`;
  }

  function links({ lang, icon, external }) {
    const zh = lang === "zh";
    const mark = (id) =>
      `<img src="assets/${id}.svg" alt="" width="15" height="15">`;
    const chip = "chip chip--solid exp__chip";
    const pending = zh ? "简历 PDF 暂未提供" : "Résumé PDF not available yet";
    return `<div class="exp__links">
      <a class="${chip}" role="link" aria-disabled="true" tabindex="0" title="${pending}" aria-label="${pending}">${mark("document")}${zh ? "简历 PDF" : "Résumé PDF"}${icon("download", 10)}</a>
      ${external("https://www.linkedin.com/in/georgeluo404/", `${mark("linkedin")}LinkedIn${icon("external", 10)}`, chip)}
      ${external("https://github.com/GeorgeLuo404", `${mark("github")}GitHub${icon("external", 10)}`, chip)}
    </div>`;
  }

  function section(ctx, id, heading, headingZh, records, aside) {
    const zh = ctx.lang === "zh";
    const titleId = `career-title-${id}`;
    const display = zh
      ? `<div class="exp__title display" aria-hidden="true" lang="en"><span>${heading}</span></div>`
      : `<h2 class="exp__title display" id="${titleId}"><span>${heading}</span></h2>`;
    return `<section class="exp" id="${id}" aria-labelledby="${titleId}"><div class="frame">
      <span class="vline vline--l3" aria-hidden="true"></span>
      <div class="exp__head">
        <span class="vline vline--local" aria-hidden="true"></span>
        ${display}${id === "experience" ? links(ctx) : ""}
      </div>
      <div class="exp__top"><div class="exp__aside">
        ${zh ? `<h2 class="zh-heading" id="${titleId}">${headingZh}</h2>` : ""}
        <p>${aside[zh ? 1 : 0]}</p>
      </div></div>
      <div class="exp__body">
        ${chronology(records, ctx.lang, titleId)}
        <div class="exp__list"><div class="timeline">${records.map((record, n) => row(record, ctx.lang, n === 0)).join("")}</div></div>
      </div>
    </div></section>`;
  }
  window.renderCareer = (ctx) =>
    section(ctx, "experience", "Experience", "工作经历", careers, [
      "From product pages at Meizu to AI integrations at Starose AI.",
      "从魅族的产品页到 Starose AI 的应用集成。",
    ]) +
    section(ctx, "education", "Education", "教育经历", studies, [
      "Computer science in Zhuhai, an exchange in Kraków and AI at UNSW Sydney.",
      "本科在珠海，期间赴克拉科夫交换，硕士在悉尼主修人工智能。",
    ]);

  document.addEventListener(
    "toggle",
    (event) => {
      const entry = event.target;
      if (!entry.matches(".career-entry")) return;
      document
        .querySelector(`.career-track[aria-controls="${entry.id}"]`)
        ?.setAttribute("aria-expanded", String(entry.open));
    },
    true,
  );
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".career-track");
    if (!trigger) return;
    const entry = document.getElementById(
      trigger.getAttribute("aria-controls"),
    );
    entry.open = !entry.open;
    entry.querySelector("summary").focus({ preventScroll: true });
    if (
      entry.getBoundingClientRect().top < 60 ||
      entry.getBoundingClientRect().bottom > innerHeight
    )
      entry.scrollIntoView({ block: "nearest" });
  });
})();
