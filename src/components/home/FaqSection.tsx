"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, heading, textLink } from "@/components/home/styles";
import { getHomeFaqTeasers } from "@/lib/content/faq";
import { getHomeCopy } from "@/lib/content/home";

export function FaqSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale).faq;

  return (
    <section className="bg-[var(--background-main)] py-20 text-[var(--forest-deep)] sm:py-28">
      <div className={`${container} grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]`}>
        <div>
          <h2 className={heading}>{copy.title}</h2>
          <Link href="/faq" className={`${textLink} mt-4`}>
            {copy.all}
          </Link>
        </div>
        <div>
          {getHomeFaqTeasers(locale).map((item) => (
            <details key={item.title} name="home-faq" className="group border-b border-[#d8d5cc] first:border-t">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold leading-snug focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] sm:text-xl [&::-webkit-details-marker]:hidden">
                {item.title}
                <Plus
                  className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-45"
                  aria-hidden
                />
              </summary>
              <p className="max-w-2xl pb-7 text-lg leading-relaxed text-pretty text-[var(--text-body)]">
                {item.content}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
