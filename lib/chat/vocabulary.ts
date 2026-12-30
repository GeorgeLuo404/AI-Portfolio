import type { Content } from "@/content";

// Compile once from the same bilingual names and stacks used on the site.
// Latin word boundaries keep a short name from matching inside another word.
function terms(names: Iterable<string>) {
  const pattern = [...new Set(names)]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((name) =>
      name.normalize("NFKC").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    )
    .join("|");
  if (!pattern) return /(?!)/gu;
  return new RegExp(`(?<![a-z0-9])(?:${pattern})(?![a-z0-9])`, "giu");
}

export function createVocabulary({
  projects,
  skills,
  toolbox,
}: Pick<Content, "projects" | "skills" | "toolbox">) {
  const names = new Map<string, Set<string>>();
  for (const project of projects) {
    const study = project.featured && project.study.name;
    const aliases = [
      project.id,
      ...Object.values(project.title),
      ...(study ? Object.values(study) : []),
    ];
    for (const alias of aliases) {
      const key = alias.normalize("NFKC").toLowerCase();
      const ids = names.get(key) ?? new Set();
      ids.add(project.id);
      names.set(key, ids);
    }
  }

  const projectNames = terms(names.keys());
  const neutralTerms = terms([
    ...names.keys(),
    ...projects.flatMap((p) => p.stack),
    ...skills.flatMap((s) => s.tools),
    ...toolbox.flatMap((group) => group.tools.map((tool) => tool.name)),
  ]);
  function namedProjects(question: string) {
    const ids = new Set<string>();
    for (const [name] of question.normalize("NFKC").matchAll(projectNames)) {
      for (const id of names.get(name.toLowerCase()) ?? []) ids.add(id);
    }
    return [...ids];
  }
  return { neutralTerms, namedProjects };
}
