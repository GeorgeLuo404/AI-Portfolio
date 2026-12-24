import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { sections } from "./sections";

export function SectionLinks(props: {
  className: string;
  onClick?: () => void;
}) {
  const t = useTranslations("header");
  const home = usePathname() === "/";
  // A fragment on the current document only needs native scrolling.
  return sections.map((id) =>
    home ? (
      <a key={id} href={`#${id}`} {...props}>
        {t(id)}
      </a>
    ) : (
      <Link key={id} href={`/#${id}`} prefetch={false} {...props}>
        {t(id)}
      </Link>
    ),
  );
}
