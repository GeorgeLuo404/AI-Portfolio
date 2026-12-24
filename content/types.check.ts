// Type tests for the content shapes. `tsc` fails if any of these stops
// holding: an unused `@ts-expect-error` is an error too.
import type { FeaturedProject, Localized, Profile, Project } from "./types";

// @ts-expect-error English is required.
export const missingEnglish: Localized = { zh: "只有中文" };

// @ts-expect-error Chinese is required.
export const englishOnly: Localized = { en: "English only" };

export const introWithoutRole: Profile["intro"] = {
  // @ts-expect-error The intro must place the role.
  en: "I build things.",
  zh: "我是{role}。",
};

declare const withoutImage: Omit<FeaturedProject, "image">;
declare const withoutStudy: Omit<FeaturedProject, "study">;

// @ts-expect-error Featured work requires a preview.
export const missingImage: Project = withoutImage;
// @ts-expect-error Featured work requires a detail page.
export const missingStudy: Project = withoutStudy;
