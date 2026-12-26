"use client";

import Link from "next/link";
import { ArrowRight, Lock, PawPrint, Plus, Users } from "lucide-react";
import { DashboardPetCard } from "@/components/dashboard/DashboardPetCard";
import { useDashboard } from "@/components/dashboard/DashboardStore";
import { AmbassadorProgram } from "@/components/early-access/AmbassadorProgram";
import { useReferralSummary } from "@/hooks/useReferralSummary";
import { ADDITIONAL_PET_PRICE_GEL, canAddPet } from "@/lib/pricing/pets";

export default function DashboardHome() {
  const { pets, account, ready } = useDashboard();
  const referral = useReferralSummary();
  const addPet = canAddPet(pets.length, account?.hasPaidPlan ?? false);

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-display text-4xl font-semibold tracking-[-0.02em] text-[var(--forest-deep)] sm:text-5xl">
          მოგესალმებით{account?.name ? `, ${account.name}` : ""}
        </h1>
        <p className="mt-3 text-lg text-[var(--text-body)]">
          აირჩიე ძაღლი, რომ ნახო მისი დღე, ჯანმრთელობა და დოკუმენტები.
        </p>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
        {ready && pets.map((pet) => <DashboardPetCard key={pet.id} pet={pet} />)}

        {!ready || pets.length === 0 ? null : addPet.allowed ? (
          <Link
            href="/dashboard/onboarding"
            className="flex items-center gap-4 rounded-3xl border border-dashed border-[#cbd5cf] bg-transparent p-5 text-slate-600 transition-all duration-300 hover:border-[var(--brand-primary)]/40 hover:text-[var(--brand-primary)]"
          >
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)]/[0.06] text-[var(--brand-primary)]">
              <Plus className="h-7 w-7" />
            </span>
            <div>
              <h3 className="font-bold text-[var(--brand-primary)]">ახალი ძაღლის დამატება</h3>
              <p className="text-sm">
                დაამატე კიდევ ერთი ოჯახის წევრი · +{ADDITIONAL_PET_PRICE_GEL} ₾
              </p>
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-4 rounded-3xl border border-dashed border-[#cbd5cf] bg-slate-50/60 p-5 text-slate-600">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-200/70 text-slate-600">
              <Lock className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <h3 className="font-bold text-slate-600">ახალი ძაღლის დამატება</h3>
              <p className="text-sm">
                {addPet.reason === "limit-reached"
                  ? "ამჟამად ერთ ანგარიშზე მაქსიმუმ ორი პროფილია ხელმისაწვდომი."
                  : `მეორე ძაღლის დამატება (+${ADDITIONAL_PET_PRICE_GEL} ₾) იხსნება პირველი პროფილის გადახდის შემდეგ.`}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)]/[0.08] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                <Users className="h-3.5 w-3.5" />
                ოჯახთან გაზიარება მალე დაემატება
              </span>
            </div>
          </div>
        )}
      </div>

      {ready && pets.length === 0 && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl bg-white p-10 text-center">
          <PawPrint className="h-8 w-8 text-[var(--brand-primary)]" aria-hidden />
          <p className="font-semibold text-[var(--forest-deep)]">გაგვაცანი შენი ძაღლი</p>
          <p className="max-w-sm text-sm text-slate-600">
            სახელი, ჯიში და წონა საკმარისია დასაწყებად. დანარჩენს მერე დაამატებ.
          </p>
          <Link
            href="/dashboard/onboarding"
            className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--brand-primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)]"
          >
            ძაღლის დამატება
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      )}

      {/* Every registered member is an Ambassador · this is the surface they
          actually land on after onboarding. */}
      <AmbassadorProgram referral={referral} className="mt-8" />
    </div>
  );
}
