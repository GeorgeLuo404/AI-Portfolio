import { useLocale, useTranslations } from "next-intl";
import { AsciiScene } from "@/components/artwork/ascii-art";
import { AskLink } from "@/components/chat/ask-link";
import { WeChat } from "@/components/contact/wechat";
import { PixelIcon } from "@/components/ui/pixel-icon";
import { getContent } from "@/content";
import { contactConfig } from "@/lib/contact/config";

// Contact panel: the question in braces over faint pond ripples, a
// line on how to get in touch, and buttons to email, copy the WeChat ID, or
// ask the AI twin. The English question is a graphic on the Chinese page.
export function Contact() {
  const t = useTranslations("contact");
  const header = useTranslations("header");
  const locale = useLocale();
  const { contact } = getContent(locale);
  const en = locale === "en";
  const brace =
    "-translate-y-[0.06em] text-[64px] leading-none font-extralight sm:text-[96px] lg:text-[128px]";
  const title =
    "text-[min(6.4vw,26px)] whitespace-nowrap leading-none font-semibold tracking-[-0.035em] uppercase sm:text-[40px] lg:text-[52px]";
  const words = (
    <>
      <span className="block">
        {t("display.first")}
        <PixelIcon
          name="spark"
          size={28}
          className="ml-1 text-signal inline-block -translate-y-1.5 align-top sm:-translate-y-3.5"
        />
      </span>
      <span className="block">{t("display.second")}</span>
    </>
  );
  return (
    <section id="contact" aria-labelledby="cta-title" className="bg-panel">
      <div className="frame grid justify-items-center overflow-hidden pt-20 pb-[72px] text-center sm:pt-28 sm:pb-[104px]">
        <AsciiScene
          scene="ripples"
          faint
          className="pointer-events-none absolute inset-x-0 top-0"
        />
        <div
          aria-hidden={en ? undefined : true}
          lang="en"
          className="relative flex items-center gap-2.5 sm:gap-7"
        >
          <span aria-hidden="true" className={brace}>
            {"{"}
          </span>
          {en ? (
            <h2 id="cta-title" className={title}>
              {words}
            </h2>
          ) : (
            <p className={title}>{words}</p>
          )}
          <span aria-hidden="true" className={brace}>
            {"}"}
          </span>
        </div>
        {!en && (
          <h2
            id="cta-title"
            className="zh-heading relative mt-5 px-3 text-balance"
          >
            {t("heading")}
          </h2>
        )}
        <p className="relative mt-6 max-w-[32em] text-[16px] text-muted">
          {t("text")}
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-2.5">
          <a
            href={contactConfig() ? "#write" : `mailto:${contact.email}`}
            className="btn btn-signal max-sm:h-11"
          >
            <PixelIcon name="mail" size={13} />
            {t("email")}
          </a>
          <WeChat id={contact.wechat} />
          <AskLink className="btn btn-line max-sm:h-11">
            <PixelIcon name="chat" size={13} />
            {header("ask")}
          </AskLink>
        </div>
      </div>
    </section>
  );
}
