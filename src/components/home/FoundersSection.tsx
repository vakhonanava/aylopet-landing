"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { container, heading, textLink } from "@/components/home/styles";
import { getHomeCopy, type FounderDog } from "@/lib/content/home";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { IMAGES } from "@/lib/images";

/** Dante and Pepi stand together. Pepi comes out from behind him as the section arrives. */
export function FoundersSection() {
  const { locale } = useLocale();
  const copy = getHomeCopy(locale).founders;
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: { trigger: "[data-dogs]", start: "top 62%", once: true },
          })
          .from("[data-dog=dante] img", { y: 48, opacity: 0, duration: 0.9 })
          .from("[data-dog=pepi] [data-photo]", { xPercent: -88, duration: 1.5 }, 0.45)
          .from("[data-dog=pepi] img", { opacity: 0, duration: 0.35, ease: "none" }, 0.5)
          .from("[data-dog] figcaption", { opacity: 0, y: 12, duration: 0.6, stagger: 0.35 }, 0.9);
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="overflow-hidden bg-[var(--background-secondary)] text-[var(--forest-deep)]">
      <div
        className={`${container} grid gap-x-16 py-20 sm:py-28 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:grid-rows-[1fr_auto_auto_1fr]`}
      >
        <h2 className={`${heading} lg:col-start-2 lg:row-start-2`}>{copy.title}</h2>

        <div
          data-dogs
          className="mt-10 grid max-w-[38.5rem] grid-cols-[54fr_42fr] grid-rows-[1fr_auto] gap-x-[2%] max-lg:mx-auto lg:col-start-1 lg:row-span-4 lg:row-start-1 lg:mt-0"
        >
          <Dog
            id="dante"
            dog={copy.dante}
            src={IMAGES.storyCaneCorso}
            width={714}
            height={1400}
            sizes="(max-width: 1023px) 54vw, 340px"
            className="z-10"
          />
          <Dog
            id="pepi"
            dog={copy.pepi}
            src={IMAGES.storyFrenchBulldog}
            width={518}
            height={1040}
            sizes="(max-width: 1023px) 42vw, 270px"
          />
        </div>

        <div className="mt-10 max-w-xl text-lg leading-relaxed text-pretty text-[var(--text-body)] sm:text-xl lg:col-start-2 lg:row-start-3 lg:mt-7">
          <p>{copy.dante.story}</p>
          <p className="mt-5">{copy.pepi.story}</p>
          <Link href="/about/story" className={`${textLink} mt-4 text-[var(--forest-deep)]`}>
            {copy.link}
          </Link>
          <p className="mt-6 text-base text-[var(--text-secondary)]">{copy.credit}</p>
        </div>
      </div>
    </section>
  );
}

function Dog({
  id,
  dog,
  src,
  width,
  height,
  sizes,
  className = "",
}: {
  id: string;
  dog: FounderDog;
  src: string;
  width: number;
  height: number;
  sizes: string;
  className?: string;
}) {
  return (
    <figure data-dog={id} className={`relative row-span-2 grid grid-rows-subgrid ${className}`}>
      <div data-photo className="relative self-end">
        <span
          aria-hidden
          className="absolute -inset-x-[6%] -bottom-[2.5%] h-[13%] bg-[radial-gradient(closest-side,rgb(13_46_39/0.3),transparent)]"
        />
        <Image src={src} alt={dog.alt} width={width} height={height} sizes={sizes} className="relative h-auto w-full" />
      </div>
      <figcaption className="mt-5">
        <span className="block font-display text-2xl font-semibold sm:text-3xl">{dog.name}</span>
        <span className="mt-1 block text-base text-[var(--text-secondary)]">{dog.whose}</span>
      </figcaption>
    </figure>
  );
}
