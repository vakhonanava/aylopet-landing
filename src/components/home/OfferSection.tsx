"use client";

import { useRef } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, heading, lead } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

export function OfferSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale).offer;
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        // The line above the steps runs from the first to the last.
        gsap.from("[data-step]", {
          scaleX: 0,
          transformOrigin: "0% 50%",
          duration: 0.8,
          ease: "power1.inOut",
          stagger: 0.7,
          scrollTrigger: { trigger: "ol", start: "top 76%", once: true },
        });
        for (const row of gsap.utils.toArray<HTMLElement>("ul > li")) {
          gsap.from(row.children, {
            y: 44,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: { trigger: row, start: "top 82%", once: true },
          });
        }
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="bg-white py-20 text-[var(--forest-deep)] sm:py-28">
      <div className={container}>
        <h2 className={`${heading} max-w-3xl`}>{copy.title}</h2>
        <p className={`${lead} mt-5 max-w-2xl text-[var(--text-body)]`}>{copy.body}</p>

        <ol className="mt-10 grid gap-y-9 sm:mt-14 lg:grid-cols-3">
          {copy.steps.map((step) => (
            <li key={step.title} className="relative pt-6 lg:pr-10">
              <span data-step aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[var(--brand-primary)]" />
              <h3 className="font-display text-3xl leading-snug font-semibold text-balance">{step.title}</h3>
              <p className="mt-2 text-lg leading-relaxed text-[var(--text-body)]">{step.body}</p>
            </li>
          ))}
        </ol>

        <h3 className="mt-16 font-display text-3xl font-semibold sm:mt-24 sm:text-4xl">{copy.lossTitle}</h3>
        <ul className="mt-6 sm:mt-8">
          {copy.rows.map((row) => (
            <li
              key={row.what}
              className="grid items-baseline gap-x-10 border-t border-[#d9dfd6] py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:py-8"
            >
              <span className="font-display text-5xl font-semibold tracking-[-0.03em] sm:text-6xl lg:text-7xl">
                {row.amount}
              </span>
              <span className="mt-2 sm:mt-0">
                <span className="block text-xl font-semibold sm:text-2xl">{row.what}</span>
                <span className="mt-1 block text-lg text-[var(--text-body)]">{row.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
