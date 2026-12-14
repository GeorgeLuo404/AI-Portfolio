// Copy for the design review, drawn from the bilingual public project records.
(() => {
  const text = (en, zh) => ({ en, zh });
  window.reviewProjects = [
    {
      id: "starlink",
      name: text("Starlink Automation", "星链自动化"),
      caption: text("Company website", "企业官网"),
      extra: [
        {
          image: "assets/starlink-admin.jpg",
          caption: text("Services editor", "业务能力管理"),
          alt: text(
            "The admin table shows the order and publication status of five services.",
            "后台列出五项业务的展示顺序与发布状态。",
          ),
        },
      ],
      title: text("Starlink Automation website", "星链自动化"),
      summary: text(
        "A company website and admin system for a Shenzhen industrial-automation firm, covering its services, case studies, news, downloads, and enquiries.",
        "为深圳一家工业自动化企业开发官网和管理后台，方便团队发布案例、更新资料和处理客户询盘。",
      ),
      part: text(
        "Client project, solo. I took it from requirements and design to deployment, trained the client, and handed it over.",
        "这个项目由我独立交付，从需求梳理、设计和开发，到上线、客户培训与交接。",
      ),
      kind: text("Client project", "客户项目"),
      year: "2026",
      span: text("July – August 2026", "2026 年 7 至 8 月"),
      image: "../assets/projects/starlink.png",
      alt: text(
        "Starlink Automation’s home page and industrial production cell.",
        "星链自动化首页与自动化生产单元。",
      ),
      bullets: [
        text(
          "Designed and built both the customer-facing site and the tools staff use to publish content and manage enquiries.",
          "设计并开发前台的业务展示页和后台的内容编辑、媒体管理与询盘功能。",
        ),
        text(
          "Handled the project solo, from gathering requirements to training the client and handing over the site.",
          "独立对接客户需求、部署上线，并在交接时培训后台使用人员。",
        ),
      ],
      details: [
        text(
          "Staff can drag services into the order they want on the website. The editor saves the new order as soon as they drop a row.",
          "编辑人员拖动后台的业务条目，松手即保存，官网也会按新的顺序展示。",
        ),
        text(
          "I save all row positions in one PostgreSQL transaction through Prisma. Once it succeeds, Next.js refreshes the public pages.",
          "通过 Prisma 在同一个 PostgreSQL 事务中更新所有条目的顺序，保存成功后再让 Next.js 刷新前台页面。",
        ),
      ],
      stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Tailwind CSS"],
      live: "https://starlinkautomation.space/",
      source: "https://github.com/GeorgeLuo404/starlink-automation",
    },
    {
      id: "ai-twin",
      name: text("Portfolio & AI twin", "作品集与 AI 分身"),
      caption: text("Portfolio home", "作品集首页"),
      extra: [
        {
          image: "assets/ai-twin-chat.png",
          caption: text("AI twin chat", "AI 分身对话页"),
          alt: text(
            "The AI twin’s opening message, suggested questions and chat input in dark mode.",
            "深色模式下的 AI 分身开场白、推荐问题和输入框。",
          ),
        },
      ],
      title: text("This portfolio and its AI twin", "这个作品集和我的 AI 分身"),
      summary: text(
        "This site, in English and Chinese, with a chat that answers as me from my public profile. It's tested against on-topic, off-topic, and jailbreak questions, and it loads in mainland China without a VPN.",
        "本站即该项目：中英双语，AI 分身基于公开资料作答；测试集覆盖正常提问、无关问题与越狱提问；中国大陆可直连访问。",
      ),
      part: text("Personal project, solo.", "这是我独立完成的个人项目。"),
      kind: text("Personal project", "个人项目"),
      year: "2026",
      span: text("March 2026 – present", "2026 年 3 月至今"),
      image: "../assets/projects/ai-twin.png",
      alt: text(
        "The portfolio’s AI / Web Engineer headline and two koi drawn in characters.",
        "作品集首页的大标题与两条字符锦鲤。",
      ),
      bullets: [
        text(
          "Built this bilingual portfolio and drew its swimming koi in characters.",
          "独立开发这个双语作品集，用字符绘制游动的锦鲤。",
        ),
        text(
          "Connected the chat to DeepSeek so it can answer from my public profile.",
          "接入 DeepSeek，让 AI 分身根据我的公开资料作答。",
        ),
      ],
      details: [
        text(
          "The full public profile fits in the prompt. The AI SDK streams each answer as it arrives.",
          "公开资料完整放入提示词，使用 AI SDK 逐段输出回答。",
        ),
        text(
          "Test questions cover portfolio facts, unrelated topics and attempts to override the chat’s instructions.",
          "测试集涵盖履历事实、无关话题以及试图覆盖分身指令的问题。",
        ),
      ],
      stack: ["Next.js", "TypeScript", "AI SDK", "DeepSeek", "next-intl"],
      live: "https://georgeluo.dev/",
      source: "https://github.com/GeorgeLuo404/AI-Portfolio",
    },
    {
      id: "codearmour",
      caption: text("VS Code side panel", "VS Code 侧边栏"),
      title: text("CodeArmour", "CodeArmour"),
      summary: text(
        "A VS Code extension that flags likely security flaws in code and explains them, using models that run on the developer's own machine.",
        "VS Code 扩展：本地模型静态扫描代码中的潜在漏洞并生成解释。",
      ),
      part: text(
        "UNSW capstone, team of four, with a client. I built the extension's side panel and connected it to the local models.",
        "这是 UNSW 的校企合作毕业设计。我们四人一组，我负责扩展侧边栏及本地模型接口。",
      ),
      kind: text("University capstone", "毕业设计"),
      year: "2024",
      span: text("May – August 2024", "2024 年 5 至 8 月"),
      image: "../assets/projects/codearmour.png",
      alt: text(
        "CodeArmour in VS Code, showing a flagged line and the model’s explanation.",
        "CodeArmour 在 VS Code 中标记代码行，并在侧边栏显示模型解释。",
      ),
      bullets: [
        text(
          "Built the VS Code side panel for a four-person UNSW capstone team.",
          "在 UNSW 四人毕业设计团队中负责 VS Code 扩展侧边栏。",
        ),
        text(
          "Connected it to local models that flag potential flaws and explain the findings.",
          "接入本地模型，在编辑器中展示潜在代码漏洞及解释。",
        ),
      ],
      details: [
        text(
          "My TypeScript webview communicates with a local Python service over HTTP. My teammates trained the models.",
          "TypeScript Webview 通过 HTTP 请求 Python 模型服务，模型训练由队友负责。",
        ),
      ],
      stack: ["TypeScript", "VS Code API", "Webview", "Python"],
      source: "https://github.com/GeorgeLuo404/CodeArmour",
    },
    {
      id: "meizu-watch",
      caption: text("Desktop product page", "桌面端产品页"),
      title: text("Meizu Watch", "魅族全智能手表"),
      summary: text(
        "A product page for Meizu Watch. Scrolling through the page reveals the watch face, sensors and fitness features.",
        "魅族全智能手表产品介绍页。随着页面滚动，依次展示表盘、传感器和运动功能。",
      ),
      part: text(
        "At Meizu, I built separate desktop and mobile pages and used GSAP 3 to sync the animations with scrolling.",
        "我在魅族负责桌面端与移动端两个版本的开发，用 GSAP 3 实现跟随滚动播放的动效。",
      ),
      kind: text("Meizu · Product website", "魅族 · 产品官网"),
      year: "2021",
      span: text("2021", "2021 年"),
      image: "assets/meizu-watch.webp",
      alt: text(
        "Two Meizu Watches overlap against the black background of the product page.",
        "魅族手表产品页上，两款手表交叠展示在黑色背景上。",
      ),
      bullets: [
        text(
          "Built the desktop and mobile product pages at Meizu.",
          "在魅族负责手表产品介绍页的桌面端和移动端开发。",
        ),
        text(
          "Used React and GSAP 3 to animate product demonstrations as visitors scroll.",
          "使用 React 与 GSAP 3，让产品演示动画随页面滚动播放。",
        ),
      ],
      details: [
        text(
          "The two layouts live at different URLs. This portfolio opens the mobile page on small screens so visitors see the version designed for their device.",
          "两个版本使用独立网址。在小屏幕上点击「访问网站」，作品集会直接打开为手机设计的版本。",
        ),
      ],
      stack: ["React", "JavaScript", "GSAP 3", "HTML", "CSS"],
      live: "https://www.meizu.com/meizuwatch/summary/",
      mobile: "https://m.meizu.com/meizuwatch/summary/",
    },
  ];
})();
