"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Heart,
  Mic,
  ScanLine,
  ShoppingBasket,
  Users,
  Utensils,
  Volume2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { DailyCheckInModal } from "@/components/modals/DailyCheckInModal";
import { ReadDayAloudButton } from "@/features/home/ReadDayAloud";
import { speakWarmFemaleVoice } from "@/lib/bangla-voice";
import { formatTime12h, getGreetingKey } from "@/lib/format";
import { useShongi } from "@/lib/store";

export function HomeDashboard() {
  const { state, toggleMedicationTaken } = useShongi();
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [greetingKey, setGreetingKey] = useState<
    "greetingMorning" | "greetingAfternoon" | "greetingEvening"
  >("greetingMorning");

  useEffect(() => {
    setGreetingKey(getGreetingKey());
  }, []);

  const isBn = state.profile.language === "bn";
  const greetings = {
    greetingMorning: isBn ? "সুপ্রভাত" : "Good morning",
    greetingAfternoon: isBn ? "শুভ দুপুর" : "Good afternoon",
    greetingEvening: isBn ? "শুভ সন্ধ্যা" : "Good evening",
  };

  const nextMed = state.medications.find((m) => !m.taken);
  const totalMeds = state.medications.length;
  const takenCount = state.medications.filter((m) => m.taken).length;
  const medProgressPct =
    totalMeds > 0 ? Math.round((takenCount / totalMeds) * 100) : 0;

  return (
    <AppShell>
      <div className="space-y-4 sm:space-y-5 lg:space-y-6">
        {/* Personalized Greeting */}
        <section>
          <h1 className="text-[clamp(1.6rem,6.5vw,2.4rem)] font-extrabold text-ink tracking-tight leading-[1.24] break-words">
            {greetings[greetingKey]}, {state.profile.name}
          </h1>
        </section>

        {/* Mobile Priority Order (1-Col): Next Med -> Heart Rate -> Daily Check-In -> Quick Actions -> Read Aloud
            Desktop (lg: 12-Col): Preserves exact 2-column layout (Left: Heart Rate + Daily Check-In; Right: Next Med + Quick Actions) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-start max-w-3xl mx-auto lg:max-w-none">
          {/* 1. Next Medicine Reminder Card */}
          <section className="lg:col-span-5 lg:col-start-8 lg:row-start-1 shongi-card rounded-[1.75rem] lg:rounded-[2rem] p-5 sm:p-6 space-y-4 w-full min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-brand-ink">
                  {isBn ? "পরের ওষুধ" : "Next Medicine"} · {takenCount}/
                  {totalMeds}
                </p>
                <h2 className="text-[clamp(1.2rem,4.8vw,1.5rem)] font-extrabold text-ink mt-1 leading-snug">
                  {nextMed
                    ? nextMed.label
                    : isBn
                      ? "আজকের সব ওষুধ শেষ ✓"
                      : "All medicines taken ✓"}
                </h2>
              </div>

              {nextMed && (
                <button
                  type="button"
                  aria-label={isBn ? "ওষুধের বার্তা শুনুন" : "Listen reminder"}
                  onClick={() =>
                    speakWarmFemaleVoice(
                      nextMed.childVoiceScriptBn ||
                        `${state.profile.name}, ${nextMed.label} khawar shomoy hoyeche.`
                    )
                  }
                  className="h-12 w-12 sm:h-13 sm:w-13 rounded-full bg-sky-soft text-brand-ink flex items-center justify-center shrink-0 hover:bg-brand hover:text-white transition-colors cursor-pointer"
                >
                  <Volume2 className="h-6 w-6" />
                </button>
              )}
            </div>

            {totalMeds > 0 && (
              <div
                role="progressbar"
                aria-label={
                  isBn ? "আজকের ওষুধের অগ্রগতি" : "Daily medication progress"
                }
                aria-valuenow={takenCount}
                aria-valuemin={0}
                aria-valuemax={totalMeds}
                className="h-2 w-full rounded-full bg-sky-soft overflow-hidden"
              >
                <div
                  className="h-full rounded-full elder-gradient transition-all duration-300"
                  style={{ width: `${medProgressPct}%` }}
                />
              </div>
            )}

            {nextMed ? (
              <>
                <p className="text-base font-semibold text-ink-secondary break-words leading-snug">
                  {formatTime12h(nextMed.reminderTime, state.profile.language)} ·{" "}
                  {nextMed.dosage}
                  {nextMed.instructions ? ` · ${nextMed.instructions}` : ""}
                </p>

                <button
                  type="button"
                  onClick={() => toggleMedicationTaken(nextMed.id)}
                  className="w-full min-h-14 sm:min-h-16 rounded-full bg-[#21966F] hover:bg-[#1B7D5C] text-white font-extrabold text-base min-[360px]:text-lg xl:text-xl px-4 py-3 flex items-center justify-center gap-2 shadow-md leading-tight text-center transition-transform active:scale-[0.98] cursor-pointer"
                >
                  <Check className="h-6 w-6 shrink-0" strokeWidth={3} />
                  <span>{isBn ? "খেয়েছি" : "খেয়েছি · Taken"}</span>
                </button>
              </>
            ) : (
              <Link
                href="/parent"
                className="w-full min-h-12 rounded-full bg-sage-soft border border-[#C6ECE0] text-mint-ink font-extrabold text-base px-4 flex items-center justify-center gap-2 hover:brightness-97 transition-all"
              >
                <span>{isBn ? "সব ওষুধ দেখুন" : "View all reminders"}</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </Link>
            )}
          </section>

          {/* 2. Current Heart Rate & Health Status Card */}
          <Link
            href="/health"
            className="lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:self-stretch shongi-card rounded-[1.75rem] lg:rounded-[2rem] p-5 sm:p-6 flex items-center justify-between gap-4 hover:border-brand/50 transition-all w-full min-w-0"
          >
            <div className="space-y-2 min-w-0 flex-1">
              <p className="text-base font-semibold text-ink-secondary">
                {isBn ? "হৃদস্পন্দন" : "Current Heart Rate"}
              </p>
              <p className="text-[clamp(2.2rem,10vw,3.1rem)] font-extrabold text-brand tracking-tight leading-none tabular-nums">
                {state.vitals.heartRate}{" "}
                <span className="text-lg sm:text-2xl font-bold">BPM</span>
              </p>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sky-soft text-brand-ink text-sm font-bold">
                {isBn ? "স্বাভাবিক" : "Normal"}
              </span>
            </div>

            <div className="h-20 w-20 min-[400px]:h-24 min-[400px]:w-24 lg:h-28 lg:w-28 rounded-full bg-gradient-to-br from-[#FFE4E8] to-[#FFC4CE] flex items-center justify-center shrink-0 shadow-inner">
              <Heart className="h-10 w-10 min-[400px]:h-12 min-[400px]:w-12 lg:h-15 lg:w-15 text-[#EE5267] fill-[#EE5267] drop-shadow-sm" />
            </div>
          </Link>

          {/* 3. Arched Daily Check-In Card */}
          <section className="lg:col-span-7 lg:col-start-1 lg:row-start-2 space-y-2.5 sm:space-y-3 w-full min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold text-ink">
                {isBn ? "আজকের খোঁজ" : "Daily Check-In"}
              </h2>
              <Link
                href="/services?tab=companion"
                aria-label={
                  isBn ? "সঙ্গীর সাথে কথা বলুন" : "Talk with Shongi"
                }
                className="min-h-12 min-w-12 -mr-2 rounded-full text-brand-ink hover:bg-sky-soft inline-flex items-center justify-center transition-transform hover:translate-x-0.5"
              >
                <ArrowRight className="h-6 w-6" />
              </Link>
            </div>

            <div className="relative overflow-hidden rounded-t-[2.75rem] sm:rounded-t-[4.5rem] lg:rounded-t-[6rem] rounded-b-[1.75rem] lg:rounded-b-[2rem] bg-gradient-to-br from-[#D6F6EE] via-[#E5F4FF] to-[#CBE6FF] border border-white shadow-[0_10px_28px_rgba(74,154,239,0.14)] p-5 pt-7 sm:p-7 sm:pt-10 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5">
              <div className="text-center sm:text-left space-y-1 min-w-0">
                <p
                  lang="bn"
                  className="text-[clamp(1.4rem,6vw,1.9rem)] font-extrabold text-ink leading-[1.35]"
                >
                  আপনি কেমন আছেন?
                </p>
                <p className="text-base font-semibold text-ink-secondary leading-snug">
                  {isBn ? "সঙ্গীর সাথে কথা বলুন" : "How are you feeling?"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCheckInOpen(true)}
                className="w-full sm:w-auto min-h-13 sm:min-h-14 px-6 rounded-full elder-gradient elder-gradient-hover text-white font-extrabold text-base inline-flex items-center justify-center gap-2 shadow-md cursor-pointer shrink-0"
              >
                <Mic className="h-5 w-5 shrink-0" />
                <span>{isBn ? "বলুন" : "Check In"}</span>
              </button>
            </div>
          </section>

          {/* 4. Quick Actions Grid (Desktop: Scan Rx & Bazar; Mobile/Tablet: + Food & Family) */}
          <section className="lg:col-span-5 lg:col-start-8 lg:row-start-2 space-y-2.5 lg:space-y-0 w-full min-w-0">
            <h2 className="lg:hidden text-xl font-extrabold text-ink">
              {isBn ? "দ্রুত কাজ" : "Quick Actions"}
            </h2>

            <div className="shongi-quick-grid grid grid-cols-1 min-[350px]:grid-cols-2 gap-3 lg:gap-3.5">
              <Link
                href="/scan"
                className="rounded-[1.5rem] lg:rounded-[2rem] bg-[#3B89DE] hover:bg-[#2F79CA] text-white p-4 sm:p-5 min-h-26 sm:min-h-30 lg:min-h-34 flex flex-col items-center justify-center gap-2 text-center shadow-md transition-transform active:scale-[0.98] min-w-0"
              >
                <ScanLine className="h-7 w-7 sm:h-8 sm:w-8 shrink-0" />
                <span className="text-base sm:text-lg font-extrabold leading-tight break-words">
                  {isBn ? "প্রেসক্রিপশন" : "Scan Rx"}
                </span>
              </Link>

              <Link
                href="/bazar"
                className="rounded-[1.5rem] lg:rounded-[2rem] bg-[#2FB69D] hover:bg-[#259F88] text-white p-4 sm:p-5 min-h-26 sm:min-h-30 lg:min-h-34 flex flex-col items-center justify-center gap-2 text-center shadow-md transition-transform active:scale-[0.98] min-w-0"
              >
                <ShoppingBasket className="h-7 w-7 sm:h-8 sm:w-8 shrink-0" />
                <span className="text-base sm:text-lg font-extrabold leading-tight break-words">
                  {isBn ? "বাজার" : "Bazar"}
                </span>
              </Link>

              <Link
                href="/health"
                className="lg:hidden shongi-card rounded-[1.5rem] p-4 sm:p-5 min-h-26 sm:min-h-30 flex flex-col items-center justify-center gap-2 text-center hover:border-brand/50 transition-transform active:scale-[0.98] min-w-0"
              >
                <span className="h-11 w-11 rounded-2xl bg-sky-soft text-brand-ink flex items-center justify-center shrink-0">
                  <Utensils className="h-6 w-6" />
                </span>
                <span className="text-base sm:text-lg font-extrabold text-ink leading-tight break-words">
                  {isBn ? "খাবার" : "Food"}
                </span>
              </Link>

              <Link
                href="/connect"
                className="lg:hidden shongi-card rounded-[1.5rem] p-4 sm:p-5 min-h-26 sm:min-h-30 flex flex-col items-center justify-center gap-2 text-center hover:border-brand/50 transition-transform active:scale-[0.98] min-w-0"
              >
                <span className="h-11 w-11 rounded-2xl bg-sage-soft text-mint-ink flex items-center justify-center shrink-0">
                  <Users className="h-6 w-6" />
                </span>
                <span className="text-base sm:text-lg font-extrabold text-ink leading-tight break-words">
                  {isBn ? "পরিবার" : "Family"}
                </span>
              </Link>
            </div>
          </section>

          {/* 5. Remaining Dashboard Content on Mobile: Read Day Aloud Helper */}
          <div className="lg:hidden w-full min-w-0">
            <ReadDayAloudButton className="w-full min-h-13 rounded-2xl text-base shadow-xs" />
          </div>
        </div>
      </div>

      <DailyCheckInModal
        open={checkInOpen}
        onClose={() => setCheckInOpen(false)}
      />
    </AppShell>
  );
}
