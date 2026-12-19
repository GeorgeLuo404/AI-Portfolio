"use client";

import { useTranslations } from "next-intl";

export function Suggestions({
  ask,
  disabled = false,
}: {
  ask: (question: string) => void;
  disabled?: boolean;
}) {
  const t = useTranslations("twin");
  return (
    <div className="flex flex-wrap gap-1.5">
      {(["projects", "stack", "start"] as const).map((key) => (
        <button
          key={key}
          type="button"
          disabled={disabled}
          onClick={() => ask(t(`questions.${key}`))}
          className="h-[26px] border border-rule bg-panel px-2 text-xs font-medium text-signal-text hover:border-signal"
        >
          {t(`suggest.${key}`)}
        </button>
      ))}
    </div>
  );
}
