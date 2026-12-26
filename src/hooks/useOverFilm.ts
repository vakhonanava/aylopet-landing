"use client";

import { useEffect, useState } from "react";

/** True while a film of the home page (`data-film`) lies under the header. */
export function useOverFilm(home: boolean) {
  const [over, setOver] = useState(true);

  useEffect(() => {
    if (!home) return;
    const under = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) under.add(entry.target);
          else under.delete(entry.target);
        });
        setOver(under.size > 0);
      },
      { rootMargin: "0px 0px -92% 0px" },
    );
    document.querySelectorAll("[data-film]").forEach((film) => observer.observe(film));
    return () => observer.disconnect();
  }, [home]);

  return home && over;
}
