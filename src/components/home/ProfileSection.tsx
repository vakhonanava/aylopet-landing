"use client";

import Link from "next/link";
import { useRef } from "react";
import { FileText } from "lucide-react";
import { FilmBackdrop } from "@/components/film/FilmBackdrop";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, heading, lead, textLink } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/** Sample weigh-ins, July to December, as heights in the chart below. */
const WEIGHT_LINE = "0,46 96,38 192,42 288,34 384,39 480,36";

export function ProfileSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale);
  const p = copy.profile;
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        // The profile lies flat in the distance and stands up as you scroll to it.
        gsap.from("[data-card]", {
          rotateX: 24,
          y: 70,
          scale: 0.92,
          transformPerspective: 1200,
          transformOrigin: "50% 0%",
          ease: "none",
          scrollTrigger: { trigger: "[data-card-place]", start: "top 98%", end: "top 40%", scrub: 0.5 },
        });
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-weight]", start: "top 72%", once: true } })
          .fromTo("[data-weight] polyline", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" })
          .from("[data-weight] circle", { scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(2.5)" }, "-=0.25");
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="platform" className="relative bg-[var(--film)] text-white motion-safe:-mt-[140svh]">
      {/* Lies under the end of the film before it, and appears when that one has gone dark. */}
      <div aria-hidden className="absolute inset-x-0 bottom-full hidden h-svh bg-[var(--film)] motion-safe:block" />
      {/* The evening at home stays put while the profile rises over it and becomes the next page. */}
      <div className="sticky top-0 h-svh overflow-hidden">
        <FilmBackdrop shot="home" alt={p.shot} />
      </div>

      <div className={`${container} relative -mt-[100svh] overflow-x-clip`}>
        <div data-film className="motion-safe:h-[185svh]">
          <div className="sticky top-0 flex h-svh flex-col justify-end pb-24 lg:w-[52%] lg:justify-center lg:pb-0">
            <h2 className={heading}>{p.title}</h2>
            <p className={`${lead} mt-5 max-w-xl text-[#dfe8df]`}>{p.body}</p>
            <ul className="mt-5 space-y-3 lg:mt-8 lg:space-y-5">
              {p.starts.map((start) => (
                <li key={start.title}>
                  <h3>
                    <Link href={start.href} className={`${textLink} sm:text-xl focus-visible:outline-white`}>
                      {start.title}
                    </Link>
                  </h3>
                  <p className="text-base text-[#dfe8df] sm:text-lg">{start.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div data-card-place className="text-[var(--forest-deep)]">
          <figure
            data-card
            className="rounded-t-3xl bg-white px-5 pt-6 max-sm:-mx-5 shadow-[0_-2px_50px_rgba(13,46,39,0.12)] sm:px-10 sm:pt-9 lg:px-14"
          >
            <figcaption>
              <h3 className="max-w-3xl font-display text-2xl leading-snug font-semibold text-balance sm:text-4xl">
                {p.cardTitle}
              </h3>
              <p className="mt-3 max-w-2xl text-lg leading-relaxed text-pretty text-[var(--text-body)]">{p.cardBody}</p>
              <span className="mt-9 flex items-end justify-between gap-4 border-b border-[#d9dfd6] pb-6 sm:mt-12">
                <span>
                  <span className="block font-display text-4xl font-semibold sm:text-5xl">{p.dog}</span>
                  <span className="mt-1 block text-lg text-[var(--text-body)]">{p.facts}</span>
                </span>
                <span className="text-base text-[var(--text-secondary)]">{copy.sample}</span>
              </span>
            </figcaption>

            <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
              <div className="pt-7 pb-6 lg:border-r lg:border-[#d9dfd6] lg:pr-14 lg:pb-14">
                <h4 className="text-lg font-semibold">{p.dueLabel}</h4>
                <ul className="mt-2">
                  {p.due.map((item) => (
                    <li
                      key={item.name}
                      className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-[#e6eae3] py-4 last:border-0"
                    >
                      <span className="text-lg font-semibold sm:text-xl">{item.name}</span>
                      <span
                        className={`text-lg ${item.urgent ? "font-semibold text-[#a5431f]" : "text-[var(--text-body)]"}`}
                      >
                        {item.when}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pb-10 lg:py-7">
                <div className="flex items-baseline justify-between gap-4">
                  <h4 className="text-lg font-semibold">{p.weightLabel}</h4>
                  <p className="text-lg text-[var(--text-body)]">{p.weightNote}</p>
                </div>
                <p className="mt-1 font-display text-4xl font-semibold">{p.weight}</p>
                <svg data-weight viewBox="0 0 480 64" className="mt-3 h-auto w-full" aria-hidden>
                  <line x1="0" x2="480" y1="62" y2="62" stroke="#d9dfd6" strokeWidth="2" />
                  <polyline
                    points={WEIGHT_LINE}
                    pathLength={1}
                    strokeDasharray={1}
                    fill="none"
                    stroke="var(--brand-primary)"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  <circle cx="474" cy="36" r="6" fill="#a5431f" />
                </svg>
                <p className="mt-1 flex justify-between text-base text-[var(--text-secondary)]">
                  <span>{p.weightDates[0]}</span>
                  <span>{p.weightDates[1]}</span>
                </p>

                <h4 className="mt-8 text-lg font-semibold">{p.filesLabel}</h4>
                <ul className="mt-1">
                  {p.files.map((file) => (
                    <li
                      key={file.name}
                      className="flex items-center gap-3 border-b border-[#e6eae3] py-3 text-base last:border-0"
                    >
                      <FileText className="h-5 w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden />
                      <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
                      <span className="shrink-0 text-[var(--text-secondary)]">{file.date}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
