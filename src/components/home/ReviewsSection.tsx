"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, heading, lead } from "@/components/home/styles";
import { LandingReviewSection } from "@/components/reviews/LandingReviewForm";
import { getHomeCopy } from "@/lib/content/home";

export function ReviewsSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale).reviews;

  return (
    <section className="bg-[#dfe9dd] py-16 text-[var(--forest-deep)] sm:py-20">
      <div className={container}>
        <h2 className={heading}>{copy.title}</h2>
        <p className={`${lead} mt-4 max-w-xl`}>{copy.body}</p>
        <LandingReviewSection />
      </div>
    </section>
  );
}
