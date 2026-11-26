"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { initMenu } from "@/lib/behaviors/menu";
import { initMisc } from "@/lib/behaviors/misc";

/** Renders nothing; wires the shell's behaviour (mega-menu, in-app links, wishlist hearts).
 *  Re-runs on every route change because the shell persists. Page-specific behaviour
 *  (hero carousel, shelves) runs from the page itself: see components/home/HomeBehaviors.tsx. */
export default function Behaviors() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const cleanups = [initMenu(), initMisc((href) => router.push(href))];
    return () => cleanups.forEach((c) => c());
  }, [pathname, router]);

  return null;
}
