"use client";

import Link from "next/link";
import { useRef } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, heading, textLink } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/** The same money twice: the lines show how long each of the two lasts within one month. */
export function ValueSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale).value;
  const listRef = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: listRef.current, start: "top 72%", once: true } })
          .from("[data-moment]", { scale: 0, duration: 0.4, ease: "back.out(3)" })
          .from("[data-month]", { scaleX: 0, transformOrigin: "0% 50%", duration: 2.6, ease: "power2.inOut" }, 0.5);
      });
    },
    { scope: listRef },
  );

  return (
    <section id="value" className="scroll-mt-20 bg-white pb-20 text-[var(--forest-deep)] sm:pb-28">
      <div className={container}>
        <h2 className={`${heading} max-w-4xl`}>{copy.title}</h2>

        <ul ref={listRef} className="mt-10 space-y-10 sm:mt-14 sm:space-y-14">
          {[copy.coffee, copy.ai].map((item) => (
            <li key={item.name}>
              <div className="flex items-baseline justify-between gap-6 font-display text-4xl font-semibold tracking-[-0.02em] sm:text-6xl">
                <h3>{item.name}</h3>
                <p className="shrink-0">{copy.price}</p>
              </div>
              <div className="relative mt-4 h-2 rounded-full bg-[#e6eae3] sm:mt-6">
                {item === copy.ai ? (
                  <span data-month className="absolute inset-0 rounded-full bg-[var(--brand-primary)]" />
                ) : (
                  <span data-moment className="absolute top-0 left-0 size-2 rounded-full bg-[#a5431f]" />
                )}
              </div>
              <p className="mt-3 text-lg text-[var(--text-body)] sm:text-xl">{item.detail}</p>
            </li>
          ))}
        </ul>

        <p className="mt-12 max-w-3xl font-display text-2xl leading-snug font-semibold text-balance sm:mt-16 sm:text-3xl">
          {copy.punchline}
        </p>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--text-body)]">{copy.note}</p>
        <Link href="/products/aylopet-ai#chat" className={`${textLink} mt-1`}>
          {copy.link}
        </Link>
      </div>
    </section>
  );
}
