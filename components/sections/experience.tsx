import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { getContent } from "@/content";
import documentIcon from "@/public/document.svg";
import linkedin from "@/public/linkedin.svg";
import { ExternalLink } from "../external-link";
import { GitHubMark } from "../github-mark";
import { PixelIcon } from "../pixel-icon";
import { RoleList, type RoleRow } from "../role-list";
export function Experience({ education = false }: { education?: boolean }) {
  const t = useTranslations("experience");
  const locale = useLocale();
  const { roles, education: schools, contact } = getContent(locale);
  const rows: RoleRow[] = education
    ? schools.map(({ id, start, end, school, degree, details, courses }) => ({
        id,
        start,
        end,
        title: degree,
        org: school,
        results: details ?? [],
        courses,
        stack: [],
      }))
    : roles.map(({ company, ...role }) => ({ ...role, org: company }));
  const id = education ? "education" : "experience";
  const titleId = `${id}-title`;
  const chip = "chip chip-solid exp__chip z-1 h-8 text-xs sm:absolute";
  const word = (
    <span className="-ml-[0.076em] block">
      {t(education ? "educationDisplay" : "display")}
    </span>
  );
  const display = "display relative z-1 text-(length:--f-exp) text-fg";
  const resume = (
    <>
      <Image
        className="size-[15px]"
        alt=""
        src={documentIcon}
        width={15}
        height={15}
      />
      {t("resume")}
      <PixelIcon name="download" size={10} />
    </>
  );
  return (
    <section id={id} aria-labelledby={titleId}>
      <div className="frame pt-14 pb-14 sm:pt-[72px]">
        <span aria-hidden="true" className="vline left-(--L3) max-lg:hidden" />
        <div className="relative grid gap-2 sm:block">
          <span
            aria-hidden="true"
            className="vline vline--local bottom-auto left-[calc(var(--f-exp)*4.19)] h-[calc(var(--f-exp)*0.73)] sm:left-(--L2) lg:hidden"
          />
          {locale === "en" ? (
            <h2 id={titleId} className={display}>
              {word}
            </h2>
          ) : (
            <p lang="en" aria-hidden="true" className={display}>
              {word}
            </p>
          )}
          {!education && (
            <div className="mt-5 flex flex-wrap gap-1.5 sm:mt-0 sm:block">
              {contact.resume === "#top" ? (
                <span
                  className={`${chip} sm:top-[46%] sm:left-(--L1)`}
                  title={t("pending")}
                >
                  <span className="sr-only">{t("pending")}</span>
                  {resume}
                </span>
              ) : (
                <ExternalLink
                  href={contact.resume}
                  className={`${chip} sm:top-[46%] sm:left-(--L1)`}
                >
                  {resume}
                </ExternalLink>
              )}
              <ExternalLink
                href={contact.linkedin}
                className={`${chip} sm:top-[78%] sm:left-(--L3)`}
              >
                <Image
                  className="size-[15px]"
                  alt=""
                  src={linkedin}
                  width={15}
                  height={15}
                />
                {t("linkedin")}
                <PixelIcon name="external" size={10} />
              </ExternalLink>
              <ExternalLink
                href={contact.github}
                className={`${chip} sm:top-[12%] sm:left-[calc(var(--L3)+var(--L1))] lg:left-(--mid)`}
              >
                <GitHubMark size={15} />
                {t("github")}
                <PixelIcon name="external" size={10} />
              </ExternalLink>
            </div>
          )}
        </div>
        <div className="exp__top grid lg:grid-cols-[var(--L3)_1fr]">
          <div className="exp__aside pl-3 lg:col-start-2 lg:pl-7">
            {locale === "zh" && (
              <h2 id={titleId} className="zh-heading mb-2.5">
                {t(education ? "education" : "heading")}
              </h2>
            )}
            <p>{t(education ? "study" : "aside")}</p>
          </div>
        </div>
        <RoleList titleId={titleId} rows={rows} />
      </div>
    </section>
  );
}
