"use client";

import { ClipboardList, FileHeart, Pill, Share2 } from "lucide-react";
import type { Pet } from "@/lib/dashboard";
import { SymptomTracker } from "@/components/dashboard/medical/SymptomTracker";
import { MedicalRecordForm } from "@/components/dashboard/medical/MedicalRecordForm";
import { MedicationsPanel } from "@/components/dashboard/medical/MedicationsPanel";
import { VetExportButton } from "@/components/dashboard/medical/VetExportButton";

const SECTIONS = ["symptoms", "record", "medications", "export"] as const;

export type MedicalSection = (typeof SECTIONS)[number];

export function isMedicalSection(value: string): value is MedicalSection {
  return (SECTIONS as readonly string[]).includes(value);
}

const NAV: { value: MedicalSection; label: string; icon: typeof ClipboardList }[] = [
  { value: "symptoms", label: "სიმპტომები", icon: ClipboardList },
  { value: "record", label: "სამედიცინო ბარათი", icon: FileHeart },
  { value: "medications", label: "მედიკამენტები", icon: Pill },
  { value: "export", label: "ექსპორტი ვეტისთვის", icon: Share2 },
];

export function MedicalModule({
  pet,
  section,
  onSectionChange,
}: {
  pet: Pet;
  section: MedicalSection;
  onSectionChange: (section: MedicalSection) => void;
}) {
  return (
    <section id="medical" className="scroll-mt-28 rounded-3xl bg-white p-5 sm:p-7">
      <h2 className="mb-1 font-display text-2xl font-semibold text-[var(--forest-deep)] sm:text-3xl">
        სამედიცინო მონაცემები
      </h2>
      <p className="mb-5 text-sm text-slate-600">
        ვაქცინები და პრევენციული მოვლა{" "}
        <a
          href="#logbook-vaccines"
          className="font-medium text-[var(--brand-primary)] underline underline-offset-2"
        >
          „დღიური“ ჩანართშია
        </a>
        .
      </p>

      <div className="mb-6 flex flex-wrap gap-1.5 rounded-3xl">
        {NAV.map((item) => {
          const active = section === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onSectionChange(item.value)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                active ? "bg-[#dfe9dd] text-[var(--forest-deep)]" : "text-slate-600 hover:text-[var(--forest-deep)]"
              }`}
            >
              <item.icon className="h-4 w-4" /> {item.label}
            </button>
          );
        })}
      </div>

      {section === "symptoms" && <SymptomTracker pet={pet} />}
      {section === "record" && <MedicalRecordForm pet={pet} />}
      {section === "medications" && <MedicationsPanel pet={pet} />}
      {section === "export" && <VetExportButton pet={pet} />}
    </section>
  );
}
