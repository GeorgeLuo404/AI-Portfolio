"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { type CSSProperties, useState } from "react";
import sheet from "@/generated/marks/organizations.webp";
import type { Timeline } from "./role-timeline";

export function RoleList({
  rows,
  first,
  last,
  titleId,
}: Timeline & {
  titleId: string;
}) {
  const t = useTranslations("experience");
  const [expanded, setExpanded] = useState([rows[0].id]);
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
        <div style={{ "--timeline-years": last - first + 1 } as CSSProperties}>
          {rows.map((r) => (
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
                <i style={{ left: r.left, width: r.width }} />
              </span>
            </button>
          ))}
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
                  src={sheet}
                  unoptimized
                  loading="eager"
                  decoding="sync"
                  fetchPriority="low"
                  style={{ objectPosition: r.position }}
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
                <time dateTime={r.start}>{r.startLabel}</time>
                {r.end && (
                  <>
                    {" "}
                    – <time dateTime={r.end}>{r.endLabel}</time>
                  </>
                )}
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
