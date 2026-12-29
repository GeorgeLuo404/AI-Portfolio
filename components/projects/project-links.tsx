import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ExternalLink } from "@/components/ui/external-link";
import { GitHubMark } from "@/components/ui/github-mark";
import { DocumentIcon } from "@/components/ui/interface-icons";
import { PixelIcon } from "@/components/ui/pixel-icon";
import type { Project, Resolved } from "@/content";
import { Link } from "@/i18n/navigation";

type Props = { project: Resolved<Project> };
export function Destination({
  project,
  children,
  className,
}: {
  project: Pick<Project, "links">;
  children: ReactNode;
  className: string;
}) {
  const { live, source, mobile } = project.links;
  const href = live ?? source;
  if (!href) return children;
  const link = (url: string, mode = "") => (
    <ExternalLink href={url} className={`${className} ${mode}`}>
      {children}
    </ExternalLink>
  );
  return mobile ? (
    <>
      {link(href, "rw-desktop-link")}
      {link(mobile, "rw-mobile-link")}
    </>
  ) : (
    link(href)
  );
}

export function ProjectLinks({
  project,
  detail = false,
}: Props & { detail?: boolean }) {
  const t = useTranslations("work");
  const primary = "btn btn-lg btn-signal";
  return (
    <div
      className={
        detail ? "rw-links" : "project__actions flex flex-wrap gap-2 pt-6"
      }
    >
      {!detail ? (
        <Link href={`/work/${project.id}`} className={primary}>
          <DocumentIcon />
          {t("details")}
        </Link>
      ) : (
        project.links.live && (
          <Destination project={project} className={primary}>
            {t("view")}
            <PixelIcon name="external" size={10} />
          </Destination>
        )
      )}
      {project.links.source && (
        <ExternalLink
          className={
            detail && !project.links.live ? primary : "btn btn-lg btn-line"
          }
          href={project.links.source}
        >
          <GitHubMark />
          {t("source")}
        </ExternalLink>
      )}
    </div>
  );
}
