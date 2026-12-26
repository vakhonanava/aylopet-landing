"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, Cookie, FileText, KeyRound, LifeBuoy, ShieldCheck } from "lucide-react";
import { ChangePasswordForm } from "@/components/auth/AuthForm";
import { useAuth } from "@/components/auth/AuthProvider";
import { openCookieSettings } from "@/lib/cookie-consent";
import { DeleteAccountSection } from "@/components/dashboard/DeleteAccountSection";

const rowClass =
  "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-[var(--brand-accent-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]";
const rowIcon = "h-[18px] w-[18px] shrink-0 text-[var(--brand-primary)]";

function SettingsContent() {
  const { firstName, displayName, email } = useAuth();
  const params = useSearchParams();
  const passwordUpdated = params.get("password") === "updated";

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--brand-primary)] sm:text-3xl">
          პარამეტრები
        </h1>
        <p className="mt-1.5 text-slate-600">
          შენი ანგარიში, პაროლი და მონაცემები.
        </p>
      </header>

      {passwordUpdated && (
        <p className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          პაროლი წარმატებით განახლდა.
        </p>
      )}

      <section className="rounded-3xl bg-white p-6 sm:p-8">
        <div className="mb-6 border-b border-[var(--border-light)] pb-5">
          <p className="text-sm font-semibold text-slate-600">
            ანგარიში
          </p>
          <p className="mt-2 text-lg font-semibold text-[var(--brand-primary)]">
            {firstName || displayName}
          </p>
          <p className="text-sm text-slate-600">{email}</p>
        </div>

        <details className="group">
          <summary className={`${rowClass} list-none [&::-webkit-details-marker]:hidden`}>
            <KeyRound className={rowIcon} aria-hidden />
            <span className="flex-1">პაროლის შეცვლა</span>
            <ChevronRight className="h-4 w-4 text-slate-600 transition-transform group-open:rotate-90" aria-hidden />
          </summary>
          <div className="mt-3 mb-4">
            <ChangePasswordForm />
          </div>
        </details>
      </section>

      <section className="mt-6 rounded-3xl bg-white p-6 sm:p-8">
        <h2 className="mb-2 text-base font-semibold text-[var(--brand-primary)]">
          მონაცემები და დახმარება
        </h2>
        <button type="button" onClick={openCookieSettings} className={rowClass}>
          <Cookie className={rowIcon} aria-hidden />
          <span className="flex-1">ქუქი ფაილების არჩევანი</span>
          <ChevronRight className="h-4 w-4 text-slate-600" aria-hidden />
        </button>
        <Link href="/privacy" className={rowClass}>
          <ShieldCheck className={rowIcon} aria-hidden />
          <span className="flex-1">როგორ ვიცავთ შენს მონაცემებს</span>
          <ChevronRight className="h-4 w-4 text-slate-600" aria-hidden />
        </Link>
        <Link href="/terms" className={rowClass}>
          <FileText className={rowIcon} aria-hidden />
          <span className="flex-1">წესები და პირობები</span>
          <ChevronRight className="h-4 w-4 text-slate-600" aria-hidden />
        </Link>
        <a href="mailto:support@aylopet.com" className={rowClass}>
          <LifeBuoy className={rowIcon} aria-hidden />
          <span className="flex-1">მოგვწერე: support@aylopet.com</span>
          <ChevronRight className="h-4 w-4 text-slate-600" aria-hidden />
        </a>
      </section>

      <DeleteAccountSection />

      <p className="mt-6 text-sm text-slate-600">
        <Link href="/dashboard" className="font-medium text-[var(--brand-primary)] hover:underline">
          ← პანელში დაბრუნება
        </Link>
      </p>
    </div>
  );
}

export default function DashboardSettingsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[40vh] items-center justify-center">
          <p className="text-sm text-[var(--text-secondary)]">იტვირთება…</p>
        </main>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
