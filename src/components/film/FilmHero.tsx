"use client";

import type { ReactNode } from "react";
import { FilmBackdrop } from "@/components/film/FilmBackdrop";
import { container, lead } from "@/components/home/styles";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { getHomeCopy, type StoryBeat } from "@/lib/content/home";

/** The top of a product page. It opens on the shot that led here from the home page. */
export function FilmHero({
  shot,
  title,
  body,
  children,
}: {
  shot: StoryBeat["view"];
  title: string;
  body?: string;
  children?: ReactNode;
}) {
  const { locale } = useLocale();
  // Titles such as "AylopetAI · Your dog's personal digital nutritionist".
  const [name, meaning] = title.split(" · ");
  const alt = getHomeCopy(locale).story.beats.find((beat) => beat.view === shot)!.shot;

  return (
    <section className="relative flex min-h-[calc(100svh-5.5rem)] flex-col justify-end overflow-hidden bg-[var(--film)] text-white">
      <FilmBackdrop shot={shot} alt={alt} preload />
      <div className={`${container} relative pt-[42svh] pb-14 lg:pt-32 lg:pb-24`}>
        <div className="lg:w-[50%]">
          <h1 className="font-display text-[min(2.5rem,10vw)] font-semibold leading-[1.12] tracking-[-0.03em] text-balance sm:text-5xl lg:text-[clamp(2.9rem,4.4vw,5rem)]">
            {name}
            {meaning ? (
              <>
                <span className="sr-only"> · </span>
                <span className="mt-3 block text-[0.6em] leading-[1.25] tracking-[-0.015em]">{meaning}</span>
              </>
            ) : null}
          </h1>
          {body ? <p className={`${lead} mt-5 max-w-lg text-[#dfe8df] lg:mt-6`}>{body}</p> : null}
          {children}
        </div>
      </div>
    </section>
  );
}
