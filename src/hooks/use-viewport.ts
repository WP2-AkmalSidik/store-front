"use client";

import { useSyncExternalStore } from "react";

const MOBILE_MEDIA_QUERY = "(max-width: 860px)";

export type ViewportMode = "desktop" | "mobile";

function subscribeViewport(onStoreChange: () => void): () => void {
  const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getViewportSnapshot(): ViewportMode {
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches ? "mobile" : "desktop";
}

function getServerViewportSnapshot(): ViewportMode | null {
  return null;
}

/**
 * Shared viewport hook for separating Desktop Rail vs Mobile Storefront layouts.
 * Returns `null` on SSR so neither bundle is prematurely loaded on the wrong device.
 */
export function useViewportMode(): ViewportMode | null {
  return useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    getServerViewportSnapshot,
  );
}
