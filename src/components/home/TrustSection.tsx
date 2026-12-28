"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { container } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";

export function TrustSection() {
  const { locale } = useLocale();

  return (
    <section className="bg-white py-12 text-[var(--forest-deep)] sm:py-14">
      <ul className={`${container} grid gap-x-12 gap-y-7 sm:grid-cols-3`}>
        {getHomeCopy(locale).trust.map((item) => (
          <li key={item.title}>
            <h3 className="text-xl font-semibold">{item.title}</h3>
            <p className="mt-1 text-lg leading-relaxed text-[var(--text-body)]">{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
