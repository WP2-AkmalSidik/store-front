"use client";

import { useEffect, useState } from "react";

const MOBILE_BREAKPOINT_PX = 860;

export type ViewportMode = "desktop" | "mobile";

/**
 * Shared viewport hook for separating Desktop Rail vs Mobile Storefront layouts.
 */
export function useViewportMode(): ViewportMode {
  const [mode, setMode] = useState<ViewportMode>("desktop");

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT_PX}px)`);
    const sync = () => setMode(mq.matches ? "mobile" : "desktop");
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return mode;
}
