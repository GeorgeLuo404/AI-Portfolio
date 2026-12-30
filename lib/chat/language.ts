import type { Locale } from "next-intl";

// A request for a reply language takes priority over the prose itself.
// Questions about spoken languages do not count as instructions.
const chineseRequest =
  /(?:^|[。!?.,;\s])(?:请|麻烦)?(?:用|以|改用|切换到)\s*(英文|英语|中文|汉语|简体中文)(?:回答|回复|介绍|说明|解释|说|写|[。!?.,;\s]|$)/u;
const englishRequest =
  /(?:^|[,.?!;]\s*)(?:(?:can|could|would) you )?(?:please )?(?:answer|reply|respond|explain|write|switch)(?: (?:me|it|this))? (?:in|to) ((?:simplified )?chinese|english)\b/i;

function requestedLanguage(text: string): Locale | undefined {
  const request = chineseRequest.exec(text) ?? englishRequest.exec(text);
  if (request) return /english|英文|英语/i.test(request[1]) ? "en" : "zh";
}

export function replyLanguage(
  turns: readonly { role: string; text: string }[],
  fallback: Locale,
  neutralTerms?: RegExp,
): Locale {
  for (let i = turns.length - 1; i >= 0; i--) {
    const { role, text } = turns[i];
    if (role !== "user") continue;
    const question = text.normalize("NFKC").trim();
    const requested = requestedLanguage(question);
    if (requested) return requested;
    const prose = neutralTerms ? question.replace(neutralTerms, " ") : question;
    if (/^(github|linkedin|wechat)[\p{P}\s]*$/iu.test(prose.trim())) continue;
    const han = prose.match(/\p{Script=Han}/gu)?.length ?? 0;
    const words = prose.match(/[a-z]+/gi)?.length ?? 0;
    if (han) return words >= 3 && words * 2 > han ? "en" : "zh";
    if (words) return "en";
  }
  return fallback;
}
