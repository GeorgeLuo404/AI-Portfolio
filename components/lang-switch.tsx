"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect } from "react";
import { getPathname, Link, usePathname } from "@/i18n/navigation";
import { htmlLang, routing } from "@/i18n/routing";
import { canPrepareReturn, canWarmRoute, schedulePrefetch } from "./prefetch";
import { changingLanguage } from "./reading-position";

// Links to the same page in each language. `short` gives EN and 中文 for the
// header, sized so both stand 11px tall (see design/README.md).
export function LangSwitch({
  short = false,
  className,
  linkClassName,
}: {
  short?: boolean;
  className?: string;
  linkClassName?: string;
}) {
  const t = useTranslations("languages");
  const header = useTranslations("header");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  // The intl router updates NEXT_LOCALE even on prefetch with a locale.
  // Warm the explicit URL with Next instead. Only a click changes language.
  const other = routing.locales.find((code) => code !== locale);
  const prepare = useCallback(() => {
    if (other && canWarmRoute())
      router.prefetch(getPathname({ href: pathname, locale: other }));
  }, [other, pathname, router]);
  useEffect(() => {
    if (!short || pathname !== "/") return;
    if (other && canPrepareReturn(other)) {
      router.prefetch(getPathname({ href: pathname, locale: other }));
      return;
    }
    return schedulePrefetch(prepare);
  }, [other, pathname, prepare, router, short]);

  return (
    <nav aria-label={header("language")} className={className}>
      {routing.locales.map((code) => {
        const current = code === locale;
        return (
          <Link
            prefetch={false}
            key={code}
            href={pathname}
            locale={code}
            scroll={false}
            onMouseEnter={current ? undefined : prepare}
            onFocus={current ? undefined : prepare}
            onTouchStart={current ? undefined : prepare}
            onNavigate={(event) => {
              if (current) event.preventDefault();
              else changingLanguage(pathname, code);
            }}
            lang={current ? undefined : htmlLang[code]}
            aria-current={current ? "page" : undefined}
            className={`${current ? "text-fg" : "text-muted hover:text-signal-text"} ${
              short
                ? code === "zh"
                  ? "-translate-y-px text-[12px]"
                  : "text-[16px]"
                : ""
            } ${linkClassName ?? ""}`}
          >
            {short ? t(`${code}Short`) : t(code)}
          </Link>
        );
      })}
    </nav>
  );
}
