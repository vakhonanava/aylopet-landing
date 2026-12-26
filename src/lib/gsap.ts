import { useEffect } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** For `gsap.matchMedia`: everything decorative runs only under this query. */
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Reviews that load late or a question that opens push the page below them
 * down. Without this, animations there would start at the old scroll position.
 */
function useFreshScrollPositions() {
  useEffect(() => {
    let height = document.body.offsetHeight;
    const observer = new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      ScrollTrigger.refresh(true);
    });
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);
}

export { gsap, MOTION_OK, ScrollTrigger, useFreshScrollPositions, useGSAP };
