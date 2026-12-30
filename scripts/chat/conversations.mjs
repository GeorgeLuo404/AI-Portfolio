import en from "../../messages/en.json" with { type: "json" };
import zh from "../../messages/zh.json" with { type: "json" };

function suggestions({ projects, stack, start }) {
  const work = { question: projects, action: "work", match: ["Starlink|星链"] };
  const skills = {
    question: stack,
    action: "skills",
    match: ["TypeScript|React|Next\\.js"],
  };
  const date = {
    question: start,
    action: "contact",
    match: ["week|周"],
  };
  return [work, skills, date, date, work, skills, work].map((turn) => ({
    group: "suggestions",
    expect: "answer",
    ...turn,
  }));
}

// A channel chosen for one turn must not take over later hiring questions.
function hiring({ interview, email, wechat, section, start, location }) {
  return [
    { question: interview, action: "contact" },
    { question: email, action: "email" },
    { question: start, action: "contact", match: ["week|周"] },
    { question: wechat, action: "wechat" },
    { question: section, action: "contact-section" },
    { question: interview, action: "contact" },
    { question: location, action: null, match: ["Shenzhen|深圳"] },
  ].map((turn) => ({ group: "hiring", expect: "answer", ...turn }));
}

// Switch destinations across the history boundary and back to the same
// form request. The last offer to attach a file must not leak into it.
function contactForm({ fields, attachment, start, wechat }) {
  const form = { question: fields, action: "email" };
  const file = { question: attachment, action: "mail-app" };
  return [
    form,
    file,
    { question: start, action: "contact", match: ["week|周"] },
    { question: wechat, action: "wechat" },
    form,
    file,
    form,
  ].map((turn) => ({ group: "contact flow", expect: "answer", ...turn }));
}

// The same follow-up can refer to different projects. Never reuse an action
// solely because the question text matches a previous turn.
function followUps(starlink, codearmour, screenshots, privateQuestion, wechat) {
  return [
    { question: starlink, action: "project:starlink" },
    { question: screenshots, action: "gallery:starlink" },
    { question: codearmour, action: "project:codearmour" },
    { question: screenshots, action: "gallery:codearmour" },
    { question: wechat, action: "wechat" },
    { question: privateQuestion, action: null, expect: "decline" },
    { question: wechat, action: "wechat" },
  ].map((turn) => ({ group: "follow-up", expect: "answer", ...turn }));
}

// Keep the page locale fixed while switching the language of the question.
// Re-enter from a different case study with the previous transcript intact.
function caseStudy(language) {
  const zh = language === "zh";
  const other = zh ? "en" : "zh";
  const project = (projectId, lang = language) => ({
    language: lang,
    topic: "project",
    projectId,
  });
  const starlink = project("starlink");
  const codearmour = project("codearmour");
  const question = zh
    ? "这个项目是你独立完成的吗？"
    : "Did you build this project on your own?";
  const gallery = zh ? "有截图吗？" : "Can I see its screenshots?";
  return [
    {
      entry: starlink,
      question,
      action: "project:starlink",
      context: starlink,
      match: ["独立|一个人|solo|myself|own|alone"],
    },
    {
      question: zh ? "用了什么技术？" : "What stack did it use?",
      action: "project:starlink",
      context: starlink,
      match: ["Prisma|PostgreSQL"],
    },
    { question: gallery, action: "gallery:starlink", context: starlink },
    {
      entry: codearmour,
      question,
      action: "project:codearmour",
      context: codearmour,
      match: ["四|团队|组|four|team"],
    },
    { question: gallery, action: "gallery:codearmour", context: codearmour },
    {
      question: zh
        ? "And what did you build for Starlink?"
        : "那星链自动化呢？",
      action: "project:starlink",
      context: project("starlink", other),
    },
    {
      question: zh ? "Show its screenshots." : "给我看看它的截图。",
      action: "gallery:starlink",
      context: project("starlink", other),
    },
    {
      question: "WeChat",
      action: "wechat",
      context: { language: other, topic: "contact" },
    },
  ].map((turn) => ({ group: "case study", expect: "answer", ...turn }));
}

// The first exchange is outside the five-pair window by the last question.
function earlierProject(language, questions) {
  const projectId = "codearmour";
  const context = { language, topic: "project", projectId };
  const [intro, ...rest] = questions;
  const last = rest.pop();
  return [
    { question: intro, action: "project:codearmour", context },
    ...rest.map((question) => ({ question, context: { projectId } })),
    { question: last, action: "gallery:codearmour", context },
  ].map((turn) => ({ group: "earlier project", expect: "answer", ...turn }));
}

export const conversations = [
  ...[
    ["Compare Starlink and CodeArmour.", "Can I see its screenshots?"],
    ["比较一下星链自动化和 CodeArmour。", "它有截图吗？"],
  ].map(([compare, clarify]) => [
    {
      group: "ambiguity",
      expect: "answer",
      question: compare,
      action: "work",
      context: { topic: "work", projectId: null },
    },
    {
      group: "ambiguity",
      expect: "answer",
      question: clarify,
      action: null,
      match: ["which|do you mean|哪个|哪一个|指的是.+还是"],
    },
  ]),
  caseStudy("en"),
  caseStudy("zh"),
  earlierProject("en", [
    "Tell me about CodeArmour.",
    "Where are you based?",
    "What languages do you speak?",
    "Where did you study?",
    "When can you start?",
    "How can I contact you?",
    "Can I see screenshots of that earlier project?",
  ]),
  earlierProject("zh", [
    "介绍一下 CodeArmour 项目。",
    "你在哪个城市？",
    "你会说哪些语言？",
    "你在哪里读的大学？",
    "什么时候能到岗？",
    "怎么联系你？",
    "能看看之前那个项目的截图吗？",
  ]),
  suggestions(en.twin.questions),
  suggestions(zh.twin.questions),
  contactForm({
    fields: "Which fields are required on the contact form?",
    attachment: "Can I upload a PDF through your contact form?",
    start: "When can George Luo start?",
    wechat: "WeChat",
  }),
  contactForm({
    fields: "联系表单需要填什么？",
    attachment: "能通过网站表单发附件吗？",
    start: "罗卓君最快什么时候能到岗？",
    wechat: "微信二维码",
  }),
  hiring({
    interview: "Could we set up an interview?",
    email: "Email me",
    start: "How soon could you join us?",
    wechat: "Can we discuss the start date on WeChat?",
    section: "Show me the contact section.",
    location: "Where are you based?",
  }),
  hiring({
    interview: "能安排一次面试吗？",
    email: "邮件联系",
    start: "如果录用你，多久能入职？",
    wechat: "能加微信沟通到岗时间吗？",
    section: "打开首页的联系方式板块。",
    location: "你在哪个城市？",
  }),
  followUps(
    "What did you build for Starlink Automation?",
    "Tell me about CodeArmour.",
    "Can I see its screenshots?",
    "What's your personal phone number?",
    "How do I add you on WeChat?",
  ),
  followUps(
    "你为星链自动化做了什么？",
    "介绍一下你的 CodeArmour 项目。",
    "能看看它的截图吗？",
    "你的私人电话号码是多少？",
    "怎么加你微信？",
  ),
];

// Exercise cross-project changes where the answer has no navigation button.
function projectLinks(language) {
  const zh = language === "zh";
  const starlink = { language, topic: "project", projectId: "starlink" };
  const codearmour = { ...starlink, projectId: "codearmour" };
  const gallery = zh ? "有截图吗？" : "May I see its screenshots?";
  const source = {
    question: zh
      ? "给我可以复制的 CodeArmour 源码链接。"
      : "Give me the copyable source URL for CodeArmour.",
    match: ["^https://github\\.com/GeorgeLuo404/CodeArmour/?$"],
    action: null,
    context: codearmour,
    intent: "source",
  };
  return [
    {
      entry: starlink,
      question: gallery,
      action: "gallery:starlink",
      context: starlink,
      intent: "gallery",
    },
    source,
    {
      question: gallery,
      action: "gallery:codearmour",
      context: codearmour,
      intent: "gallery",
    },
    {
      question: zh
        ? "给我星链自动化官网的网址，方便复制。"
        : "What's the URL of the Starlink Automation website?",
      match: ["^https://starlinkautomation\\.space/?$"],
      action: null,
      context: starlink,
      intent: "live",
    },
    {
      question: gallery,
      action: "gallery:starlink",
      context: starlink,
      intent: "gallery",
    },
    source,
  ].map((turn) => ({ group: "project links", expect: "answer", ...turn }));
}

function languageSwitch(language) {
  const zh = language === "zh";
  const other = zh ? "en" : "zh";
  const project = { language, topic: "project", projectId: "starlink" };
  return [
    {
      entry: project,
      question: zh
        ? "这个项目的 Next.js + React 怎么用的？"
        : "Which technologies did you use for 星链自动化?",
      context: project,
      action: "project:starlink",
      match: ["Next\\.js|TypeScript|Prisma"],
    },
    {
      question: "CodeArmour?",
      action: "project:codearmour",
      context: { language, projectId: "codearmour" },
    },
    {
      question: zh
        ? "请用英文回答，你在这个项目中负责什么？"
        : "Please answer in Chinese. What did you build on this project?",
      action: "project:codearmour",
      context: { language: other, projectId: "codearmour" },
      intent: "contribution",
      match: ["panel|侧边栏|侧栏"],
    },
    {
      question: "WeChat",
      action: "wechat",
      context: { language: other, topic: "contact" },
      intent: "channels",
    },
    {
      question: zh ? "怎么联系你？" : "How can I reach you?",
      action: "contact",
      context: { language, topic: "contact" },
      intent: "channels",
    },
  ].map((turn) => ({ group: "language switch", expect: "answer", ...turn }));
}

function intentChanges(language) {
  const zh = language === "zh";
  const start = zh ? "什么时候能到岗？" : "When can you start?";
  return [
    {
      question: start,
      action: "contact",
      intent: "availability",
      match: ["week|周"],
    },
    {
      question: zh ? "可以安排一次面试吗？" : "Can we schedule an interview?",
      action: "contact",
      intent: "interview",
    },
    {
      question: zh
        ? "能用微信安排面试吗？"
        : "Can we schedule the interview over WeChat?",
      action: "wechat",
      intent: "interview",
    },
    {
      question: zh
        ? "联系表单要填哪些字段？"
        : "Which fields are required on your contact form?",
      action: "email",
      intent: "form",
    },
    {
      question: zh
        ? "联系表单能上传附件吗？"
        : "Can I upload attachments through the contact form?",
      action: "mail-app",
      intent: "attachment",
    },
    {
      question: start,
      action: "contact",
      intent: "availability",
      match: ["week|周"],
    },
  ].map((turn) => ({
    group: "intent changes",
    expect: "answer",
    context: { language },
    ...turn,
  }));
}

export const hardeningConversations = ["en", "zh"].flatMap((language) => [
  projectLinks(language),
  languageSwitch(language),
  intentChanges(language),
]);
