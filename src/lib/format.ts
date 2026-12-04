import type { HealthVitals, Language, Medication } from "./types";

export function formatTime12h(hhmm: string, lang: Language = "en"): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr ?? 0);
  const m = Number(mStr ?? 0);
  const date = new Date(Date.UTC(2000, 0, 1, h, m));
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

export function formatCallDateTime(iso: string, lang: Language = "en"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatShortDate(iso: string, lang: Language = "en"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export function getGreetingKey(): "greetingMorning" | "greetingAfternoon" | "greetingEvening" {
  const hour = new Date().getHours();
  if (hour < 12) return "greetingMorning";
  if (hour < 17) return "greetingAfternoon";
  return "greetingEvening";
}

export function computeWellnessScore(
  vitals: HealthVitals,
  medications: Medication[]
): number {
  const stepsRatio = Math.min(1, vitals.steps / Math.max(1, vitals.stepsGoal));
  const waterRatio = Math.min(1, vitals.waterCups / Math.max(1, vitals.waterGoal));
  const sleepTotal = vitals.sleepHours + vitals.sleepMinutes / 60;
  const sleepRatio = Math.min(1, sleepTotal / 7.5);
  const takenCount = medications.filter((m) => m.taken).length;
  const medRatio = medications.length ? takenCount / medications.length : 1;
  const checkInBonus = vitals.dailyCheckInDone ? 6 : 0;

  // Calibrated so initial state sits cleanly at ~85 (matching the reference!)
  const raw =
    45 +
    stepsRatio * 15 +
    waterRatio * 12 +
    sleepRatio * 12 +
    medRatio * 10 +
    checkInBonus;

  return Math.max(40, Math.min(100, Math.round(raw)));
}

export function safeTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return /\d{3,}/.test(cleaned) ? `tel:${cleaned}` : "";
}
