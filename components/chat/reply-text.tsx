import { ExternalLink } from "@/components/ui/external-link";
import { Link } from "@/i18n/navigation";
import { type ReplyContent, replyParts } from "@/lib/chat/reply-links";

const linkClass =
  "text-signal-text underline decoration-1 underline-offset-2 hover:decoration-2";

export function ReplyText(props: ReplyContent) {
  return replyParts(props).map((part) => {
    if (typeof part === "string") return part;
    const { label, href, key } = part;
    if (href.startsWith("/#")) {
      return (
        <Link key={key} href={href} className={linkClass}>
          {label}
        </Link>
      );
    }
    if (href.startsWith("mailto:")) {
      return (
        <a key={key} href={href} className={linkClass}>
          {label}
        </a>
      );
    }
    return (
      <ExternalLink key={key} href={href} className={linkClass}>
        {label}
      </ExternalLink>
    );
  });
}
