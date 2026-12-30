import assert from "node:assert/strict";
import test from "node:test";
import { contact } from "../../content/contact.ts";
import { projects } from "../../content/projects.ts";
import { chatActions } from "../../lib/chat/actions.ts";
import { assistantHistory, readMarkedReply } from "../../lib/chat/markers.ts";
import { resolveReply } from "../../lib/chat/policy.ts";
import { replyParts } from "../../lib/chat/reply-links.ts";
import { requestMessages } from "../../lib/chat/shared.ts";
import { siteGuidance } from "../../lib/chat/site-guidance.ts";
import { contactLinks } from "../../lib/contact/links.ts";

const site = { projects, contact };
const links = contactLinks(contact, true);
const english = chatActions(site, "en", links);
const chinese = chatActions(site, "zh", links);
const kinds = (groups, id) => groups.get(id)?.map((button) => button.kind);

test("email follows the homepage form, with a separate action for attachments", () => {
  for (const locale of ["en", "zh"]) {
    for (const hasForm of [true, false]) {
      const targets = contactLinks(contact, hasForm);
      const groups = chatActions(site, locale, targets);
      const mailto = `mailto:${contact.email}`;
      const expected = hasForm ? "/#write" : mailto;
      assert.equal(targets.email, hasForm ? "#write" : mailto);
      assert.equal(groups.get("email")[0].href, expected);
      assert.equal(
        groups.get("contact").find((a) => a.kind === "email").href,
        expected,
      );
      assert.equal(groups.get("mail-app")[0].href, mailto);
      assert.match(
        siteGuidance(groups),
        hasForm ? /Write form accepts/ : /No form is available/,
      );
    }
  }
});

test("section and collection actions go to the requested level of detail", () => {
  for (const groups of [english, chinese]) {
    assert.deepEqual(groups.get("contact-section"), [
      { kind: "contact", href: "/#contact" },
    ]);
    assert.deepEqual(kinds(groups, "all-projects"), ["work", "repositories"]);
    assert.equal(
      groups.get("repositories")[0].href,
      `${contact.github}?tab=repositories`,
    );
    assert.equal(groups.get("github")[0].href, contact.github);
    for (const project of projects) {
      const gallery = groups.get(`gallery:${project.id}`);
      if (project.featured) {
        assert.deepEqual(gallery, [
          { kind: "gallery", href: `/work/${project.id}#gallery` },
        ]);
      } else assert.equal(gallery, undefined);
    }
  }
});

test("only published project destinations become actions", () => {
  assert.deepEqual(kinds(english, "project:starlink"), [
    "project",
    "live",
    "source",
  ]);
  assert.deepEqual(kinds(english, "project:ai-twin"), ["project", "source"]);
  assert.deepEqual(kinds(english, "project:pigstar"), ["source"]);
  assert.deepEqual(kinds(english, "project:meizu-watch"), ["project", "live"]);
  assert.ok(english.get("project:meizu-watch")[1].mobile);
  assert.deepEqual(kinds(english, "source:starlink"), ["source"]);
  assert.deepEqual(kinds(chinese, "live:starlink"), ["live"]);
  assert.equal(english.has("source:meizu-watch"), false);
  assert.equal(english.has("live:ai-twin"), false);
  for (const buttons of english.values()) assert.ok(buttons.length <= 3);
});

function parts(text, group, streaming = false) {
  return replyParts({
    text,
    streaming,
    buttons: english.get(group),
    email: contact.email,
    links: [
      "/#write",
      links.repositories,
      contact.github,
      ...projects.flatMap(({ links }) => Object.values(links)),
    ],
  });
}

test("button destinations stay readable without a second clickable link", () => {
  const { live, source } = projects.find((p) => p.id === "starlink").links;
  const text = `[Site](${live}) and [code](${source}/).`;
  assert.deepEqual(parts(text, "project:starlink"), [
    "Site",
    " and ",
    "code",
    ".",
  ]);
  assert.deepEqual(parts(text, "source:starlink"), [
    { label: "Site", href: live, key: 0 },
    " and ",
    "code",
    ".",
  ]);
  const { mobile } = projects.find((p) => p.id === "meizu-watch").links;
  assert.deepEqual(parts(mobile, "live:meizu-watch"), [mobile]);
  assert.deepEqual(parts("[联系](/zh#contact)", "contact"), ["联系"]);
  assert.deepEqual(parts("[Skills](#skills)", "skills"), ["Skills"]);
  assert.deepEqual(parts(contact.email, "email"), [contact.email]);
  assert.deepEqual(parts(contact.email, "mail-app"), [contact.email]);
  assert.deepEqual(parts("[留言](/zh#write)", "email"), ["留言"]);
  assert.deepEqual(parts(links.repositories, "all-projects"), [
    links.repositories,
  ]);
  assert.deepEqual(
    replyParts({ text: "[Write](#write)", links: [], streaming: false }),
    ["[Write](#write)"],
  );
  assert.deepEqual(
    parts(`[Email](mailto:${contact.email.toUpperCase()})`, "contact"),
    ["Email"],
  );
});

test("explicit links activate after streaming and only for published URLs", () => {
  const url = contact.github;
  assert.deepEqual(parts(url, undefined, true), [url]);
  assert.deepEqual(parts(url), [{ label: url, href: url, key: 0 }]);
  assert.deepEqual(parts(url, "github"), [url]);
  for (const text of [
    `${url}/unpublished`,
    "[Site](https://example.org)",
    "fake@example.org",
  ]) {
    assert.deepEqual(parts(text, "contact"), [text]);
  }
});

test("contact actions follow page language and specific channels stay separate", () => {
  assert.deepEqual(kinds(english, "contact"), ["email", "wechat", "contact"]);
  assert.deepEqual(kinds(chinese, "contact"), ["wechat", "email", "contact"]);
  for (const key of ["email", "wechat", "linkedin", "github"]) {
    assert.deepEqual(kinds(chinese, key), [key]);
  }
  assert.equal(english.has("resume"), false);
  assert.equal(english.has("constructor"), false);
});

test("the model only sees contact markers for published channels", () => {
  const partial = {
    ...contact,
    email: "",
    wechat: "your-wechat-id",
    linkedin: "",
  };
  const groups = chatActions(
    { projects: [], contact: partial },
    "en",
    contactLinks(partial, false),
  );
  const prompt = siteGuidance(groups);
  for (const id of ["email", "mail-app", "wechat", "linkedin"])
    assert.ok(!prompt.includes(`[action:${id}]`), id);
  for (const id of ["contact", "contact-section", "github"])
    assert.ok(prompt.includes(`[action:${id}]`), id);
});

test("the next turn restores validated assistant markers without changing visible text", () => {
  const parts = [{ type: "text", text: "See below." }];
  const assistant = { id: "1", role: "assistant", parts, elapsed: "2.5" };
  const question = { id: "2", role: "user", parts };
  for (const [metadata, prefix] of [
    [{ action: "work" }, "[action:work] "],
    [{ action: "gallery:starlink" }, "[action:gallery:starlink] "],
    [{ declined: true, action: "email" }, "[declined] "],
    [{ action: "unknown" }, ""],
    [{ action: "work] [action:email" }, ""],
    [undefined, ""],
  ]) {
    const wire = JSON.stringify(
      requestMessages([
        { ...question, id: "0" },
        { ...assistant, metadata },
        { ...question, metadata: { action: "email" } },
      ]),
    );
    const [, past, user] = JSON.parse(wire);
    assert.deepEqual(user, question);
    assert.equal(past.elapsed, undefined);
    assert.equal(past.parts[0].text, "See below.");
    assert.equal(
      assistantHistory(past.parts[0].text, past.metadata, english),
      `${prefix}See below.`,
    );
  }
});

async function reply(input, suggested) {
  // Deliberately split every marker and Markdown link across chunks.
  let text = "";
  const proposal = await readMarkedReply(
    ReadableStream.from([...input]),
    (delta) => {
      text += delta;
    },
    english,
    !!suggested,
  );
  const { kind, ...decision } = resolveReply(
    text,
    proposal,
    english,
    suggested,
  );
  return { declined: kind === "decline", ...decision, text };
}

test("suggestions retain their destination without a marker but never on decline", async () => {
  for (const [text, action] of [
    ["Selected work below.", "work"],
    ["下方是我的技术栈。", "skills"],
    ["I can start within a week.", "contact"],
    ["接受录用后一周内可以到岗。", "contact"],
  ]) {
    assert.deepEqual(await reply(text, action), {
      declined: false,
      action,
      text,
    });
    assert.deepEqual(await reply(`[action:email] ${text}`, action), {
      declined: false,
      action,
      text,
    });
    assert.deepEqual(await reply("[declined] Sorry", action), {
      declined: true,
      text: "Sorry",
    });
  }
});

test("only a separate unsupported closing invitation is omitted", async () => {
  for (const [answer, invitation] of [
    ["I use Next.js. I also use Python.", " See my skills below."],
    ["I can start within a week.", " Please use the email button below."],
    ["我用 React。也用过 Python。", "可以在下方查看我的技能。"],
    ["[declined] 我只回答工作相关的问题。", "请通过下方的方式联系我。"],
  ]) {
    assert.deepEqual(await reply(answer + invitation), await reply(answer));
  }
  for (const text of [
    "I use Next.js. I also use Python.",
    "这是我的作品。我负责开发和部署。",
    "I built a button for the form.",
    "Here is the link. https://example.org/below",
    "Read the case study below.",
  ]) {
    assert.equal((await reply(text)).text, text);
  }
  const guided = "I use TypeScript. See my skills below.";
  assert.equal((await reply(`[action:skills] ${guided}`)).text, guided);
});

test("streamed markers select only a known leading action and leave Markdown intact", async () => {
  const link = "[Selected work](#work)";
  assert.deepEqual(await reply(` [action:project:starlink] ${link}`), {
    declined: false,
    action: "project:starlink",
    text: link,
  });
  for (const id of ["project:missing", "https://example.org", "__proto__"]) {
    assert.deepEqual(await reply(`[action:${id}] Text`), {
      declined: false,
      text: "Text",
    });
  }
  assert.deepEqual(await reply("Text [action:email]here"), {
    declined: false,
    text: "Text here",
  });
  assert.deepEqual(await reply("[action:contact][declined] Sorry"), {
    declined: true,
    text: "Sorry",
  });
  assert.deepEqual(await reply("[declined] [action:wechat] Sorry"), {
    declined: true,
    text: "Sorry",
  });
});
