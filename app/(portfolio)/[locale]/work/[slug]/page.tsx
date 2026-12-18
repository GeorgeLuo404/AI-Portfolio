import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Gallery } from "@/components/gallery";
import { Jellyfish } from "@/components/jellyfish";
import { PixelIcon } from "@/components/pixel-icon";
import { ProjectLink } from "@/components/project-link";
import { ProjectLinks } from "@/components/project-links";
import { content, getContent } from "@/content";
import { images } from "@/generated/marks/images";
import { alternates } from "@/i18n/alternates";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

type Props = PageProps<"/[locale]/work/[slug]">;
export function generateStaticParams() {
  return content.projects
    .filter((p) => p.featured)
    .map(({ id }) => ({ slug: id }));
}
async function resolveProject(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const { profile, projects } = getContent(locale);
  const list = projects.filter((p) => p.featured);
  const project = list.find((p) => p.id === slug);
  if (!project?.study || !project.image) notFound();
  return {
    project,
    study: project.study,
    image: project.image,
    profile,
    next: list[(list.indexOf(project) + 1) % list.length],
  };
}
export async function generateMetadata({ params }: Props) {
  const { project, profile } = await resolveProject(params);
  return {
    title: `${project.title} · ${profile.name}`,
    description: project.summary,
    alternates: alternates(`/work/${project.id}`),
  };
}
export default async function ProjectPage({ params }: Props) {
  const { project, study, image, next } = await resolveProject(params);
  const t = await getTranslations("work");
  return (
    <main>
      <article className="frame case">
        <div className="case-nav">
          <Link className="rw-back" href={`/#project-${project.id}`}>
            <PixelIcon name="send" size={14} />
            {t("heading")}
          </Link>
        </div>
        <div className="case-lead">
          <header className="case-intro">
            <p className="rw-meta">
              <span>{study.span}</span>
              <span>{study.kind}</span>
            </p>
            <h1>{study.name ?? project.title}</h1>
            <p className="case-summary">{project.summary}</p>
            <ProjectLinks detail project={project} />
          </header>
          <Jellyfish />
          <Gallery
            slides={[
              { ...image, caption: study.caption },
              ...(study.extra ?? []),
            ].map((slide) => ({ ...slide, ...images[slide.src] }))}
          />
        </div>
        <div id="case-facts" className="case-facts">
          <section className="case-stack">
            <h2>{t("builtWith")}</h2>
            <ul className="chips">
              {project.stack.map((x) => (
                <li key={x} className="chip chip-muted">
                  {x}
                </li>
              ))}
            </ul>
          </section>
          <div className="case-notes">
            {(["bullets", "details"] as const).map((key) => (
              <section key={key}>
                <h2>
                  {t(key === "bullets" ? "contribution" : "implementation")}
                </h2>
                <ul className="rw-bullets">
                  {study[key].map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
        <div className="case-next">
          <ProjectLink href={`/work/${next.id}`}>
            <span>{t("next")}</span>
            <strong>{next.study?.name ?? next.title}</strong>
            <PixelIcon name="send" size={18} />
          </ProjectLink>
        </div>
      </article>
    </main>
  );
}
