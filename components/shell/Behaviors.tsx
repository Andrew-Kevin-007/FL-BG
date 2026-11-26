"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { initHero } from "@/lib/behaviors/hero";
import { initMenu } from "@/lib/behaviors/menu";
import { initMisc } from "@/lib/behaviors/misc";
import { initShelves } from "@/lib/behaviors/shelves";

/** Renders nothing; wires interactive behaviour onto the server-rendered layout.
 *  Page-level behaviours re-run on every route change (the shell persists). */
export default function Behaviors() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const cleanups = [initHero(), initShelves(), initMenu(), initMisc((href) => router.push(href))];
    return () => cleanups.forEach((c) => c());
  }, [pathname, router]);

  return null;
}
