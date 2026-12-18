import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ProjectLink } from "@/components/project-link";
import type { Project, Resolved } from "@/content";
import documentIcon from "@/public/document.svg";
import { ExternalLink } from "./external-link";
import { GitHubMark } from "./github-mark";
import { PixelIcon } from "./pixel-icon";

type Props = { project: Resolved<Project> };
export function Destination({
  project,
  children,
  className,
}: Props & { children: ReactNode; className: string }) {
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
        <ProjectLink href={`/work/${project.id}`} className={primary}>
          <Image
            className="size-4 invert"
            width={16}
            height={16}
            src={documentIcon}
            alt=""
          />
          {t("details")}
        </ProjectLink>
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
