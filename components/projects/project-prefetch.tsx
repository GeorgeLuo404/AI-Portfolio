"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCanPrefetch } from "@/components/layout/prefetch";

// One route brings in the gallery code shared by all projects. Let Next
// handle visible links and use the actual localized URL for the early one.
export function ProjectPrefetch() {
  const router = useRouter();
  const allowed = useCanPrefetch();
  useEffect(() => {
    if (!allowed) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((item) => item.isIntersecting);
        if (!entry) return;
        observer.disconnect();
        if (entry.boundingClientRect.top < window.innerHeight) return;
        if (entry.target instanceof HTMLAnchorElement) {
          router.prefetch(entry.target.pathname);
        }
      },
      { rootMargin: "0px 0px 900px" },
    );
    for (const link of document.querySelectorAll("[data-project-detail]")) {
      observer.observe(link);
    }
    return () => observer.disconnect();
  }, [allowed, router]);
  return null;
}
