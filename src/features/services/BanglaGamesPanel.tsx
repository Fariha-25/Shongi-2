"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  LayoutGrid,
  Music,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";
import { MemoryGamePanel } from "@/features/services/MemoryGamePanel";

type GameKind = "memory" | "cards" | "proverb" | "song";

const GROCERIES = ["চাল", "ডাল", "ডিম", "দুধ", "মাছ", "লবণ", "তেল", "আলু"];

const QUIZZES: Record<
  "proverb" | "song",
  { title: string; questions: [string, string[], string][] }
> = {
  proverb: {
    title: "প্রবাদ",
    questions: [
      ["যত গর্জে তত ___ না", ["বর্ষে", "হাসে", "চলে"], "বর্ষে"],
      ["অতি লোভে ___ নষ্ট", ["মাঝি", "তাঁতি", "চাষি"], "তাঁতি"],
      ["দশের লাঠি একের ___", ["বোঝা", "ছাতা", "খেলা"], "বোঝা"],
    ],
  },
  song: {
    title: "গান",
    questions: [
      ["আমার সোনার বাংলা, আমি তোমায় ___", ["ডাকি", "ভালোবাসি", "দেখি"], "ভালোবাসি"],
      ["আয় আয় চাঁদ ___, টিপ দিয়ে যা", ["মামা", "ভাই", "দাদা"], "মামা"],
    ],
  },
};

function shuffleList(items: string[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function BanglaGamesPanel() {
  const [kind, setKind] = useState<GameKind | null>(null);
  const [wanted, setWanted] = useState<string[]>([]);
  const [choices, setChoices] = useState<string[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [hidden, setHidden] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [message, setMessage] = useState("");

  function start(selected: GameKind) {
    setKind(selected);
    setMessage("");
    setQIndex(0);
    if (selected === "memory") {
      const mixed = shuffleList(GROCERIES);
      setWanted(mixed.slice(0, 3));
      setChoices(shuffleList(mixed.slice(0, 6)));
      setFound([]);
      setHidden(false);
    }
  }

  function handleGuess(item: string) {
    if (wanted.includes(item)) {
      if (!found.includes(item)) setFound([...found, item]);
      setMessage("ঠিক!");
    } else {
      setMessage("আবার চেষ্টা করুন");
    }
  }

  function handleAnswer(item: string) {
    if (kind !== "proverb" && kind !== "song") return;
    const current = QUIZZES[kind].questions[qIndex];
    if (!current) return;
    if (current[2] === item) {
      setQIndex((i) => i + 1);
      setMessage("ঠিক!");
    } else {
      setMessage("আবার চেষ্টা করুন");
    }
  }

  // Menu of the 4 Elder-Friendly Brain Games (including Memory Card Matching!)
  if (!kind) {
    const cards: {
      id: GameKind;
      bn: string;
      en: string;
      Icon: React.ElementType;
      bg: string;
    }[] = [
      {
        id: "cards",
        bn: "জোড়া মেলান",
        en: "Memory card match",
        Icon: LayoutGrid,
        bg: "bg-[#4E9BEF]",
      },
      {
        id: "memory",
        bn: "বাজারের তালিকা",
        en: "List recall",
        Icon: ShoppingBag,
        bg: "bg-[#45CBB0]",
      },
      {
        id: "proverb",
        bn: "প্রবাদ",
        en: "Finish the proverb",
        Icon: BookOpen,
        bg: "bg-[#5B8DEF]",
      },
      {
        id: "song",
        bn: "গান",
        en: "Finish the song",
        Icon: Music,
        bg: "bg-[#3EB7B0]",
      },
    ];

    return (
      <section className="space-y-4">
        <h2 className="text-[clamp(1.35rem,5.5vw,1.65rem)] font-extrabold text-ink">
          খেলা · Brain Games
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {cards.map(({ id, bn, en, Icon, bg }) => (
            <button
              key={id}
              type="button"
              onClick={() => start(id)}
              className="shongi-card rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 flex items-center justify-between gap-3 text-left hover:border-brand/50 transition-all cursor-pointer min-w-0"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`h-13 w-13 sm:h-14 sm:w-14 rounded-2xl ${bg} text-white flex items-center justify-center shrink-0 shadow-xs`}
                >
                  <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
                </span>
                <div className="min-w-0">
                  <p className="text-lg font-extrabold text-ink leading-snug break-words">
                    {bn}
                  </p>
                  <p className="text-sm font-semibold text-ink-secondary break-words">
                    {en}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-6 w-6 text-brand shrink-0" />
            </button>
          ))}
        </div>
      </section>
    );
  }

  // Memory Card Matching Game view
  if (kind === "cards") {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setKind(null)}
          className="min-h-12 px-5 rounded-full bg-surface border border-border-soft text-base font-bold text-ink inline-flex items-center gap-2 hover:bg-sky-soft cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5 text-brand" />
          <span>সব খেলা · All Games</span>
        </button>
        <MemoryGamePanel />
      </div>
    );
  }

  const memoryDone =
    kind === "memory" && hidden && found.length === wanted.length;
  const quizQuestion =
    kind === "proverb" || kind === "song"
      ? QUIZZES[kind].questions[qIndex]
      : undefined;

  return (
    <section className="shongi-card rounded-[1.75rem] sm:rounded-[2.25rem] p-4 sm:p-6 space-y-5 max-w-xl mx-auto text-center">
      <h2 className="text-[clamp(1.25rem,5vw,1.6rem)] font-extrabold text-ink leading-snug">
        {kind === "memory" ? "বাজারের তালিকা" : QUIZZES[kind].title}
      </h2>

      {kind === "memory" && !hidden && (
        <div className="space-y-5">
          <p className="text-lg font-bold text-ink-secondary">মনে রাখুন</p>
          <div className="flex flex-wrap justify-center gap-3">
            {wanted.map((item) => (
              <span
                key={item}
                className="px-6 py-3 rounded-full bg-sky-soft text-brand text-xl font-extrabold"
              >
                {item}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setHidden(true)}
            className="min-h-14 px-8 rounded-full elder-gradient text-white text-lg font-extrabold cursor-pointer shadow-md"
          >
            মনে রেখেছি · Ready
          </button>
        </div>
      )}

      {kind === "memory" && hidden && (
        <div className="space-y-4">
          <p className="text-xl font-extrabold text-ink">
            {memoryDone ? "দারুণ! সব মনে আছে ✓" : "তালিকায় কী কী ছিল?"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {choices.map((item) => {
              const isFound = found.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  disabled={isFound}
                  onClick={() => handleGuess(item)}
                  className={`min-h-15 rounded-2xl text-lg font-extrabold border-2 transition-all cursor-pointer ${
                    isFound
                      ? "bg-[#2EB88B] text-white border-[#2EB88B]"
                      : "bg-canvas border-border-soft text-ink hover:border-brand"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {kind !== "memory" && (
        <div className="space-y-5">
          {quizQuestion ? (
            <>
              <p className="text-[clamp(1.2rem,5vw,1.5rem)] font-extrabold text-ink leading-snug break-words">
                {quizQuestion[0]}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {quizQuestion[1].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(opt)}
                    className="min-h-15 rounded-2xl bg-sky-soft hover:bg-brand hover:text-white text-ink text-lg font-extrabold transition-colors cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="text-2xl font-extrabold text-[#2EB88B]">
              দারুণ খেলেছেন! ✓
            </p>
          )}
        </div>
      )}

      {message && (
        <p role="status" className="text-lg font-extrabold text-brand">
          {message}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => start(kind)}
          className="min-h-12 px-5 rounded-full bg-canvas border border-border-soft text-base font-bold text-ink inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          <span>আবার</span>
        </button>
        <button
          type="button"
          onClick={() => setKind(null)}
          className="min-h-12 px-5 rounded-full bg-canvas border border-border-soft text-base font-bold text-ink inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>সব খেলা</span>
        </button>
      </div>
    </section>
  );
}
