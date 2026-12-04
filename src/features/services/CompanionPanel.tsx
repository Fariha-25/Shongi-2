"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Languages,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from "lucide-react";
import { BrandLogo } from "@/components/illustrations/BrandArtwork";
import { speakWarmFemaleVoice, stopBanglaSpeech } from "@/lib/bangla-voice";
import { useShongi } from "@/lib/store";

type VoiceLang = "bn-BD" | "en-US";

interface SpeechRecognitionResultEvent {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

// Exact 3 ultra-short Bangla chips matching sabbirx06.github.io/Shongi-app/#talk!
const CHIPS_BN = ["ভালো আছি", "একা লাগছে", "ওষুধ কখন?"];
const CHIPS_EN = ["I am fine", "Feeling lonely", "Next medicine?"];

export function CompanionPanel() {
  const {
    state,
    sendCompanionMessage,
    companionLoading,
    clearCompanionChat,
    notify,
  } = useShongi();

  const [voiceLang, setVoiceLang] = useState<VoiceLang>("bn-BD");
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [speaking, setSpeaking] = useState(false);

  const logRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalTranscriptRef = useRef("");
  const latestTranscriptRef = useRef("");

  useEffect(() => {
    logRef.current?.scrollTo({
      top: logRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [state.companionMessages.length, companionLoading]);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      recognitionRef.current?.stop();
      stopBanglaSpeech();
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    stopBanglaSpeech();
    setSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text: string, preferredLang?: VoiceLang) => {
      const targetLang: "bn" | "en" =
        (preferredLang ?? voiceLang) === "bn-BD" ? "bn" : "en";
      setSpeaking(true);
      speakWarmFemaleVoice(text, {
        lang: targetLang,
        rate: 0.9,
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    },
    [voiceLang]
  );

  const handleSubmitMessage = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean || companionLoading) return;
      stopSpeaking();
      const result = await sendCompanionMessage(clean, voiceLang);
      if (result?.reply) {
        speakText(result.reply, voiceLang);
      }
    },
    [companionLoading, sendCompanionMessage, speakText, stopSpeaking, voiceLang]
  );

  function startListening() {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      notify("শোনা যাচ্ছে না, নিচে লিখুন · Voice unavailable");
      return;
    }

    stopSpeaking();
    finalTranscriptRef.current = "";
    latestTranscriptRef.current = "";
    setLiveTranscript("");

    const recognition = new SpeechRec();
    recognition.lang = voiceLang;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = 0; i < event.results.length; i++) {
        const chunk = event.results[i][0]?.transcript ?? "";
        if (event.results[i].isFinal) finalChunk += chunk + " ";
        else interim += chunk;
      }
      const combined = (finalChunk + interim).trim();
      if (finalChunk.trim()) {
        finalTranscriptRef.current = finalChunk.trim();
      }
      if (combined) latestTranscriptRef.current = combined;
      setLiveTranscript(combined);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => {
      setListening(false);
      const spoken = (
        finalTranscriptRef.current || latestTranscriptRef.current
      ).trim();
      finalTranscriptRef.current = "";
      latestTranscriptRef.current = "";
      setLiveTranscript("");
      if (spoken) void handleSubmitMessage(spoken);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }

  function handleFormSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input;
    setInput("");
    void handleSubmitMessage(text);
  }

  const isBnVoice = voiceLang === "bn-BD";
  const chips = isBnVoice ? CHIPS_BN : CHIPS_EN;

  return (
    <section className="max-w-2xl mx-auto shongi-card rounded-[2.25rem] p-5 sm:p-7 flex flex-col gap-5">
      {/* Compact Header — Avatar + Title + Language & Reset */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BrandLogo className="h-12 w-12 shrink-0" />
          <div>
            <h2 className="text-2xl font-extrabold text-ink leading-tight">
              {isBnVoice ? "কথা" : "Talk"}
            </h2>
            <p className="text-sm font-semibold text-ink-secondary">
              Talk with Shongi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setVoiceLang((v) => (v === "bn-BD" ? "en-US" : "bn-BD"))
            }
            className="min-h-11 px-3.5 rounded-full bg-canvas border border-border-soft text-sm font-bold text-ink inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Languages className="h-4 w-4 text-brand" />
            <span>{isBnVoice ? "বাংলা" : "English"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              clearCompanionChat();
            }}
            aria-label="Reset chat"
            className="min-h-11 min-w-11 rounded-full bg-canvas border border-border-soft text-ink flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Clean Chat Bubbles — Zero Clutter */}
      <div
        ref={logRef}
        role="log"
        aria-label="Conversation"
        className="space-y-3 max-h-72 overflow-y-auto pr-1"
      >
        {state.companionMessages.map((msg) => (
          <div
            key={msg.id}
            className={`max-w-[88%] rounded-[1.5rem] px-4 py-3 text-base sm:text-lg leading-relaxed ${
              msg.role === "user"
                ? "ml-auto elder-gradient text-white font-semibold"
                : "bg-canvas border border-border-soft text-ink"
            }`}
          >
            <p>{msg.content}</p>
            {msg.role === "assistant" && (
              <button
                type="button"
                onClick={() => speakText(msg.content)}
                aria-label="Listen"
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-brand cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>শুনুন</span>
              </button>
            )}
          </div>
        ))}

        {companionLoading && (
          <div className="inline-flex items-center gap-2 rounded-2xl bg-canvas border border-border-soft px-4 py-3 text-base text-ink-secondary">
            <Loader2 className="h-5 w-5 animate-spin text-brand" />
            <span>...</span>
          </div>
        )}
      </div>

      {/* 3 Minimal Chips */}
      <div className="flex flex-wrap justify-center gap-2">
        {chips.map((text) => (
          <button
            key={text}
            type="button"
            disabled={companionLoading}
            onClick={() => void handleSubmitMessage(text)}
            className="min-h-11 px-4 rounded-full bg-sky-soft text-brand text-sm font-bold hover:brightness-95 cursor-pointer"
          >
            {text}
          </button>
        ))}
      </div>

      {/* Giant Central Sky-to-Mint Mic Button — Exact Match to Shongi-app #talk + Dribbble */}
      <div className="flex flex-col items-center gap-2.5 py-1">
        <div className="relative flex items-center justify-center">
          {listening && (
            <span className="absolute h-28 w-28 rounded-full bg-brand/25 animate-ping" />
          )}
          <button
            type="button"
            onClick={
              listening
                ? () => recognitionRef.current?.stop()
                : startListening
            }
            disabled={companionLoading}
            aria-label="Tap to talk"
            className={`relative z-10 h-22 w-22 rounded-full flex items-center justify-center text-white shadow-[0_12px_28px_rgba(74,154,239,0.4)] transition-transform active:scale-95 cursor-pointer ${
              listening ? "bg-[#D93B3B] scale-105" : "elder-gradient"
            }`}
          >
            {listening ? (
              <MicOff className="h-9 w-9" />
            ) : (
              <Mic className="h-9 w-9" />
            )}
          </button>
        </div>

        <p className="text-base font-bold text-brand" role="status">
          {listening
            ? "শুনছি..."
            : speaking
              ? "বলছি..."
              : "চেপে বলুন · Tap to talk"}
        </p>

        {liveTranscript && (
          <p className="rounded-full bg-sky-soft px-4 py-1.5 text-sm font-semibold text-ink">
            “{liveTranscript}”
          </p>
        )}

        {speaking && (
          <button
            type="button"
            onClick={stopSpeaking}
            className="min-h-10 px-4 rounded-full bg-[#D93B3B] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Stop</span>
          </button>
        )}
      </div>

      {/* 1 Simple Input Row */}
      <form onSubmit={handleFormSend} className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={companionLoading}
          placeholder="অথবা এখানে লিখুন"
          className="flex-1 min-h-13 rounded-full bg-canvas border border-border-soft px-5 text-base text-ink"
        />
        <button
          type="submit"
          disabled={companionLoading || !input.trim()}
          aria-label="Send"
          className="min-h-13 px-5 rounded-full elder-gradient text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Send className="h-5 w-5" />
          <span>পাঠান</span>
        </button>
      </form>
    </section>
  );
}
