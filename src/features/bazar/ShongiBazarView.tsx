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
    { id: "voice", label: "Voice List", Icon: ShoppingBasket },
    { id: "monthly", label: "Monthly", Icon: RefreshCw },
  ];

  return (
    <div className="space-y-6">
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
              className={`min-h-14 rounded-full px-4 text-base font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                active
                  ? "elder-gradient text-white shadow-md"
                  : "bg-surface border border-border-soft text-ink hover:bg-sky-soft"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: VOICE BAZAR + SAVED LIST + HEALTH GUARD + CALL HOTLINES */}
      {tab === "voice" && (
        <div className="space-y-6">
          <section className="shongi-peach-card rounded-[2rem] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-extrabold text-ink">
                কী লাগবে বলুন
              </h2>
              <button
                type="button"
                onClick={() =>
                  speaking
                    ? (stopBanglaSpeech(), setSpeaking(false))
                    : speakText(buildCartReadbackBanglish(state.bazarCart, "Ma"))
                }
                className="min-h-11 px-4 rounded-full bg-white border border-border-soft text-ink text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-brand" />
                <span>{speaking ? "Stop" : "Read List"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={
                listening ? () => recRef.current?.stop() : startVoiceBazar
              }
              className={`w-full min-h-18 rounded-full px-6 font-extrabold text-xl flex items-center justify-center gap-3 shadow-md transition-all cursor-pointer ${
                listening
                  ? "bg-danger text-white animate-pulse"
                  : "elder-gradient elder-gradient-hover text-white"
              }`}
            >
              {listening ? (
                <>
                  <MicOff className="h-7 w-7" />
                  <span>Listening...</span>
                </>
              ) : (
                <>
                  <Mic className="h-7 w-7" />
                  <span>Tap & Speak</span>
                </>
              )}
            </button>

            {liveTranscript && (
              <p className="rounded-2xl bg-white px-4 py-3 text-base text-ink font-semibold text-center border border-border-soft">
                “{liveTranscript}”
              </p>
            )}

            <form onSubmit={handleManualAdd} className="flex gap-2.5">
              <input
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder='Type: "5 kg chal, 2 liter tel"'
                className="flex-1 min-h-13 rounded-full bg-white border border-border-soft px-5 text-base text-ink"
              />
              <button
                type="submit"
                className="min-h-13 px-5 rounded-full elder-gradient text-white font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="h-5 w-5" />
                <span>Add</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {VOICE_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => processSpokenBazar(example)}
                  className="min-h-11 px-4 rounded-full bg-white border border-border-soft text-sm font-semibold text-ink hover:bg-sky-soft cursor-pointer"
                >
                  🎙️ “{example}”
                </button>
              ))}
            </div>
          </section>

          {/* Saved Bazar List (No Prices / No Payment) */}
          <section className="shongi-card rounded-[2rem] p-6 space-y-4">
            <h2 className="text-2xl font-extrabold text-ink">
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
                      <div>
                        <p className="font-bold text-lg text-ink">
                          {item.name}
                        </p>
                        <p className="text-base text-ink-secondary">
                          {item.quantityLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBazarItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="min-h-11 min-w-11 rounded-full hover:bg-danger-soft text-ink-muted hover:text-danger flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>

                    {item.guardWarning && (
                      <div className="rounded-2xl bg-white border border-amber-300 p-4 space-y-3">
                        <p className="text-base font-semibold text-ink flex items-start gap-2">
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
                          className="w-full min-h-13 px-4 rounded-full elder-gradient text-white text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <ArrowRightLeft className="h-5 w-5" />
                          <span>Swap to {item.guardWarning.swapLabel}</span>
                        </button>
                      </div>
                    )}
                  </article>
                ))}

                <button
                  type="button"
                  onClick={handleShareListWithFamily}
                  className="w-full min-h-15 rounded-full elder-gradient elder-gradient-hover text-white font-extrabold text-lg px-6 flex items-center justify-center gap-2.5 shadow-md cursor-pointer"
                >
                  <Send className="h-5 w-5" />
                  <span>Share List with Family</span>
                </button>
              </div>
            )}
          </section>

          {/* Direct Shop Hotline Buttons */}
          <section className="shongi-card rounded-[2rem] p-5 space-y-3.5">
            <h2 className="text-xl font-extrabold text-ink">
              ফোন করে অর্ডার দিন · Call Shops
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="tel:16469"
                className="min-h-15 rounded-2xl bg-[#4E9BEF] hover:bg-[#3A88DE] text-white px-4 py-3 flex items-center justify-center gap-2.5 font-extrabold text-base shadow-sm"
              >
                <Phone className="h-5 w-5 shrink-0" />
                <span>স্বপ্ন · Shwapno (16469)</span>
              </a>
              <a
                href="tel:01933117755"
                className="min-h-15 rounded-2xl bg-[#45CBB0] hover:bg-[#34B59B] text-white px-4 py-3 flex items-center justify-center gap-2.5 font-extrabold text-base shadow-sm"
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
        <section className="shongi-card rounded-[2rem] p-6 space-y-5">
          <h2 className="text-2xl font-extrabold text-ink">
            Monthly Essentials
          </h2>

          <div className="space-y-3">
            {state.monthlyEssentials.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleMonthlyEssential(item.id)}
                aria-pressed={item.active}
                className={`w-full rounded-2xl border p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  item.active
                    ? "bg-sage-soft/60 border-[#45CBB0]/50"
                    : "bg-canvas border-border-soft opacity-70"
                }`}
              >
                <div>
                  <p className="font-bold text-lg text-ink">{item.name}</p>
                  <p className="text-base text-ink-secondary">
                    {item.quantityLabel}
                  </p>
                </div>
                <span
                  className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                    item.active
                      ? "bg-[#2EB88B] text-white"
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
            className="w-full min-h-15 rounded-full elder-gradient elder-gradient-hover text-white font-extrabold text-lg px-5 flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
          >
            <span>Add {activeMonthlyCount} Monthly Items to List</span>
          </button>
        </section>
      )}
    </div>
  );
}
