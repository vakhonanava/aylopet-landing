"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, textLink } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";

export function PartnersSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale).partners;

  return (
    <section id="b2b" className="bg-[var(--background-secondary)] py-14 text-[var(--forest-deep)] sm:py-16">
      <div className={`${container} flex flex-col gap-x-16 gap-y-4 lg:flex-row lg:items-center lg:justify-between`}>
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold leading-snug text-balance">{copy.title}</h2>
          <p className="mt-2 text-lg leading-relaxed text-[var(--text-body)]">{copy.body}</p>
        </div>
        <Link href="/b2b" className={`${textLink} shrink-0`}>
          {copy.link}
        </Link>
      </div>
    </section>
  );
}
