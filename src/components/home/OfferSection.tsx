"use client";

import { useRef } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, heading, lead } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

export function OfferSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale).offer;
  const listRef = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        for (const row of gsap.utils.toArray<HTMLElement>("li")) {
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
    { scope: listRef },
  );

  return (
    <section className="bg-white py-20 text-[var(--forest-deep)] sm:py-28">
      <div className={container}>
        <h2 className={`${heading} max-w-3xl`}>{copy.title}</h2>
        <p className={`${lead} mt-5 max-w-2xl text-[var(--text-body)]`}>{copy.body}</p>
        <ul ref={listRef} className="mt-10 sm:mt-14">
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
