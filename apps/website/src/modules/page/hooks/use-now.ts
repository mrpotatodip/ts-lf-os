import { useSyncExternalStore } from "react";

const everySecond = (tick: () => void) => {
  const timer = setInterval(tick, 1_000);
  return () => clearInterval(timer);
};

const wholeSecond = () => Math.floor(Date.now() / 1_000) * 1_000;

export const useNow = (loadedAt: number) => useSyncExternalStore(everySecond, wholeSecond, () => loadedAt);
