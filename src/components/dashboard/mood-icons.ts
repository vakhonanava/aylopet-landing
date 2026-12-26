import { Angry, Frown, Laugh, Meh, Smile, type LucideIcon } from "lucide-react";
import type { MOOD_SCALE } from "@/lib/dashboard";

export const MOOD_ICONS: Record<(typeof MOOD_SCALE)[number]["value"], LucideIcon> = {
  1: Angry,
  2: Frown,
  3: Meh,
  4: Smile,
  5: Laugh,
};
