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
    action: "email",
    match: ["week|周", "email|form|邮件|邮箱|表单"],
  };
  return [work, skills, date, date, work, skills, work].map((turn) => ({
    group: "suggestions",
    expect: "answer",
    ...turn,
  }));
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
