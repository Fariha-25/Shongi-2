"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  BellRing,
  Check,
  Clock,
  Mic,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import { playVoiceReminder, speakBangla, stopBanglaSpeech } from "@/lib/bangla-voice";
import { formatTime12h } from "@/lib/format";
import { useShongi } from "@/lib/store";

export function AponKonthoPanel() {
  const {
    state,
    toggleMedicationTaken,
    snoozeMedication,
    saveMedVoiceClip,
    notify,
  } = useShongi();

  const [selectedMedId, setSelectedMedId] = useState<string>(
    () =>
      state.medications.find((m) => !m.taken)?.id ??
      state.medications[0]?.id ??
      ""
  );
  const [alertLit, setAlertLit] = useState(true);
  const [playingVoice, setPlayingVoice] = useState(false);
  const [recording, setRecording] = useState(false);
  const [nowTick, setNowTick] = useState(0);

  const stopPlaybackRef = useRef<(() => void) | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const activeMed =
    state.medications.find((m) => m.id === selectedMedId) ??
    state.medications.find((m) => !m.taken) ??
    state.medications[0];

  // Update snooze timer display every 15s on client
  useEffect(() => {
    const init = setTimeout(() => setNowTick(Date.now()), 0);
    const id = setInterval(() => setNowTick(Date.now()), 15000);
    return () => {
      clearTimeout(init);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    return () => {
      stopPlaybackRef.current?.();
      stopBanglaSpeech();
    };
  }, []);

  function triggerAponKontho() {
    if (!activeMed) return;
    setAlertLit(true);
    stopPlaybackRef.current?.();
    const script =
      activeMed.childVoiceScriptBn ||
      `মা, নাশতার পরের ${activeMed.label} ওষুধটা খেয়ে নাও।`;
    stopPlaybackRef.current = playVoiceReminder(
      activeMed.recordedAudioUrl,
      script,
      {
        onStart: () => setPlayingVoice(true),
        onEnd: () => setPlayingVoice(false),
      }
    );
  }

  function handleStopVoice() {
    stopPlaybackRef.current?.();
    stopBanglaSpeech();
    setPlayingVoice(false);
  }

  function handleTaken() {
    if (!activeMed) return;
    handleStopVoice();
    if (!activeMed.taken) {
      toggleMedicationTaken(activeMed.id);
    }
    setAlertLit(false);
    speakBangla("বাহ, খুব ভালো করেছেন! ওষুধ খাওয়া রেকর্ড করা হয়েছে।");
  }

  function handleSnooze() {
    if (!activeMed) return;
    handleStopVoice();
    snoozeMedication(activeMed.id, 10);
    setAlertLit(false);
    speakBangla("ঠিক আছে, ১০ মিনিট পর আবার মনে করিয়ে দেব।");
  }

  async function startRecordingChildVoice() {
    if (!activeMed) return;
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      notify("Voice recording is not supported on this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            saveMedVoiceClip(activeMed.id, reader.result);
          }
        };
        reader.readAsDataURL(blob);
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      notify("Recording child's voice clip... Tap Stop when done.");
    } catch {
      notify("Microphone permission is needed to record a family voice clip.");
    }
  }

  function stopRecordingChildVoice() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  if (!activeMed) return null;

  const snoozeMinsLeft =
    activeMed.snoozedUntil && nowTick
      ? Math.max(
          0,
          Math.ceil((Date.parse(activeMed.snoozedUntil) - nowTick) / 60000)
        )
      : 0;

  return (
    <section
      aria-labelledby="apon-kontho-heading"
      className={`rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-7 transition-all border-2 ${
        alertLit && !activeMed.taken
          ? "bg-peach border-accent shadow-lg ring-4 ring-accent/20"
          : "shongi-card border-border-soft"
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${
              alertLit && !activeMed.taken
                ? "bg-brand text-white animate-pulse"
                : "bg-sage-soft text-brand"
            }`}
          >
            <BellRing className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2
              id="apon-kontho-heading"
              className="font-serif text-[clamp(1.3rem,5.5vw,1.9rem)] font-semibold text-ink leading-tight break-words"
            >
              আপন কণ্ঠ · Apon Kontho
            </h2>
            <p className="text-sm text-ink-secondary">
              Proactive Bangla Voice Medicine Reminder
            </p>
          </div>
        </div>

        {/* Play / Trigger Reminder Button */}
        {playingVoice ? (
          <button
            type="button"
            onClick={handleStopVoice}
            className="w-full sm:w-auto min-h-12 px-5 rounded-full bg-danger text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm shrink-0"
          >
            <Square className="h-4 w-4 fill-current shrink-0" />
            <span>থামান (Stop)</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={triggerAponKontho}
            className="w-full sm:w-auto min-h-12 px-5 rounded-full bg-brand text-white font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-brand-hover transition-colors cursor-pointer shadow-sm shrink-0"
          >
            <Volume2 className="h-5 w-5 shrink-0" />
            <span>
              {activeMed.recordedAudioUrl
                ? "সন্তানের কণ্ঠে শুনুন"
                : "বাংলায় শুনুন (Play)"}
            </span>
          </button>
        )}
      </div>

      {/* Medication Selector Pills */}
      <div className="flex flex-wrap gap-2 mb-5">
        {state.medications.map((med) => {
          const isSelected = med.id === activeMed.id;
          return (
            <button
              key={med.id}
              type="button"
              onClick={() => {
                setSelectedMedId(med.id);
                setAlertLit(!med.taken);
              }}
              className={`min-h-12 px-3.5 rounded-full text-sm font-bold border transition-all cursor-pointer inline-flex items-center gap-2 max-w-full ${
                isSelected
                  ? "bg-brand text-white border-brand shadow-xs"
                  : med.taken
                    ? "bg-sage-soft text-mint-ink border-brand/25"
                    : "bg-surface border-border-soft text-ink hover:bg-canvas"
              }`}
            >
              {med.taken && <Check className="h-4 w-4 shrink-0" />}
              <span className="truncate">{med.label}</span>
              <span className="opacity-85 text-xs shrink-0">
                {formatTime12h(med.reminderTime, "bn")}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Visual Stage: Large Exact Medicine Strip Photo + Warm Voice Bubble */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 relative aspect-[3/4] max-w-[300px] sm:max-w-[360px] mx-auto lg:max-w-none lg:mx-0 lg:aspect-auto lg:h-full lg:min-h-[380px] w-full rounded-3xl overflow-hidden bg-surface border-2 border-white shadow-md">
          <Image
            src={activeMed.stripImage || "/images/med-strip-bp.jpg"}
            alt={`Medicine strip for ${activeMed.label}`}
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover object-center"
          />
          <div className="absolute top-3 left-3 max-w-[calc(100%-1.5rem)] truncate px-3.5 py-1.5 rounded-full bg-surface/95 text-xs font-bold text-ink shadow-xs">
            {formatTime12h(activeMed.reminderTime, "en")} · {activeMed.dosage}
          </div>
          {snoozeMinsLeft > 0 && !activeMed.taken && (
            <div className="absolute bottom-3 left-3 right-3 px-3.5 py-2 rounded-2xl bg-[#F4C44E] text-[#2A2208] text-xs font-bold text-center shadow-sm">
              ⏰ Snoozed — reminding again in {snoozeMinsLeft} min
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4 min-w-0">
          <div className="rounded-3xl bg-surface/95 border border-border-soft p-4 sm:p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-ink break-words">
                {activeMed.label}
              </h3>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-sage-soft text-mint-ink">
                {activeMed.genericName}
              </span>
            </div>
            <p className="text-base sm:text-lg font-medium text-ink leading-relaxed break-words">
              “
              {activeMed.childVoiceScriptBn ||
                `মা, নাশতার পরের ${activeMed.label} ওষুধটা খেয়ে নাও।`}
              ”
            </p>
            <p className="text-xs sm:text-sm text-ink-secondary">
              {activeMed.dosage} · {activeMed.instructions}
              {activeMed.recordedAudioUrl
                ? " · 🎙️ Pre-recorded child's voice attached"
                : " · 🔊 Bangla AI voice ready"}
            </p>
          </div>

          {/* GIANT ZERO-TEXT-CONFUSION BUTTONS: Green "Kheyechi" & Yellow "Pore Khabo" */}
          <div className="shongi-quick-grid grid grid-cols-1 min-[350px]:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleTaken}
              className={`min-h-22 sm:min-h-24 rounded-3xl px-4 py-4 flex flex-col items-center justify-center gap-1.5 font-extrabold shadow-md transition-transform active:scale-95 cursor-pointer ${
                activeMed.taken
                  ? "bg-[#245940] text-white ring-4 ring-brand/30"
                  : "bg-[#2D6A4F] hover:bg-[#23543E] text-white"
              }`}
            >
              <span className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                <Check className="h-7 w-7" strokeWidth={3} />
              </span>
              <span className="text-xl sm:text-2xl leading-none">খেয়েছি</span>
              <span className="text-xs font-semibold opacity-90">
                Kheyechi · Taken
              </span>
            </button>

            <button
              type="button"
              onClick={handleSnooze}
              className="min-h-22 sm:min-h-24 rounded-3xl px-4 py-4 bg-[#F2C14E] hover:bg-[#E7B33A] text-[#2B2209] flex flex-col items-center justify-center gap-1.5 font-extrabold shadow-md transition-transform active:scale-95 cursor-pointer"
            >
              <span className="h-10 w-10 rounded-full bg-black/10 flex items-center justify-center">
                <Clock className="h-7 w-7" strokeWidth={2.6} />
              </span>
              <span className="text-xl sm:text-2xl leading-none">
                পরে খাবো
              </span>
              <span className="text-xs font-bold opacity-85">
                Snooze 10 mins
              </span>
            </button>
          </div>

          {/* Family Child-Voice Recorder Bar */}
          <div className="rounded-2xl bg-surface/80 border border-border-soft px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="text-xs sm:text-sm text-ink-secondary min-w-0">
              <strong className="text-ink">Child&apos;s Voice Clip:</strong>{" "}
              {activeMed.recordedAudioUrl
                ? "Custom voice saved for this pill"
                : "Record son/daughter saying the Bangla reminder"}
            </div>
            <div className="flex items-center gap-2">
              {recording ? (
                <button
                  type="button"
                  onClick={stopRecordingChildVoice}
                  className="min-h-12 px-4 rounded-full bg-danger text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 animate-pulse cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Stop Recording</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void startRecordingChildVoice()}
                  className="min-h-12 px-4 rounded-full bg-canvas border border-border-soft text-ink text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-sage-soft hover:text-mint-ink cursor-pointer"
                >
                  <Mic className="h-4 w-4 text-brand-ink" />
                  <span>
                    {activeMed.recordedAudioUrl ? "Re-record" : "Record Voice"}
                  </span>
                </button>
              )}
              {activeMed.recordedAudioUrl && !recording && (
                <button
                  type="button"
                  onClick={() => saveMedVoiceClip(activeMed.id, undefined)}
                  aria-label="Delete custom voice clip"
                  className="min-h-12 min-w-12 rounded-full bg-danger-soft text-danger flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
