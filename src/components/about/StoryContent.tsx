"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, Quote } from "lucide-react";
import { PageHero } from "@/components/marketing/PageHero";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { getAbout } from "@/lib/content/about";
import { IMAGES } from "@/lib/images";
import { fadeUp, staggerContainer } from "@/lib/motion";

const DANTE = {
  src: IMAGES.storyCaneCorso,
  name: { ka: "დანტე", en: "Dante" },
  breed: { ka: "კანე კორსო", en: "Cane Corso" },
  alt: { ka: "კანე კორსო დანტე", en: "Cane Corso Dante" },
};

const PEPI = {
  src: IMAGES.storyFrenchBulldog,
  name: { ka: "პეპი", en: "Pepi" },
  breed: { ka: "ფრანგული ბულდოგი", en: "French Bulldog" },
  alt: { ka: "ფრანგული ბულდოგი პეპი", en: "French Bulldog Pepi" },
};

/** Each dog stays beside its own part of the story: Pepi's begins at the fifth paragraph. */
const CHAPTERS = [
  { dog: DANTE, from: 0, to: 4 },
  { dog: PEPI, from: 4, to: Infinity },
];

/**
 * Mid-story emphasis breaks, pulled verbatim from `story.body`.
 * `afterParagraph` is the index (after `.split("\n").filter(Boolean)`) of the
 * paragraph each quote follows.
 */
const PULL_QUOTES: { afterParagraph: number; text: Record<"ka" | "en", string> }[] = [
  {
    afterParagraph: 2,
    text: {
      ka: "მან გააცნობიერა, რომ მხოლოდ საკვების შეცვლა საკმარისი არ იყო, საჭირო გახდა სრულიად ახალი, ყოვლისმომცველი სისტემა.",
      en: "He realized that simply changing the food wasn't enough. What was needed was an entirely new, comprehensive system.",
    },
  },
  {
    afterParagraph: 5,
    text: {
      ka: "ვახომ პროექტს დაამატა ინოვაციური იდეა, ხელოვნური ინტელექტის გაწვრთნა მონაცემთა (Data) შესაგროვებლად, რაც შემდგომში დაავადებების ადრეული პრევენციისა და ახალი მედიკამენტებისა და ვაქცინების მიგნების საშუალებას მოგვცემდა.",
      en: "Vakho brought an innovative idea to the project: training AI on the data they gathered, to eventually help catch disease earlier and discover new medications and vaccines.",
    },
  },
];

export function StoryContent() {
  const { locale } = useLocale();
  const { story } = getAbout(locale);
  const paragraphs = story.body
    .split("\n")
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <>
      <main className="flex-1 bg-[var(--background-main)]">
        <PageHero title={story.title} />
        <section className="mx-auto max-w-6xl space-y-16 px-6 pb-24 lg:space-y-24 lg:px-8">
          {CHAPTERS.map(({ dog, from, to }, chapter) => (
            <div key={dog.src} className="grid gap-10 lg:grid-cols-12 lg:gap-14">
              <RevealOnScroll className="lg:col-span-5">
                {/* Transparent cutouts · contain + a soft backdrop, so neither
                    dog is cropped the way a photo would be. */}
                <figure className="flex aspect-[4/5] flex-col rounded-[var(--radius-organic-xl)] bg-gradient-to-b from-[var(--bone-alabaster)] to-[var(--brand-accent-soft)] p-6 shadow-organic sm:p-8 lg:sticky lg:top-28 lg:aspect-auto lg:h-[min(38rem,calc(100svh-9rem))]">
                  <div className="relative min-h-0 flex-1">
                    <Image
                      src={dog.src}
                      alt={dog.alt[locale]}
                      fill
                      sizes="(max-width: 1024px) 60vw, 25vw"
                      className="object-contain"
                      priority={chapter === 0}
                    />
                  </div>
                  <figcaption className="pt-5">
                    <span className="block font-display text-2xl font-semibold text-[var(--forest-deep)]">
                      {dog.name[locale]}
                    </span>
                    <span className="block text-base text-[var(--text-secondary)]">{dog.breed[locale]}</span>
                  </figcaption>
                </figure>
              </RevealOnScroll>

              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                className="lg:col-span-7"
              >
                <div className="max-w-prose space-y-6">
                  {paragraphs.slice(from, to).map((paragraph, i) => {
                    const index = from + i;
                    return (
                      <motion.div key={paragraph.slice(0, 40)} variants={fadeUp}>
                        <p
                          className={
                            index === 0
                              ? "text-lg leading-[1.8] text-[var(--forest-deep)] first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-display first-letter:text-5xl first-letter:font-semibold first-letter:leading-[0.85] first-letter:text-[var(--brand-primary)] sm:text-xl"
                              : "text-base leading-[1.85] text-[var(--text-body)] sm:text-[1.0625rem]"
                          }
                        >
                          {paragraph}
                        </p>

                        {PULL_QUOTES.filter((q) => q.afterParagraph === index).map((q) => (
                          <blockquote
                            key={q.afterParagraph}
                            className="relative mt-8 rounded-[var(--radius-organic-lg)] border-l-4 border-[var(--brand-primary)] bg-[var(--brand-accent-soft)]/40 py-5 pl-6 pr-5 sm:pl-8"
                          >
                            <Quote
                              className="absolute -top-3 left-4 h-6 w-6 rotate-180 text-[var(--brand-primary)]/30"
                              aria-hidden
                              strokeWidth={2.5}
                            />
                            <p className="font-display text-xl leading-[1.5] text-[var(--forest-deep)] italic sm:text-2xl">
                              {q.text[locale]}
                            </p>
                          </blockquote>
                        ))}
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          ))}

          <RevealOnScroll className="mx-auto flex max-w-prose items-center gap-4">
            <span className="h-px flex-1 bg-[var(--border-light)]" />
            <Heart
              className="h-4 w-4 shrink-0 fill-[var(--terracotta)] text-[var(--terracotta)]"
              aria-hidden
            />
            <span className="h-px flex-1 bg-[var(--border-light)]" />
          </RevealOnScroll>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
