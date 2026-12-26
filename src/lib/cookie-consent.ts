"use client";

import { useSyncExternalStore } from "react";

export type CookieConsent = "all" | "necessary";

const STORAGE_KEY = "aylopet-cookie-consent";
const CHANGE_EVENT = "aylopet:cookie-consent";
const OPEN_EVENT = "aylopet:cookie-settings";

function read(): CookieConsent | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "all" || value === "necessary" ? value : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** `undefined` while rendering on the server, `null` when nobody has chosen yet. */
export function useCookieConsent(): CookieConsent | null | undefined {
  return useSyncExternalStore<CookieConsent | null | undefined>(
    subscribe,
    read,
    () => undefined,
  );
}

export function setCookieConsent(next: CookieConsent) {
  const previous = read();
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage blocked: the choice lasts for nothing, so analytics stays off.
  }
  if (previous === "all" && next === "necessary") {
    clearAnalyticsCookies();
    // gtag cannot be unloaded from a running page.
    window.location.reload();
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function clearAnalyticsCookies() {
  const domain = window.location.hostname.replace(/^www\./, "");
  for (const pair of document.cookie.split(";")) {
    const name = pair.split("=")[0].trim();
    if (!/^_g(a|id|at)/.test(name)) continue;
    document.cookie = `${name}=; path=/; max-age=0`;
    document.cookie = `${name}=; path=/; domain=.${domain}; max-age=0`;
  }
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onCookieSettingsOpen(handler: () => void) {
  window.addEventListener(OPEN_EVENT, handler);
  return () => window.removeEventListener(OPEN_EVENT, handler);
}
