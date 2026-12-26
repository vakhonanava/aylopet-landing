"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { PawPrint } from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardStore";
import { PetProfileCard } from "@/components/dashboard/PetProfileCard";
import { LogbookTabs, isLogbookTab, type LogbookTab } from "@/components/dashboard/LogbookTabs";
import { MedicalModule, isMedicalSection, type MedicalSection } from "@/components/dashboard/medical/MedicalModule";
import { PetOverview } from "@/components/dashboard/PetOverview";
import { PetHistoryDashboard } from "@/components/dashboard/history/PetHistoryDashboard";

const TABS = [
  { id: "daily", label: "დღიური" },
  { id: "medical", label: "სამედიცინო" },
  { id: "history", label: "სრული ისტორია" },
  { id: "profile", label: "პროფილი" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function PetProfilePage() {
  const params = useParams<{ id: string }>();
  const { getPet, ready } = useDashboard();
  const pet = getPet(params.id);
  const [tab, setTab] = useState<TabId>("daily");
  const [logbookTab, setLogbookTab] = useState<LogbookTab>("vaccines");
  const [medicalSection, setMedicalSection] = useState<MedicalSection>("symptoms");

  /**
   * Shows the section with this id, wherever it is: the right tab, the right
   * sub-tab and any collapsed group around it, then scrolls there.
   */
  const openTarget = useCallback((target: string) => {
    let elementId = target;
    if (target.startsWith("logbook-")) {
      const next = target.slice("logbook-".length);
      if (isLogbookTab(next)) setLogbookTab(next);
      elementId = "logbook";
    } else if (target.startsWith("medical-")) {
      const next = target.slice("medical-".length);
      if (isMedicalSection(next)) setMedicalSection(next);
      elementId = "medical";
    }

    const element = document.getElementById(elementId);
    const panel = element?.closest<HTMLElement>("[data-pet-tab]");
    if (!element || !panel) return;

    setTab(panel.dataset.petTab as TabId);
    for (
      let group = element.closest("details");
      group;
      group = group.parentElement?.closest("details") ?? null
    ) {
      group.open = true;
    }
    // After React has shown the panel.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        element.scrollIntoView({ behavior: smooth ? "smooth" : "instant", block: "start" });
      }),
    );
  }, []);

  const loaded = ready && Boolean(pet);
  useEffect(() => {
    if (!loaded) return;
    const openHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) openTarget(id);
    };
    openHash();
    window.addEventListener("hashchange", openHash);
    return () => window.removeEventListener("hashchange", openHash);
  }, [loaded, openTarget]);

  /** In-page links may point into a tab that is not showing. */
  const onAnchorClick = (event: MouseEvent<HTMLDivElement>) => {
    const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!anchor) return;
    event.preventDefault();
    openTarget(anchor.getAttribute("href")!.slice(1));
  };

  if (!ready) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-600">
        იტვირთება...
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-12 text-center">
        <PawPrint className="h-9 w-9 text-slate-300" />
        <p className="text-slate-600">ეს ძაღლი ვერ მოიძებნა.</p>
        <Link
          href="/dashboard"
          className="rounded-full bg-[var(--brand-primary)] px-6 py-2.5 text-sm font-medium text-white"
        >
          დაბრუნება პანელზე
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6" onClick={onAnchorClick}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-slate-600 transition-colors hover:text-[var(--brand-primary)]"
        >
          ← პანელი
        </Link>
      </div>

      <PetOverview key={pet.id} pet={pet} onOpen={openTarget} />

      <div
        role="tablist"
        aria-label={`${pet.name}, განყოფილებები`}
        className="mt-4 flex gap-6 overflow-x-auto border-b border-[#d9dfd6] [scrollbar-width:none] sm:gap-9"
      >
        {TABS.map((item, index) => {
          const active = item.id === tab;
          return (
            <button
              key={item.id}
              id={`pet-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`pet-panel-${item.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setTab(item.id)}
              onKeyDown={(event) => {
                const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
                if (!step) return;
                const next = TABS[(index + step + TABS.length) % TABS.length];
                setTab(next.id);
                document.getElementById(`pet-tab-${next.id}`)?.focus();
              }}
              className={`-mb-px min-h-14 shrink-0 cursor-pointer whitespace-nowrap border-b-3 text-base font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-primary)] sm:text-lg ${
                active
                  ? "border-[var(--brand-primary)] text-[var(--forest-deep)]"
                  : "border-transparent text-slate-600 hover:text-[var(--forest-deep)]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <TabPanel id="daily" active={tab}>
        <LogbookTabs pet={pet} tab={logbookTab} onTabChange={setLogbookTab} />
      </TabPanel>
      <TabPanel id="medical" active={tab}>
        <MedicalModule pet={pet} section={medicalSection} onSectionChange={setMedicalSection} />
      </TabPanel>
      <TabPanel id="history" active={tab}>
        <PetHistoryDashboard pet={pet} />
      </TabPanel>
      <TabPanel id="profile" active={tab}>
        <div id="pet-profile" className="scroll-mt-28">
          <PetProfileCard pet={pet} />
        </div>
      </TabPanel>
    </div>
  );
}

/** Hidden panels stay mounted, so a half-written form survives a tab change. */
function TabPanel({
  id,
  active,
  children,
}: {
  id: TabId;
  active: TabId;
  children: ReactNode;
}) {
  return (
    <div
      id={`pet-panel-${id}`}
      role="tabpanel"
      aria-labelledby={`pet-tab-${id}`}
      data-pet-tab={id}
      hidden={id !== active}
    >
      {children}
    </div>
  );
}
