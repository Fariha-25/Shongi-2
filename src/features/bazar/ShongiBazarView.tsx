"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRightLeft,
  Check,
  Mic,
  MicOff,
  Phone,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  ShoppingBasket,
  Trash2,
  Volume2,
} from "lucide-react";
import { speakWarmFemaleVoice, stopBanglaSpeech } from "@/lib/bangla-voice";
import { bengaliToBanglish, hasBengaliScript } from "@/lib/banglish";
import {
  buildCartReadbackBanglish,
  parseVoiceBazarList,
} from "@/lib/bazar-engine";
import { useShongi } from "@/lib/store";

type BazarTab = "voice" | "monthly";

interface SpeechRecLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult:
    | ((e: {
        results: {
          length: number;
          [i: number]: { isFinal: boolean; [j: number]: { transcript: string } };
        };
      }) => void)
    | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const VOICE_EXAMPLES = [
  "5 kg chal, 2 liter tel, 1 dozen dim",
  "1 kg chini, 1 pack sweet biscuit",
];

export function ShongiBazarView() {
  const {
    state,
    addBazarItems,
    removeBazarItem,
    swapBazarItemToHealthy,
    toggleMonthlyEssential,
    addMonthlyBundleToCart,
    submitFamilyBazarOrder,
    notify,
  } = useShongi();

  const [tab, setTab] = useState<BazarTab>("voice");
  const [listening, setListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [manualInput, setManualInput] = useState("");
  const [speaking, setSpeaking] = useState(false);

  const recRef = useRef<SpeechRecLike | null>(null);
  const finalRef = useRef("");
  const latestRef = useRef("");

  useEffect(() => {
    return () => {
      recRef.current?.stop();
      stopBanglaSpeech();
    };
  }, []);

  const isBn = state.profile.language === "bn";

  const activeMonthlyCount = state.monthlyEssentials.filter(
    (m) => m.active
  ).length;

  function speakText(text: string) {
    setSpeaking(true);
    speakWarmFemaleVoice(text, {
      lang: "bn",
      rate: 0.9,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  }

  function processSpokenBazar(rawText: string) {
    const clean = rawText.trim();
    if (!clean) return;
    const parsed = parseVoiceBazarList(
      clean,
      state.medicalProfile.conditions,
      "Ma"
    );
    if (!parsed.length) {
      notify("Try saying: 5 kg chal, 2 liter tel, 1 dozen dim");
      return;
    }
    addBazarItems(parsed);
    const updatedCart = [...parsed, ...state.bazarCart];
    speakText(buildCartReadbackBanglish(updatedCart, "Ma"));
  }

  function startVoiceBazar() {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      notify("Tap an example or type items below.");
      return;
    }

    stopBanglaSpeech();
    setSpeaking(false);
    finalRef.current = "";
    latestRef.current = "";
    setLiveTranscript("");

    const rec = new SpeechRec();
    rec.lang = "bn-BD";
    rec.continuous = false;
    rec.interimResults = true;

    rec.onstart = () => setListening(true);
    rec.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = 0; i < event.results.length; i++) {
        const chunk = event.results[i][0]?.transcript ?? "";
        if (event.results[i].isFinal) finalChunk += chunk + " ";
        else interim += chunk;
      }
      const rawCombined = (finalChunk + interim).trim();
      const banglish = hasBengaliScript(rawCombined)
        ? bengaliToBanglish(rawCombined)
        : rawCombined;
      if (finalChunk.trim()) {
        finalRef.current = hasBengaliScript(finalChunk.trim())
          ? bengaliToBanglish(finalChunk.trim())
          : finalChunk.trim();
      }
      if (banglish) latestRef.current = banglish;
      setLiveTranscript(banglish);
    };

    rec.onerror = () => setListening(false);
    rec.onend = () => {
      setListening(false);
      const spoken = (finalRef.current || latestRef.current).trim();
      finalRef.current = "";
      latestRef.current = "";
      setLiveTranscript("");
      if (spoken) processSpokenBazar(spoken);
    };

    recRef.current = rec;
    rec.start();
  }

  function handleManualAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!manualInput.trim()) return;
    processSpokenBazar(manualInput);
    setManualInput("");
  }

  function handleShareListWithFamily() {
    const order = submitFamilyBazarOrder();
    if (order) {
      speakText(
        `Chomotkar! Apnar ${order.items.length} ti item-er bazar list poribarer kache pathano hoyeche.`
      );
    }
  }

  const tabs: { id: BazarTab; label: string; Icon: React.ElementType }[] = [
    {
      id: "voice",
      label: isBn ? "ভয়েস তালিকা" : "Voice List",
      Icon: ShoppingBasket,
    },
    { id: "monthly", label: isBn ? "মাসিক" : "Monthly", Icon: RefreshCw },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Clean 2-Tab Switcher (All money/payment tabs removed) */}
      <div
        role="tablist"
        aria-label="Shongi Bazar sections"
        className="grid grid-cols-2 gap-3"
      >
        {tabs.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`min-h-14 rounded-full px-3 sm:px-4 text-sm sm:text-base font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                active
                  ? "elder-gradient text-white shadow-md"
                  : "bg-surface border border-border-soft text-ink hover:bg-sky-soft"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: VOICE BAZAR + SAVED LIST + HEALTH GUARD + CALL HOTLINES */}
      {tab === "voice" && (
        <div className="space-y-5 sm:space-y-6">
          <section className="shongi-peach-card rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[clamp(1.3rem,5.5vw,1.6rem)] font-extrabold text-ink">
                কী লাগবে বলুন
              </h2>
              <button
                type="button"
                onClick={() =>
                  speaking
                    ? (stopBanglaSpeech(), setSpeaking(false))
                    : speakText(buildCartReadbackBanglish(state.bazarCart, "Ma"))
                }
                className="min-h-12 px-4 rounded-full bg-white border border-border-soft text-ink text-sm font-bold inline-flex items-center gap-2 hover:bg-sky-soft cursor-pointer shrink-0"
              >
                <Volume2 className="h-4 w-4 text-brand-ink shrink-0" />
                <span>
                  {speaking
                    ? isBn
                      ? "থামান"
                      : "Stop"
                    : isBn
                      ? "তালিকা শুনুন"
                      : "Read List"}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={
                listening ? () => recRef.current?.stop() : startVoiceBazar
              }
              className={`w-full min-h-18 rounded-full px-5 py-3 font-extrabold text-lg sm:text-xl flex items-center justify-center gap-3 text-center leading-snug shadow-md transition-all cursor-pointer ${
                listening
                  ? "bg-danger text-white animate-pulse"
                  : "elder-gradient elder-gradient-hover text-white"
              }`}
            >
              {listening ? (
                <>
                  <MicOff className="h-7 w-7 shrink-0" />
                  <span>{isBn ? "শুনছি..." : "Listening..."}</span>
                </>
              ) : (
                <>
                  <Mic className="h-7 w-7 shrink-0" />
                  <span>{isBn ? "ট্যাপ করে বলুন" : "Tap & Speak"}</span>
                </>
              )}
            </button>

            {liveTranscript && (
              <p className="rounded-2xl bg-white px-4 py-3 text-base text-ink font-semibold text-center border border-border-soft break-words">
                “{liveTranscript}”
              </p>
            )}

            <form
              onSubmit={handleManualAdd}
              className="flex flex-col min-[380px]:flex-row gap-2.5"
            >
              <input
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder='Type: "5 kg chal, 2 liter tel"'
                className="flex-1 min-w-0 w-full min-h-13 rounded-full bg-white border border-border-soft px-4 sm:px-5 text-base text-ink"
              />
              <button
                type="submit"
                className="min-h-13 px-5 rounded-full elder-gradient text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="h-5 w-5 shrink-0" />
                <span>{isBn ? "যোগ" : "Add"}</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {VOICE_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => processSpokenBazar(example)}
                  className="min-h-12 py-2.5 px-4 rounded-2xl sm:rounded-full bg-white border border-border-soft text-sm font-semibold text-ink text-left leading-snug whitespace-normal max-w-full hover:bg-sky-soft cursor-pointer"
                >
                  🎙️ “{example}”
                </button>
              ))}
            </div>
          </section>

          {/* Saved Bazar List (No Prices / No Payment) */}
          <section className="shongi-card rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
              আমার তালিকা ({state.bazarCart.length})
            </h2>

            {state.bazarCart.length === 0 ? (
              <p className="text-base text-ink-secondary py-4 text-center">
                তালিকা খালি · Your list is empty
              </p>
            ) : (
              <div className="space-y-3.5">
                {state.bazarCart.map((item) => (
                  <article
                    key={item.id}
                    className={`rounded-3xl border p-4 space-y-3 ${
                      item.guardWarning
                        ? "bg-amber-soft/70 border-amber-300"
                        : "bg-canvas border-border-soft"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-lg text-ink break-words">
                          {item.name}
                        </p>
                        <p className="text-base text-ink-secondary break-words">
                          {item.quantityLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBazarItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="min-h-12 min-w-12 rounded-full hover:bg-danger-soft text-ink-muted hover:text-danger flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>

                    {item.guardWarning && (
                      <div className="rounded-2xl bg-white border border-amber-300 p-4 space-y-3">
                        <p className="text-base font-semibold text-ink flex items-start gap-2 break-words">
                          <ShieldAlert className="h-5 w-5 text-[#B86E1D] shrink-0 mt-0.5" />
                          <span>“{item.guardWarning.messageBanglish}”</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            const swapLabel = item.guardWarning?.swapLabel;
                            swapBazarItemToHealthy(item.id);
                            if (swapLabel) {
                              speakText(
                                `Darun! ${swapLabel} add kore dewa hoyeche.`
                              );
                            }
                          }}
                          className="w-full min-h-13 px-4 py-3 rounded-2xl sm:rounded-full elder-gradient text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 text-center leading-snug cursor-pointer"
                        >
                          <ArrowRightLeft className="h-5 w-5 shrink-0" />
                          <span>Swap to {item.guardWarning.swapLabel}</span>
                        </button>
                      </div>
                    )}
                  </article>
                ))}

                <button
                  type="button"
                  onClick={handleShareListWithFamily}
                  className="w-full min-h-15 rounded-full elder-gradient elder-gradient-hover text-white font-extrabold text-base sm:text-lg px-5 py-3 flex items-center justify-center gap-2.5 text-center leading-snug shadow-md cursor-pointer"
                >
                  <Send className="h-5 w-5 shrink-0" />
                  <span>
                    {isBn ? "পরিবারকে তালিকা পাঠান" : "Share List with Family"}
                  </span>
                </button>
              </div>
            )}
          </section>

          {/* Direct Shop Hotline Buttons */}
          <section className="shongi-card rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-5 space-y-3.5">
            <h2 className="text-xl font-extrabold text-ink">
              ফোন করে অর্ডার দিন · Call Shops
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="tel:16469"
                className="min-h-15 rounded-2xl bg-[#3B89DE] hover:bg-[#2F79CA] text-white px-4 py-3 flex items-center justify-center gap-2.5 font-extrabold text-base text-center leading-snug shadow-sm"
              >
                <Phone className="h-5 w-5 shrink-0" />
                <span>স্বপ্ন · Shwapno (16469)</span>
              </a>
              <a
                href="tel:01933117755"
                className="min-h-15 rounded-2xl bg-[#2FB69D] hover:bg-[#259F88] text-white px-4 py-3 flex items-center justify-center gap-2.5 font-extrabold text-base text-center leading-snug shadow-sm"
              >
                <Phone className="h-5 w-5 shrink-0" />
                <span>মীনা বাজার · 01933-117755</span>
              </a>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: 1-TAP MONTHLY ESSENTIALS (No Prices) */}
      {tab === "monthly" && (
        <section className="shongi-card rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 space-y-5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
            {isBn ? "মাসিক প্রয়োজনীয় বাজার" : "Monthly Essentials"}
          </h2>

          <div className="space-y-3">
            {state.monthlyEssentials.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleMonthlyEssential(item.id)}
                aria-pressed={item.active}
                className={`w-full min-h-16 rounded-2xl border p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  item.active
                    ? "bg-sage-soft/60 border-[#45CBB0]/50"
                    : "bg-canvas border-border-soft opacity-75"
                }`}
              >
                <div className="min-w-0">
                  <p className="font-bold text-lg text-ink break-words">
                    {item.name}
                  </p>
                  <p className="text-base text-ink-secondary break-words">
                    {item.quantityLabel}
                  </p>
                </div>
                <span
                  className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                    item.active
                      ? "bg-[#21966F] text-white"
                      : "border border-border-soft bg-white"
                  }`}
                >
                  {item.active && <Check className="h-5 w-5" />}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={activeMonthlyCount === 0}
            onClick={() => {
              addMonthlyBundleToCart();
              speakText(
                `Apnar ${activeMonthlyCount} ti mashik dorkari jinish list-e add hoyeche.`
              );
              setTab("voice");
            }}
            className="w-full min-h-15 rounded-full elder-gradient elder-gradient-hover text-white font-extrabold text-base sm:text-lg px-5 py-3 flex items-center justify-center gap-2 text-center leading-snug shadow-md cursor-pointer disabled:opacity-50"
          >
            <span>
              {isBn
                ? `${activeMonthlyCount}টি মাসিক পণ্য তালিকায় যোগ করুন`
                : `Add ${activeMonthlyCount} Monthly Items to List`}
            </span>
          </button>
        </section>
      )}
    </div>
  );
}
