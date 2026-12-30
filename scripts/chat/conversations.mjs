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

export const conversations = [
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
