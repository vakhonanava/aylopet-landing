import { daysUntil, formatDate, type Pet } from "@/lib/dashboard";

/** Id of an element on the pet page; opening it also opens the tab it is in. */
export type PetPageTarget =
  | "pet-profile"
  | "logbook-vaccines"
  | "logbook-supplements"
  | "logbook-food"
  | "logbook-mood"
  | "medical-symptoms"
  | "medical-export"
  | "passport"
  | "weight"
  | "microchip"
  | "vet"
  | "vault";

export interface AttentionItem {
  id: string;
  tone: "urgent" | "soon";
  title: string;
  detail: string;
  action: string;
  target: PetPageTarget;
}

const DUE_SOON_DAYS = 30;

/** Care that is overdue or close, most pressing first. */
export function getAttentionItems(pet: Pet): AttentionItem[] {
  // A repeated vaccine is logged as a new entry, so only the latest one of
  // each name still says when the next is due.
  const latest = new Map<string, Pet["vaccines"][number]>();
  for (const entry of pet.vaccines) {
    const key = `${entry.careType}:${entry.name.trim().toLowerCase()}`;
    const known = latest.get(key);
    if (!known || entry.administered > known.administered) latest.set(key, entry);
  }

  return [...latest.values()]
    .filter((entry) => entry.nextDue && daysUntil(entry.nextDue) <= DUE_SOON_DAYS)
    .sort((a, b) => a.nextDue.localeCompare(b.nextDue))
    .map((entry) => {
      const days = daysUntil(entry.nextDue);
      return {
        id: entry.id,
        tone: days < 0 ? "urgent" : "soon",
        title: entry.name,
        detail:
          days < 0
            ? `ვადა გავიდა ${Math.abs(days)} დღის წინ`
            : days === 0
              ? "ვადა დღეს არის"
              : `დარჩა ${days} დღე · ${formatDate(entry.nextDue)}`,
        action: "განახლება",
        target: "logbook-vaccines",
      };
    });
}

export interface ProfileStep {
  id: string;
  label: string;
  done: boolean;
  target: PetPageTarget;
}

export function getProfileSteps(pet: Pet): ProfileStep[] {
  return [
    { id: "photo", label: "დაამატე ფოტო", done: Boolean(pet.avatarUrl), target: "pet-profile" },
    { id: "birth", label: "მიუთითე დაბადების თარიღი", done: Boolean(pet.birthDate), target: "passport" },
    { id: "vaccine", label: "ჩაწერე პირველი ვაქცინა", done: pet.vaccines.length > 0, target: "logbook-vaccines" },
    { id: "vet", label: "დაამატე ვეტერინარის ნომერი", done: Boolean(pet.history?.vet?.phone), target: "vet" },
    {
      id: "chip",
      label: "ჩაწერე მიკროჩიპის კოდი",
      done: Boolean(pet.microchipId || pet.history?.microchip?.code),
      target: "microchip",
    },
    { id: "lab", label: "ატვირთე ბოლო ანალიზი", done: pet.labReports.length > 0, target: "vault" },
  ];
}
