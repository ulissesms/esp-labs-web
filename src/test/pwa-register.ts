import { useState } from "react";
import type { RegisterSWOptions } from "vite-plugin-pwa/types";

// Test stand-in for the virtual PWA module: jsdom has no service worker to register.
export function useRegisterSW(_options?: RegisterSWOptions) {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  return {
    needRefresh: [needRefresh, setNeedRefresh] as [boolean, typeof setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady] as [boolean, typeof setOfflineReady],
    updateServiceWorker: async () => {},
  };
}

export type { RegisterSWOptions };
