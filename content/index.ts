import type { Locale } from "next-intl";
import { contact } from "./contact";
import { education, roles } from "./experience";
import { notes } from "./notes";
import { profile } from "./profile";
import { projects } from "./projects";
import { skills } from "./skills";
import type { Content, Localized } from "./types";

export type * from "./types";

export const content: Content = {
  profile,
  projects,
  skills,
  roles,
  education,
  contact,
  notes,
};

// The home page's Selected work is laid out for three projects.
const featured = projects.filter((project) => project.featured).length;
if (featured !== 3) {
  throw new Error(`Feature exactly three projects, not ${featured}.`);
}

/** Content with every `Localized` field turned into the text for one locale. */
export type Resolved<T> = T extends Localized<infer S>
  ? S
  : T extends object
    ? { readonly [K in keyof T]: Resolved<T[K]> }
    : T;

function isLocalized(value: object): value is Localized {
  return (
    "en" in value &&
    typeof value.en === "string" &&
    "zh" in value &&
    typeof value.zh === "string" &&
    Object.keys(value).every((key) => key === "en" || key === "zh")
  );
}

function resolve(value: unknown, locale: Locale): unknown {
  if (typeof value !== "object" || value === null) return value;
  if (Array.isArray(value)) return value.map((item) => resolve(item, locale));
  if (isLocalized(value)) return value[locale];
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, resolve(item, locale)]),
  );
}

const cache = new Map<Locale, Resolved<Content>>();

/** The sections and the AI twin read the same localized public facts. */
export function getContent(locale: Locale): Resolved<Content> {
  let resolved = cache.get(locale);
  if (!resolved) {
    resolved = resolve(content, locale) as Resolved<Content>;
    cache.set(locale, resolved);
  }
  return resolved;
}
