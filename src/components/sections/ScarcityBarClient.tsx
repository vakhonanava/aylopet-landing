"use client";

import { useEffect, useState } from "react";
import { fetchLiveWaitlistCount } from "@/app/actions/waitlist-count";
import { useLocale } from "@/components/i18n/LocaleProvider";

const POLL_INTERVAL_MS = 20_000;

interface ScarcityBarClientProps {
  initialCount: number;
  cap: number;
}

export function ScarcityBarClient({ initialCount, cap }: ScarcityBarClientProps) {
  const { dict } = useLocale();
  const [count, setCount] = useState(initialCount);

  useEffect(() => {
    const interval = setInterval(() => {
      // A failed lookup returns 0; never let the counter go backwards.
      void fetchLiveWaitlistCount().then((next) => setCount((prev) => Math.max(prev, next)));
    }, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  const displayCount = Math.min(Math.max(count, 1), cap - 1);
  const filledText = dict.scarcity.filled
    .replace("{count}", String(displayCount))
    .replace("{cap}", String(cap));

  return (
    <div className="mt-10 max-w-sm">
      <div
        className="h-1.5 overflow-hidden rounded-full bg-white/25"
        role="progressbar"
        aria-valuenow={displayCount}
        aria-valuemin={0}
        aria-valuemax={cap}
        aria-label={filledText}
      >
        <div
          className="h-full rounded-full bg-white transition-[width] duration-700"
          style={{ width: `${(displayCount / cap) * 100}%` }}
        />
      </div>
      <p className="mt-3 text-base text-[#d7e4d9]">{filledText}</p>
    </div>
  );
}
