"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useShongi } from "@/lib/store";
import type { MoodLevel } from "@/lib/types";

const MOODS: {
  id: MoodLevel;
  emoji: string;
  en: string;
  bn: string;
  tone: string;
}[] = [
  {
    id: "great",
    emoji: "😊",
    en: "Feeling Great",
    bn: "খুব ভালো আছি",
    tone: "bg-sage-soft border-brand/30",
  },
  {
    id: "good",
    emoji: "🙂",
    en: "Calm & Good",
    bn: "ভালো ও শান্ত",
    tone: "bg-peach-soft border-accent/30",
  },
  {
    id: "okay",
    emoji: "😌",
    en: "Just Okay",
    bn: "মোটামুটি",
    tone: "bg-amber-soft border-amber-400/30",
  },
  {
    id: "tired",
    emoji: "😔",
    en: "A Little Tired",
    bn: "একটু ক্লান্ত",
    tone: "bg-lavender-soft border-purple-300/40",
  },
];

export function DailyCheckInModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state, submitDailyCheckIn } = useShongi();
  const isBn = state.profile.language === "bn";
  const [selected, setSelected] = useState<MoodLevel>(
    state.vitals.dailyMood ?? "good"
  );
  const [note, setNote] = useState(state.vitals.dailyNote ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitDailyCheckIn(selected, note);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isBn ? "আজ আপনার কেমন লাগছে?" : "How are you feeling today?"}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-3">
          {MOODS.map((m) => {
            const active = selected === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(m.id)}
                className={`min-h-24 rounded-2xl border-2 p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                  m.tone
                } ${
                  active
                    ? "ring-2 ring-brand border-brand scale-[1.01]"
                    : "border-transparent opacity-85 hover:opacity-100"
                }`}
              >
                <span className="text-3xl" aria-hidden="true">
                  {m.emoji}
                </span>
                <span className="text-sm sm:text-base font-semibold text-ink text-center leading-snug">
                  {isBn ? m.bn : m.en}
                </span>
              </button>
            );
          })}
        </div>

        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-ink">
            {isBn
              ? "ছোট কোনো নোট যোগ করতে চান? (ঐচ্ছিক)"
              : "Would you like to add a short note? (optional)"}
          </span>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              isBn
                ? "যেমন: সকালে ভালো ঘুম হয়েছে, চা খেয়েছি..."
                : "For example: Slept well, had morning tea..."
            }
            className="w-full rounded-2xl bg-canvas border border-border-soft p-3.5 text-base text-ink resize-none"
          />
        </label>

        <button
          type="submit"
          className="w-full min-h-14 rounded-2xl bg-brand text-white text-base font-semibold hover:bg-brand-hover transition-colors cursor-pointer"
        >
          {isBn ? "চেক ইন সংরক্ষণ করুন" : "Save Daily Check-in"}
        </button>
      </form>
    </Modal>
  );
}
