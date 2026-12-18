import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { getContent } from "@/content";
import { images } from "@/generated/marks/images";
import { Link } from "@/i18n/navigation";
import type { SceneName } from "@/lib/ascii/scenes";
import { AsciiScene } from "../ascii-art";
import { ExternalLink } from "../external-link";
import { GitHubMark } from "../github-mark";
import { PixelIcon } from "../pixel-icon";
import { Destination, ProjectLinks } from "../project-links";
import { ProjectShot } from "../project-shot";

// Without a screenshot, a project's well shows one of these objects.
const OBJECTS: SceneName[] = ["orbit", "cube", "slabs"];

// A screen in a project's well: the screenshot in pixels, filling the well,
// or a smaller one with an object in characters. Plain, as in the concept:
// the page color on the well, with no frame.
function Screen({
  object = false,
  children,
}: {
  object?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`w-full bg-bg ${object ? "max-w-[480px] px-[22px] py-[18px]" : "max-w-[800px]"}`}
    >
      {children}
    </div>
  );
}

// The heading, in Archivo 500 like the skills stack: "Selected" over "Work",
// which hangs from the stem of the T. The D of "Selected" ends on L3. On
// phones "Selected" fills the width and "Work" hangs from the second E. On
// the Chinese page the English words are a graphic, and the Chinese heading
// sits above the aside.
function Head() {
  const t = useTranslations("work");
  const locale = useLocale();
  const [first, second] = t("display").split(" ");
  const words = (
    <>
      <span className="-ml-[0.049em] block">{first}</span>
      <span className="ml-[1.828em] block sm:ml-[3.336em]">{second}</span>
    </>
  );
  const display =
    "display display-medium relative z-1 text-(length:--f-head) text-signal";
  return (
    <header className="relative grid gap-y-8 pt-[72px] pb-10 sm:pt-24 sm:pb-14 lg:grid-cols-[var(--L3)_1fr] lg:gap-y-0 lg:pt-[120px] lg:pb-[72px]">
      {/* Below desktop, the heading has its own line that stops above the
          aside: on phones through the E of "Selected", on tablets on L3. */}
      <span
        aria-hidden="true"
        className="vline bottom-auto left-[calc(var(--f-head)*1.839)] h-[calc(72px+var(--f-head)*2)] sm:left-(--L3) sm:h-[calc(96px+var(--f-head)*2)] lg:hidden"
      />
      {locale === "en" ? (
        <h2 id="work-title" className={display}>
          {words}
        </h2>
      ) : (
        <p aria-hidden="true" lang="en" className={display}>
          {words}
        </p>
      )}
      <div className="pl-3 sm:pl-(--L3) lg:w-[calc(var(--C)-var(--mid))] lg:justify-self-end lg:pr-3 lg:pl-0">
        {locale !== "en" && (
          <h2 id="work-title" className="zh-heading mb-2.5">
            {t("heading")}
          </h2>
        )}
        <p
          className={`text-[18px] font-medium max-lg:max-w-[24em] sm:text-[20px] lg:text-[24px] ${locale === "en" ? "leading-[1.35] lg:leading-[1.3]" : "leading-[1.6]"}`}
        >
          {t("aside")}
        </p>
      </div>
    </header>
  );
}

// Selected work: the heading and its aside, then a row per project that
// alternates sides. As in the concept, the image wells stay inside the
// frame's hairlines and hug their screens from the top of the row, and no
// rules run between the rows. On desktop a row is as tall as its well, with
// 40px between rows, so the gaps between wells match. The text may run up
// to 16px into that gap (its negative bottom margin), so a line more of text
// doesn't throw the gaps off. In flipped rows the year starts 40px in from
// L3, in line with the screenshots above and below it, and the title moves
// with it, so the title starts L1 after the year in every row.
export function Work() {
  const t = useTranslations("work");
  const locale = useLocale();
  const { projects: all, contact } = getContent(locale);
  const projects = all.filter((project) => project.featured);
  const screens = projects.filter((p) => p.image);
  return (
    <section id="work" aria-labelledby="work-title">
      <div className="frame pb-[120px]">
        <span aria-hidden="true" className="vline left-(--L3) max-lg:hidden" />
        <Head />
        {projects.map((project, n) => {
          const flip = n % 2 === 1;
          const object = OBJECTS[n % OBJECTS.length];
          return (
            <article
              id={`project-${project.id}`}
              key={project.id}
              className={`grid grid-cols-[var(--L1)_1fr] ${n > 0 ? "lg:mt-10" : ""} ${flip ? "lg:grid-cols-[var(--L3)_calc(var(--L1)+40px)_1fr]" : "lg:grid-cols-[var(--L1)_calc(var(--L3)-var(--L1))_1fr]"}`}
            >
              <p
                className={`col-start-1 row-start-1 pt-9 text-[18px] leading-[1.15] font-medium tracking-[-0.02em] after:mt-5 after:block after:size-3 after:bg-signal sm:pt-10 sm:text-[26px] lg:pt-5 lg:text-[30px] lg:after:mt-7 lg:after:size-4 ${flip ? "lg:col-start-2 lg:pl-10" : ""}`}
              >
                {project.start.slice(0, 4)}
              </p>
              <div
                className={`col-start-2 row-start-1 flex max-w-[560px] flex-col gap-4 py-8 pr-1 pl-2 sm:gap-5 sm:py-10 sm:pr-6 sm:pl-0 lg:-mb-4 lg:pt-5 lg:pr-4 lg:pb-0 ${flip ? "lg:col-start-3 lg:max-w-[480px]" : "lg:max-w-none"}`}
              >
                <h3 className="text-[24px] leading-[1.15] font-medium tracking-[-0.02em] sm:text-[26px] lg:text-[30px]">
                  <Link
                    className="hover:text-signal-text"
                    href={`/work/${project.id}`}
                  >
                    {project.title}
                  </Link>
                </h3>
                <p className="max-w-[26em] text-[17px] leading-[1.45] lg:text-[18px]">
                  {project.summary}
                </p>
                <p className="max-w-[28em] text-[15px] leading-normal text-signal-text lg:text-[16px]">
                  {project.part}
                </p>
                <ul
                  aria-label={t("builtWith")}
                  className="flex flex-wrap gap-1.5"
                >
                  {project.stack.map((tool) => (
                    <li key={tool} className="chip chip-muted">
                      {tool}
                    </li>
                  ))}
                </ul>
                <ProjectLinks project={project} />
              </div>
              <div
                className={`col-span-full row-start-2 grid place-items-center self-start bg-well p-4 sm:p-10 lg:row-start-1 ${flip ? "lg:col-1" : "lg:col-3"}`}
              >
                <Screen object={!project.image}>
                  {project.image ? (
                    <Destination
                      project={project}
                      className="shot group relative block"
                    >
                      <ProjectShot
                        src={images[project.image.src]}
                        alt={project.image.alt}
                        first={project === screens[0]}
                        position={
                          (100 * screens.indexOf(project)) /
                          Math.max(1, screens.length - 1)
                        }
                        sizes={
                          flip
                            ? "(min-width: 1440px) 439px, (min-width: 1024px) calc(38.13vw - 111px), (min-width: 640px) calc(100vw - 128px), calc(100vw - 64px)"
                            : "(min-width: 1440px) 761px, (min-width: 1024px) calc(61.87vw - 130px), (min-width: 640px) calc(100vw - 128px), calc(100vw - 64px)"
                        }
                      />
                      <span className="absolute top-0 right-0 grid size-8 place-items-center bg-signal text-white">
                        <PixelIcon name="external" size={12} />
                      </span>
                    </Destination>
                  ) : (
                    <AsciiScene scene={object} />
                  )}
                </Screen>
              </div>
            </article>
          );
        })}
        <div className="flex justify-center pt-14 sm:pt-16 lg:pt-20">
          <ExternalLink
            href={`${contact.github}?tab=repositories`}
            className="btn btn-lg btn-line"
          >
            <GitHubMark />
            {t("github")}
            <PixelIcon name="external" size={10} />
          </ExternalLink>
        </div>
      </div>
    </section>
  );
}
