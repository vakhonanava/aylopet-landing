"use client";

import { useSyncExternalStore } from "react";

/** One switch for every film on the site, until the page is reloaded. */
let paused = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useFilmPaused = () =>
  useSyncExternalStore(
    subscribe,
    () => paused,
    () => false,
  );

export function toggleFilm() {
  paused = !paused;
  listeners.forEach((listener) => listener());
}
