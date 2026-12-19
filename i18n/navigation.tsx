import { createNavigation } from "next-intl/navigation";
import type { ComponentProps } from "react";
import { LinkFeedback } from "@/components/route-feedback";
import { routing } from "./routing";

const navigation = createNavigation(routing);
export const { usePathname, useRouter, getPathname } = navigation;

// Keep Next's own link handling, including history and modified clicks.
// Opt in to prefetching only after checking the connection and page speed.
export function Link({
  children,
  prefetch = false,
  ...props
}: ComponentProps<typeof navigation.Link>) {
  return (
    <navigation.Link prefetch={prefetch} {...props}>
      {children}
      <LinkFeedback />
    </navigation.Link>
  );
}
