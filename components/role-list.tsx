"use client";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { type CSSProperties, useState } from "react";
import bit from "@/generated/marks/bit.webp";
import krakow from "@/generated/marks/krakow.webp";
import meizu from "@/generated/marks/meizu.webp";
import outlier from "@/generated/marks/outlier.webp";
import seasun from "@/generated/marks/seasun.webp";
import starose from "@/generated/marks/starose.webp";
import unsw from "@/generated/marks/unsw.webp";

const marks: Record<string, typeof starose> = {
  bit,
  krakow,
  meizu,
  outlier,
  seasun,
  starose,
  unsw,
};
export type RoleRow = {
  id: string;
  start: string;
  end?: string;
  title: string;
  org: string;
  results: readonly string[];
  courses?: readonly string[];
  stack: readonly string[];
};
function month(date: string) {
  const [y, m] = date.split("-");
  return Number(y) * 12 + Number(m ?? 1) - 1;
}

export function RoleList({
  rows,
  titleId,
}: {
  rows: RoleRow[];
  titleId: string;
}) {
  const t = useTranslations("experience");
  const locale = useLocale();
  const [expanded, setExpanded] = useState([rows[0].id]);
  const first = Math.min(...rows.map((r) => Number(r.start.slice(0, 4))));
  const last = Math.max(
    ...rows.map((r) =>
      r.end ? Number(r.end.slice(0, 4)) : new Date().getFullYear(),
    ),
  );
  const years = last - first + 1;
  const format = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  function date(value: string) {
    return (
      <time dateTime={value}>
        {format.format(new Date(`${value}-01T00:00:00Z`))}
      </time>
    );
  }
  function sync(id: string, open: boolean) {
    setExpanded((prev) =>
      prev.includes(id) === open
        ? prev
        : open
          ? [...prev, id]
          : prev.filter((n) => n !== id),
    );
  }
  return (
    <div className="mt-8 grid lg:grid-cols-[var(--L3)_minmax(0,1fr)]">
      <nav className="career-timeline" aria-labelledby={titleId}>
        <div className="career-axis" aria-hidden="true">
          <span>{first}</span>
          <span>{last}</span>
        </div>
        <div style={{ "--timeline-years": years } as CSSProperties}>
          {rows.map((r) => {
            const start = month(r.start) - first * 12;
            const end = r.end ? month(r.end) - first * 12 + 1 : years * 12;
            return (
              <button
                key={r.id}
                type="button"
                className="career-track text-left"
                aria-controls={r.id}
                aria-expanded={expanded.includes(r.id)}
                onClick={() => {
                  const item = document.getElementById(r.id);
                  if (!(item instanceof HTMLDetailsElement)) return;
                  item.open = !item.open;
                  item.querySelector("summary")?.focus({ preventScroll: true });
                  item.scrollIntoView({ block: "nearest" });
                }}
              >
                {r.org}
                <span aria-hidden="true" className="career-lane">
                  <i
                    style={{
                      left: `${(100 * start) / (years * 12)}%`,
                      width: `${(100 * (end - start)) / (years * 12)}%`,
                    }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      <div className="min-w-0 border-b border-rule">
        {rows.map((r) => (
          <details
            id={r.id}
            key={r.id}
            className="career-entry border-t border-rule"
            open={expanded.includes(r.id)}
            onToggle={(e) => sync(r.id, e.currentTarget.open)}
          >
            <summary>
              <span className="career-mark">
                <Image
                  src={marks[r.id]}
                  unoptimized
                  loading="eager"
                  fetchPriority="low"
                  alt=""
                />
              </span>
              <span className="career-who">
                <span className="role__title text-[17px] font-medium">
                  {r.title}
                </span>
                <span className="role__org text-[14px] text-muted">
                  {r.org}
                </span>
              </span>
              <span className="role__dates text-[14px] text-muted">
                {date(r.start)}
                {r.end && <> – {date(r.end)}</>}
              </span>
              <span className="role__toggle" aria-hidden="true" />
            </summary>
            <div className="role__body pr-6 pb-6">
              <ul>
                {r.results.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              {r.courses && (
                <div>
                  <p className="career-course-label">{t("courses")}</p>
                  <ul>
                    {r.courses.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              )}
              {r.stack.length > 0 && (
                <ul aria-label={t("used")} className="chips">
                  {r.stack.map((x) => (
                    <li className="chip chip-muted" key={x}>
                      {x}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
