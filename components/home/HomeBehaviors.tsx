"use client";

import { useEffect } from "react";
import { initHero } from "@/lib/behaviors/hero";
import { initShelves } from "@/lib/behaviors/shelves";

/** Renders nothing; wires the hero carousel and product shelves on the store home.
 *  Lives inside the page (not the layout) so it runs only after the page has hydrated:
 *  run from the layout, it edited the page's markup before React took it over. */
export default function HomeBehaviors() {
  useEffect(() => {
    const cleanups = [initHero(), initShelves()];
    return () => cleanups.forEach((c) => c());
  }, []);

  return null;
}
