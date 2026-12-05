"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Loader2,
  ScanEye,
  ShieldAlert,
  ShieldCheck,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import type { MedicineScanResult } from "@/app/api/oshudh-chokh/route";
import { speakBangla, stopBanglaSpeech } from "@/lib/bangla-voice";
import { useShongi } from "@/lib/store";

const DEMO_STRIPS = [
  {
    id: "amdocal",
    label: "Amdocal 5mg",
    badge: "Tests Duplicate Guard!",
    tone: "bg-danger-soft text-danger border-danger/25",
  },
  {
    id: "comet",
    label: "Comet 500mg",
    badge: "Diabetes",
    tone: "bg-sky-soft text-[#3A688D] border-sky-200",
  },
  {
    id: "sergel",
    label: "Sergel 20mg",
    badge: "Gastric",
    tone: "bg-sage-soft text-brand border-brand/20",
  },
  {
    id: "napa",
    label: "Napa Extra",
    badge: "Fever / Pain",
    tone: "bg-amber-soft text-[#9B6926] border-amber-200",
  },
];

export function OshudhChokhPanel() {
  const { state, addMedication, pushFamilyAlert, notify } = useShongi();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<MedicineScanResult | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function closeCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      stopBanglaSpeech();
    };
  }, []);

  async function openCamera() {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      notify("Camera is unavailable on this browser. Try Upload Photo or Sample Strips.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      notify("Camera permission denied. You can upload a strip photo or test a sample below.");
    }
  }

  async function runScan(payload: {
    imageBase64?: string;
    mimeType?: string;
    sampleId?: string;
  }) {
    setScanning(true);
    try {
      const res = await fetch("/api/oshudh-chokh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          activeMedications: state.medications.map((m) => ({
            label: m.label,
            genericName: m.genericName,
          })),
        }),
      });
      const data = (await res.json()) as MedicineScanResult;
      setResult(data);

      // Speak aloud in plain Bangla — prioritizing Duplicate-Brand Guard warning!
      if (data.duplicateWarning?.isDuplicate && data.duplicateWarning.warningBn) {
        speakBangla(`${data.duplicateWarning.warningBn} ${data.spokenSummaryBn}`);
        pushFamilyAlert({
          severity: "amber",
          kind: "duplicate-med",
          title: `Duplicate Brand Detected: ${data.brandName}`,
          details:
            data.duplicateWarning.warningEn ||
            `Matches active medication ${data.duplicateWarning.matchedActiveBrand} (${data.duplicateWarning.sharedGeneric}).`,
        });
      } else {
        speakBangla(data.spokenSummaryBn);
      }
    } catch {
      notify("Could not read medicine right now. Please try again.");
    } finally {
      setScanning(false);
    }
  }

  function captureFromCamera() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setPreviewUrl(dataUrl);
    closeCamera();
    void runScan({ imageBase64: dataUrl, mimeType: "image/jpeg" });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
        void runScan({ imageBase64: reader.result, mimeType: file.type });
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <section
      aria-labelledby="oshudh-chokh-heading"
      className="shongi-card rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-12 w-12 rounded-2xl bg-sky-soft text-[#3B6488] flex items-center justify-center shrink-0">
            <ScanEye className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2
              id="oshudh-chokh-heading"
              className="font-serif text-[clamp(1.25rem,5vw,1.6rem)] font-semibold text-ink leading-tight break-words"
            >
              ওষুধ-চোখ · Oshudh-Chokh
            </h2>
            <p className="text-sm text-ink-secondary">
              Camera Medicine Reader + Duplicate-Brand Guard
            </p>
          </div>
        </div>
      </div>

      {/* Camera / Upload Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => void openCamera()}
          disabled={scanning}
          className="min-h-16 rounded-2xl bg-brand text-white font-bold text-base px-4 py-3 flex items-center justify-center gap-3 text-center leading-snug hover:bg-brand-hover transition-colors cursor-pointer shadow-sm"
        >
          <Camera className="h-6 w-6 shrink-0" />
          <span>ক্যামেরা দিয়ে ওষুধ দেখুন (Scan Strip)</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={scanning}
          className="min-h-16 rounded-2xl bg-canvas border border-border-soft text-ink font-bold text-base px-4 py-3 flex items-center justify-center gap-3 text-center leading-snug hover:bg-peach-soft transition-colors cursor-pointer"
        >
          <Upload className="h-5 w-5 text-brand shrink-0" />
          <span>ছবি আপলোড করুন (Upload Photo)</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Live Camera Viewfinder */}
      {cameraOpen && (
        <div className="relative rounded-3xl overflow-hidden bg-black aspect-[4/3] max-h-80 w-full">
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 border-4 border-dashed border-white/60 m-6 rounded-2xl pointer-events-none" />
          <div className="absolute bottom-4 inset-x-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={captureFromCamera}
              className="min-h-13 px-5 sm:px-6 rounded-full bg-brand text-white font-bold text-sm sm:text-base shadow-lg cursor-pointer"
            >
              📸 ছবি তুলুন ও পড়ুন
            </button>
            <button
              type="button"
              onClick={closeCamera}
              aria-label="Close camera"
              className="min-h-13 min-w-13 rounded-full bg-surface text-ink flex items-center justify-center shadow-lg cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Quick BD Strip Test Chips (for instant demoing of Duplicate-Brand Guard) */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
          Quick Test — Scan a Bangladesh Medicine Strip
        </p>
        <div className="grid grid-cols-1 min-[340px]:grid-cols-2 sm:grid-cols-4 gap-2.5">
          {DEMO_STRIPS.map((strip) => (
            <button
              key={strip.id}
              type="button"
              disabled={scanning}
              onClick={() => {
                setPreviewUrl(null);
                void runScan({ sampleId: strip.id });
              }}
              className={`min-h-16 rounded-2xl border p-3 text-left transition-transform hover:scale-[1.01] cursor-pointer ${strip.tone}`}
            >
              <p className="text-sm font-bold leading-tight">{strip.label}</p>
              <p className="text-xs font-semibold opacity-90 mt-0.5">
                {strip.badge}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Loading Indicator */}
      {scanning && (
        <div className="rounded-2xl bg-peach-soft p-5 flex items-center justify-center gap-3 text-base font-bold text-ink">
          <Loader2 className="h-6 w-6 animate-spin text-brand" />
          <span>ওষুধের নাম ও উপাদান পরীক্ষা করা হচ্ছে...</span>
        </div>
      )}

      {/* Scan Result Card + Duplicate-Brand Guard */}
      {result && !scanning && (
        <div className="space-y-4 pt-2 border-t border-border-soft">
          {/* DUPLICATE & INTERACTION GUARD BANNER */}
          {result.duplicateWarning.isDuplicate ? (
            <div
              role="alert"
              className="rounded-3xl bg-danger text-white p-5 space-y-2 shadow-md"
            >
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="h-7 w-7 shrink-0" />
                <h3 className="text-lg sm:text-xl font-extrabold">
                  সাবধান! একই ওষুধ দুই নামে (Duplicate-Brand Guard)
                </h3>
              </div>
              <p className="text-sm sm:text-base leading-relaxed font-medium">
                {result.duplicateWarning.warningBn}
              </p>
              <p className="text-xs opacity-90 pt-1 border-t border-white/25">
                Active medicine: <strong>{result.duplicateWarning.matchedActiveBrand}</strong>{" "}
                · Shared Generic: <strong>{result.duplicateWarning.sharedGeneric}</strong>
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-sage-soft border border-brand/25 p-3.5 flex items-center gap-2.5 text-brand font-bold text-sm">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              <span>
                Duplicate Guard Clear: No duplicate generic found in your active
                list.
              </span>
            </div>
          )}

          {/* Readable Medicine Info Card */}
          <div className="rounded-3xl bg-canvas border border-border-soft p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {previewUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="Scanned strip preview"
                    className="h-16 w-16 rounded-2xl object-cover border border-border-soft shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-ink break-words">
                    {result.brandName}
                  </h3>
                  <p className="text-sm font-bold text-brand-ink break-words">
                    Generic: {result.genericName}
                    {result.strength ? ` · ${result.strength}` : ""}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  speakBangla(
                    result.duplicateWarning.isDuplicate &&
                      result.duplicateWarning.warningBn
                      ? `${result.duplicateWarning.warningBn} ${result.spokenSummaryBn}`
                      : result.spokenSummaryBn
                  )
                }
                className="min-h-12 px-4 rounded-full bg-brand text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-brand-hover cursor-pointer shrink-0"
              >
                <Volume2 className="h-4 w-4 shrink-0" />
                <span>বাংলায় শুনুন</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl bg-surface border border-border-soft p-3.5">
                <p className="text-xs font-bold text-ink-muted">কীসের ওষুধ (Purpose)</p>
                <p className="font-bold text-ink mt-1">{result.purposeBn}</p>
              </div>
              <div className="rounded-2xl bg-surface border border-border-soft p-3.5">
                <p className="text-xs font-bold text-ink-muted">মাত্রা (Dosage)</p>
                <p className="font-bold text-ink mt-1">{result.dosageBn}</p>
              </div>
              <div className="rounded-2xl bg-surface border border-border-soft p-3.5">
                <p className="text-xs font-bold text-ink-muted">খাবারের নিয়ম (Timing)</p>
                <p className="font-bold text-ink mt-1">{result.mealTimingBn}</p>
              </div>
            </div>

            {!result.duplicateWarning.isDuplicate && (
              <button
                type="button"
                onClick={() =>
                  addMedication({
                    label: result.brandName,
                    genericName: result.genericName,
                    dosage: result.dosageBn,
                    instructions: result.mealTimingBn,
                    reminderTime: "09:30",
                  })
                }
                className="w-full min-h-12 rounded-2xl bg-brand text-white font-bold text-sm hover:bg-brand-hover transition-colors cursor-pointer"
              >
                + আমার ওষুধের তালিকায় যোগ করুন (Add to My Medications)
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
