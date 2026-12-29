import type { Contact } from "@/content/types";

export function repositoriesUrl(github: string) {
  return `${github}?tab=repositories`;
}

// Public destinations shared by the homepage and chat. Only the server
// needs to know how the form is configured.
export function contactLinks(
  { email, github }: Pick<Contact, "email" | "github">,
  hasForm: boolean,
) {
  const mailApp = `mailto:${email}`;
  return {
    email: hasForm ? "#write" : mailApp,
    mailApp,
    repositories: repositoriesUrl(github),
  };
}

export type ContactLinks = ReturnType<typeof contactLinks>;
