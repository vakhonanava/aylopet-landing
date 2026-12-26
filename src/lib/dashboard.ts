import type { MedicalRecord, Medication, SymptomLog } from "@/lib/medical";
import type { AppetiteLevel, PetHistory } from "@/lib/pet-history/types";

export type ActivityLevel = "low" | "moderate" | "high";

export interface ActivityOption {
  value: ActivityLevel;
  label: string;
  description: string;
}

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  {
    value: "low",
    label: "დაბალი",
    description: "ძირითადად სახლში, მცირე მოძრაობა",
  },
  {
    value: "moderate",
    label: "ზომიერი",
    description: "ყოველდღიური სეირნობა",
  },
  {
    value: "high",
    label: "მაღალი / ათლეტი",
    description: "ინტენსიური ყოველდღიური ვარჯიში",
  },
];

export {
  BREED_LABELS as BREEDS,
  DOG_BREEDS,
  MIXED_BREED_KA,
  searchDogBreeds,
  type DogBreed,
} from "@/lib/content/dog-breeds";

export type CareType = "vaccine" | "deworming" | "flea_tick";

export interface CareTypeOption {
  value: CareType;
  label: string;
}

export const CARE_TYPE_OPTIONS: CareTypeOption[] = [
  { value: "vaccine", label: "ვაქცინა" },
  { value: "deworming", label: "ჭიაზე დამუშავება" },
  { value: "flea_tick", label: "რწყილი-ტკიპის საწინააღმდეგო" },
];

export const CARE_TYPE_LABELS: Record<CareType, string> = {
  vaccine: "ვაქცინა",
  deworming: "ჭიაზე დამუშავება",
  flea_tick: "რწყილი-ტკიპის საწინააღმდეგო",
};

export interface VaccineEntry {
  id: string;
  name: string;
  careType: CareType;
  administered: string; // ISO date
  nextDue: string; // ISO date
}

export interface SupplementEntry {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  givenToday: boolean;
}

export type MealType = "morning" | "evening";

export interface FoodEntry {
  id: string;
  date: string;
  /** Legacy · entries logged before owners picked their own meal count. */
  mealType?: MealType;
  /** Which meal of the day (1-based) — owners feed as often as they choose. */
  mealNumber?: number;
  brand: string;
  isAylopet: boolean;
  portionGrams: number;
  digestiveResponse?: string;
  /** Optional — entries logged before appetite tracking existed omit it. */
  appetite?: AppetiteLevel;
}

export interface MoodEntry {
  id: string;
  date: string;
  mood: number; // 1..5
  energy: number; // 0..100
  notes?: string;
}

export type LabReportStatus = "uploaded";

export interface LabReportEntry {
  id: string;
  name: string;
  size: number;
  mimeType: "application/pdf" | "image/jpeg" | "image/png";
  pathname: string;
  url: string;
  uploadedAt: string;
  status: LabReportStatus;
}

/** Saved profile state archived on each explicit save. */
export interface PetProfileSnapshot {
  id: string;
  savedAt: string;
  name: string;
  breed: string;
  weightKg: number;
  activity: ActivityLevel;
  avatarUrl?: string;
}

export interface Pet {
  id: string;
  name: string;
  breed: string;
  weightKg: number;
  activity: ActivityLevel;
  avatarUrl?: string;
  birthDate?: string;
  bcsScore?: number;
  microchipId?: string;
  vaccines: VaccineEntry[];
  supplements: SupplementEntry[];
  food: FoodEntry[];
  moods: MoodEntry[];
  labReports: LabReportEntry[];
  profileHistory: PetProfileSnapshot[];
  medicalRecord: MedicalRecord | null;
  medications: Medication[];
  symptomLogs: SymptomLog[];
  /**
   * Owner-authored health history (identification, weight log, diet, vet,
   * caretaker notes). Persisted as the `pets.history` JSONB column —
   * see `supabase/migrations/008_pet_history_module.sql`.
   */
  history?: PetHistory;
}

export interface Account {
  name: string;
  email: string;
  phone?: string;
  /**
   * True once the first pet profile is paid for. Gates adding a second dog
   * (see `canAddPet`). Billing is not wired up yet, so this stays undefined
   * until a payment provider sets it.
   */
  hasPaidPlan?: boolean;
}

const ORDINAL_SUFFIX = ["", "-ლი", "-ე"];

/** „1-ლი კვება“, „2-ე კვება“… with the legacy morning/evening labels kept. */
export function mealLabel(entry: Pick<FoodEntry, "mealType" | "mealNumber">): string {
  if (entry.mealNumber) {
    const suffix = ORDINAL_SUFFIX[Math.min(entry.mealNumber, 2)];
    return `${entry.mealNumber}${suffix} კვება`;
  }
  if (entry.mealType === "morning") return "დილის კვება";
  if (entry.mealType === "evening") return "საღამოს კვება";
  return "კვება";
}

export const MOOD_SCALE = [
  { value: 1, label: "ცუდად", emoji: "😣" },
  { value: 2, label: "დაბალი", emoji: "🙁" },
  { value: 3, label: "ნორმალური", emoji: "😐" },
  { value: 4, label: "კარგად", emoji: "🙂" },
  { value: 5, label: "შესანიშნავად", emoji: "😄" },
] as const;

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function createSeedPet(): Pet {
  return {
    id: "rex",
    name: "რექსი",
    breed: "ვაიმარანერი",
    weightKg: 28,
    activity: "high",
    vaccines: [
      {
        id: "v1",
        name: "ცოფის ვაქცინა",
        careType: "vaccine",
        administered: daysFromNow(-340),
        nextDue: daysFromNow(20), // due soon → amber
      },
      {
        id: "v2",
        name: "კომბინირებული (DHPP)",
        careType: "vaccine",
        administered: daysFromNow(-400),
        nextDue: daysFromNow(-15), // overdue → red
      },
      {
        id: "v3",
        name: "ლეპტოსპიროზი",
        careType: "vaccine",
        administered: daysFromNow(-120),
        nextDue: daysFromNow(245),
      },
    ],
    supplements: [
      {
        id: "s1",
        name: "ომეგა-3 ზეთი",
        dosage: "5ml",
        frequency: "დღეში 1-ჯერ",
        givenToday: true,
      },
      {
        id: "s2",
        name: "სახსრების დანამატი",
        dosage: "1 აბი",
        frequency: "დღეში 2-ჯერ",
        givenToday: false,
      },
      {
        id: "s3",
        name: "პრობიოტიკი",
        dosage: "1 აბი",
        frequency: "დღეში 1-ჯერ",
        givenToday: false,
      },
    ],
    food: [
      {
        id: "f1",
        date: daysFromNow(0),
        mealNumber: 1,
        brand: "Aylopet",
        isAylopet: true,
        portionGrams: 220,
        digestiveResponse: "ნორმალური",
      },
      {
        id: "f2",
        date: daysFromNow(-1),
        mealNumber: 2,
        brand: "Aylopet",
        isAylopet: true,
        portionGrams: 240,
        digestiveResponse: "ნორმალური",
      },
    ],
    moods: [
      {
        id: "m1",
        date: daysFromNow(-1),
        mood: 4,
        energy: 75,
        notes: "აქტიური და ხალისიანი დღე.",
      },
      {
        id: "m2",
        date: daysFromNow(-2),
        mood: 2,
        energy: 30,
        notes: "დღეს უჩვეულოდ ლეთარგიული იყო.",
      },
    ],
    labReports: [],
    profileHistory: [],
    medicalRecord: null,
    medications: [],
    symptomLogs: [],
  };
}

/** Days until a date; negative if past. */
export function daysUntil(iso: string): number {
  const target = new Date(iso);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 86_400_000);
}

// Some browsers ship without Georgian dates and fall back to English.
const MONTHS_KA = [
  "იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი",
  "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი",
];

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return "·";
  return `${date.getDate()} ${MONTHS_KA[date.getMonth()]}, ${date.getFullYear()}`;
}

export function uid(prefix = "id"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
