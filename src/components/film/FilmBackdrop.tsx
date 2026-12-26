"use client";

import { useMemo } from "react";
import { FilmPauseButton } from "@/components/film/FilmPauseButton";
import { FilmStage } from "@/components/film/FilmStage";
import { SHOTS, type ShotName } from "@/components/film/shots";

/**
 * One shot behind a section, darker where the words stand: the upper part of it
 * on phones, all of it on wide screens. The section has to be `relative`.
 */
export function FilmBackdrop({ shot, alt, preload }: { shot: ShotName; alt: string; preload?: boolean }) {
  const shots = useMemo(() => [shot], [shot]);
  return (
    <div className="absolute inset-x-0 top-0 h-[62svh] lg:h-full">
      <FilmStage shots={shots} alt={alt} preload={preload} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,var(--film),transparent_54%)] lg:bg-[linear-gradient(to_right,rgb(7_15_11/0.74),rgb(7_15_11/0.38)_40%,transparent_64%),linear-gradient(to_top,rgb(7_15_11/0.55),transparent_30%)]"
      />
      {SHOTS[shot].photo ? null : <FilmPauseButton className="top-4 right-3 sm:right-6 lg:top-auto lg:right-10 lg:bottom-8" />}
    </div>
  );
}
