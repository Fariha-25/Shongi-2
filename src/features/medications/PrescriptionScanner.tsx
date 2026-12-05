"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  FileText,
  Loader2,
  Pill,
  RotateCcw,
  ScanLine,
  Square,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { speakWarmFemaleVoice, stopBanglaSpeech } from "@/lib/bangla-voice";
import { formatTime12h } from "@/lib/format";
import { useShongi } from "@/lib/store";

interface ExtractedPrescriptionMed {
  label: string;
  genericName: string;
  dosage: string;
  instructions: string;
  reminderTime: string;
  purposeBn: string;
}

interface ExtractedPrescription {
  doctorName: string;
  clinic: string;
  dateLabel: string;
  spokenSummaryBn: string;
  medicines: ExtractedPrescriptionMed[];
}

const MOCK_PRESCRIPTIONS: ExtractedPrescription[] = [
  {
    doctorName: "Dr. Farhana Kabir (FCPS Medicine)",
    clinic: "City Health Clinic, Dhaka",
    dateLabel: "Today's Prescription",
    spokenSummaryBn:
      "Prescription shofolbhabe pora hoyeche. Doctor Farhana Kabir duti oshudh diyechen. Prothomti Sergel 20 milligram, gastric-er jonno, shokal share shattay khabarer adha ghonta age ekti capsule khaben. Ditiyoti Comet 500 milligram, diabetes control-er jonno, raat noytay khabarer por ekti tablet khaben. Duti oshudh-i apnar talikay jog kora hoyeche.",
    medicines: [
      {
        label: "Sergel 20mg",
        genericName: "Esomeprazole",
        dosage: "1 capsule",
        instructions: "30 mins before breakfast",
        reminderTime: "07:30",
        purposeBn: "গ্যাস্ট্রিক ও অ্যাসিডিটি কমানোর ওষুধ",
      },
      {
        label: "Comet 500mg",
        genericName: "Metformin Hydrochloride",
        dosage: "1 tablet",
        instructions: "After dinner",
        reminderTime: "21:00",
        purposeBn: "ডায়াবেটিস নিয়ন্ত্রণের ওষুধ",
      },
    ],
  },
  {
    doctorName: "Prof. Dr. Mahmudul Hasan",
    clinic: "Green Life Senior Care, Dhaka",
    dateLabel: "Follow-up Prescription",
    spokenSummaryBn:
      "Prescription pora shomponno hoyeche. Doctor Mahmudul Hasan duti oshudh diyechen. Prothomti Neuro-B, shorirer shoktir jonno, dupur dertay bhora pete ekti tablet khaben. Ditiyoti Monas 10 milligram, shashkoshto o allergy komanor jonno, raat doshtay ghumanor age ekti tablet khaben. Oshudh-gulo apnar talikay jog kore dewa hoyeche.",
    medicines: [
      {
        label: "Neuro-B",
        genericName: "Vitamin B1 + B6 + B12",
        dosage: "1 tablet",
        instructions: "After lunch",
        reminderTime: "13:30",
        purposeBn: "স্নায়ু ও শরীরের শক্তির ভিটামিন",
      },
      {
        label: "Monas 10mg",
        genericName: "Montelukast",
        dosage: "1 tablet",
        instructions: "Before bedtime",
        reminderTime: "22:00",
        purposeBn: "শ্বাসকষ্ট ও অ্যালার্জি নিয়ন্ত্রণের ওষুধ",
      },
    ],
  },
];

export function PrescriptionScanner({ compact = false }: { compact?: boolean }) {
  const { state, addMedication, notify } = useShongi();

  const [cameraMode, setCameraMode] = useState<"closed" | "live" | "simulated">(
    "closed"
  );
  const [extracting, setExtracting] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<ExtractedPrescription | null>(null);
  const [addedCount, setAddedCount] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [scanIndex, setScanIndex] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function stopCameraStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraMode("closed");
  }

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      stopBanglaSpeech();
    };
  }, []);

  async function handleOpenCamera() {
    setExtracted(null);
    setCapturedImage(null);
    stopBanglaSpeech();
    setSpeaking(false);

    if (
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.getUserMedia
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        streamRef.current = stream;
        setCameraMode("live");
        requestAnimationFrame(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            void videoRef.current.play();
          }
        });
        return;
      } catch {
        // Gracefully open simulated camera viewfinder if camera permission denied or unavailable
      }
    }

    setCameraMode("simulated");
    notify(
      "Camera preview opened in demo mode. Press Capture to extract prescription!"
    );
  }

  function speakPrescription(text: string) {
    setSpeaking(true);
    speakWarmFemaleVoice(text, {
      lang: "bn",
      rate: 0.94,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  }

  function runMockExtraction(snapshotDataUrl: string | null) {
    setCapturedImage(snapshotDataUrl);
    stopCameraStream();
    setExtracting(true);

    // Pick next mock prescription cleanly
    const chosen = MOCK_PRESCRIPTIONS[scanIndex % MOCK_PRESCRIPTIONS.length];
    setScanIndex((i) => i + 1);

    setTimeout(() => {
      setExtracting(false);
      setExtracted(chosen);

      // Add extracted medicines directly into dummy data (skip duplicates by label)
      const existingLabels = new Set(
        state.medications.map((m) => m.label.toLowerCase())
      );
      let newlyAdded = 0;
      for (const med of chosen.medicines) {
        if (!existingLabels.has(med.label.toLowerCase())) {
          addMedication({
            label: med.label,
            genericName: med.genericName,
            dosage: med.dosage,
            instructions: med.instructions,
            reminderTime: med.reminderTime,
          });
          newlyAdded++;
        }
      }
      setAddedCount(newlyAdded);

      // Automatically read out loud in warm female Bangla voice
      speakPrescription(chosen.spokenSummaryBn);
    }, 1100);
  }

  function handleCaptureClick() {
    if (cameraMode === "live" && videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      canvas
        .getContext("2d")
        ?.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      runMockExtraction(dataUrl);
      return;
    }

    // Simulated camera capture
    runMockExtraction(null);
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      runMockExtraction(typeof reader.result === "string" ? reader.result : null);
    };
    reader.readAsDataURL(file);
  }

  function resetScanner() {
    stopBanglaSpeech();
    setSpeaking(false);
    setExtracted(null);
    setCapturedImage(null);
    setAddedCount(0);
  }

  return (
    <section
      aria-labelledby="prescription-scanner-heading"
      className={`${
        compact ? "shongi-peach-card" : "shongi-card"
      } rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 space-y-5`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="h-12 w-12 rounded-2xl bg-surface text-brand flex items-center justify-center shadow-xs shrink-0">
            <ScanLine className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2
              id="prescription-scanner-heading"
              className="font-serif text-[clamp(1.2rem,5vw,1.6rem)] font-semibold text-ink leading-snug break-words"
            >
              প্রেসক্রিপশন স্ক্যানার · Prescription Scanner
            </h2>
            <p className="text-sm text-ink-secondary mt-0.5">
              Open camera, press Capture — extracts medicines, reads aloud in
              Bangla, and adds to your schedule.
            </p>
          </div>
        </div>
      </div>

      {/* Idle State: Open Camera + Upload */}
      {cameraMode === "closed" && !extracting && !extracted && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => void handleOpenCamera()}
            className="w-full min-h-16 rounded-2xl bg-brand hover:bg-brand-hover text-white font-bold text-base sm:text-lg px-4 sm:px-6 py-3.5 flex items-center justify-center gap-3 text-center leading-snug shadow-md transition-colors cursor-pointer"
          >
            <Camera className="h-6 w-6 shrink-0" />
            <span>ক্যামেরা খুলুন · Open Camera to Scan</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-13 rounded-2xl bg-surface border border-border-soft text-ink font-semibold text-sm sm:text-base px-4 flex items-center justify-center gap-2 hover:bg-canvas transition-colors cursor-pointer"
          >
            <Upload className="h-4 w-4 text-brand shrink-0" />
            <span>Or upload a prescription photo</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      )}

      {/* Active Camera Viewfinder (Live OR Simulated Fallback) */}
      {cameraMode !== "closed" && (
        <div className="relative rounded-3xl overflow-hidden bg-[#1D2420] aspect-[3/4] sm:aspect-[4/3] max-h-[420px] w-full flex items-center justify-center">
          {cameraMode === "live" ? (
            <video
              ref={videoRef}
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          ) : (
            /* Clean simulated prescription paper inside camera viewfinder when webcam is absent */
            <div className="w-[82%] max-w-sm rounded-2xl bg-[#FFFDF8] p-4 sm:p-5 text-ink shadow-xl space-y-2.5 border border-[#E6DACB]">
              <div className="flex items-center justify-between border-b border-border-soft pb-2">
                <div>
                  <p className="font-serif font-bold text-sm text-brand-ink">
                    Rx · City Health Clinic
                  </p>
                  <p className="text-xs text-ink-muted">
                    Dr. Farhana Kabir · Medicine
                  </p>
                </div>
                <FileText className="h-5 w-5 text-brand shrink-0" />
              </div>
              <div className="space-y-1.5 text-xs font-medium">
                <p>1. Cap. Sergel 20mg — 1+0+0 (Before breakfast)</p>
                <p>2. Tab. Comet 500mg — 0+0+1 (After dinner)</p>
              </div>
              <p className="text-xs text-ink-muted pt-1">
                Simulated camera preview — tap Capture below
              </p>
            </div>
          )}

          {/* Scanning Guide Corners */}
          <div className="pointer-events-none absolute inset-4 sm:inset-5 border-2 border-dashed border-white/75 rounded-2xl" />

          {/* Top Badge & Close */}
          <div className="absolute top-3 inset-x-3 sm:inset-x-4 flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-black/55 text-white text-xs font-semibold backdrop-blur-sm truncate">
              {cameraMode === "live"
                ? "Live Camera · Align Prescription"
                : "Demo Camera Viewfinder"}
            </span>
            <button
              type="button"
              onClick={stopCameraStream}
              aria-label="Close camera"
              className="min-h-12 min-w-12 rounded-full bg-surface text-ink flex items-center justify-center shadow-md cursor-pointer shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Big Accessible Capture Shutter Button */}
          <div className="absolute bottom-4 inset-x-3 sm:inset-x-4 flex justify-center">
            <button
              type="button"
              onClick={handleCaptureClick}
              className="min-h-14 px-5 sm:px-8 max-w-full rounded-full bg-brand hover:bg-brand-hover text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl ring-4 ring-white/90 transition-transform active:scale-95 cursor-pointer"
            >
              <Camera className="h-5 w-5 shrink-0" />
              <span>📸 Capture & Read Aloud</span>
            </button>
          </div>
        </div>
      )}

      {/* Extracting Spinner */}
      {extracting && (
        <div className="rounded-3xl bg-surface border border-border-soft p-8 flex flex-col items-center justify-center gap-3 text-center">
          <Loader2 className="h-10 w-10 animate-spin text-brand" />
          <p className="font-serif text-xl font-semibold text-ink">
            প্রেসক্রিপশন পড়া হচ্ছে...
          </p>
          <p className="text-sm text-ink-secondary">
            Extracting medicines, dosages, and reminder times...
          </p>
        </div>
      )}

      {/* Extracted Prescription Result — Auto-Spoken & Auto-Added to Dummy Data */}
      {extracted && !extracting && (
        <div className="space-y-4">
          {/* Success Confirmation Banner */}
          <div
            role="status"
            className="rounded-2xl bg-sage-soft border border-brand/30 p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-brand font-bold text-sm sm:text-base">
              <CheckCircle2 className="h-6 w-6 shrink-0" />
              <span>
                {addedCount > 0
                  ? `Extracted & added ${addedCount} medicine${addedCount > 1 ? "s" : ""} to your schedule!`
                  : "Prescription extracted! (Medicines are already in your schedule.)"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {speaking ? (
                <button
                  type="button"
                  onClick={() => {
                    stopBanglaSpeech();
                    setSpeaking(false);
                  }}
                  className="min-h-12 px-4 rounded-full bg-danger text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>থামান (Stop)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => speakPrescription(extracted.spokenSummaryBn)}
                  className="min-h-12 px-4 rounded-full bg-brand text-white text-sm font-bold inline-flex items-center gap-1.5 hover:bg-brand-hover cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>আবার শুনুন (Read Aloud)</span>
                </button>
              )}
            </div>
          </div>

          {/* Prescription Summary Card */}
          <div className="rounded-3xl bg-surface border border-border-soft p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-soft pb-3">
              <div className="flex items-center gap-3 min-w-0">
                {capturedImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={capturedImage}
                    alt="Captured prescription"
                    className="h-14 w-14 rounded-xl object-cover border border-border-soft shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-bold text-base text-ink break-words">
                    {extracted.doctorName}
                  </p>
                  <p className="text-xs sm:text-sm text-ink-secondary">
                    {extracted.clinic} · {extracted.dateLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetScanner}
                className="min-h-12 px-4 rounded-full bg-canvas border border-border-soft text-sm font-semibold text-ink inline-flex items-center gap-1.5 hover:bg-peach-soft cursor-pointer shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Scan Again</span>
              </button>
            </div>

            {/* Extracted Medicine Cards */}
            <div className="space-y-2.5">
              {extracted.medicines.map((med) => (
                <div
                  key={med.label}
                  className="rounded-2xl bg-canvas border border-border-soft p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="h-10 w-10 rounded-xl bg-sky-soft text-[#3B6488] flex items-center justify-center shrink-0">
                      <Pill className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-bold text-base text-ink">
                        {med.label}{" "}
                        <span className="text-xs font-semibold text-brand">
                          ({med.genericName})
                        </span>
                      </p>
                      <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
                        {med.dosage} · {med.instructions}
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {med.purposeBn}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-peach text-ink text-xs font-bold shrink-0">
                    ⏰ {formatTime12h(med.reminderTime, "en")}
                  </span>
                </div>
              ))}
            </div>

            {/* Quick Links to View Added Dummy Data */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/parent#medications"
                className="min-h-12 px-5 rounded-full bg-brand text-white text-sm font-semibold inline-flex items-center justify-center hover:bg-brand-hover transition-colors"
              >
                View in My Medications
              </Link>
              <Link
                href="/parent"
                className="min-h-12 px-5 rounded-full bg-peach text-ink text-sm font-semibold inline-flex items-center justify-center hover:brightness-95 transition-all"
              >
                Open Parent Mode (Apon Kontho)
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
