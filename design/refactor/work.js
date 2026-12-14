(() => {
  const projects = window.reviewProjects;
  const pick = (ctx, en, zh) => (ctx.lang === "zh" ? zh : en);
  const escapeHtml = (value) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const text = (ctx, label) => escapeHtml(label[ctx.lang]);

  function bullets(ctx, items) {
    return `<ul class="rw-bullets">${items.map((item) => `<li>${text(ctx, item)}</li>`).join("")}</ul>`;
  }

  const github =
    '<img class="gh-mark" width="16" height="16" alt="" src="assets/github.svg">';
  const documentIcon =
    '<img class="rw-document" src="assets/document.svg" width="16" height="16" alt="">';

  // Both the screenshot and the Visit site action follow the viewport.
  function destination(ctx, project, label, cls) {
    if (!project.mobile)
      return ctx.external(project.live ?? project.source, label, cls);
    return (
      ctx.external(project.live, label, `${cls} rw-desktop-link`) +
      ctx.external(project.mobile, label, `${cls} rw-mobile-link`)
    );
  }

  function projectLinks(ctx, project, home = false) {
    const links = [];
    if (home) {
      links.push(
        `<a class="btn btn--lg btn--signal" href="${ctx.url("project", project.id)}">${documentIcon}${pick(ctx, "Details", "项目详情")}</a>`,
      );
    } else if (project.live) {
      links.push(
        destination(
          ctx,
          project,
          `${pick(ctx, "Visit site", "访问网站")} ${ctx.icon("external", 10)}`,
          "btn btn--lg btn--signal",
        ),
      );
    }
    if (project.source) {
      links.push(
        ctx.external(
          project.source,
          `${github}${pick(ctx, "Source code", "源码")}`,
          "btn btn--lg btn--line",
        ),
      );
    }
    return `<div class="${home ? "project__actions" : "rw-links"}">${links.join("")}</div>`;
  }

  function shot(ctx, project) {
    const base = project.image.slice(0, project.image.lastIndexOf("."));
    const label = project.live
      ? pick(ctx, "Visit site", "访问网站")
      : pick(ctx, "Source code", "源码");
    const art = `<img class="screen__px screen__px--light" loading="lazy" src="${base}-light.png" alt="">
      <img class="screen__px screen__px--dark" loading="lazy" src="${base}-dark.png" alt="">`;
    const preview = `<span class="rw-image">
      ${art}<img class="screen__shot" loading="lazy" src="${project.image}" alt="">
      <span class="rw-launch">${ctx.icon("external", 12)}</span>
      </span><span class="sr-only">${label} · ${text(ctx, project.title)}. ${text(ctx, project.alt)}</span>`;
    return destination(ctx, project, preview, "screen");
  }

  function projectRow(ctx, project, index) {
    return `<article id="project-${project.id}" class="project${index % 2 ? " project--flip" : ""}">
      <p class="project__year">${project.year}</p>
      <div class="project__text">
        <h3 class="project__title"><a href="${ctx.url("project", project.id)}">${text(ctx, project.title)}</a></h3>
        <p class="project__desc">${text(ctx, project.summary)}</p>
        <p class="project__part">${text(ctx, project.part)}</p>
        <ul class="chips" aria-label="${pick(ctx, "Built with", "技术栈")}">${project.stack.map((tool) => `<li class="chip chip--muted">${escapeHtml(tool)}</li>`).join("")}</ul>
        ${projectLinks(ctx, project, true)}
      </div>
      <div class="project__media">${shot(ctx, project)}</div>
    </article>`;
  }

  window.renderWorkSection = (ctx) => {
    const heading =
      '<span class="s1">Selected</span><span class="s2">Work</span>';
    const title =
      ctx.lang === "en"
        ? `<h2 id="rw-selected" class="sec-head__title display display--medium">${heading}</h2>`
        : `<div aria-hidden="true" lang="en" class="sec-head__title display display--medium">${heading}</div>`;
    const zhHeading =
      ctx.lang === "zh"
        ? '<h2 id="rw-selected" class="zh-heading">代表项目</h2>'
        : "";
    const rows = projects.map((project, index) =>
      projectRow(ctx, project, index),
    );
    return `<section id="work" class="work" aria-labelledby="rw-selected">
      <div class="frame">
        <span class="vline vline--l3" aria-hidden="true"></span>
        <header class="sec-head">
          <span class="vline vline--local" aria-hidden="true"></span>
          ${title}
          <div class="sec-head__aside">${zhHeading}
            <p>${pick(ctx, "Four projects, each with what it does and what my part was.", "四个项目，分别说明背景、我的职责与结果。")}</p>
          </div>
        </header>
        ${rows.join("")}
        <div class="work__more">
          ${ctx.external("https://github.com/GeorgeLuo404?tab=repositories", `${github}${pick(ctx, "More projects", "更多项目")}`, "btn btn--lg btn--line")}
        </div>
      </div>
    </section>`;
  };

  function gallery(ctx, project) {
    const { t, icon } = ctx;
    const frames = [project, ...(project.extra || [])];
    const controls =
      frames.length < 2
        ? ""
        : `
      <button type="button" data-step="-1" aria-label="${t("Previous screenshot", "上一张")}">${icon("send", 16)}</button>
      <button type="button" data-step="1" aria-label="${t("Next screenshot", "下一张")}">${icon("send", 16)}</button>`;
    return `<figure class="case-gallery" aria-label="${t("Project screenshots", "项目截图")}">
      <div class="case-rail">
        ${frames.map((item) => `<button class="case-slide" type="button" aria-haspopup="dialog" aria-label="${t("Enlarge", "放大")} · ${text(ctx, item.caption)}" data-caption="${text(ctx, item.caption)}"><img src="${item.image}" alt="${text(ctx, item.alt)}"></button>`).join("")}
      </div>
      <figcaption>
        <span aria-live="polite" aria-atomic="true" class="case-caption"></span>
        ${controls}
        <button type="button" data-zoom aria-haspopup="dialog" aria-label="${t("Enlarge screenshot", "放大截图")}"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 6V1H6M10 1H15V6M15 10V15H10M6 15H1V10"/></svg></button>
      </figcaption>
      <dialog class="case-lightbox" aria-label="${t("Screenshot viewer", "查看截图")}">
        <div class="case-toolbar"><span class="case-caption" aria-live="polite"></span>${controls}<button type="button" data-close aria-label="${t("Close", "关闭")}">${icon("close", 16)}</button></div>
        <div class="case-zoom-image"></div>
      </dialog>
    </figure>`;
  }

  window.renderProject = (ctx, project) => {
    const { t, url, icon } = ctx;
    const next = projects[(projects.indexOf(project) + 1) % projects.length];
    const art = `<div class="case-art" aria-hidden="true"><div class="ascii-box"><pre data-marine="jelly" class="ascii"></pre></div></div>`;
    const brief = `<header class="case-intro">
       <p class="rw-meta"><span>${text(ctx, project.span)}</span><span>${text(ctx, project.kind)}</span></p>
       <h1>${text(ctx, project.name || project.title)}</h1>
       <p class="case-summary">${text(ctx, project.summary)}</p>
       ${projectLinks(ctx, project)}
    </header>`;
    const stack = `<section class="case-stack"><h2>${t("Built with", "技术栈")}</h2><ul class="chips">${project.stack.map((tool) => `<li class="chip chip--muted">${escapeHtml(tool)}</li>`).join("")}</ul></section>`;
    const notes = `<div class="case-notes">
      <section><h2>${t("My contribution", "我的工作")}</h2>${bullets(ctx, project.bullets)}</section>
      <section><h2>${t("Implementation", "实现细节")}</h2>${bullets(ctx, project.details)}</section>
    </div>`;
    const photos = gallery(ctx, project);
    const body = `<div class="case-lead">${brief}${art}${photos}</div><div class="case-facts">${stack}${notes}</div>`;
    return `<article class="frame case">
      <div class="case-nav">
        <a class="rw-back" href="${url("home")}#project-${project.id}">${icon("send", 14)} ${t("Selected work", "代表项目")}</a>
      </div>
      ${body}
      <div class="case-next"><a href="${url("project", next.id)}"><span>${t("Next project", "下一个项目")}</span><strong>${text(ctx, next.name || next.title)}</strong>${icon("send", 18)}</a></div>
    </article>`;
  };

  window.setupProject = () => {
    const gallery = document.querySelector(".case-gallery");
    const rail = gallery.querySelector(".case-rail");
    const slides = [...rail.children];
    const dialog = gallery.querySelector("dialog");
    const viewer = dialog.querySelector(".case-zoom-image");
    let index;
    function update(i) {
      if (i === index) return;
      index = i;
      for (const label of gallery.querySelectorAll(".case-caption")) {
        label.innerHTML = `<b>${String(i + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}</b> ${slides[i].dataset.caption}`;
      }
      for (const slide of slides) slide.tabIndex = slide === slides[i] ? 0 : -1;
      viewer.replaceChildren(slides[i].querySelector("img").cloneNode());
      viewer.scrollLeft = 0;
    }
    function select(i) {
      update((i + slides.length) % slides.length);
      rail.scrollLeft = rail.clientWidth * index;
    }
    select(0);
    rail.addEventListener("scroll", () =>
      update(
        Math.max(
          0,
          Math.min(
            slides.length - 1,
            Math.round(rail.scrollLeft / rail.clientWidth),
          ),
        ),
      ),
    );
    new ResizeObserver(() => select(index)).observe(rail);
    gallery.addEventListener("click", (event) => {
      const step = event.target.closest("[data-step]");
      if (step) select(index + Number(step.dataset.step));
      if (event.target.closest("[data-zoom],.case-slide")) dialog.showModal();
      if (event.target === dialog || event.target.closest("[data-close]"))
        dialog.close();
    });
    gallery.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowLeft"].includes(event.key)) return;
      event.preventDefault();
      select(index + (event.key === "ArrowRight" ? 1 : -1));
      if (rail.contains(document.activeElement))
        slides[index].focus({ preventScroll: true });
    });
    window.drawMarine();
  };
})();
