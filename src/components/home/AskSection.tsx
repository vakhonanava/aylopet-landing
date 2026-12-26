"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, heading, lead, textLink } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/** Three finished sample answers · nothing here talks to a live model. */
export function AskSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale);
  const a = copy.ai;
  const [picked, setPicked] = useState(0);
  const current = a.answers[picked];
  const answerRef = useRef<HTMLDivElement>(null);
  const seen = useRef(false);

  // The answer is written out word by word: once on arrival, then for every question.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-word]",
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.3,
            ease: "none",
            stagger: 0.035,
            scrollTrigger: seen.current ? undefined : { trigger: answerRef.current, start: "top 74%", once: true },
            onStart: () => {
              seen.current = true;
            },
          },
        );
      });
    },
    { scope: answerRef, dependencies: [current.answer], revertOnUpdate: true },
  );

  return (
    <section id="ai-assistant" className="scroll-mt-20 bg-white py-20 text-[var(--forest-deep)] sm:py-28">
      <div className={container}>
        <h2 className={`${heading} max-w-4xl`}>{a.title}</h2>
        <p className={`${lead} mt-5 max-w-2xl text-[var(--text-body)]`}>{a.body}</p>

        <div className="mt-10 grid gap-8 sm:mt-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div role="group" aria-label={a.pick} className="flex flex-col">
            {a.answers.map((item, index) => {
              const active = index === picked;
              return (
                <button
                  key={item.question}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPicked(index)}
                  className={`min-h-14 cursor-pointer rounded-2xl px-5 py-4 text-left text-lg font-semibold leading-snug transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] sm:text-xl ${
                    active ? "bg-[#dfe9dd]" : "text-[var(--text-secondary)] hover:text-[var(--forest-deep)]"
                  }`}
                >
                  {item.question}
                </button>
              );
            })}
          </div>

          <div ref={answerRef} aria-live="polite" className="lg:min-h-[21rem]">
            <p key={current.answer} className="text-2xl leading-[1.45] text-pretty sm:text-[1.9rem] lg:text-[2.1rem]">
              {current.answer.split(" ").map((word, index) => (
                <span key={index} data-word>
                  {word}{" "}
                </span>
              ))}
            </p>
            <p className="mt-6 text-base text-[var(--text-secondary)]">
              {copy.sample}. {a.basisLabel}: {current.basis}.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-x-14 gap-y-4 border-t border-[#d9dfd6] pt-8 sm:flex-row sm:items-start">
          <p className="shrink-0 font-display text-4xl font-semibold">{a.price}</p>
          <div className="max-w-xl">
            <p className="text-lg leading-relaxed text-[var(--text-body)]">
              {a.priceNote} {a.limit}
            </p>
            <Link href="/products/aylopet-ai#chat" className={`${textLink} mt-1`}>
              {a.link}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
