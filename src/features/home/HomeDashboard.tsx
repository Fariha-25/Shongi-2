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
  Volume2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { DailyCheckInModal } from "@/components/modals/DailyCheckInModal";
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
  const takenCount = state.medications.filter((m) => m.taken).length;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Clean Minimal Greeting */}
        <section>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
            {greetings[greetingKey]}, {state.profile.name}
          </h1>
        </section>

        {/* Clean Responsive Dashboard — Family list removed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 space-y-6">
            {/* Heart Rate Card */}
            <Link
              href="/health"
              className="shongi-card rounded-[2rem] p-6 flex items-center justify-between gap-4 hover:border-brand/50 transition-all"
            >
              <div className="space-y-2">
                <p className="text-base font-semibold text-ink-secondary">
                  {isBn ? "হৃদস্পন্দন" : "Current Heart Rate"}
                </p>
                <p className="text-4xl sm:text-5xl font-extrabold text-brand tracking-tight leading-none">
                  {state.vitals.heartRate}{" "}
                  <span className="text-2xl font-bold">BPM</span>
                </p>
                <span className="inline-block px-4 py-1 rounded-full bg-sky-soft text-brand text-sm font-bold">
                  {isBn ? "স্বাভাবিক" : "Normal"}
                </span>
              </div>

              <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-gradient-to-br from-[#FFE4E8] to-[#FFC4CE] flex items-center justify-center shrink-0 shadow-inner">
                <Heart className="h-13 w-13 sm:h-15 sm:w-15 text-[#EE5267] fill-[#EE5267] drop-shadow-sm" />
              </div>
            </Link>

            {/* Arched Daily Check-In Card */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-ink">
                  {isBn ? "আজকের খোঁজ" : "Daily Check-In"}
                </h2>
                <Link
                  href="/services?tab=companion"
                  aria-label="Talk with Shongi"
                  className="text-brand hover:translate-x-1 transition-transform"
                >
                  <ArrowRight className="h-6 w-6" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-t-[6rem] rounded-b-[2rem] bg-gradient-to-br from-[#D6F6EE] via-[#E5F4FF] to-[#CBE6FF] border border-white shadow-[0_10px_28px_rgba(74,154,239,0.14)] p-7 pt-10 flex flex-col sm:flex-row items-center justify-between gap-5">
                <div className="text-center sm:text-left space-y-1">
                  <p className="text-2xl sm:text-3xl font-extrabold text-ink">
                    আপনি কেমন আছেন?
                  </p>
                  <p className="text-base font-semibold text-ink-secondary">
                    {isBn ? "সঙ্গীর সাথে কথা বলুন" : "How are you feeling?"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCheckInOpen(true)}
                  className="min-h-13 px-6 rounded-full elder-gradient elder-gradient-hover text-white font-extrabold text-base inline-flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <Mic className="h-5 w-5" />
                  <span>{isBn ? "বলুন" : "Check In"}</span>
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Next Medicine + 2 Big Quick Action Tiles */}
          <div className="lg:col-span-5 space-y-6">
            {/* Next Medicine Card */}
            <section className="shongi-card rounded-[2rem] p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-brand">
                    {isBn ? "পরের ওষুধ" : "Next Medicine"} ·{" "}
                    {takenCount}/{state.medications.length}
                  </p>
                  <h2 className="text-2xl font-extrabold text-ink mt-0.5">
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
                    aria-label="Listen reminder"
                    onClick={() =>
                      speakWarmFemaleVoice(
                        nextMed.childVoiceScriptBn ||
                          `${state.profile.name}, ${nextMed.label} khawar shomoy hoyeche.`
                      )
                    }
                    className="h-13 w-13 rounded-full bg-sky-soft text-brand flex items-center justify-center shrink-0 hover:bg-brand hover:text-white transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-6 w-6" />
                  </button>
                )}
              </div>

              {nextMed && (
                <>
                  <p className="text-base font-semibold text-ink-secondary">
                    {formatTime12h(nextMed.reminderTime, "en")} ·{" "}
                    {nextMed.dosage}
                  </p>

                  <button
                    type="button"
                    onClick={() => toggleMedicationTaken(nextMed.id)}
                    className="w-full min-h-16 rounded-full bg-[#2EB88B] hover:bg-[#249E76] text-white font-extrabold text-xl flex items-center justify-center gap-2.5 shadow-md transition-transform active:scale-95 cursor-pointer"
                  >
                    <Check className="h-7 w-7" strokeWidth={3} />
                    <span>{isBn ? "খেয়েছি" : "খেয়েছি · Taken"}</span>
                  </button>
                </>
              )}
            </section>

            {/* 2 Clean Big Action Tiles — Scan Rx & Bazar */}
            <div className="grid grid-cols-2 gap-3.5">
              <Link
                href="/scan"
                className="rounded-[2rem] bg-[#4E9BEF] hover:bg-[#3B89DE] text-white p-5 min-h-34 flex flex-col items-center justify-center gap-2.5 text-center shadow-md transition-transform active:scale-95"
              >
                <ScanLine className="h-8 w-8" />
                <span className="text-lg font-extrabold leading-tight">
                  {isBn ? "প্রেসক্রিপশন" : "Scan Rx"}
                </span>
              </Link>

              <Link
                href="/bazar"
                className="rounded-[2rem] bg-[#44CBB1] hover:bg-[#35B59C] text-white p-5 min-h-34 flex flex-col items-center justify-center gap-2.5 text-center shadow-md transition-transform active:scale-95"
              >
                <ShoppingBasket className="h-8 w-8" />
                <span className="text-lg font-extrabold leading-tight">
                  {isBn ? "বাজার" : "Bazar"}
                </span>
              </Link>
            </div>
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
