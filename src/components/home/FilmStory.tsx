"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { FilmPauseButton } from "@/components/film/FilmPauseButton";
import { FilmStage, type FilmStageHandle } from "@/components/film/FilmStage";
import type { ShotName } from "@/components/film/shots";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, lead, lightButton, textLink } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";
import { gsap, MOTION_OK, useFreshScrollPositions, useGSAP } from "@/lib/gsap";

const SHOTS: readonly ShotName[] = ["hero", "food", "ai", "collar", "dna"];
/** Share of a scene's scroll distance spent travelling to the next one; the rest it holds still. */
const TRAVEL = 0.62;
const HOLD = 0.55;
/**
 * The last scroll of the film: the camera flies into the eye until it is dark,
 * and the next section, which lies underneath, appears out of that dark.
 */
const EXIT = 0.7;

/** The opening and the product tour are one film. Scrolling moves its camera from shot to shot. */
export function FilmStory() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale);
  const { beats } = copy.story;
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<FilmStageHandle>(null);
  const timelineRef = useRef<gsap.core.Timeline>(null);
  /** Where the camera is: `scroll` counts shots, `opening` is the slow move in at the start. */
  const camera = useRef({ scroll: 0, opening: 0 });
  /** 0 is the opening, 1… are the beats. */
  const [index, setIndex] = useState(0);
  const shown = useRef(0);
  const count = SHOTS.length;

  const moveCamera = () => stageRef.current?.setProgress(camera.current.scroll + camera.current.opening);

  useFreshScrollPositions();

  useGSAP(
    () => {
      const film = camera.current;
      const timeline = gsap.timeline({
        defaults: { ease: "sine.inOut", duration: TRAVEL },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: reduceMotion ? true : 0.6,
        },
        onUpdate: () => {
          moveCamera();
          setIndex(Math.min(count - 1, Math.round(film.scroll)));
        },
      });
      for (let shot = 1; shot < count; shot++) {
        const arrival = shot - 1 + HOLD + TRAVEL;
        timeline.to(film, { scroll: shot }, arrival - TRAVEL);
        timeline.addLabel(`shot-${shot}`, arrival + (1 - TRAVEL) / 2);
      }
      timeline.to({}, { duration: HOLD + 1 - TRAVEL });
      if (!reduceMotion) {
        timeline
          .to(film, { scroll: count, ease: "power1.in", duration: EXIT })
          .to("[data-words]", { autoAlpha: 0, ease: "none", duration: EXIT * 0.35 }, "<")
          .to("[data-dark]", { opacity: 1, ease: "power2.in", duration: EXIT * 0.8 }, "<0.14")
          .to("[data-stage]", { autoAlpha: 0, ease: "power1.inOut", duration: 0.45 }, ">-0.05");
      }
      timelineRef.current = timeline;
    },
    { scope: sectionRef, dependencies: [count, reduceMotion], revertOnUpdate: true },
  );

  // The opening titles.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .fromTo(camera.current, { opening: -0.45 }, { opening: 0, duration: 5, ease: "power2.out", onUpdate: moveCamera }, 0)
          .from("[data-frame]", { scaleY: 6, duration: 1.7, ease: "expo.inOut" }, 0)
          .from("[data-title-line]", { yPercent: 112, duration: 1.25, stagger: 0.16, ease: "expo.out" }, 0.75)
          .from("[data-title-rest]", { opacity: 0, y: 18, duration: 0.9, stagger: 0.12 }, 1.35);
      });
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      const before = shown.current;
      shown.current = index;
      if (before === index) return;
      const panels = gsap.utils.toArray<HTMLElement>("[data-beat]");
      const direction = index > before ? 1 : -1;
      const still = reduceMotion;
      panels.forEach((panel, i) => {
        if (i === index) return;
        gsap.to(panel, {
          autoAlpha: 0,
          y: still ? 0 : -18 * direction,
          duration: still ? 0 : 0.3,
          ease: "power1.in",
          overwrite: true,
        });
      });
      gsap.set(panels[index], { autoAlpha: 1, y: 0, overwrite: true });
      gsap.fromTo(
        panels[index].children,
        { opacity: 0, y: still ? 0 : 34 * direction },
        {
          opacity: 1,
          y: 0,
          duration: still ? 0 : 0.95,
          delay: still ? 0 : 0.2,
          ease: "power3.out",
          stagger: still ? 0 : { each: 0.1, from: direction > 0 ? "start" : "end" },
          overwrite: true,
        },
      );
    },
    { scope: sectionRef, dependencies: [index] },
  );

  const goTo = (shot: number) => {
    const trigger = timelineRef.current?.scrollTrigger;
    if (!trigger) return;
    window.scrollTo({
      top: trigger.labelToScroll(`shot-${shot}`),
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="ecosystem"
      data-film
      style={{ "--shots": count } as CSSProperties}
      className="pointer-events-none relative z-10 h-[calc(var(--shots)*85svh+100svh)] text-white motion-safe:h-[calc(var(--shots)*85svh+130svh)]"
    >
      <div data-stage className="pointer-events-auto sticky top-0 h-svh overflow-hidden bg-[var(--film)]">
        <div className="absolute inset-x-0 top-12 h-[58svh] lg:top-[6svh] lg:h-[88svh]">
          <FilmStage
            ref={stageRef}
            shots={SHOTS}
            preload
            alt={index === 0 ? copy.hero.shot : beats[index - 1].shot}
          />
        </div>
        {/* Keeps the words readable: the light falls off towards them. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,var(--film)_37%,transparent_68%),linear-gradient(to_bottom,var(--film)_3rem,transparent_7rem)] lg:bg-[linear-gradient(to_right,rgb(7_15_11/0.66),rgb(7_15_11/0.3)_36%,transparent_58%),linear-gradient(to_top,rgb(7_15_11/0.6),transparent_30%),linear-gradient(to_bottom,rgb(7_15_11/0.8)_6svh,transparent_20svh)]"
        />

        <div data-words className={`${container} pointer-events-none relative flex h-full flex-col justify-end pb-24 lg:pb-[calc(6svh+7rem)]`}>
          <div className="grid items-end lg:w-[50%]">
            <Beat active={index === 0} first>
              <h1 className="font-display text-[min(10.6vw,4.2rem)] font-semibold leading-[1.12] tracking-[-0.035em] whitespace-nowrap lg:text-[clamp(2.8rem,4.6vw,6rem)]">
                {[copy.hero.titleTop, copy.hero.titleBottom].map((line) => (
                  <span key={line} className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
                    <span data-title-line className="block">
                      {line}{" "}
                    </span>
                  </span>
                ))}
              </h1>
              <p data-title-rest className={`${lead} mt-4 max-w-md text-[#dfe8df] lg:mt-6`}>
                {copy.hero.lead}
              </p>
              <div data-title-rest className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 lg:mt-9">
                <Link href={copy.registerHref} className={lightButton}>
                  {copy.register}
                </Link>
                <span className="text-base text-[#dfe8df]">{copy.hero.note}</span>
              </div>
            </Beat>

            {beats.map((item, i) => (
              <Beat key={item.view} active={index === i + 1}>
                <h2 className="max-w-lg font-display text-[2rem] font-semibold leading-[1.15] tracking-[-0.025em] text-balance sm:text-5xl lg:max-w-2xl lg:text-[clamp(2.7rem,4.1vw,4.8rem)]">
                  {item.title}
                </h2>
                <p className={`${lead} mt-4 max-w-md text-[#dfe8df] lg:mt-6`}>{item.body}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-5 text-base lg:mt-5">
                  <Link href={item.href} className={`${textLink} focus-visible:outline-white`}>
                    {item.link}
                  </Link>
                  <span className="text-[#dfe8df]">{item.status}</span>
                </p>
              </Beat>
            ))}
          </div>
        </div>

        <nav
          aria-label={copy.story.label}
          data-words
          className={`absolute inset-x-0 bottom-3 z-10 transition-opacity duration-500 lg:bottom-[calc(6svh+0.75rem)] ${
            index === 0 ? "pointer-events-none opacity-0" : ""
          }`}
          inert={index === 0}
        >
          <div className={`${container} flex gap-5 sm:gap-8`}>
            {beats.map((item, i) => {
              const active = index === i + 1;
              return (
                <button
                  key={item.view}
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => goTo(i + 1)}
                  className={`min-h-11 cursor-pointer border-b-2 text-sm font-semibold transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-base ${
                    active ? "border-white text-white" : "border-transparent text-[#dfe8df] hover:text-white"
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        </nav>

        <div data-words>
          <FilmPauseButton className="right-3 bottom-3 max-[349px]:hidden sm:right-6 lg:right-10 lg:bottom-[calc(6svh+0.75rem)]" />
        </div>

        <div data-dark aria-hidden className="pointer-events-none absolute inset-0 bg-[var(--film)] opacity-0" />
        {/* The wide screen has cinema bars, which start closed and open. */}
        <div data-frame aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-[6svh] origin-top bg-[var(--film)] lg:block" />
        <div data-frame aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[6svh] origin-bottom bg-[var(--film)] lg:block" />
      </div>
    </section>
  );
}

/** All texts share one grid cell and stay in the page for search and readers. */
function Beat({ active, first = false, children }: { active: boolean; first?: boolean; children: ReactNode }) {
  return (
    <div
      data-beat
      inert={!active}
      className={`[grid-area:1/1] ${active ? "pointer-events-auto" : ""} ${first ? "" : "invisible opacity-0"}`}
    >
      {children}
    </div>
  );
}
