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
    <section className="flex-1 min-h-0 w-full max-w-4xl mx-auto shongi-card rounded-[1.5rem] sm:rounded-[2rem] flex flex-col overflow-hidden">
      {/* Fixed Top Header — Avatar + Title + Language & Reset */}
      <div className="shrink-0 flex items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-6 lg:px-7 py-2 sm:py-3.5 border-b border-border-soft/80 bg-surface">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <BrandLogo className="h-9 w-9 sm:h-11 sm:w-11 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-2xl font-extrabold text-ink leading-tight truncate">
              {isBnVoice ? "কথা" : "Talk"}
            </h2>
            <p className="hidden min-[360px]:block text-xs sm:text-sm font-semibold text-ink-secondary truncate">
              {isBnVoice ? "সঙ্গীর সাথে কথা বলুন" : "Talk with Shongi"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              setVoiceLang((v) => (v === "bn-BD" ? "en-US" : "bn-BD"))
            }
            aria-label={
              isBnVoice
                ? "Switch voice language to English"
                : "কথার ভাষা বাংলায় পরিবর্তন করুন"
            }
            className="min-h-[48px] px-2.5 min-[360px]:px-3.5 rounded-full bg-canvas border border-border-soft text-xs min-[360px]:text-sm font-bold text-ink inline-flex items-center gap-1.5 hover:bg-sky-soft transition-colors cursor-pointer"
          >
            <Languages className="h-4 w-4 text-brand-ink shrink-0" />
            {isBnVoice ? (
              <span>বাংলা</span>
            ) : (
              <>
                <span className="min-[380px]:hidden">EN</span>
                <span className="hidden min-[380px]:inline">English</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              clearCompanionChat();
            }}
            aria-label="Reset chat"
            className="min-h-[48px] min-w-[48px] rounded-full bg-canvas border border-border-soft text-ink flex items-center justify-center hover:bg-sky-soft transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Flexible Middle Message Thread (Scrolls internally only when long) */}
      <div
        ref={logRef}
        role="log"
        aria-label="Conversation"
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 sm:px-6 lg:px-7 py-3 sm:py-5 space-y-3"
      >
        {state.companionMessages.map((msg) => (
          <div
            key={msg.id}
            className={`max-w-[88%] sm:max-w-[78%] rounded-[1.5rem] px-4 py-3 text-base sm:text-lg leading-relaxed break-words ${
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
                aria-label={isBnVoice ? "উত্তর শুনুন" : "Listen to reply"}
                className="mt-2 min-h-[48px] px-3.5 rounded-full bg-sky-soft hover:bg-peach text-sm font-bold text-brand-ink inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="h-4 w-4 shrink-0" />
                <span>{isBnVoice ? "শুনুন" : "Listen"}</span>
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

      {/* Fixed Bottom Dock: Quick Chips + Mic Controls + Pinned Chatbox */}
      <div className="shrink-0 mt-auto border-t border-border-soft/80 bg-gradient-to-b from-surface to-canvas/60 px-3.5 sm:px-6 lg:px-7 pt-2 sm:pt-3.5 pb-2.5 sm:pb-4 lg:pb-5 flex flex-col gap-1.5 sm:gap-3">
        {/* Row A: Quick Suggestion Chips */}
        <div className="flex flex-nowrap sm:flex-wrap sm:justify-center gap-1.5 sm:gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {chips.map((text) => (
            <button
              key={text}
              type="button"
              disabled={companionLoading}
              onClick={() => void handleSubmitMessage(text)}
              className="shrink-0 whitespace-nowrap min-h-[48px] px-3 sm:px-4 rounded-full bg-sky-soft border border-border-soft/70 text-brand-ink text-xs min-[360px]:text-sm sm:text-base font-bold hover:brightness-95 transition cursor-pointer"
            >
              {text}
            </button>
          ))}
        </div>

        {/* Row B: Compact Inline Voice Mic Bar */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 py-0.5">
            <div className="relative flex items-center justify-center">
              {listening && (
                <span className="absolute h-16 w-16 sm:h-19 sm:w-19 rounded-full bg-brand/25 animate-ping" />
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
                className={`relative z-10 h-12 w-12 sm:h-14 sm:w-14 min-h-[48px] min-w-[48px] rounded-full flex items-center justify-center text-white shadow-[0_8px_20px_rgba(74,154,239,0.38)] transition-transform active:scale-95 cursor-pointer ${
                  listening ? "bg-[#D93B3B] scale-105" : "elder-gradient"
                }`}
              >
                {listening ? (
                  <MicOff className="h-5 w-5 sm:h-6 sm:w-6" />
                ) : (
                  <Mic className="h-5 w-5 sm:h-6 sm:w-6" />
                )}
              </button>
            </div>

            <p
              className="text-sm sm:text-base font-bold text-brand-ink"
              role="status"
            >
              {listening ? (
                "শুনছি..."
              ) : speaking ? (
                "বলছি..."
              ) : isBnVoice ? (
                <>
                  <span className="min-[360px]:hidden">চেপে বলুন</span>
                  <span className="hidden min-[360px]:inline">
                    চেপে বলুন · Tap to talk
                  </span>
                </>
              ) : (
                "Tap to talk"
              )}
            </p>

            {speaking && (
              <button
                type="button"
                onClick={stopSpeaking}
                className="min-h-[48px] px-4 rounded-full bg-[#D93B3B] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>{isBnVoice ? "থামান" : "Stop"}</span>
              </button>
            )}
          </div>

          {liveTranscript && (
            <p className="rounded-2xl bg-sky-soft px-3.5 py-1 text-xs sm:text-sm font-semibold text-ink text-center break-words max-w-full line-clamp-2">
              “{liveTranscript}”
            </p>
          )}
        </div>

        {/* Row C: Pinned Bottom Chatbox */}
        <form
          onSubmit={handleFormSend}
          className="flex items-center gap-2 sm:gap-2.5 pt-2 sm:pt-2.5 border-t border-border-soft/60"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={companionLoading}
            placeholder={isBnVoice ? "অথবা এখানে লিখুন" : "Or type your message"}
            className="flex-1 min-w-0 min-h-[48px] sm:min-h-[52px] rounded-full bg-canvas border border-border-soft px-4 sm:px-5 py-2 text-base text-ink placeholder:text-ink-muted"
          />
          <button
            type="submit"
            disabled={companionLoading || !input.trim()}
            aria-label={isBnVoice ? "পাঠান" : "Send"}
            className="min-h-[48px] min-w-[48px] sm:min-h-[52px] px-3.5 min-[360px]:px-4 sm:px-6 rounded-full elder-gradient text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-1.5 shadow-xs hover:brightness-95 transition cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Send className="h-5 w-5 shrink-0" />
            <span className="hidden min-[360px]:inline">
              {isBnVoice ? "পাঠান" : "Send"}
            </span>
          </button>
        </form>
      </div>
    </section>
  );
}
