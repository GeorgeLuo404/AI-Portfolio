import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { AsciiScene } from "@/components/artwork/ascii-art";
import { PixelIcon } from "@/components/ui/pixel-icon";
import { getContent } from "@/content";
import sheet from "@/generated/marks/tools.svg";

// Center the display stack above the grid of tools.
// The words are English graphics, solved against the grid, so on the Chinese
// page they're hidden from screen readers and a Chinese heading leads.
export function Skills() {
  const t = useTranslations("skills");
  const locale = useLocale();
  const { toolbox } = getContent(locale);
  const icons = toolbox.flatMap((group) =>
    group.tools.map((tool) => tool.icon),
  );
  const en = locale === "en";
  return (
    <section id="skills" className="skills" aria-labelledby="skills-title">
      <div className="frame overflow-hidden pb-10 sm:pb-14">
        <AsciiScene
          scene="ring"
          faint
          className="pointer-events-none absolute top-[60px] -left-[4%] w-[60%] sm:w-[34%]"
        />
        <AsciiScene
          scene="orbit"
          faint
          className="pointer-events-none absolute top-10 -right-[2%] w-[60%] sm:w-[30%]"
        />
        <h2
          id="skills-title"
          className={`skills__heading relative ${en ? "" : "zh-heading"}`}
        >
          {t("heading")}
        </h2>
        <div className="relative">
          <PixelIcon
            name="spark"
            size={40}
            className="absolute skills__deco--spark text-signal"
          />
          <span aria-hidden="true" className="vline left-(--L1)" />
          <span aria-hidden="true" className="vline left-(--L2)" />
          <span
            aria-hidden="true"
            className="vline left-(--L3) max-sm:hidden"
          />
          <ul
            aria-hidden={en ? undefined : true}
            lang="en"
            className="skill-lines relative z-1 text-(length:--f-skill) leading-[0.9] font-medium tracking-[-0.04em] whitespace-nowrap uppercase sm:leading-[0.82] [&>li]:flex [&>li]:items-center [&>li]:gap-x-[0.16em]"
          >
            <li>{t("lines.ai")}</li>
            <li className="max-sm:flex-wrap">
              <span>{t("lines.full")}</span>
              {/* Phones break the line here, and the rest starts on L1. */}
              <span aria-hidden="true" className="h-0 basis-full sm:hidden" />
              <span aria-hidden="true" className="font-extralight text-signal ">
                (
              </span>
              <span
                aria-hidden="true"
                className="mx-[0.12em] inline-block h-[0.78em] w-[1.9em] overflow-hidden border-2 border-signal bg-bg px-[0.12em] py-[0.06em]"
              >
                <AsciiScene scene="cube" className="h-full overflow-hidden" />
              </span>
              <span aria-hidden="true" className="font-extralight text-signal">
                )
              </span>
              <span>{t("lines.web")}</span>
              <span
                aria-hidden="true"
                className="ml-[0.18em] grid size-[0.62em] flex-none place-items-center bg-signal text-white"
              >
                <PixelIcon name="mark" size={22} />
              </span>
            </li>
            <li>{t("lines.motion")}</li>
          </ul>
          <PixelIcon
            name="carets"
            size={44}
            className="absolute skills__deco--carets text-signal"
          />
          <PixelIcon
            name="brace"
            size={64}
            className="absolute top-[58%] right-5 text-signal max-sm:hidden lg:right-12"
          />
        </div>
        <div className="toolbox-groups">
          {toolbox.map((group) => (
            <div key={group.name} className="toolbox-group">
              <h3 className="toolbox-category">{group.name}</h3>
              <ul className="toolbox-tools">
                {group.tools.map((tool) => (
                  <li className="toolbox-tool" key={tool.icon}>
                    <Image
                      className="toolbox-mark"
                      src={sheet}
                      unoptimized
                      loading="eager"
                      decoding="sync"
                      fetchPriority="low"
                      style={{
                        objectPosition: `center ${(100 * icons.indexOf(tool.icon)) / Math.max(1, icons.length - 1)}%`,
                      }}
                      width={30}
                      height={30}
                      alt=""
                    />
                    <span lang="en">{tool.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
