"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Mic,
  ScanLine,
  ShieldAlert,
  Volume2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { GirlAvatarIcon } from "@/components/illustrations/BrandArtwork";
import { DailyCheckInModal } from "@/components/modals/DailyCheckInModal";
import { ReadDayAloudButton } from "@/features/home/ReadDayAloud";
import { SosBroadcastModal } from "@/features/parent/SosBroadcastModal";
import { speakWarmFemaleVoice } from "@/lib/bangla-voice";
import { formatTime12h, getGreetingKey } from "@/lib/format";
import { useShongi } from "@/lib/store";

export function HomeDashboard() {
  const { state, hydrated, toggleMedicationTaken } = useShongi();
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);

  const greetingKey: "greetingMorning" | "greetingAfternoon" | "greetingEvening" =
    hydrated ? getGreetingKey() : "greetingMorning";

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
      <div className="space-y-4 lg:space-y-5">
        {/* Personalized Greeting with Girl Avatar */}
        <section className="flex items-center gap-3 min-w-0">
          <h1 className="text-[clamp(1.6rem,6.5vw,2.3rem)] font-extrabold text-ink tracking-tight leading-[1.24] break-words min-w-0">
            {greetings[greetingKey]}, {state.profile.name}
          </h1>
          <Link
            href="/profile"
            aria-label={isBn ? "প্রোফাইল ও সেটিংস" : "Open profile & settings"}
            className="min-h-12 min-w-12 rounded-full ring-2 ring-white shadow-sm hover:scale-105 transition-transform inline-flex items-center justify-center shrink-0"
          >
            <GirlAvatarIcon className="h-11 w-11 sm:h-12 sm:w-12" />
          </Link>
        </section>

        {/* Desktop (lg: 12-Col):
            Top-Left: Daily Check-In | Top-Right: Elderly Couple Photo
            Bottom-Left: Emergency SOS & Prescription Scanner | Bottom-Right: Next Medicine
            Mobile (< lg):
            Daily Check-In -> Emergency SOS & Prescription Scanner -> Couple Photo -> Next Medicine -> Read Aloud */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-stretch max-w-3xl mx-auto lg:max-w-none">
          {/* 1. Top-Left: Daily Check-In (transferred into Heart Rate position) */}
          <section className="lg:col-span-7 lg:col-start-1 lg:row-start-1 flex flex-col justify-between gap-2.5 w-full min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-ink">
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

            <div className="flex-1 relative overflow-hidden rounded-t-[2.75rem] sm:rounded-t-[4rem] lg:rounded-t-[4.5rem] rounded-b-[1.75rem] lg:rounded-b-[2rem] bg-gradient-to-br from-[#D6F6EE] via-[#E5F4FF] to-[#CBE6FF] border border-white shadow-[0_10px_28px_rgba(74,154,239,0.14)] p-5 pt-7 sm:p-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5">
              <div className="text-center sm:text-left space-y-1 min-w-0">
                <p
                  lang="bn"
                  className="font-[family-name:var(--font-bengali)] text-[clamp(1.12rem,3.6vw,1.42rem)] font-semibold tracking-normal text-ink leading-[1.48] [font-synthesis:none]"
                >
                  আপনি কেমন আছেন?
                </p>
                <p
                  className={`text-sm sm:text-[0.95rem] font-medium text-ink-secondary leading-relaxed ${
                    isBn ? "font-[family-name:var(--font-bengali)]" : ""
                  }`}
                >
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

          {/* 2. Bottom-Left: Emergency SOS & Prescription Scanner directly below Check-In */}
          <section
            aria-label={isBn ? "জরুরি ও স্ক্যানার" : "Quick safety and scan"}
            className="lg:col-span-7 lg:col-start-1 lg:row-start-2 flex flex-col justify-start w-full min-w-0"
          >
            <div className="shongi-quick-grid grid grid-cols-1 min-[350px]:grid-cols-2 gap-3 sm:gap-4 h-full">
              <button
                type="button"
                onClick={() => setSosOpen(true)}
                className="rounded-[1.5rem] lg:rounded-[1.85rem] bg-[#D93B3B] hover:bg-[#BC2B2B] text-white p-5 sm:p-6 min-h-28 sm:min-h-32 lg:min-h-36 flex flex-col items-center justify-center gap-2 text-center shadow-md transition-transform active:scale-[0.98] cursor-pointer min-w-0"
              >
                <span className="h-13 w-13 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                  <ShieldAlert className="h-8 w-8 sm:h-9 sm:w-9" />
                </span>
                <span className="text-lg sm:text-xl font-extrabold leading-tight break-words">
                  {isBn ? "জরুরি SOS" : "Emergency SOS"}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white/90 leading-snug">
                  {isBn ? "দ্রুত সাহায্য ও ৯৯৯" : "Instant alert & 999"}
                </span>
              </button>

              <Link
                href="/scan"
                className="rounded-[1.5rem] lg:rounded-[1.85rem] elder-gradient elder-gradient-hover text-white p-5 sm:p-6 min-h-28 sm:min-h-32 lg:min-h-36 flex flex-col items-center justify-center gap-2 text-center shadow-md transition-transform active:scale-[0.98] min-w-0"
              >
                <span className="h-13 w-13 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                  <ScanLine className="h-8 w-8 sm:h-9 sm:w-9" />
                </span>
                <span className="text-lg sm:text-xl font-extrabold leading-tight break-words">
                  {isBn ? "প্রেসক্রিপশন স্ক্যানার" : "Prescription Scanner"}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white/90 leading-snug">
                  {isBn ? "ক্যামেরায় ওষুধ পড়ুন" : "Scan with camera"}
                </span>
              </Link>
            </div>
          </section>

          {/* 3. Top-Right: Warm Elderly Woman & Man Sitting Together Photo */}
          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 w-full min-w-0">
            <div className="shongi-card rounded-[1.75rem] lg:rounded-[2rem] overflow-hidden relative w-full aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[205px] bg-sky-soft">
              <Image
                src="/images/home-elderly-couple.jpg"
                alt={
                  isBn
                    ? "একজন বয়স্ক নারী ও পুরুষ একসাথে বসে হাসছেন"
                    : "An elderly woman and man sitting warmly together"
                }
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-[center_26%]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-ink/15 to-transparent"
              />
            </div>
          </div>

          {/* 4. Bottom-Right: Next Medicine Reminder Card */}
          <section className="lg:col-span-5 lg:col-start-8 lg:row-start-2 shongi-card rounded-[1.75rem] lg:rounded-[2rem] p-5 sm:p-6 space-y-3.5 w-full min-w-0 flex flex-col justify-between">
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

          {/* 5. Mobile Audio Schedule Helper */}
          <div className="lg:hidden w-full min-w-0">
            <ReadDayAloudButton className="w-full min-h-13 rounded-2xl text-base shadow-xs" />
          </div>
        </div>
      </div>

      <DailyCheckInModal
        open={checkInOpen}
        onClose={() => setCheckInOpen(false)}
      />
      <SosBroadcastModal open={sosOpen} onClose={() => setSosOpen(false)} />
    </AppShell>
  );
}
