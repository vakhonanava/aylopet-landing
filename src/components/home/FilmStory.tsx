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
import { gsap, MOTION_OK, type ScrollTrigger, useFreshScrollPositions, useGSAP } from "@/lib/gsap";

const SHOTS: readonly ShotName[] = ["hero", "food", "ai", "collar", "dna", "home"];
/** In screens of scrolling: how long the camera rests on a shot, and how long it travels to the next one. */
const REST = 0.45;
const TRAVEL = 1.05;
const CALM_TRAVEL = 0.4;
const beatTitle =
  "max-w-lg font-display text-[2rem] font-semibold leading-[1.15] tracking-[-0.025em] text-balance sm:text-5xl lg:max-w-2xl lg:text-[clamp(2.7rem,4.1vw,4.8rem)]";
const filmLength = (travel: number) => SHOTS.length * REST + (SHOTS.length - 1) * travel;
/** Seconds the camera takes for a whole travel when it finishes it by itself. */
const UNAIDED = 2.4;
/** Seconds a travel takes at least. A quick swipe over the page would be too short to see it. */
const FLIGHT = 1.4;
/** Seconds in which the camera gets going, and comes to rest. */
const WEIGHT = 0.3;

/**
 * The opening, the product tour and the evening at home are one film without a cut.
 * Scrolling moves its camera from shot to shot. `children` scroll up over the last shot.
 */
export function FilmStory({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale);
  const { beats } = copy.story;
  const { profile } = copy;
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const filmRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<FilmStageHandle>(null);
  const timelineRef = useRef<gsap.core.Timeline>(null);
  const camera = useRef<Camera>({ goal: 0, at: 0, speed: 0, reach: 0, opening: 0 });
  /** 0 is the opening, 1… are the beats, the last one is the evening at home. */
  const [index, setIndex] = useState(0);
  /** Nobody talks while the camera travels. */
  const [quiet, setQuiet] = useState(false);
  const count = SHOTS.length;

  const moveCamera = () => {
    const { at, opening } = camera.current;
    const open = reduceMotion ? 0 : openAt(at);
    stageRef.current?.setProgress(at + opening, open);
    filmRef.current?.style.setProperty("--open", String(open));
  };

  useFreshScrollPositions();

  useGSAP(
    () => {
      const film = camera.current;
      const travel = reduceMotion ? CALM_TRAVEL : TRAVEL;
      const travels = SHOTS.slice(1).map((_, i) => {
        const start = REST + i * (travel + REST);
        return { start, end: start + travel };
      });
      const length = filmLength(travel);
      const timeline = gsap.timeline({
        defaults: { ease: "sine.inOut", duration: travel },
        scrollTrigger: {
          trigger: trackRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          snap: reduceMotion ? undefined : finishTravels(travels, length),
        },
      });
      travels.forEach(({ start, end }, i) => {
        timeline.to(film, { goal: i + 1 }, start);
        timeline.addLabel(`shot-${i + 1}`, end + REST / 3);
      });
      timeline.to({}, { duration: REST });
      // GSAP turns smooth scrolling off for the whole page. That is only needed while a travel finishes.
      [document.documentElement, document.body].forEach((element) => element.style.removeProperty("scroll-behavior"));
      timelineRef.current = timeline;

      const follow = (_: number, elapsed: number) => {
        if (film.at === film.goal) return;
        followScroll(film, reduceMotion ? 0 : elapsed / 1000);
        moveCamera();
        const nearest = Math.round(film.at);
        const away = film.at - nearest;
        const leaving = away * film.speed > 0;
        const passing = Math.abs(film.goal - film.at) > 0.2;
        setIndex(nearest);
        setQuiet(!reduceMotion && (passing || Math.abs(away) > (leaving ? 0.04 : 0.14)));
      };
      gsap.ticker.add(follow);
      return () => gsap.ticker.remove(follow);
    },
    { scope: sectionRef, dependencies: [reduceMotion], revertOnUpdate: true },
  );

  // The opening titles.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .fromTo(camera.current, { opening: -0.45 }, { opening: 0, duration: 5, ease: "power2.out", onUpdate: moveCamera }, 0)
          .from("[data-bar]", { scaleY: 6, duration: 1.7, ease: "expo.inOut" }, 0)
          .from("[data-title-line]", { yPercent: 112, duration: 1.25, stagger: 0.16, ease: "expo.out" }, 0.75)
          .from("[data-title-rest]", { opacity: 0, y: 18, duration: 0.9, stagger: 0.12 }, 1.35);
      });
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      const direction = camera.current.speed < 0 ? -1 : 1;
      const still = reduceMotion;
      gsap.utils.toArray<HTMLElement>("[data-beat]").forEach((panel, i) => {
        const visible = Number(gsap.getProperty(panel, "opacity"));
        if (i !== index || quiet) {
          gsap.to(panel, {
            autoAlpha: 0,
            y: still ? 0 : -18 * direction,
            duration: still ? 0 : 0.3,
            ease: "power1.in",
            overwrite: true,
          });
        } else if (visible > 0) {
          gsap.to(panel, { autoAlpha: 1, y: 0, duration: 0.3, overwrite: true });
        } else {
          gsap.set(panel, { autoAlpha: 1, y: 0, overwrite: true });
          gsap.fromTo(
            panel.children,
            { opacity: 0, y: still ? 0 : 34 * direction },
            {
              opacity: 1,
              y: 0,
              duration: still ? 0 : 0.95,
              delay: still ? 0 : 0.1,
              ease: "power3.out",
              stagger: still ? 0 : { each: 0.1, from: direction > 0 ? "start" : "end" },
              overwrite: true,
            },
          );
        }
      });
    },
    { scope: sectionRef, dependencies: [index, quiet] },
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
    <section ref={sectionRef} id="ecosystem" className="relative">
      <div ref={filmRef} className="sticky top-0 h-svh overflow-hidden bg-[var(--film)] text-white">
        <FilmStage
          ref={stageRef}
          shots={SHOTS}
          preload
          frame="inset-x-0 top-12 h-[58svh] lg:top-[6svh] lg:h-[88svh]"
          alt={index === 0 ? copy.hero.shot : (beats[index - 1] ?? profile).shot}
        />
        {/* Keeps the words readable: the light falls off towards them. In the evening Pepi lies right above the words,
            so on tall phones the dark starts further down. */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,var(--film)_37%,transparent_var(--light,62%)),linear-gradient(to_bottom,var(--film)_3rem,transparent_7rem)] opacity-[calc(1-var(--open,0))] lg:bg-[linear-gradient(to_right,rgb(7_15_11/0.66),rgb(7_15_11/0.3)_36%,transparent_58%),linear-gradient(to_top,rgb(7_15_11/0.6),transparent_30%),linear-gradient(to_bottom,rgb(7_15_11/0.8)_6svh,transparent_20svh)] ${
            index === count - 1 ? "[@media(min-height:740px)]:[--light:50%]" : ""
          }`}
        />

        <div className={`${container} pointer-events-none relative flex h-full flex-col justify-end pb-24 lg:pb-[calc(6svh+7rem)]`}>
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
                <h2 className={beatTitle}>{item.title}</h2>
                <p className={`${lead} mt-4 max-w-md text-[#dfe8df] lg:mt-6`}>{item.body}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-5 text-base lg:mt-5">
                  <Link href={item.href} className={`${textLink} focus-visible:outline-white`}>
                    {item.link}
                  </Link>
                  <span className="text-[#dfe8df]">{item.status}</span>
                </p>
              </Beat>
            ))}

            <Beat active={index === count - 1}>
              <h2 className={beatTitle}>{profile.title}</h2>
              <p className={`${lead} mt-4 max-w-md text-[#dfe8df] lg:mt-6`}>{profile.body}</p>
              <ul className="mt-3 lg:mt-6 lg:space-y-3">
                {profile.starts.map((start) => (
                  <li key={start.title}>
                    <h3>
                      <Link href={start.href} className={`${textLink} sm:text-xl focus-visible:outline-white`}>
                        {start.title}
                      </Link>
                    </h3>
                    <p className="hidden text-base text-[#dfe8df] sm:text-lg lg:block">{start.body}</p>
                  </li>
                ))}
              </ul>
            </Beat>
          </div>
        </div>

        <nav
          aria-label={copy.story.label}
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

        <FilmPauseButton className="right-3 bottom-3 max-[349px]:hidden sm:right-6 lg:right-10 lg:bottom-[calc(6svh+0.75rem)]" />

        {/* The wide screen has cinema bars. They start closed, and slide away while the camera travels. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-[6svh] translate-y-[calc(var(--open,0)*-101%)] lg:block">
          <div data-bar className="h-full origin-top bg-[var(--film)]" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[6svh] translate-y-[calc(var(--open,0)*101%)] lg:block">
          <div data-bar className="h-full origin-bottom bg-[var(--film)]" />
        </div>
      </div>

      {/* The way to scroll. The film stays in view until the end of it, and `children` follow. */}
      <div
        ref={trackRef}
        data-film
        aria-hidden
        style={
          {
            "--film-length": `${filmLength(TRAVEL) * 100}svh`,
            "--calm-length": `${filmLength(CALM_TRAVEL) * 100}svh`,
          } as CSSProperties
        }
        className="pointer-events-none relative -mt-[100svh] h-[calc(var(--calm-length)+100svh)] motion-safe:h-[calc(var(--film-length)+100svh)]"
      >
        <span id="platform" className="absolute bottom-[115svh]" />
      </div>
      {children}
    </section>
  );
}

/** Everything here counts shots: 0 is the first one, 1 the second, and in between the camera travels. */
interface Camera {
  /** Where the scroll wants the camera, where it is, and how far it goes in a second. */
  goal: number;
  at: number;
  speed: number;
  /** The longest way it had before it since it last stood still. */
  reach: number;
  /** The slow move in at the start. */
  opening: number;
}

/**
 * Takes the camera towards the scroll as if it were heavy: it starts and stops softly, and has a top
 * speed. With several shots to go it is faster, so nobody waits for the end of a long way.
 */
function followScroll(film: Camera, seconds: number) {
  const way = film.goal - film.at;
  film.reach = Math.max(1, film.reach, Math.abs(way));
  // A page that opens further down, or jumps, does not fly through everything before it.
  const jump = film.speed === 0 && Math.abs(way) > 1.5;
  if (!seconds || jump || (Math.abs(way) < 0.003 && Math.abs(film.speed) < 0.05)) {
    Object.assign(film, { at: film.goal, speed: 0, reach: 0 });
    return;
  }
  // A critically damped spring. Its pull stops growing at the distance that keeps it at the top speed.
  const pull = 2 / WEIGHT;
  const ahead = gsap.utils.clamp(-1, 1, way / ((film.reach / FLIGHT) * WEIGHT)) * (film.reach / FLIGHT) * WEIGHT;
  const swing = film.speed - pull * ahead;
  const rest = Math.exp(-pull * seconds);
  film.at += ahead + (swing * seconds - ahead) * rest;
  film.speed = (film.speed - pull * swing * seconds) * rest;
}

/** The picture grows to the whole screen while the camera travels: how far, at this point of the film. */
function openAt(at: number) {
  const away = Math.abs(at - Math.round(at));
  const t = gsap.utils.clamp(0, 1, (away - 0.03) / 0.3);
  return t * t * (3 - 2 * t);
}

interface Travel {
  start: number;
  end: number;
}

/** Whoever stops on the way is taken to the end of it, so nobody is left looking at a blur. */
function finishTravels(travels: readonly Travel[], length: number): ScrollTrigger.SnapVars {
  const page = document.documentElement;
  const wayAt = (now: number) => travels.find(({ start, end }) => now > start && now < end);
  // The page scrolls smoothly by itself, which would hold back every step of this.
  const settle = () => page.style.removeProperty("scroll-behavior");
  return {
    snapTo: (progress, self) => {
      const way = wayAt(progress * length);
      if (!way) return progress;
      return ((self?.direction ?? 1) < 0 ? way.start : way.end) / length;
    },
    inertia: false,
    delay: 0.12,
    duration: UNAIDED,
    ease: "sine.inOut",
    onStart: (self) => {
      page.style.scrollBehavior = "auto";
      const now = self.progress * length;
      const way = wayAt(now);
      if (!way) return;
      const left = (self.direction < 0 ? now - way.start : way.end - now) / (way.end - way.start);
      self.getTween(true).timeScale(1 / (0.25 + 0.75 * left));
    },
    onComplete: settle,
    onInterrupt: settle,
  };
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
