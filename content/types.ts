// The shapes of the portfolio's content. Every fact about George lives in the
// files next to this one, so the sections and the AI twin read the same thing.

/** Public text in both supported languages. */
export type Localized<T extends string = string> = { en: T; zh: T };

/** A year, such as "2024", or a year and month, such as "2024-03". */
export type YearMonth = `${number}` | `${number}-${number}`;

/** The intro places the highlighted role with a `{role}` token. */
export type Intro = `${string}{role}${string}`;

export type Profile = {
  name: string;
  chineseName: string;
  /** The role, highlighted in the intro. */
  role: Localized;
  /** The three chips over the hero headline and the footer name. */
  chips: readonly [Localized, Localized, Localized];
  intro: Localized<Intro>;
  statement: Localized;
  /** When George can start, and what kind of work he's after. */
  availability: Localized;
  /** Where George lives, for the AI twin. */
  location: Localized;
  /** The languages George speaks, for the AI twin. */
  languages: readonly Localized[];
  /** The photo the hero's koi make way for, in `public/`. */
  photo: { src: string; alt: Localized };
};

type BaseProject = {
  /** Used for anchors and image paths. */
  id: string;
  start: YearMonth;
  /** Leave out while the project is still going. */
  end?: YearMonth;
  title: Localized;
  /** One sentence on what the project is and does. */
  summary: Localized;
  /** George's part: solo, client, or team, and his share of a team's work. */
  part: Localized;
  /** More facts that only the AI twin reads. */
  notes?: readonly Localized[];
  stack: readonly string[];
  links: { live?: string; mobile?: string; source?: string };
};

export type FeaturedProject = BaseProject & {
  featured: true;
  /** Desktop screenshot in public/ with metadata stripped. */
  image: { src: string; alt: Localized };
  study: {
    name?: Localized;
    kind: Localized;
    span: Localized;
    caption: Localized;
    extra?: readonly { src: string; caption: Localized; alt: Localized }[];
    bullets: readonly Localized[];
    details: readonly Localized[];
  };
};

/** Extra context for the AI twin, without a public case study. */
export type AdditionalProject = BaseProject & { featured?: false };

export type Project = FeaturedProject | AdditionalProject;

export type SkillArea = {
  id: string;
  name: Localized;
  summary: Localized;
  tools: readonly string[];
};

export type Role = {
  id: string;
  start: YearMonth;
  /** Leave out while the role is current. */
  end?: YearMonth;
  title: Localized;
  company: Localized;
  /** One line per result, starting with a verb. */
  results: readonly Localized[];
  stack: readonly string[];
};

export type Education = {
  id: string;
  courses?: readonly Localized[];
  start: YearMonth;
  end?: YearMonth;
  degree: Localized;
  school: Localized;
  /** One line per fact, such as grades, awards, or an exchange. */
  details?: readonly Localized[];
};

/** Public contact details only. No phone number or home address. */
export type Contact = {
  email: string;
  wechat: string;
  github: string;
  linkedin: string;
  /** A PDF in `public/`, one per language. */
  resume: Localized;
};

export type ToolGroup = {
  name: Localized;
  tools: readonly { name: string; icon: string }[];
};
export type Content = {
  toolbox: readonly ToolGroup[];
  profile: Profile;
  projects: readonly Project[];
  skills: readonly SkillArea[];
  roles: readonly Role[];
  education: readonly Education[];
  contact: Contact;
  /** Facts about George that only the AI twin reads, one per line. */
  notes: readonly Localized[];
};
