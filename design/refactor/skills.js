(() => {
  const groups = [
    {
      label: ["Coding agents", "编程智能体"],
      tools: [
        ["Codex", "codex"],
        ["Claude Code", "claudecode"],
        ["Antigravity", "antigravity"],
        ["Cursor", "cursor"],
        ["DeepSeek Harness", "deepseek"],
        ["WorkBuddy", "workbuddy"],
      ],
    },
    {
      label: ["Languages", "编程语言"],
      tools: [
        ["Python", "python"],
        ["TypeScript", "typescript"],
        ["JavaScript", "javascript"],
      ],
    },
    {
      label: ["Frameworks", "框架与运行时"],
      tools: [
        ["React", "react"],
        ["Next.js", "nextdotjs"],
        ["Node.js", "nodedotjs"],
        ["Express.js", "express"],
        ["FastAPI", "fastapi"],
        ["GraphQL", "graphql"],
      ],
    },
    {
      label: ["Databases", "数据库"],
      tools: [
        ["PostgreSQL", "postgresql"],
        ["MySQL", "mysql"],
        ["Redis", "redis"],
        ["MongoDB", "mongodb"],
        ["Prisma", "prisma"],
        ["Supabase", "supabase"],
      ],
    },
    {
      label: ["Cloud & DevOps", "云平台与 DevOps"],
      tools: [
        ["Vercel", "vercel"],
        ["Hostinger", "hostinger"],
        ["Render", "render"],
        ["Docker", "docker"],
        ["Git", "git"],
        ["GitHub Actions", "githubactions"],
      ],
    },
    {
      label: ["AI / ML", "人工智能与机器学习"],
      tools: [
        ["LLM APIs", "llm-apis"],
        ["LangGraph", "langgraph"],
        ["RAG", "rag"],
        ["PyTorch", "pytorch"],
        ["ResNet", "resnet"],
        ["YOLO", "yolo"],
      ],
    },
    {
      label: ["Testing", "测试"],
      tools: [
        ["Jest", "jest"],
        ["Cypress", "cypress"],
      ],
    },
  ];

  function renderGroup(group, language) {
    const tools = group.tools
      .map(
        ([name, icon]) => `
      <li class="toolbox-tool">
        <img class="toolbox-mark" src="assets/skills/${icon}.svg" alt="" width="30" height="30">
        <span lang="en">${name}</span>
      </li>`,
      )
      .join("");
    return `<div class="toolbox-group">
      <h3 class="toolbox-category">${group.label[language]}</h3>
      <ul class="toolbox-tools" role="list">${tools}</ul>
    </div>`;
  }

  window.renderSkills = ({ lang }) => {
    const language = lang === "zh" ? 1 : 0;
    return `<section class="skills" id="skills" aria-labelledby="skills-title">
          <div class="frame">
            <div class="skills__art skills__art--left ascii-box" aria-hidden="true">
              <pre class="ascii ascii--faint" data-ascii="ring"></pre>
            </div>
            <div class="skills__art skills__art--right ascii-box" aria-hidden="true">
              <pre class="ascii ascii--faint" data-ascii="orbit"></pre>
            </div>
            <h2 class="skills__heading${language ? " zh-heading" : ""}" id="skills-title">${language ? "技能" : "Skills"}</h2>
            <div class="skills__stack">
              <span class="skills__deco skills__deco--spark" data-px="spark" data-size="40" aria-hidden="true"></span>
              <ul class="skill-lines" lang="en"${language ? ' aria-hidden="true"' : ""}>
                <li>AI apps</li>
                <li>
                  <span>Full-stack</span>
                  <span class="split" aria-hidden="true"></span>
                  <span class="paren" aria-hidden="true">(</span>
                  <span class="skill-thumb" aria-hidden="true">
                    <span class="ascii-box"><pre class="ascii" data-ascii="cube"></pre></span>
                  </span>
                  <span class="paren" aria-hidden="true">)</span>
                  <span>web</span>
                  <span class="mark" aria-hidden="true"><span data-px="mark" data-size="22"></span></span>
                </li>
                <li>Motion &amp; UI</li>
              </ul>
              <span class="skills__deco skills__deco--carets" data-px="carets" data-size="44" aria-hidden="true"></span>
            </div>
            <div class="toolbox-groups">${groups.map((group) => renderGroup(group, language)).join("")}</div>
          </div>
        </section>`;
  };
})();
