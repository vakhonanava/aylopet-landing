"use client";

import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { BRAND } from "@/lib/constants";
import {
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
  SUPPORT_PHONE_DISPLAY,
  WHATSAPP_GROUP_URL,
} from "@/lib/constants/marketing";
import { openCookieSettings } from "@/lib/cookie-consent";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { AylopetLogo } from "@/components/brand/AylopetLogo";
import { PulsingStatusDot } from "@/components/japandi/PulsingStatusDot";
import { getMainNav, getPlatformLinks } from "@/lib/i18n/nav";

export function SiteFooter() {
  const { dict } = useLocale();
  const mainNav = getMainNav(dict);
  const platformLinks = getPlatformLinks(dict);
  const f = dict.footer;

  return (
    <footer className="border-t border-[var(--border-light)] bg-[var(--background-main)] py-16">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-5 lg:px-10">
        <div className="sm:col-span-2 lg:col-span-1">
          <AylopetLogo href="/" size="sm" />
          <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
            {f.tagline}, {f.taglineSuffix}
          </p>

          <h4 className="mt-6 text-sm font-semibold text-[var(--text-primary)]">
            {f.contact}
          </h4>
          <ul className="mt-3 space-y-2">
            <li>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden />
                {SUPPORT_EMAIL}
              </a>
            </li>
            <li>
              <a
                href={`tel:${SUPPORT_PHONE}`}
                className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden />
                {SUPPORT_PHONE_DISPLAY}
              </a>
            </li>
            {WHATSAPP_GROUP_URL && (
              <li>
                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[#128C7E]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden />
                  {dict.community.whatsappCta}
                </a>
              </li>
            )}
          </ul>
        </div>

        {mainNav.slice(0, 2).map((item) => (
          <div key={item.label}>
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              {item.label}
            </h4>
            <ul className="mt-4 space-y-2">
              {item.children?.map((child) => (
                <li key={child.href}>
                  <Link
                    href={child.href}
                    className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
                  >
                    {child.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            {f.resources}
          </h4>
          <ul className="mt-4 space-y-2">
            {mainNav.slice(2).flatMap((item) =>
              item.children
                ? item.children.map((child) => (
                    <li key={child.href}>
                      <Link
                        href={child.href}
                        className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
                      >
                        {child.label}
                      </Link>
                    </li>
                  ))
                : item.href
                  ? [
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
                        >
                          {item.label}
                          {item.statusDot && <PulsingStatusDot />}
                        </Link>
                      </li>,
                    ]
                  : [],
            )}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            {f.platform}
          </h4>
          <ul className="mt-4 space-y-2">
            {platformLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-[var(--border-light)] px-5 pt-8 sm:flex-row sm:px-8 lg:px-10">
        <p className="text-sm text-[var(--text-secondary)]">
          © {new Date().getFullYear()} {BRAND.name}. {f.rights}
        </p>
        <nav aria-label={f.legal} className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            href="/privacy"
            className="text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
          >
            {f.privacy}
          </Link>
          <Link
            href="/terms"
            className="text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
          >
            {f.terms}
          </Link>
          <Link
            href="/cookies"
            className="text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
          >
            {f.cookies}
          </Link>
          <button
            type="button"
            onClick={openCookieSettings}
            className="cursor-pointer text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
          >
            {f.cookieSettings}
          </button>
          <Link
            href="/accessibility"
            className="text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
          >
            {f.accessibility}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
