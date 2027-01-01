import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** False while server-rendered and until React takes over the page, then true. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
