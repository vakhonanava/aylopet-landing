"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { FilmBackdrop } from "@/components/film/FilmBackdrop";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, heading, textLink } from "@/components/home/styles";
import { getHomeCopy } from "@/lib/content/home";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { FRESH_FOOD_SIZE_CLASSES, freshFoodDailyGel } from "@/lib/pricing/food";

const MIN_KG = 1;
const MAX_KG = 70;
const START_KG = 12;
const HINT_KG = 3;

export function FoodPriceSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale);
  const f = copy.food;
  const [weight, setWeight] = useState(START_KG);
  const sectionRef = useRef<HTMLElement>(null);
  const hint = useRef<gsap.core.Tween>(null);

  // On arrival the slider moves by itself once, which shows that it can be moved.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        const shown = { kg: HINT_KG };
        hint.current = gsap.to(shown, {
          kg: START_KG,
          duration: 1.8,
          ease: "power2.inOut",
          paused: true,
          onUpdate: () => setWeight(Math.round(shown.kg)),
        });
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top bottom",
          once: true,
          onEnter: (self) => {
            // Landing in the middle of the section, there is no arrival to show it on.
            if (self.progress < 0.3) setWeight(HINT_KG);
            else hint.current?.kill();
          },
        });
        ScrollTrigger.create({
          trigger: "#dog-weight",
          start: "top 78%",
          once: true,
          onEnter: () => hint.current?.play(),
        });
      });
    },
    { scope: sectionRef },
  );

  const price = freshFoodDailyGel(weight);
  const current =
    FRESH_FOOD_SIZE_CLASSES.findLast((item) => weight >= item.weightKg.min) ?? FRESH_FOOD_SIZE_CLASSES[0];
  const { example } = current;
  const filled = ((weight - MIN_KG) / (MAX_KG - MIN_KG)) * 100;

  return (
    <section
      ref={sectionRef}
      id="pricing"
      data-film
      className="relative scroll-mt-0 overflow-hidden bg-[var(--film)] text-white lg:flex lg:min-h-svh lg:items-center"
    >
      <FilmBackdrop shot="meal" alt={f.shot} />
      <div className={`${container} relative pt-[44svh] pb-20 lg:py-28`}>
        <div className="lg:w-[52%]">
          <h2 className={heading}>{f.title}</h2>

          <output
            htmlFor="dog-weight"
            className="mt-5 flex flex-wrap items-baseline gap-x-5 font-display font-semibold sm:mt-7"
          >
            <span className="whitespace-nowrap text-[clamp(4.5rem,21vw,11rem)] leading-[1] tracking-[-0.03em] lg:text-[clamp(6rem,11.5vw,12rem)]">
              {locale === "ka" ? `${price}\u202f₾` : `₾${price}`}
            </span>
            <span className="text-2xl sm:text-4xl">{f.perDay}</span>
          </output>

          <label htmlFor="dog-weight" className="mt-8 flex items-baseline justify-between gap-4 text-xl">
            <span>{f.body}</span>
            <span className="shrink-0 font-semibold tabular-nums">
              {weight} {f.unit}
            </span>
          </label>
          <input
            id="dog-weight"
            type="range"
            min={MIN_KG}
            max={MAX_KG}
            value={weight}
            aria-label={f.slider}
            aria-valuetext={`${weight} ${f.unit}`}
            onChange={(event) => {
              hint.current?.kill();
              setWeight(Number(event.target.value));
            }}
            style={{ backgroundImage: `linear-gradient(to right, #fff ${filled}%, rgb(255 255 255 / 0.35) ${filled}%)` }}
            className="weight-range mt-4"
          />
          <div className="mt-5 grid grid-cols-4 gap-2">
            {FRESH_FOOD_SIZE_CLASSES.map((size) => {
              const { min, max } = size.weightKg;
              const active = size === current;
              return (
                <button
                  key={size.size}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    hint.current?.kill();
                    setWeight(min);
                  }}
                  className={`min-h-11 cursor-pointer rounded-full border text-sm font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base ${
                    active ? "border-white bg-white text-[var(--forest-deep)]" : "border-white/45 hover:border-white"
                  }`}
                >
                  {max ? `${min}–${max}` : `${min}+`} {f.unit}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center gap-5">
            {example.photo ? (
              <Image
                src={example.photo}
                alt=""
                width={144}
                height={144}
                className="size-20 shrink-0 rounded-full object-cover sm:size-24"
              />
            ) : null}
            <p className="text-lg leading-relaxed">
              {f.rule}
              <br />
              {f.example.replace("{breed}", example[locale])}
            </p>
          </div>

          <p className="mt-8 max-w-xl text-base leading-relaxed text-[#dfe8df]">{f.note}</p>
          <Link href="/products/fresh-food" className={`${textLink} mt-1 focus-visible:outline-white`}>
            {f.link}
          </Link>
        </div>
      </div>
    </section>
  );
}
