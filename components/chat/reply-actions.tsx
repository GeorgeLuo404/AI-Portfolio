import { useTranslations } from "next-intl";
import { WeChat } from "@/components/contact/wechat";
import { Destination } from "@/components/projects/project-links";
import { ExternalLink } from "@/components/ui/external-link";
import { GitHubMark } from "@/components/ui/github-mark";
import { DocumentIcon, LinkedInMark } from "@/components/ui/interface-icons";
import { PixelIcon } from "@/components/ui/pixel-icon";
import { Link } from "@/i18n/navigation";
import type { ChatAction } from "@/lib/chat/actions";

function Action({ action }: { action: ChatAction }) {
  const t = useTranslations("chat.actions");
  const className = "reply-action";
  if (action.kind === "wechat")
    return <WeChat id={action.id} className={className} />;
  const label = t(action.kind);
  switch (action.kind) {
    case "email":
    case "mailApp":
      if (action.href.startsWith("/")) {
        return (
          <Link href={action.href} className={className}>
            <PixelIcon name="mail" />
            {label}
          </Link>
        );
      }
      return (
        <a href={action.href} className={className}>
          <PixelIcon name="mail" />
          {label}
        </a>
      );
    case "source":
    case "github":
    case "repositories":
    case "linkedin":
      return (
        <ExternalLink href={action.href} className={className}>
          {action.kind === "linkedin" ? (
            <LinkedInMark />
          ) : (
            <GitHubMark size={14} />
          )}
          {label}
        </ExternalLink>
      );
    case "live":
      return (
        <Destination
          project={{ links: { live: action.href, mobile: action.mobile } }}
          className={className}
        >
          {label}
          <PixelIcon name="external" size={10} />
        </Destination>
      );
    default:
      return (
        <Link href={action.href} className={className}>
          {action.kind === "project" && <DocumentIcon size={14} />}
          {label}
          {action.kind !== "project" && <PixelIcon name="send" size={12} />}
        </Link>
      );
  }
}

export function ReplyActions({ actions }: { actions: readonly ChatAction[] }) {
  return (
    <div className="mt-2.5 flex flex-wrap gap-1.5 whitespace-normal min-[760px]:mt-3">
      {actions.map((action) => (
        <Action key={action.kind} action={action} />
      ))}
    </div>
  );
}
