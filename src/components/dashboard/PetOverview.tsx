"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, Dog, FileUp, Share2 } from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardStore";
import { MOOD_ICONS } from "@/components/dashboard/mood-icons";
import { MOOD_SCALE, formatDate, type Pet } from "@/lib/dashboard";
import { calculateAge } from "@/lib/pet-history/calculations";
import { getAttentionItems, getProfileSteps, type PetPageTarget } from "@/lib/pet-overview";

const ENERGY_CHOICES = [
  { label: "ცოტა", value: 20 },
  { label: "ჩვეული", value: 50 },
  { label: "ბევრი", value: 85 },
] as const;

const focusRing =
  "cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]";

const textAction = `inline-flex min-h-11 items-center gap-2 text-base font-semibold text-[var(--brand-primary)] underline decoration-1 underline-offset-[6px] hover:decoration-2 ${focusRing}`;

interface OverviewProps {
  pet: Pet;
  onOpen: (target: PetPageTarget) => void;
}

/** The first thing an owner sees: today's check-in, what is due, the weight. */
export function PetOverview({ pet, onOpen }: OverviewProps) {
  const age = calculateAge(pet.birthDate);
  const facts = [pet.breed, age?.label].filter(Boolean).join(", ");
  const steps = getProfileSteps(pet);
  const nextStep = steps.find((step) => !step.done);

  return (
    <section className="text-[var(--forest-deep)]">
      <header className="flex items-center gap-4 sm:gap-6">
        <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#dfe9dd] text-[var(--brand-primary)] sm:size-28">
          {pet.avatarUrl ? (
            <Image
              src={pet.avatarUrl}
              alt={pet.name}
              width={112}
              height={112}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            <Dog className="h-9 w-9 sm:h-12 sm:w-12" aria-hidden />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-[-0.02em] sm:text-6xl">
            {pet.name}
          </h1>
          <p className="flex flex-wrap items-center gap-x-5 text-base text-[var(--text-body)] sm:text-lg">
            {facts}
            <button type="button" onClick={() => onOpen("pet-profile")} className={textAction}>
              რედაქტირება
            </button>
          </p>
        </div>
      </header>

      <div className="mt-6 grid gap-4 sm:mt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <CheckIn pet={pet} />
        <DueList pet={pet} onOpen={onOpen} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <GivenToday pet={pet} onOpen={onOpen} />
        <WeightAndFiles pet={pet} onOpen={onOpen} />
      </div>

      {nextStep ? (
        <p className="mt-4 flex flex-wrap items-center gap-x-5 text-base text-[var(--text-body)]">
          პროფილში აკლია {steps.filter((step) => !step.done).length} რამ.
          <button type="button" onClick={() => onOpen(nextStep.target)} className={textAction}>
            {nextStep.label}
          </button>
        </p>
      ) : null}
    </section>
  );
}

/** Two taps, mood then energy, and the day is in the log. */
function CheckIn({ pet }: { pet: Pet }) {
  const { addMood } = useDashboard();
  const [mood, setMood] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const logged = pet.moods.find((entry) => entry.date === today);
  const loggedMood = MOOD_SCALE.find((item) => item.value === logged?.mood);
  const LoggedIcon = loggedMood ? MOOD_ICONS[loggedMood.value] : null;

  const save = async (energy: number) => {
    if (mood === null) return;
    setBusy(true);
    setError(null);
    const result = await addMood(pet.id, { date: today, mood, energy });
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "ვერ შეინახა. სცადე თავიდან.");
      return;
    }
    setMood(null);
  };

  return (
    <div className="flex min-h-56 flex-col lg:min-h-64 rounded-3xl bg-[#1d4638] p-6 text-white sm:p-8" aria-live="polite">
      {loggedMood && mood === null ? (
        <>
          {LoggedIcon ? <LoggedIcon className="mb-4 size-16" strokeWidth={1.5} aria-hidden /> : null}
          <h2 className="text-2xl font-semibold leading-snug sm:text-3xl">
            დღეს {pet.name}: {loggedMood.label}
          </h2>
          <p className="mt-2 text-lg text-[#d7e4d9]">ჩაწერილია დღიურში.</p>
          <button
            type="button"
            onClick={() => setMood(loggedMood.value)}
            className="mt-auto inline-flex min-h-11 cursor-pointer items-center self-start text-base font-semibold underline decoration-1 underline-offset-[6px] hover:decoration-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            ჩაწერე თავიდან
          </button>
        </>
      ) : (
        <>
          <h2 className="text-2xl font-semibold leading-snug sm:text-3xl">როგორ არის {pet.name} დღეს?</h2>
          <div role="group" aria-label="განწყობა" className="mt-6 grid grid-cols-5 gap-1.5 sm:gap-2">
            {MOOD_SCALE.map((item) => {
              const Icon = MOOD_ICONS[item.value];
              const active = mood === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-label={item.label}
                  aria-pressed={active}
                  onClick={() => setMood(item.value)}
                  className={`flex aspect-square max-h-20 w-full cursor-pointer items-center justify-center rounded-2xl transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    active ? "bg-white text-[#1d4638]" : "bg-white/12 hover:bg-white/22"
                  }`}
                >
                  <Icon className="h-8 w-8" strokeWidth={1.75} aria-hidden />
                </button>
              );
            })}
          </div>
          {mood === null ? (
            <p className="mt-2 flex justify-between text-base text-[#d7e4d9]">
              <span>{MOOD_SCALE[0].label}</span>
              <span>{MOOD_SCALE[MOOD_SCALE.length - 1].label}</span>
            </p>
          ) : (
            <div className="mt-5">
              <p className="text-lg">რამდენი ენერგია აქვს?</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {ENERGY_CHOICES.map((choice) => (
                  <button
                    key={choice.value}
                    type="button"
                    disabled={busy}
                    onClick={() => void save(choice.value)}
                    className="min-h-12 cursor-pointer rounded-full bg-white px-3 text-base font-semibold text-[#1d4638] transition-colors hover:bg-[#dfe9dd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {error ? <p className="mt-3 text-base font-semibold text-[#ffd9c9]">{error}</p> : null}
        </>
      )}
    </div>
  );
}

function DueList({ pet, onOpen }: OverviewProps) {
  const attention = getAttentionItems(pet);

  return (
    <div className="flex flex-col rounded-3xl bg-white p-6 sm:p-8">
      <h2 className="text-lg font-semibold">ვადები</h2>
      {attention.length === 0 ? (
        <p className="mt-3 text-2xl leading-snug">
          {pet.vaccines.length > 0
            ? "უახლოეს 30 დღეში ვადა არაფერს გასდის."
            : "ჩაწერე ვაქცინები და შემდეგ თარიღს აქ დაინახავ."}
        </p>
      ) : (
        <ul className="mt-1">
          {attention.slice(0, 3).map((item) => (
            <li key={item.id} className="border-b border-[#e6eae3] py-4 last:border-0">
              <p className="text-xl font-semibold leading-snug sm:text-2xl">{item.title}</p>
              <p
                className={`mt-0.5 text-base sm:text-lg ${
                  item.tone === "urgent" ? "font-semibold text-[#a5431f]" : "text-[var(--text-body)]"
                }`}
              >
                {item.detail}
              </p>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={() => onOpen("logbook-vaccines")}
        className={`${textAction} mt-auto self-start pt-2`}
      >
        {pet.vaccines.length > 0 ? "განაახლე ვაქცინები" : "ჩაწერე ვაქცინა"}
      </button>
    </div>
  );
}

function GivenToday({ pet, onOpen }: OverviewProps) {
  const { toggleSupplement } = useDashboard();
  const [error, setError] = useState<string | null>(null);

  const toggle = async (id: string) => {
    setError(null);
    const result = await toggleSupplement(pet.id, id);
    if (!result.ok) setError(result.error ?? "ვერ შეინახა. სცადე თავიდან.");
  };

  return (
    <div className="flex flex-col rounded-3xl bg-white p-6 sm:p-8">
      <h2 className="text-lg font-semibold">დღეს მისაცემი</h2>
      {pet.supplements.length === 0 ? (
        <p className="mt-3 text-lg text-[var(--text-body)]">დანამატი ჯერ არ არის ჩაწერილი.</p>
      ) : (
        <ul className="mt-2">
          {pet.supplements.map((item) => (
            <li key={item.id} className="border-b border-[#e6eae3] last:border-0">
              <button
                type="button"
                role="checkbox"
                aria-checked={item.givenToday}
                onClick={() => void toggle(item.id)}
                className={`flex min-h-16 w-full items-center gap-4 py-3 text-left ${focusRing}`}
              >
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    item.givenToday
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                      : "border-[#a9b5a8]"
                  }`}
                >
                  {item.givenToday ? <Check className="h-5 w-5" aria-hidden /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold leading-snug">{item.name}</span>
                  <span className="block text-base text-[var(--text-secondary)]">
                    {[item.dosage, item.frequency].filter(Boolean).join(", ")}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {error ? <p className="mt-2 text-base font-semibold text-[#a5431f]">{error}</p> : null}
      <button
        type="button"
        onClick={() => onOpen("logbook-supplements")}
        className={`${textAction} mt-auto self-start pt-2`}
      >
        დაამატე დანამატი
      </button>
    </div>
  );
}

function WeightAndFiles({ pet, onOpen }: OverviewProps) {
  const lastWeighed = [...(pet.history?.weightLogs ?? [])].sort((a, b) =>
    b.recordedAt.localeCompare(a.recordedAt),
  )[0];

  return (
    <div className="flex flex-col rounded-3xl bg-white p-6 sm:p-8">
      <h2 className="text-lg font-semibold">წონა</h2>
      <p className="mt-1 font-display text-5xl font-semibold tracking-[-0.02em]">
        {pet.weightKg > 0 ? `${pet.weightKg} კგ` : "არ ვიცით"}
      </p>
      <p className="mt-1 flex flex-wrap items-center gap-x-5 text-base text-[var(--text-secondary)]">
        {lastWeighed ? `აიწონა ${formatDate(lastWeighed.recordedAt)}` : null}
        <button type="button" onClick={() => onOpen("weight")} className={textAction}>
          წონის ჩაწერა
        </button>
      </p>
      <div className="mt-auto flex flex-col items-start border-t border-[#e6eae3] pt-3">
        <button type="button" onClick={() => onOpen("vault")} className={textAction}>
          <FileUp className="h-5 w-5" aria-hidden />
          ანალიზის ატვირთვა
        </button>
        <button type="button" onClick={() => onOpen("medical-export")} className={textAction}>
          <Share2 className="h-5 w-5" aria-hidden />
          ვეტერინართან გაზიარება
        </button>
      </div>
    </div>
  );
}
