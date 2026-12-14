(() => {
  window.renderLetter = (ctx, wordmark) => {
    const { t, icon, email } = ctx;
    return `<section id="write" aria-labelledby="letter-title">
      <div class="letter-layout">
        ${wordmark}
        <div class="post-art" aria-hidden="true"><div class="ascii-box"><pre class="ascii flight"></pre></div></div>
        <form class="letter">
          <header><h2 id="letter-title">${t("Email me", "邮件联系我")}</h2>
          <a href="mailto:${email}">${email}</a></header>
          <label><span>${t("Name", "称呼")}</span><input name="name" autocomplete="name" placeholder="${t("Your name", "怎么称呼你？")}" maxlength="80" required></label>
          <label><span>${t("Email", "邮箱")}</span><input type="email" name="email" autocomplete="email" placeholder="alex@example.com" maxlength="160" required></label>
          <label class="letter-message"><span>${t("Message", "留言")}</span><textarea rows="4" name="message" maxlength="1200" placeholder="${t("Tell me about the role, your team, or a project you’d like to discuss.", "介绍一下岗位、团队或你想聊的项目。")}" required></textarea></label>
          <div class="letter-end"><p role="status">${t("Preview only. No email will be sent.", "仅供预览，不会发送邮件。")}</p>
          <button class="btn btn--signal" type="submit">${icon("send", 16)}${t("Send message", "发送留言")}</button></div>
        </form>
      </div>
    </section>`;
  };

  // The hero and full chat use the same prompts, labels and status.
  window.twinControls = (t) => {
    const defaultQuestion = t(
      "What have you built with AI?",
      "你用 AI 做过什么？",
    );
    const suggestions = [
      [
        t("Recent projects", "近期项目"),
        t("What have you worked on recently?", "你最近做过哪些项目？"),
      ],
      [
        t("Tech stack", "技术栈"),
        t("What's your tech stack?", "你用什么技术栈？"),
      ],
      [
        t("Start date", "到岗时间"),
        t("When can you start?", "你最快什么时候能到岗？"),
      ],
    ];
    const attrs = `autocomplete="off" aria-label="${t("Your question", "你的问题")}" placeholder="${defaultQuestion}"`;
    return {
      defaultQuestion,
      status: `<span class="twin__state">${t("Online", "在线")}</span>`,
      picks: suggestions
        .map(
          ([label, question]) =>
            `<button class="suggest" type="button" data-question="${question}">${label}</button>`,
        )
        .join(""),
      prompt: (multiline = false) => `<label class="twin__input">
        <span class="twin__prompt" aria-hidden="true">&gt;</span>
        ${multiline ? `<textarea ${attrs} name="question" rows="1" maxlength="800"></textarea>` : `<input ${attrs} maxlength="500">`}
        <span class="twin__hint" aria-hidden="true">${defaultQuestion}&#8288;<span class="caret"></span></span>
      </label>`,
    };
  };
  window.renderChat = (ctx) => {
    const { t, icon, twin } = ctx;
    return `<div class="frame twin-review">
      <div class="chat-layout">
        <div class="chat-art" aria-hidden="true">
          <div class="pond ascii-box">
            <canvas class="koi__mask"></canvas>
            <pre class="ascii" data-chat-koi></pre>
          </div>
        </div>
        <section class="dialogue" aria-label="${t("Chat preview", "对话预览")}">
          <div class="chat-info">
            <h1>${icon("chat", 16)}${t("AI Twin", "AI 分身")}</h1>
            ${twin.status}
          </div>
          <div class="conversation">
            <div class="chat-start">
              <h2>${t("Hi, I’m George’s AI twin.", "你好，我是罗卓君的 AI 分身。")}</h2>
              <p>${t("Ask about my work, the tools I use or how to reach me.", "可以问问我的项目经历、常用技术或联系方式。")}</p>
            </div>
            <div role="log" aria-live="polite" class="messages"></div>
          </div>
          <div class="twin__suggest chat-picks">${twin.picks}</div>
          <form class="ask-form">
            ${twin.prompt(true)}
            <button class="btn btn--signal" aria-label="${t("Send", "发送")}" type="submit">${icon("send", 18)}</button>
          </form>
          <p class="chat-hint">${t("Preview with sample replies. Questions stay on this page.", "演示使用预设回答，问题仅保留在当前页面。")}</p>
        </section>
      </div>
    </div>`;
  };

  function sample(ctx, question) {
    const { t, email, lang } = ctx;
    if (/email|mail|reach|contact|联系|邮箱/i.test(question))
      return t(`Email me at ${email}.`, `可以发邮件到 ${email}。`);
    if (/tool|stack|skill|技术|工具/i.test(question))
      return t(
        "I use TypeScript and React on the frontend, Next.js or Node.js for server work, and Python for AI projects.",
        "前端常用 TypeScript 和 React，服务端用 Next.js 或 Node.js，AI 项目也会用 Python。",
      );
    if (/when can you start|到岗/i.test(question))
      return t(
        "I’m usually available within a week of accepting an offer.",
        "一般在接受录用后一周内可以到岗。",
      );
    if (/recent|最近/i.test(question))
      return t(
        "I built the Starlink Automation website and admin system, from the initial design through deployment and client training.",
        "我最近独立交付了星链自动化官网和管理后台，从设计、开发到部署和客户培训都由我负责。",
      );
    if (/starlink|星链/i.test(question))
      return window.reviewProjects[0].bullets
        .map((item) => item[lang])
        .join(lang === "zh" ? "" : " ");
    if (/ai|twin|分身|人工智能/i.test(question))
      return t(
        "I connected this portfolio to DeepSeek and built the side panel for CodeArmour, a VS Code extension that explains potential issues using local models.",
        "我为作品集接入了 DeepSeek，还负责 CodeArmour 的 VS Code 侧边栏，用本地模型解释代码中的潜在问题。",
      );
    return t(
      "Try a suggested question or ask about my AI work, Starlink or how to reach me.",
      "可以试试下方的推荐问题，或问问我的 AI 项目、星链自动化和联系方式。",
    );
  }
  window.setupTerminal = (ctx, question) => {
    const letter = document.querySelector(".letter");
    if (letter) {
      for (const field of [
        letter.elements.namedItem("name"),
        letter.elements.message,
      ]) {
        field.addEventListener("input", () => {
          field.setCustomValidity(
            field.value && !field.value.trim()
              ? ctx.t("Please enter some text.", "请输入内容。")
              : "",
          );
        });
      }
      const note = letter.querySelector('[role="status"]');
      const hint = note.textContent;
      letter.addEventListener("input", () => {
        note.textContent = hint;
      });
      letter.addEventListener("submit", (event) => {
        event.preventDefault();
        note.textContent = ctx.t(
          "Form validated. No email sent in preview.",
          "表单验证通过。预览模式未发送邮件。",
        );
      });
      return;
    }
    const form = document.querySelector(".ask-form");
    const input = form.elements.question;
    const messages = document.querySelector(".messages");
    const conversation = document.querySelector(".conversation");
    const layout = document.querySelector(".chat-layout");
    const controls = layout.querySelectorAll(
      ".chat-picks button, .ask-form button",
    );
    // Follow the latest response through a keyboard or orientation change,
    // but leave a reader who scrolled back in the history alone.
    const nearBottom = () =>
      conversation.scrollHeight -
        conversation.scrollTop -
        conversation.clientHeight <
      40;
    let following = true;
    conversation.addEventListener("scroll", () => {
      following = nearBottom();
    });
    new ResizeObserver(() => {
      if (following) conversation.scrollTop = conversation.scrollHeight;
    }).observe(conversation);
    function entry(role, speaker, text) {
      const block = document.createElement("p");
      block.className = role;
      const who = document.createElement("span");
      who.className = "sr-only";
      who.textContent = `${speaker} `;
      block.append(who, document.createTextNode(text));
      messages.append(block);
      return block;
    }

    function reply(q, focus = true) {
      if (!q.trim() || layout.hasAttribute("data-thinking")) return;
      const start = performance.now();
      layout.classList.add("started");
      layout.setAttribute("data-thinking", "");
      for (const button of controls) button.disabled = true;
      entry("visitor", ctx.t("You", "你"), q);
      const answer = entry("answer", ctx.t("AI twin", "AI 分身"), "");
      const body = document.createElement("span");
      body.innerHTML = `<span class="sr-only">${ctx.t("Thinking", "思考中")}</span><span class="thinking-dots" aria-hidden="true"><i></i><i></i><i></i></span>`;
      const timer = document.createElement("small");
      timer.className = "elapsed";
      timer.setAttribute("aria-hidden", "true");
      const seconds = () => ((performance.now() - start) / 1000).toFixed(1);
      const update = () => {
        const duration = seconds();
        timer.textContent = ctx.t(
          `Thinking · ${duration}s`,
          `思考中 · ${duration} 秒`,
        );
      };
      update();
      answer.append(body, timer);
      const tick = setInterval(update, 100);
      if (focus && !matchMedia("(pointer: coarse)").matches)
        input.focus({ preventScroll: true });
      conversation.scrollTop = conversation.scrollHeight;
      // Model the wait for first text locally. No visitor prompt leaves the preview.
      setTimeout(() => {
        const follow = nearBottom();
        clearInterval(tick);
        layout.removeAttribute("data-thinking");
        for (const button of controls) button.disabled = false;
        const duration = seconds();
        body.textContent = sample(ctx, q);
        timer.textContent = ctx.t(
          `Thought for ${duration}s`,
          `思考用时 ${duration} 秒`,
        );
        timer.removeAttribute("aria-hidden");
        if (follow) conversation.scrollTop = conversation.scrollHeight;
      }, 3200);
    }
    for (const button of document.querySelectorAll(".chat-picks button")) {
      button.addEventListener("click", () =>
        reply(button.dataset.question, false),
      );
    }
    // Keep previously shared sample URLs working without exposing visitor text.
    const examples = new Map([
      ["ai", ctx.twin.defaultQuestion],
      ["tools", ctx.t("Which tools do you use?", "你常用哪些技术？")],
      ["starlink", ctx.t("Tell me about Starlink.", "聊聊星链自动化。")],
    ]);
    const initial =
      question ||
      examples.get(new URLSearchParams(location.search).get("prompt"));
    if (initial) reply(initial, false);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (layout.hasAttribute("data-thinking")) return;
      reply(input.value.trim() || ctx.twin.defaultQuestion);
      form.reset();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        form.requestSubmit();
      }
    });
  };
})();
