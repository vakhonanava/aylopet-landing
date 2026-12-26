"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Dog, Loader2, Pencil, X } from "lucide-react";
import { useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardStore";
import {
  ActivityRadioCards,
  BreedCombobox,
  addButton,
  fieldLabel,
  textInput,
} from "@/components/dashboard/FormControls";
import type { Pet } from "@/lib/dashboard";
import { getAttentionItems } from "@/lib/pet-overview";
import { petToPayload, type PetProfilePayload } from "@/lib/platform/pet-persistence";
import { DecimalInput } from "@/components/ui/DecimalInput";

/**
 * Pet list entry with inline editing. The main dashboard is the pets list, so
 * quick fixes (a typo'd name, a fresh weigh-in) shouldn't require a trip to
 * the full profile page — the pencil button opens an editor in place.
 */
export function DashboardPetCard({ pet }: { pet: Pet }) {
  const { savePetProfile } = useDashboard();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<PetProfilePayload>(() => petToPayload(pet));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [attention] = getAttentionItems(pet);

  const openEditor = () => {
    setDraft(petToPayload(pet));
    setError(null);
    setEditing(true);
  };

  const submit = async () => {
    if (!draft.name.trim() || !draft.breed.trim() || draft.weightKg <= 0) {
      setError("შეავსე სახელი, ჯიში და წონა.");
      return;
    }

    setSaving(true);
    setError(null);
    const result = await savePetProfile(pet.id, draft);
    setSaving(false);

    if (!result.ok) {
      setError(result.error ?? "შენახვა ვერ მოხერხდა.");
      return;
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="rounded-3xl border border-[var(--brand-primary)]/25 bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-[var(--brand-primary)]">
            {pet.name} · ინფორმაციის რედაქტირება
          </h3>
          <button
            type="button"
            onClick={() => setEditing(false)}
            aria-label="დახურვა"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-50 hover:text-[var(--brand-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <div>
            <label className={fieldLabel} htmlFor={`pet-name-${pet.id}`}>
              სახელი
            </label>
            <input
              id={`pet-name-${pet.id}`}
              value={draft.name}
              onChange={(event) =>
                setDraft((current) => ({ ...current, name: event.target.value }))
              }
              className={`${textInput} mt-1.5`}
            />
          </div>

          <div>
            <span className={fieldLabel}>ჯიში</span>
            <div className="mt-1.5">
              <BreedCombobox
                value={draft.breed}
                onChange={(breed) => setDraft((current) => ({ ...current, breed }))}
              />
            </div>
          </div>

          <div>
            <label className={fieldLabel} htmlFor={`pet-weight-${pet.id}`}>
              წონა (კგ)
            </label>
            <DecimalInput
              id={`pet-weight-${pet.id}`}
              value={draft.weightKg || null}
              onValueChange={(weightKg) =>
                setDraft((current) => ({
                  ...current,
                  weightKg: weightKg ?? 0,
                }))
              }
              className={`${textInput} mt-1.5`}
            />
          </div>

          <div>
            <span className={fieldLabel}>ფიზიკური აქტივობა</span>
            <div className="mt-1.5">
              <ActivityRadioCards
                value={draft.activity}
                onChange={(activity) =>
                  setDraft((current) => ({ ...current, activity }))
                }
              />
            </div>
          </div>
        </div>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => void submit()}
            disabled={saving}
            className={`${addButton} cursor-pointer disabled:opacity-60`}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <BadgeCheck className="h-4 w-4" />
            )}
            შენახვა
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="cursor-pointer rounded-full border border-[#e5e7eb] px-5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:text-[var(--brand-primary)]"
          >
            გაუქმება
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative rounded-3xl bg-white">
      <Link
        href={`/dashboard/pets/${pet.id}`}
        className="flex items-center gap-5 p-6"
      >
        <span className="flex size-16 shrink-0 sm:size-20 items-center justify-center overflow-hidden rounded-full bg-[#dfe9dd] text-slate-600">
          {pet.avatarUrl ? (
            <Image
              src={pet.avatarUrl}
              alt={pet.name}
              width={64}
              height={64}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            <Dog className="h-7 w-7" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-2xl font-semibold text-[var(--forest-deep)]">{pet.name}</h3>
          <p className="truncate text-base text-slate-600">
            {pet.breed} · {pet.weightKg} კგ
          </p>
          <p
            className={`mt-1.5 text-base font-medium ${
              attention?.tone === "urgent"
                ? "text-[#a8482a]"
                : attention
                  ? "text-[#8a6a14]"
                  : "text-[var(--brand-primary)]"
            }`}
          >
            <span className="min-w-0">
              {attention
                ? `${attention.title}: ${attention.detail}`
                : pet.vaccines.length > 0
                  ? "ყველაფერი წესრიგშია"
                  : "ვაქცინები ჯერ არ არის ჩაწერილი"}
            </span>
          </p>
        </div>
        <ArrowRight className="hidden h-5 w-5 shrink-0 text-slate-600 sm:block transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-[var(--brand-primary)]" />
      </Link>

      {/* Sibling to the Link, not nested inside it, so this click never
          triggers navigation. */}
      <button
        type="button"
        onClick={openEditor}
        aria-label={`${pet.name}, ინფორმაციის რედაქტირება`}
        className="absolute right-2 top-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:text-[var(--brand-primary)]"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
