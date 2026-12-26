"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import {
  onCookieSettingsOpen,
  setCookieConsent,
  useCookieConsent,
  type CookieConsent as Consent,
} from "@/lib/cookie-consent";

const COPY = {
  ka: {
    label: "ქუქი ფაილები",
    body: "ჩავრთოთ სტატისტიკის ქუქი?",
    policy: "გაიგე მეტი",
    accept: "ვეთანხმები",
    reject: "უარი",
  },
  en: {
    label: "Cookies",
    body: "Turn on cookies for statistics?",
    policy: "Learn more",
    accept: "Accept",
    reject: "Decline",
  },
} as const;

/** Shared vet reports are printed and opened by clinics; analytics never runs there. */
const HIDDEN_PREFIXES = ["/vet-report", "/admin"];
/** These pages open on a film, so the question waits until the visitor scrolls. */
const FILM_PAGES = ["/", "/products/fresh-food", "/products/aylopet-ai", "/products/smart-collar"];

export function CookieConsent() {
  const { locale } = useLocale();
  const pathname = usePathname();
  const consent = useCookieConsent();
  const [reopened, setReopened] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const c = COPY[locale];

  useEffect(() => onCookieSettingsOpen(() => setReopened(true)), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.3);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return null;
  if (consent === undefined || (consent !== null && !reopened)) return null;
  if (!reopened && !scrolled && FILM_PAGES.includes(pathname)) return null;

  const choose = (next: Consent) => {
    setReopened(false);
    setCookieConsent(next);
  };

  const buttonClass =
    "min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <section
      aria-label={c.label}
      className="fixed inset-x-2 bottom-2 z-50 flex items-center gap-2 rounded-2xl bg-[#0f1c16] py-2.5 pr-2.5 pl-4 text-white shadow-[0_8px_32px_rgba(7,15,11,0.35)] sm:left-auto sm:right-5 sm:bottom-5 lg:right-24 print:hidden"
    >
      <p className="mr-auto text-sm leading-snug sm:pr-4">
        {c.body}{" "}
        <Link
          href="/cookies"
          className="whitespace-nowrap font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {c.policy}
        </Link>
      </p>
      <button
        type="button"
        onClick={() => choose("necessary")}
        className={`${buttonClass} border border-white/40 hover:bg-white/10`}
      >
        {c.reject}
      </button>
      <button
        type="button"
        onClick={() => choose("all")}
        className={`${buttonClass} border border-white bg-white text-[var(--forest-deep)] hover:bg-[var(--brand-accent-soft)]`}
      >
        {c.accept}
      </button>
    </section>
  );
}
