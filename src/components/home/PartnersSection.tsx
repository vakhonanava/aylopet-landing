"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, heading, lead, textLink } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";

export function PartnersSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale).partners;

  return (
    <section id="b2b" className="scroll-mt-20 bg-[var(--background-secondary)] py-16 text-[var(--forest-deep)] sm:py-24">
      <div className={container}>
        <h2 className={heading}>{copy.title}</h2>
        <p className={`${lead} mt-4 max-w-2xl text-[var(--text-body)]`}>{copy.body}</p>
        <ul className="mt-10 grid gap-x-12 sm:mt-12 sm:grid-cols-2">
          {copy.groups.map((group) => (
            <li key={group.title} className="border-t border-[#d8d5cc] py-6">
              <h3 className="font-display text-2xl leading-snug font-semibold text-balance">{group.title}</h3>
              <p className="mt-2 max-w-md text-lg leading-relaxed text-[var(--text-body)]">{group.body}</p>
            </li>
          ))}
        </ul>
        <Link href="/b2b" className={`${textLink} mt-4`}>
          {copy.link}
        </Link>
      </div>
    </section>
  );
}
