"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { FilmBackdrop } from "@/components/film/FilmBackdrop";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, lead, lightButton, textLink } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";

/** `children` is the live count of taken places, read on the server. */
export function CloseSection({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale);

  return (
    <section
      id="waitlist"
      data-film
      className="relative flex min-h-svh scroll-mt-0 flex-col justify-end overflow-hidden bg-[var(--film)] text-white"
    >
      <FilmBackdrop shot="close" alt={copy.close.shot} />
      <div className={`${container} relative pt-[46svh] pb-16 lg:pt-40 lg:pb-24`}>
        <div className="lg:w-[48%]">
          <h2 className="font-display text-[2.6rem] font-semibold leading-[1.1] tracking-[-0.03em] text-balance sm:text-6xl lg:text-[clamp(3.4rem,5.4vw,6rem)]">
            {copy.close.title}
          </h2>
          <p className={`${lead} mt-5 max-w-md text-[#dfe8df]`}>{copy.close.body}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
            <Link href={copy.registerHref} className={lightButton}>
              {copy.register}
            </Link>
            <Link href="/auth/login" className={`${textLink} focus-visible:outline-white`}>
              {copy.login}
            </Link>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
