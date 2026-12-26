"use client";

import { Pause, Play } from "lucide-react";
import { toggleFilm, useFilmPaused } from "@/components/film/film-pause";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { getHomeCopy } from "@/lib/content/home";

/** The films start by themselves, so there has to be a way to stop them. */
export function FilmPauseButton({ className }: { className: string }) {
  const { locale } = useLocale();
  const { film } = getHomeCopy(locale);
  const paused = useFilmPaused();
  const Icon = paused ? Play : Pause;

  return (
    <button
      type="button"
      onClick={toggleFilm}
      aria-label={paused ? film.play : film.pause}
      className={`absolute z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-[rgb(7_15_11/0.45)] text-white transition-colors duration-200 hover:bg-[rgb(7_15_11/0.8)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:hidden ${className}`}
    >
      <Icon className="h-4 w-4 fill-current" strokeWidth={1.5} aria-hidden />
    </button>
  );
}
