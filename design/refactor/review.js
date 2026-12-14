(() => {
  const params = new URLSearchParams(location.search);
  const root = document.documentElement;
  const lang = root.lang === "en" ? "en" : "zh";
  const project =
    params.get("page") === "project"
      ? window.reviewProjects.find((item) => item.id === params.get("slug"))
      : undefined;
  let page = project
    ? "project"
    : params.get("page") === "chat"
      ? "chat"
      : "home";
  const slug = project?.id;
  const t = (en, zh) => (lang === "en" ? en : zh);
  const name = t("George Luo", "罗卓君");
  const email = "georgeluo404@gmail.com";
  const wechat = "georgeluo38";
  const newTab = t("opens in a new tab", "在新标签页打开");
  const sections = [
    ["skills", t("Skills", "技能")],
    ["work", t("Work", "项目")],
    ["experience", t("Experience", "工作经历")],
    ["contact", t("Contact", "联系")],
  ];

  function url(nextPage, nextSlug, options = {}) {
    const target = new URLSearchParams({
      lang: options.lang || lang,
    });
    if (nextPage !== "home") target.set("page", nextPage);
    if (nextSlug) target.set("slug", nextSlug);
    if (root.dataset.theme) target.set("theme", root.dataset.theme);
    if (params.has("grid")) target.set("grid", "");
    if (params.has("static")) target.set("static", "");
    return `index.html?${target}`;
  }

  function homeSection(id) {
    return page === "home" ? `#${id}` : `${url("home")}#${id}`;
  }
  const sectionLinks = () =>
    sections.map(([id, label]) => {
      const href = homeSection(id);
      return `<a href="${href}">${label}</a>`;
    });
  const screenOnly = (text) => `<span class="sr-only">${text}</span>`;
  const icon = (id, size) =>
    `<span aria-hidden="true" data-px="${id}" data-size="${size}"></span>`;
  const external = (href, label, cls = "") =>
    `<a class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${label}${screenOnly(` (${newTab})`)}</a>`;
  function languages() {
    return ["en", "zh"]
      .map(
        (code) =>
          `<a data-review-switch lang="${code === "zh" ? "zh-CN" : "en"}" hreflang="${code}" href="${url(page, slug, { lang: code })}" ${code === lang ? 'aria-current="page"' : ""}>${code === "en" ? "EN" : "中文"}</a>`,
      )
      .join("");
  }
  const chips = [
    t("AI integration", "AI 应用开发"),
    t("Full-stack", "全栈开发"),
    t("Open to roles", "正在求职"),
  ];
  const chatLink = (label, cls) =>
    `<a class="${cls}" href="${url("chat")}">${label}</a>`;
  const twin = window.twinControls(t);
  const ask = t("Ask my AI twin", "问我的 AI 分身");

  function header() {
    return `<a class="review-skip" href="#content">${t("Skip to content", "跳到正文")}</a>
      <header class="nav">
        <div class="frame">
          <span class="vline vline--l3 nav__line" aria-hidden="true"></span>
          <a class="nav__brand" href="${homeSection("top")}"><span class="mark mark--sm">${icon("mark", 12)}</span>${t("<b>George Luo</b>", '<span class="zh-name">罗卓君</span>')}</a>
          <nav class="nav__links" aria-label="${t("Sections", "页面分区")}">${sectionLinks().join("")}</nav>
          <div class="nav__tools">
            <nav class="lang" aria-label="${t("Language", "语言")}">${languages()}</nav>
            <button class="theme-toggle" type="button" data-theme-toggle data-label-light="${t("Switch to light theme", "切换到浅色模式")}" data-label-dark="${t("Switch to dark theme", "切换到深色模式")}">${icon("moon", 14)}</button>
            ${page === "chat" ? `<a class="nav__ask chat-close" href="${url("home")}" aria-label="${t("Close chat", "关闭对话")}">${icon("close", 14)}<span class="close-label">${t("Close chat", "关闭对话")}</span></a>` : chatLink(icon("chat", 15) + ask, "nav__ask")}
            ${page === "chat" ? "" : `<button class="nav__menu" type="button" aria-label="${t("Menu", "菜单")}" aria-controls="review-menu" aria-expanded="false" data-menu>${icon("menu", 16)}</button>`}
          </div>
          <nav class="nav__sheet" id="review-menu" aria-label="${t("Menu", "菜单")}">${sectionLinks().join("")}${page === "chat" ? `<a class="nav__sheet-ask" href="${url("home")}">${t("Close chat", "关闭对话")}</a>` : chatLink(ask, "nav__sheet-ask")}</nav>
        </div>
      </header>`;
  }

  function hero() {
    return `<section id="top" class="hero" aria-labelledby="hero-title"><div class="frame">
      <span class="hero__vline" aria-hidden="true"></span><span class="hero__vline hero__vline--2" aria-hidden="true"></span><span class="hero__vline hero__vline--3" aria-hidden="true"></span>
      <h1 id="hero-title" class="hero__title display">${screenOnly(t("AI / Web Engineer", "AI 应用开发工程师（全栈）"))}<span lang="en" aria-hidden="true"><span class="hl hl--ai">AI <span class="slash">/</span></span> <span class="hl hl--web">Web</span><span class="hl hl--eng">Engineer</span></span></h1>
      <ul class="hero__chips" aria-label="${t("Focus", "重点")}">${chips.map((chip) => `<li class="chip">${chip}</li>`).join("")}</ul>
      <div class="hero__side">
        <div class="hero__intro"><p class="hero__intro-text">${t("I'm George Luo, an <mark>AI and web engineer</mark> in Shenzhen. I've built product landing pages at Meizu and admin systems at Seasun Games, and now I bring LLMs into web apps.", "我是罗卓君，一名在深圳工作的 <mark>AI 应用开发工程师（全栈）</mark>。在魅族负责过手表和手机产品页，在西山居负责过展会管理后台的前后端，现在专注把大模型接入 Web 项目。")}</p><span class="mark hero__mark" aria-hidden="true">${icon("mark", 42)}</span></div>
        <figure class="hero__art" data-koi data-state="koi" data-art="koi">
          <div class="koi ascii-box"><canvas class="koi__mask" aria-hidden="true"></canvas><pre class="ascii" aria-hidden="true"></pre><img class="koi__photo" data-src="../assets/george.jpg" alt="${t("George Luo giving a thumbs-up at a coastal lookout", "罗卓君在海边观景台竖起大拇指")}" width="1040" height="976" /></div>
          <figcaption>
            <button class="btn btn--signal koi__toggle" type="button" data-koi-toggle><span data-toggle-mode="koi">${icon("face", 16)}${t("Show my face", "我长啥样")}</span><span data-toggle-mode="face">${icon("fish", 14)}${t("Show koi", "看锦鲤")}</span></button>
            <span data-when="koi"><b>${t("Fig. 1", "图 1")}</b><span>${t("Two koi", "两条锦鲤")}<span class="koi-count"> · <span data-koi-count></span> ${t("characters", "个字符")}</span></span></span>
            <span data-when="face"><b>${t("Fig. 2", "图 2")}</b>${name}</span>
          </figcaption>
        </figure>
      </div>
      <div class="hero__statement"><p>${t("I build web products end to end, from the database to the scroll animation, and I integrate AI into them.", "从数据库到页面动效，我都自己写，也把 AI 接进我开发的项目里。")}</p></div>
      <div class="hero__stage"><svg class="stage__lines" aria-hidden="true"></svg><div class="stage__back stage__back--panel" aria-hidden="true"></div><div class="stage__back stage__back--signal" aria-hidden="true">${icon("chat", 16)}</div>
        <div class="twin" id="twin">
          <div class="twin__head">
            <span class="twin__title">${icon("chat", 14)} ${ask}</span>
            ${twin.status}
          </div>
          <form class="twin__body">
            ${twin.prompt()}
            <div class="twin__suggest">${twin.picks}</div>
            <div class="twin__foot"><span>${t("Answers come from my résumé and projects, and can be wrong.", "回答基于我的公开资料，可能有误。")}</span>
              <button type="submit" class="btn btn--signal">${t("Ask", "提问")}${icon("send", 11)}</button>
            </div>
          </form>
        </div>
      </div>
      <a href="#skills" class="hero__scroll">${t("Explore skills", "查看技能")} ${icon("down", 11)}</a>
    </div></section>`;
  }

  function contact() {
    const wechatLogo =
      '<img class="wechat-logo" src="assets/wechat.svg" width="18" height="18" alt="">';
    const wechatLabel = t("WeChat", "微信");
    const panel = `<dialog class="wechat-panel" id="wechat-panel" aria-labelledby="wechat-heading" aria-describedby="wechat-instructions">
       <div>
         <header class="wechat-head">
           <h3 id="wechat-heading">${wechatLogo}${wechatLabel}</h3>
           <button type="button" aria-label="${t("Close", "关闭")}" data-dismiss>${icon("close", 14)}</button>
         </header>
         <div class="wechat-body">
           <p id="wechat-instructions">${t("Scan in WeChat or copy my ID.", "用微信扫一扫，或复制我的微信号。")}</p>
           <img class="wechat-qr" width="245" height="245" src="assets/wechat-qr.svg" alt="${t("George Luo’s WeChat QR code", "罗卓君的微信二维码")}">
           <div class="wechat-id">
             <code>${wechat}</code>
             <button type="button" class="btn btn--signal" data-copy-id>${icon("copy", 14)}<span aria-live="polite">${t("Copy ID", "复制微信号")}</span></button>
           </div>
         </div>
       </div>
    </dialog>`;
    const graphic =
      "<span>Hiring an<span class='cta__spark' data-px='spark' data-size='28' aria-hidden='true'></span></span> <span>AI / Web Engineer?</span>";
    const title =
      lang === "en"
        ? `<h2 class="cta__title" id="contact-title">${graphic}</h2>`
        : `<p class="cta__title" lang="en" aria-hidden="true">${graphic}</p>`;
    return `<section id="contact" class="cta review-contact" aria-labelledby="contact-title"><div class="frame">
      <div class="cta__art ascii-box" aria-hidden="true"><pre class="ascii ascii--faint" data-ascii="ripples"></pre></div>
      <div class="cta__head" lang="en"><span class="cta__brace" aria-hidden="true">{</span>${title}<span class="cta__brace" aria-hidden="true">}</span></div>
      ${lang === "zh" ? '<h2 class="cta__zh zh-heading" id="contact-title">在找 AI <wbr>应用开发工程师<wbr>（全栈）？</h2>' : ""}
      <p class="cta__text">${t("Full-time, remote or on-site. Email is the fastest way to reach me, and my AI twin can answer the basics any time.", "我在看全职机会：深圳坐班或远程均可，接受录用后一周内可以到岗。国内加微信最快，海外请发邮件；也可以先问我的 AI 分身。")}</p>
      <div class="cta__actions"><a class="btn btn--signal" href="#write">${icon("mail", 14)}${t("Email me", "邮件联系")}</a><button class="btn btn--line" type="button" aria-haspopup="dialog" aria-controls="wechat-panel" aria-expanded="false">${wechatLogo}${wechatLabel}</button>${chatLink(icon("chat", 14) + ask, "btn btn--line")}</div>
      ${panel}
    </div></section>`;
  }

  function setupWechat() {
    const panel = document.getElementById("wechat-panel");
    const trigger = document.querySelector('[aria-controls="wechat-panel"]');
    const copy = panel.querySelector("[data-copy-id]");
    const label = copy.querySelector("[aria-live]");
    const initial = label.textContent;
    let timer;
    trigger.addEventListener("click", () => {
      if (panel.open) {
        panel.close();
        return;
      }
      trigger.setAttribute("aria-expanded", "true");
      panel.showModal();
    });
    panel
      .querySelector("[data-dismiss]")
      .addEventListener("click", () => panel.close());
    panel.addEventListener("click", (event) => {
      if (event.target === panel) panel.close();
    });
    panel.addEventListener("close", () => {
      clearTimeout(timer);
      label.textContent = initial;
      trigger.setAttribute("aria-expanded", "false");
      trigger.focus({ preventScroll: true });
    });
    copy.addEventListener("click", async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(wechat);
        label.textContent = t("Copied", "已复制");
      } catch {
        const range = document.createRange();
        range.selectNodeContents(panel.querySelector("code"));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        label.textContent = t("ID selected", "已选中");
      }
      timer = setTimeout(() => {
        label.textContent = initial;
      }, 2500);
    });
  }

  function footer() {
    const wordmark = `<div class="footer__head"><span class="vline vline--l2" aria-hidden="true"></span><div class="footer__art ascii-box" aria-hidden="true"><pre class="ascii ascii--faint" data-koi-still="58"></pre></div>
        <p class="footer__name display" lang="en" aria-hidden="true"><span class="n1">George</span><span class="n2">Luo</span></p>
        ${chips.map((chip, i) => `<span aria-hidden="true" class="chip chip--solid footer__chip footer__chip--${i + 1}">${chip}</span>`).join("")}
      </div>`;
    return `<footer class="footer review-footer" id="footer"><div class="frame">
      ${page === "home" ? window.renderLetter(ctx, wordmark) : wordmark}
      <div class="footer__body"><nav class="footer__nav" aria-label="${t("On this site", "本站导航")}">${[`<a href="${homeSection("top")}">${t("Home", "首页")}</a>`, ...sectionLinks()].join(' <span class="slash" aria-hidden="true">/</span> ')}</nav>
        <div class="footer__col"><h3>${t("Elsewhere", "其他平台")}</h3>${external("https://github.com/GeorgeLuo404", "GitHub")}${external("https://www.linkedin.com/in/georgeluo404/", "LinkedIn")}</div>
        <div class="footer__col"><h3>${t("Contact", "联系")}</h3><a href="mailto:${email}">${email}</a><span>${t("WeChat", "微信")} · ${wechat}</span></div>
      </div><div class="footer__base"><span>© 2026 George Luo</span><span>${t("Layout after Hegia, a concept by Faza Dzikrulloh", "布局参考 Faza Dzikrulloh 的 Hegia 概念设计")}</span><nav aria-label="${t("Language", "语言")}">${languages()}</nav><a href="#review">${t("Back to top", "回到顶部")}</a></div>
    </div></footer>`;
  }

  const ctx = { lang, url, icon, external, email, t, twin };
  // Pass a typed question in memory, never through the URL or browser storage.
  function askQuestion(question) {
    history.pushState(null, "", url("chat"));
    page = "chat";
    renderPage(question);
    document.dispatchEvent(new Event("review:chat"));
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelector("#content").focus({ preventScroll: true });
    window.addEventListener("popstate", () => {
      if (new URLSearchParams(location.search).get("page") !== "chat")
        location.reload();
    });
  }
  function renderPage(question) {
    const main =
      page === "home"
        ? `${hero()}${window.renderSkills(ctx)}${window.renderWorkSection(ctx)}${window.renderCareer(ctx)}${contact()}`
        : page === "chat"
          ? window.renderChat(ctx)
          : window.renderProject(ctx, project);
    document.getElementById("review").innerHTML =
      `${header()}<main id="content" tabindex="-1">${main}</main>${page === "chat" ? "" : footer()}`;
    if (page === "home") {
      setupWechat();
      const starter = document.querySelector("#twin form");
      const input = starter.querySelector("input");
      starter.addEventListener("submit", (event) => {
        event.preventDefault();
        askQuestion(input.value.trim() || twin.defaultQuestion);
      });
      for (const button of starter.querySelectorAll("[data-question]")) {
        button.addEventListener("click", () =>
          askQuestion(button.dataset.question),
        );
      }
    }
    if (project) window.setupProject();
    else window.setupTerminal(ctx, question);
    const title =
      page === "home" ? name : document.querySelector("h1").textContent.trim();
    document.title = `${title} · ${t("Design review", "设计预览")}`;
  }
  renderPage();

  // Match the reader's current section when switching languages.
  function updateSwitchLinks() {
    const currentSection =
      page === "home" &&
      [
        "write",
        "footer",
        "contact",
        "education",
        "experience",
        "work",
        "skills",
        "top",
      ].find(
        (id) => document.getElementById(id)?.getBoundingClientRect().top <= 110,
      );
    for (const link of document.querySelectorAll("a[data-review-switch]")) {
      const target = new URL(link.href);
      if (root.dataset.theme)
        target.searchParams.set("theme", root.dataset.theme);
      if (currentSection) target.hash = currentSection;
      link.href = target.href;
    }
  }
  document.addEventListener("pointerdown", updateSwitchLinks);
  document.addEventListener("focusin", updateSwitchLinks);
  // Internal navigation links created before a theme switch should carry the new theme.
  new MutationObserver(() => {
    for (const link of document.querySelectorAll('a[href*="index.html?"]')) {
      const target = new URL(link.href);
      target.searchParams.set("theme", root.dataset.theme);
      link.href = target.href;
    }
    const here = new URL(location.href);
    here.searchParams.set("theme", root.dataset.theme);
    history.replaceState(null, "", here);
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  const nav = document.querySelector(".nav");
  function closeMenu() {
    nav.classList.remove("is-open");
    nav.querySelector("[data-menu]").setAttribute("aria-expanded", "false");
  }
  document.getElementById("review-menu").addEventListener("click", closeMenu);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeMenu();
      nav.querySelector("[data-menu]").focus();
    }
  });
})();
