"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";

const COPY = {
  ka: {
    title: "რაღაც შეფერხდა",
    body: "გვერდი ვერ ჩაიტვირთა. შენი შენახული მონაცემები უსაფრთხოდაა. სცადე თავიდან.",
    retry: "თავიდან ცდა",
    home: "მთავარი გვერდი",
  },
  en: {
    title: "Something went wrong",
    body: "The page did not load. Your saved data is safe. Please try again.",
    retry: "Try again",
    home: "Home page",
  },
} as const;

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const { locale } = useLocale();
  const c = COPY[locale];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center bg-[var(--background-main)] px-6 py-24">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">{c.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{c.body}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            className="min-h-11 cursor-pointer rounded-full bg-[var(--brand-primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)]"
          >
            {c.retry}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full border border-[var(--brand-primary)]/30 px-6 text-sm font-semibold text-[var(--forest-deep)] transition-colors hover:bg-white"
          >
            {c.home}
          </Link>
        </div>
      </div>
    </main>
  );
}
