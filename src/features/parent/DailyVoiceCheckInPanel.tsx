"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Mic,
  MicOff,
  Moon,
  Sun,
  Timer,
  Volume2,
} from "lucide-react";
import { speakBangla, stopBanglaSpeech } from "@/lib/bangla-voice";
import { useShongi } from "@/lib/store";

type CheckInSlot = "morning" | "evening";

interface SpeechRecLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const SYMPTOMS = [
  {
    id: "dizziness",
    bn: "মাথা ঘুরছে",
    en: "Dizziness",
    keywords: ["মাথা", "ঘুর", "dizz", "head"],
  },
  {
    id: "pain",
    bn: "ব্যথা হচ্ছে",
    en: "Pain",
    keywords: ["ব্যথা", "কষ্ট", "pain", "chest", "বুক"],
  },
  {
    id: "breath",
    bn: "শ্বাসকষ্ট",
    en: "Shortness of breath",
    keywords: ["শ্বাস", "দম", "breath"],
  },
];

export function DailyVoiceCheckInPanel() {
  const { state, submitDailyCheckIn, pushFamilyAlert, notify } = useShongi();
  const [slot, setSlot] = useState<CheckInSlot>("morning");
  const [promptActive, setPromptActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [listening, setListening] = useState(false);
  const [outcome, setOutcome] = useState<
    { kind: "ok" | "red-alert"; message: string } | null
  >(null);

  const recRef = useRef<SpeechRecLike | null>(null);
  const timerFiredRef = useRef(false);

  // Countdown timer for Missed-Alert Loop
  useEffect(() => {
    if (!promptActive) return;
    if (secondsLeft <= 0) {
      if (!timerFiredRef.current) {
        timerFiredRef.current = true;
        setPromptActive(false);
        const slotLabel = slot === "morning" ? "Morning" : "Evening";
        pushFamilyAlert({
          severity: "red",
          kind: "missed-checkin",
          title: `Missed ${slotLabel} "I'm Okay" Check-In`,
          details: `${state.profile.fullName} did not respond to the proactive ${slotLabel.toLowerCase()} voice check-in within the response window. Please call to verify they are safe.`,
        });
        setOutcome({
          kind: "red-alert",
          message:
            "সময়ের মধ্যে উত্তর পাওয়া যায়নি—পরিবারের ড্যাশবোর্ডে রেড অ্যালার্ট পাঠানো হয়েছে।",
        });
        speakBangla(
          "কোনো উত্তর পাওয়া যায়নি। আপনার নিরাপত্তার জন্য পরিবারের কাছে জরুরি বার্তা পাঠানো হয়েছে।"
        );
      }
      return;
    }

    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [promptActive, secondsLeft, slot, pushFamilyAlert, state.profile.fullName]);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
      stopBanglaSpeech();
    };
  }, []);

  function startCheckInPrompt(chosenSlot: CheckInSlot) {
    setSlot(chosenSlot);
    setOutcome(null);
    timerFiredRef.current = false;
    setSecondsLeft(30);
    setPromptActive(true);
    const promptBn =
      chosenSlot === "morning"
        ? `সুপ্রভাত ${state.profile.name}। আপনি কেমন আছেন? ভালো থাকলে সবুজ বাটনে চাপ দিন অথবা মুখে বলুন।`
        : `শুভ সন্ধ্যা ${state.profile.name}। আপনি কেমন আছেন? কোনো অস্বস্তি হলে এখনই জানান।`;
    speakBangla(promptBn);
  }

  function handleOkay() {
    setPromptActive(false);
    timerFiredRef.current = true;
    submitDailyCheckIn("good", `${slot} voice check-in: I'm Okay`);
    setOutcome({
      kind: "ok",
      message: "চমৎকার! আপনি ভালো আছেন—পরিবার নিশ্চিন্ত থাকলো।",
    });
    speakBangla("শুনে খুব ভালো লাগলো! আপনি সুস্থ থাকুন, ভালো থাকুন।");
  }

  function handleSymptom(symptomLabelBn: string, symptomLabelEn: string) {
    setPromptActive(false);
    timerFiredRef.current = true;
    submitDailyCheckIn("tired", `Reported ${symptomLabelEn}`);
    pushFamilyAlert({
      severity: "red",
      kind: "symptom",
      title: `Parent Reported ${symptomLabelEn} (${symptomLabelBn})`,
      details: `${state.profile.fullName} reported "${symptomLabelEn}" during the ${slot} voice check-in. Immediate family call recommended. Blood group: ${state.medicalProfile.bloodGroup}.`,
    });
    setOutcome({
      kind: "red-alert",
      message: `পরিবারের ড্যাশবোর্ডে রেড অ্যালার্ট পাঠানো হয়েছে (${symptomLabelBn})। অনুগ্রহ করে শান্ত হয়ে বসুন।`,
    });
    speakBangla(
      `চিন্তা করবেন না। আপনার ${symptomLabelBn} হওয়ার কথা পরিবারের কাছে রেড অ্যালার্ট হিসেবে পাঠানো হয়েছে। অনুগ্রহ করে শান্ত হয়ে বসুন।`
    );
  }

  function startVoiceResponse() {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      notify("Voice recognition unavailable—please tap one of the large buttons.");
      return;
    }

    stopBanglaSpeech();
    const rec = new SpeechRec();
    rec.lang = "bn-BD";
    rec.continuous = false;
    rec.interimResults = false;
    setListening(true);

    rec.onresult = (event) => {
      const spoken = (event.results?.[0]?.[0]?.transcript ?? "").toLowerCase();
      setListening(false);
      if (!spoken) return;

      const matchedSymptom = SYMPTOMS.find((s) =>
        s.keywords.some((kw) => spoken.includes(kw))
      );
      if (matchedSymptom) {
        handleSymptom(matchedSymptom.bn, matchedSymptom.en);
      } else {
        handleOkay();
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
  }

  return (
    <section
      aria-labelledby="daily-voice-checkin-heading"
      className={`rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 space-y-5 border-2 transition-all ${
        promptActive
          ? "bg-peach-soft border-brand shadow-lg"
          : "shongi-card border-border-soft"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2
            id="daily-voice-checkin-heading"
            className="font-serif text-[clamp(1.25rem,5vw,1.6rem)] font-semibold text-ink leading-snug"
          >
            আমি ভালো আছি · Daily “I&apos;m Okay” Check-In
          </h2>
          <p className="text-sm text-ink-secondary">
            Morning & evening voice prompt with automatic Missed-Alert Loop
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => startCheckInPrompt("morning")}
            className="flex-1 sm:flex-none min-h-12 px-4 rounded-full bg-amber-soft text-[#7A4F16] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:brightness-95 cursor-pointer"
          >
            <Sun className="h-4 w-4 shrink-0" />
            <span>Morning Prompt</span>
          </button>
          <button
            type="button"
            onClick={() => startCheckInPrompt("evening")}
            className="flex-1 sm:flex-none min-h-12 px-4 rounded-full bg-lavender-soft text-[#4B397A] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:brightness-95 cursor-pointer"
          >
            <Moon className="h-4 w-4 shrink-0" />
            <span>Evening Prompt</span>
          </button>
        </div>
      </div>

      {/* Active Proactive Prompt Banner + Countdown Timer */}
      {promptActive && (
        <div className="rounded-3xl bg-surface border-2 border-brand p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Volume2 className="h-6 w-6 text-brand animate-pulse" />
              <p className="font-serif text-2xl font-semibold text-ink">
                “আপনি কেমন আছেন?”
              </p>
            </div>
            <span
              className={`px-4 py-1.5 rounded-full text-sm font-extrabold inline-flex items-center gap-1.5 ${
                secondsLeft <= 10
                  ? "bg-danger text-white animate-pulse"
                  : "bg-peach text-ink"
              }`}
            >
              <Timer className="h-4 w-4" />
              <span>{secondsLeft}s before Red Alert</span>
            </span>
          </div>

          <button
            type="button"
            onClick={listening ? () => recRef.current?.stop() : startVoiceResponse}
            className={`w-full min-h-14 rounded-2xl font-bold text-base flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
              listening
                ? "bg-danger text-white"
                : "bg-sage-soft text-brand border border-brand/30 hover:bg-brand hover:text-white"
            }`}
          >
            {listening ? (
              <>
                <MicOff className="h-5 w-5" />
                <span>শুনছি... (Listening in Bangla)</span>
              </>
            ) : (
              <>
                <Mic className="h-5 w-5" />
                <span>মুখে উত্তর দিন (Speak in Bangla)</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Giant 1-Tap Check-In Responses */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={handleOkay}
          className="w-full min-h-18 rounded-3xl bg-[#2D6A4F] hover:bg-[#23543E] text-white font-extrabold text-lg sm:text-xl px-5 py-3.5 flex items-center justify-center gap-3 text-center leading-snug shadow-md transition-transform active:scale-[0.99] cursor-pointer"
        >
          <CheckCircle2 className="h-7 w-7 shrink-0" />
          <span>আমি ভালো আছি · I&apos;m Okay</span>
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SYMPTOMS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSymptom(s.bn, s.en)}
              className="min-h-16 rounded-2xl bg-danger-soft hover:bg-danger hover:text-white border border-danger/30 text-danger font-bold px-4 py-3 flex flex-col items-center justify-center text-center transition-colors cursor-pointer"
            >
              <span className="text-base">{s.bn}</span>
              <span className="text-xs opacity-90">{s.en} → Red Alert</span>
            </button>
          ))}
        </div>
      </div>

      {/* Outcome Feedback Banner */}
      {outcome && (
        <div
          role="status"
          className={`rounded-2xl p-4 flex items-start gap-3 font-semibold text-sm sm:text-base ${
            outcome.kind === "red-alert"
              ? "bg-danger text-white"
              : "bg-sage-soft text-brand border border-brand/25"
          }`}
        >
          {outcome.kind === "red-alert" ? (
            <AlertTriangle className="h-6 w-6 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="h-6 w-6 shrink-0 mt-0.5" />
          )}
          <span>{outcome.message}</span>
        </div>
      )}
    </section>
  );
}
