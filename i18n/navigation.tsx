"use client";

import { createNavigation } from "next-intl/navigation";
import type { ComponentProps } from "react";
import { useCanPrefetch } from "@/components/prefetch";
import { LinkFeedback } from "@/components/route-feedback";
import { routing } from "./routing";

const navigation = createNavigation(routing);
export const { usePathname, useRouter, getPathname } = navigation;

// Keep Next's own link handling, including history and modified clicks.
export function Link({
  children,
  prefetch,
  ...props
}: ComponentProps<typeof navigation.Link>) {
  const allowed = useCanPrefetch();
  return (
    <navigation.Link prefetch={allowed ? prefetch : false} {...props}>
      {children}
      <LinkFeedback />
    </navigation.Link>
  );
}
