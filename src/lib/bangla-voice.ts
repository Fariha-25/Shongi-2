"use client";

import { bengaliToBanglish, hasBengaliScript } from "./banglish";

let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let speechGeneration = 0;

export function stopBanglaSpeech() {
  speechGeneration++;
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

const FEMALE_VOICE_HINTS = [
  "nabanita",
  "tanishaa",
  "aria",
  "jenny",
  "zira",
  "samantha",
  "victoria",
  "karen",
  "moira",
  "tessa",
  "emma",
  "neerja",
  "heera",
  "google us english",
  "google uk english female",
  "female",
];

function pickFemaleVoice(langPrefix: "bn" | "en"): SpeechSynthesisVoice | undefined {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return undefined;
  }
  const voices = window.speechSynthesis.getVoices();
  const matching = voices.filter((v) =>
    v.lang.toLowerCase().startsWith(langPrefix)
  );
  if (!matching.length) return undefined;

  return (
    matching.find((v) =>
      FEMALE_VOICE_HINTS.some((h) => v.name.toLowerCase().includes(h))
    ) || matching[0]
  );
}

function speakWithBrowserFallback(
  raw: string,
  lang: "bn" | "en",
  options?: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options?.onError?.();
    return;
  }
  window.speechSynthesis.cancel();

  const bnVoice = lang === "bn" ? pickFemaleVoice("bn") : undefined;
  const enVoice = pickFemaleVoice("en");

  // If device has a real Bangla voice, speak Bengali script; otherwise fall back to Romanized audio
  const speakable =
    bnVoice || !hasBengaliScript(raw) ? raw : bengaliToBanglish(raw);
  const chosenVoice = bnVoice ?? enVoice;

  const utterance = new SpeechSynthesisUtterance(speakable);
  utterance.lang = chosenVoice?.lang || (bnVoice ? "bn-BD" : "en-US");
  if (chosenVoice) utterance.voice = chosenVoice;
  utterance.rate = options?.rate ?? 0.9;
  utterance.pitch = 1.08;
  utterance.onstart = () => options?.onStart?.();
  utterance.onend = () => options?.onEnd?.();
  utterance.onerror = () => options?.onError?.();
  window.speechSynthesis.resume();
  window.speechSynthesis.speak(utterance);
}

/**
 * Speaks Bangla or English aloud in a warm female voice.
 * Uses server-side /api/tts first for authentic female Bangla pronunciation,
 * automatically falling back to female browser speech synthesis if blocked or offline.
 */
export function speakWarmFemaleVoice(
  text: string,
  options?: {
    lang?: "bn" | "en";
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
) {
  const raw = text.trim();
  if (!raw) return;

  stopBanglaSpeech();
  const myGen = speechGeneration;
  const isBangla = hasBengaliScript(raw) || options?.lang === "bn";
  const lang: "bn" | "en" = isBangla ? "bn" : "en";

  void (async () => {
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: raw, lang }),
      });

      if (myGen !== speechGeneration) return;
      if (!res.ok) throw new Error("TTS failed");

      const blob = await res.blob();
      if (myGen !== speechGeneration) return;

      const url = URL.createObjectURL(blob);
      activeObjectUrl = url;
      const audio = new Audio(url);
      audio.playbackRate = options?.rate ?? 0.94;
      activeAudio = audio;

      audio.onplay = () => {
        if (myGen === speechGeneration) options?.onStart?.();
      };
      audio.onended = () => {
        if (myGen === speechGeneration) {
          stopBanglaSpeech();
          options?.onEnd?.();
        }
      };
      audio.onerror = () => {
        if (myGen === speechGeneration) {
          stopBanglaSpeech();
          speakWithBrowserFallback(raw, lang, options);
        }
      };

      await audio.play();
    } catch {
      if (myGen !== speechGeneration) return;
      speakWithBrowserFallback(raw, lang, options);
    }
  })();
}

export function speakBangla(
  text: string,
  options?: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
) {
  speakWarmFemaleVoice(text, { ...options, lang: "bn" });
}

export function playVoiceReminder(
  audioDataUrl: string | undefined,
  fallbackBanglaText: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
  }
): () => void {
  stopBanglaSpeech();

  if (audioDataUrl && typeof Audio !== "undefined") {
    const audio = new Audio(audioDataUrl);
    activeAudio = audio;
    audio.onplay = () => callbacks?.onStart?.();
    audio.onended = () => {
      activeAudio = null;
      callbacks?.onEnd?.();
    };
    audio.onerror = () => {
      speakBangla(fallbackBanglaText, callbacks);
    };
    audio.play().catch(() => {
      speakBangla(fallbackBanglaText, callbacks);
    });
    return () => {
      audio.pause();
      audio.currentTime = 0;
      activeAudio = null;
    };
  }

  speakBangla(fallbackBanglaText, callbacks);
  return () => stopBanglaSpeech();
}
