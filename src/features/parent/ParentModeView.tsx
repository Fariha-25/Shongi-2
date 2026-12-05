"use client";

import React, { useState } from "react";
import {
  Bell,
  Check,
  CheckCircle2,
  Phone,
  Pill,
  Plus,
  ScanEye,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Modal } from "@/components/ui/Modal";
import { AponKonthoPanel } from "@/features/parent/AponKonthoPanel";
import { DailyVoiceCheckInPanel } from "@/features/parent/DailyVoiceCheckInPanel";
import { OshudhChokhPanel } from "@/features/parent/OshudhChokhPanel";
import { SosBroadcastModal } from "@/features/parent/SosBroadcastModal";
import { formatTime12h } from "@/lib/format";
import { useShongi } from "@/lib/store";

type ParentTab = "medicines" | "scan" | "checkin";

export function ParentModeView() {
  const { state, toggleMedicationTaken, addMedication, deleteMedication } =
    useShongi();
  const isBn = state.profile.language === "bn";

  const [activeTab, setActiveTab] = useState<ParentTab>("medicines");
  const [sosOpen, setSosOpen] = useState(false);

  // Add Medication modal (transferred from Food into Meds sector)
  const [addMedOpen, setAddMedOpen] = useState(false);
  const [medLabel, setMedLabel] = useState("");
  const [medDosage, setMedDosage] = useState("1 tablet");
  const [medInstructions, setMedInstructions] = useState("After breakfast");
  const [medTime, setMedTime] = useState("09:00");

  function handleAddMed(e: React.FormEvent) {
    e.preventDefault();
    if (!medLabel.trim()) return;
    addMedication({
      label: medLabel,
      dosage: medDosage,
      instructions: medInstructions,
      reminderTime: medTime,
    });
    setMedLabel("");
    setMedDosage("1 tablet");
    setMedInstructions("After breakfast");
    setMedTime("09:00");
    setAddMedOpen(false);
  }

  const tabs: { id: ParentTab; label: string; Icon: React.ElementType }[] = [
    { id: "medicines", label: isBn ? "ওষুধ" : "Medicines", Icon: Pill },
    { id: "scan", label: isBn ? "স্ক্যান" : "Scan Pill", Icon: ScanEye },
    { id: "checkin", label: isBn ? "ভালো আছি" : "I'm Okay", Icon: CheckCircle2 },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Clean Header + 1-Tap SOS */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[clamp(1.55rem,6vw,2.25rem)] font-extrabold text-ink leading-tight">
            {isBn ? "ওষুধ ও নিরাপত্তা" : "Meds & Safety"}
          </h1>

          <button
            type="button"
            onClick={() => setSosOpen(true)}
            className="min-h-12 sm:min-h-14 px-4 sm:px-6 rounded-full bg-[#D93B3B] hover:bg-[#B82C2C] text-white font-extrabold text-sm sm:text-base inline-flex items-center gap-2 shadow-md cursor-pointer shrink-0"
          >
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <span>{isBn ? "জরুরি SOS" : "Red SOS"}</span>
          </button>
        </div>

        {/* 1-Task-at-a-Time Large Focus Switcher */}
        <div
          role="tablist"
          aria-label="Meds and safety tasks"
          className="grid grid-cols-3 gap-2 sm:gap-3"
        >
          {tabs.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`min-h-16 sm:min-h-15 min-w-0 rounded-2xl sm:rounded-full px-1.5 sm:px-3 py-2 text-xs min-[400px]:text-sm sm:text-base lg:text-lg font-extrabold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center leading-tight transition-all cursor-pointer ${
                  active
                    ? "elder-gradient text-white shadow-md"
                    : "bg-surface border border-border-soft text-ink hover:bg-sky-soft"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="break-words max-w-full">{label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: MEDICINES (Apon Kontho + Medication Reminders + Arogga & Lazz Pharma Hotlines) */}
        {activeTab === "medicines" && (
          <div className="space-y-6">
            <AponKonthoPanel />

            {/* Transferred Medication Reminders List */}
            <section
              id="medications"
              className="shongi-card rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
                  {isBn ? "ওষুধের তালিকা" : "Medication Reminders"}
                </h2>
                <button
                  type="button"
                  onClick={() => setAddMedOpen(true)}
                  className="min-h-12 px-4 rounded-full elder-gradient text-white text-sm font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
                >
                  <Plus className="h-4 w-4 shrink-0" />
                  <span>{isBn ? "যোগ করুন" : "Add Med"}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {state.medications.map((med) => (
                  <div
                    key={med.id}
                    className={`rounded-[1.5rem] sm:rounded-[1.75rem] border p-4 sm:p-5 space-y-4 transition-all ${
                      med.taken
                        ? "bg-sage-soft/55 border-[#45CBB0]/40"
                        : "bg-canvas border-border-soft"
                    }`}
                  >
                    <div className="flex flex-col min-[380px]:flex-row min-[380px]:items-start justify-between gap-2">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <span
                          className={`h-11 w-11 rounded-2xl shrink-0 flex items-center justify-center ${
                            med.taken
                              ? "bg-[#21966F] text-white"
                              : "bg-sky-soft text-brand-ink"
                          }`}
                        >
                          {med.taken ? (
                            <Check className="h-6 w-6" />
                          ) : (
                            <Bell className="h-5 w-5" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-extrabold text-lg text-ink leading-snug">
                            {med.label}
                          </p>
                          <p className="text-sm text-ink-secondary mt-0.5">
                            {med.dosage} · {med.instructions}
                          </p>
                        </div>
                      </div>
                      <span className="self-start text-sm sm:text-base font-extrabold text-brand-ink bg-sky-soft/70 px-3 py-1 rounded-full shrink-0">
                        {formatTime12h(med.reminderTime, state.profile.language)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleMedicationTaken(med.id)}
                        className={`flex-1 min-h-13 px-4 rounded-full text-sm sm:text-base font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                          med.taken
                            ? "bg-sage-soft text-[#156F5B] border border-[#45CBB0]/40"
                            : "bg-[#21966F] hover:bg-[#1B7D5C] text-white"
                        }`}
                      >
                        <Check className="h-5 w-5 shrink-0" />
                        <span>
                          {med.taken
                            ? isBn
                              ? "খেয়েছি"
                              : "Taken"
                            : isBn
                              ? "খেয়েছি দিন"
                              : "Mark Taken"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteMedication(med.id)}
                        aria-label={`Remove ${med.label}`}
                        className="min-h-12 min-w-12 sm:min-h-13 sm:min-w-13 rounded-full bg-white text-ink-muted hover:text-danger hover:bg-danger-soft flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Direct Medicine Hotlines: Arogga & Lazz Pharma */}
            <section className="shongi-card rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-5 space-y-3.5">
              <h2 className="text-xl font-extrabold text-ink">
                ওষুধ হটলাইন · Medicine Hotlines
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href="tel:09610016778"
                  className="min-h-14 rounded-2xl bg-[#3B89DE] hover:bg-[#2F79CA] text-white px-4 py-3 flex items-center justify-center gap-2.5 font-extrabold text-base text-center leading-snug break-words shadow-sm"
                >
                  <Phone className="h-5 w-5 shrink-0" />
                  <span>Arogga · 09610-016778</span>
                </a>
                <a
                  href="tel:01886886041"
                  className="min-h-14 rounded-2xl bg-[#2FB69D] hover:bg-[#259F88] text-white px-4 py-3 flex items-center justify-center gap-2.5 font-extrabold text-base text-center leading-snug break-words shadow-sm"
                >
                  <Phone className="h-5 w-5 shrink-0" />
                  <span>Lazz Pharma · 01886-886041</span>
                </a>
              </div>
            </section>
          </div>
        )}

        {activeTab === "scan" && <OshudhChokhPanel />}
        {activeTab === "checkin" && <DailyVoiceCheckInPanel />}
      </div>

      {/* Add Medication Modal */}
      <Modal
        open={addMedOpen}
        onClose={() => setAddMedOpen(false)}
        title={isBn ? "নতুন ওষুধ যোগ করুন" : "Add Medicine"}
      >
        <form onSubmit={handleAddMed} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-base font-bold text-ink">Medicine Name</span>
            <input
              value={medLabel}
              onChange={(e) => setMedLabel(e.target.value)}
              required
              placeholder="e.g. Vitamin D3"
              className="w-full min-h-13 rounded-2xl bg-canvas border border-border-soft px-4 text-base text-ink"
            />
          </label>
          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
            <label className="block space-y-1.5 min-w-0">
              <span className="text-base font-bold text-ink">Dosage</span>
              <input
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
                placeholder="1 tablet"
                className="w-full min-w-0 min-h-13 rounded-2xl bg-canvas border border-border-soft px-4 text-base text-ink"
              />
            </label>
            <label className="block space-y-1.5 min-w-0">
              <span className="text-base font-bold text-ink">Time</span>
              <input
                type="time"
                value={medTime}
                onChange={(e) => setMedTime(e.target.value)}
                required
                className="w-full min-w-0 min-h-13 rounded-2xl bg-canvas border border-border-soft px-4 text-base text-ink"
              />
            </label>
          </div>
          <label className="block space-y-1.5">
            <span className="text-base font-bold text-ink">Instructions</span>
            <input
              value={medInstructions}
              onChange={(e) => setMedInstructions(e.target.value)}
              placeholder="After breakfast"
              className="w-full min-h-13 rounded-2xl bg-canvas border border-border-soft px-4 text-base text-ink"
            />
          </label>
          <button
            type="submit"
            className="w-full min-h-14 rounded-full elder-gradient text-white font-extrabold text-lg cursor-pointer"
          >
            Save Reminder
          </button>
        </form>
      </Modal>

      <SosBroadcastModal open={sosOpen} onClose={() => setSosOpen(false)} />
    </AppShell>
  );
}
