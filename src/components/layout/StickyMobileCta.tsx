"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { getHomeCopy } from "@/lib/content/home";

export function StickyMobileCta() {
  const { locale } = useLocale();
  const { register, registerHref } = getHomeCopy(locale);
  const [visible, setVisible] = useState(false);

  // The opening and the closing section carry the same button themselves.
  useEffect(() => {
    const onScroll = () => {
      const close = document.getElementById("waitlist");
      const closeNear = close ? close.getBoundingClientRect().top < window.innerHeight * 0.9 : false;
      const story = document.getElementById("ecosystem");
      const inStory = story ? story.getBoundingClientRect().bottom > window.innerHeight * 0.5 : false;
      setVisible(!closeNear && !inStory);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 bg-white p-3 shadow-[0_-4px_24px_rgba(0,0,0,0.1)] transition-transform duration-300 ease-out lg:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <Link
        href={registerHref}
        className="flex min-h-12 items-center justify-center rounded-full bg-[#1d4638] px-5 text-base font-semibold text-white active:bg-[var(--forest-deep)]"
      >
        {register}
      </Link>
    </div>
  );
}
