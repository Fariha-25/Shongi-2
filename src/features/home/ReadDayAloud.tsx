"use client";

import React, { useEffect, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { speakWarmFemaleVoice, stopBanglaSpeech } from "@/lib/bangla-voice";
import { formatCallDateTime, formatTime12h } from "@/lib/format";
import { useShongi } from "@/lib/store";

export function ReadDayAloudButton({ className = "" }: { className?: string }) {
  const { state, notify } = useShongi();
  const [speaking, setSpeaking] = useState(false);
  const lang = state.profile.language;

  useEffect(() => {
    return () => {
      stopBanglaSpeech();
    };
  }, []);

  function buildScheduleSpeech(): string {
    const meds = state.medications;
    const nextCall = state.calls[0];
    if (lang === "bn") {
      const medLines = meds.map(
        (m) =>
          `${formatTime12h(m.reminderTime, "bn")} এ ${m.label}, ${
            m.taken ? "নেওয়া হয়েছে" : "এখনও বাকি আছে"
          }`
      );
      const callLine = nextCall
        ? `পরবর্তী সময়সূচী: ${nextCall.contactName}, ${formatCallDateTime(
            nextCall.scheduledAt,
            "bn"
          )}।`
        : "";
      return `নমস্কার ${state.profile.name}। আজ আপনার ওষুধের তালিকা: ${medLines.join(
        "। "
      )}। ${callLine}`;
    }

    const medLines = meds.map(
      (m) =>
        `${m.label} at ${formatTime12h(m.reminderTime, "en")}, ${
          m.taken ? "already taken" : "still to take"
        }`
    );
    const callLine = nextCall
      ? `Your next upcoming event is ${nextCall.contactName} on ${formatCallDateTime(
          nextCall.scheduledAt,
          "en"
        )}.`
      : "No upcoming calls scheduled right now.";
    return `Hello ${state.profile.name}. Here is your schedule for today. ${medLines.join(
      ". "
    )}. ${callLine}`;
  }

  function handleToggleSpeech() {
    if (speaking) {
      stopBanglaSpeech();
      setSpeaking(false);
      return;
    }

    setSpeaking(true);
    speakWarmFemaleVoice(buildScheduleSpeech(), {
      lang,
      rate: 0.94,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => {
        setSpeaking(false);
        notify("Audio unavailable on this device. Your schedule is shown on screen.");
      },
    });
  }

  return (
    <button
      type="button"
      onClick={handleToggleSpeech}
      className={`min-h-12 px-4 rounded-2xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
        speaking
          ? "bg-brand text-white border-brand"
          : "bg-surface border-border-soft text-ink hover:bg-peach-soft"
      } ${className}`}
    >
      {speaking ? (
        <>
          <Square className="h-4 w-4 fill-current" />
          <span>{lang === "bn" ? "পড়া থামান" : "Stop reading"}</span>
        </>
      ) : (
        <>
          <Volume2 className="h-4 w-4 text-brand" />
          <span>
            {lang === "bn" ? "আমার দিনটি পড়ে শোনাও" : "Read my day aloud"}
          </span>
        </>
      )}
    </button>
  );
}
