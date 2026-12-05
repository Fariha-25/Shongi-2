"use client";

import React, { useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";

const DECK_ITEMS = [
  { key: "dal", emoji: "🍲", label: "Dal" },
  { key: "tea", emoji: "🍵", label: "Tea" },
  { key: "flower", emoji: "🌼", label: "Marigold" },
  { key: "banana", emoji: "🍌", label: "Banana" },
  { key: "fish", emoji: "🐟", label: "Fish" },
  { key: "leaf", emoji: "🌿", label: "Tulsi" },
];

interface CardItem {
  uid: number;
  key: string;
  emoji: string;
  label: string;
  matched: boolean;
}

function createInitialDeck(pairCount: number): CardItem[] {
  const chosen = DECK_ITEMS.slice(0, pairCount);
  const doubled = [...chosen, ...chosen].map((item, idx) => ({
    ...item,
    uid: idx,
    matched: false,
  }));
  // Deterministic interleave for SSR/prerender safety
  return doubled.sort((a, b) => ((a.uid * 5 + 3) % 13) - ((b.uid * 5 + 3) % 13));
}

function createShuffledDeck(pairCount: number): CardItem[] {
  const chosen = DECK_ITEMS.slice(0, pairCount);
  const doubled = [...chosen, ...chosen].map((item, idx) => ({
    ...item,
    uid: idx,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function MemoryGamePanel() {
  const [pairCount, setPairCount] = useState(4);
  const [cards, setCards] = useState<CardItem[]>(() => createInitialDeck(4));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [status, setStatus] = useState(
    "Turn over two cards to find matching pairs. Take all the time you like."
  );

  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const allFound = matchedPairs === pairCount;

  function startNewGame(count = pairCount) {
    setPairCount(count);
    setCards(createShuffledDeck(count));
    setFlipped([]);
    setStatus("Fresh cards dealt! Choose your first card.");
  }

  function handleFlip(uid: number) {
    if (flipped.length === 2 || flipped.includes(uid)) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || card.matched) return;

    const nextFlipped = [...flipped, uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length < 2) {
      setStatus(`${card.label}. Now choose one more card.`);
      return;
    }

    const first = cards.find((c) => c.uid === nextFlipped[0]);
    if (first && first.key === card.key) {
      const updated = cards.map((c) =>
        c.key === card.key ? { ...c, matched: true } : c
      );
      setCards(updated);
      setFlipped([]);
      const done = updated.every((c) => c.matched);
      setStatus(
        done
          ? `Wonderful! You found all ${pairCount} matching pairs!`
          : `A match! ${first.label} paired.`
      );
    } else {
      setStatus("Different cards — tap 'Cover cards' whenever you are ready.");
    }
  }

  function coverMismatch() {
    setFlipped([]);
    setStatus("Cards covered. Choose two cards.");
  }

  return (
    <section className="shongi-card rounded-[1.75rem] p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Memory Pairs
          </h2>
          <p className="text-sm text-ink-secondary mt-0.5">
            Gentle brain exercise with no timer or rush.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Number of pairs"
            value={pairCount}
            onChange={(e) => startNewGame(Number(e.target.value))}
            className="min-h-12 rounded-full bg-canvas border border-border-soft px-4 text-sm font-semibold text-ink"
          >
            <option value={3}>3 pairs (Easy)</option>
            <option value={4}>4 pairs (Classic)</option>
            <option value={6}>6 pairs (Challenge)</option>
          </select>
          <button
            type="button"
            onClick={() => startNewGame(pairCount)}
            className="min-h-12 px-4 rounded-full bg-sage-soft text-mint-ink text-sm font-semibold flex items-center gap-1.5 hover:bg-brand hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>New game</span>
          </button>
        </div>
      </div>

      <div
        className={`grid gap-2.5 sm:gap-3 ${
          pairCount === 3
            ? "grid-cols-2 min-[380px]:grid-cols-3"
            : pairCount === 4
              ? "grid-cols-2 sm:grid-cols-4"
              : "grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-4"
        }`}
      >
        {cards.map((card, index) => {
          const isOpen = card.matched || flipped.includes(card.uid);
          return (
            <button
              key={card.uid}
              type="button"
              disabled={card.matched}
              onClick={() => handleFlip(card.uid)}
              aria-pressed={isOpen}
              className={`min-h-24 rounded-2xl border-2 p-3 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                card.matched
                  ? "bg-sage-soft border-brand text-brand"
                  : isOpen
                    ? "bg-peach border-accent text-ink"
                    : "bg-canvas border-border-soft text-ink-secondary hover:border-brand/50"
              }`}
            >
              {isOpen ? (
                <>
                  <span className="text-3xl" aria-hidden="true">
                    {card.emoji}
                  </span>
                  <span className="text-sm font-bold">{card.label}</span>
                </>
              ) : (
                <span className="text-base font-bold text-ink-secondary">
                  Card {index + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p
          role="status"
          className="text-sm font-semibold text-ink flex items-center gap-2"
        >
          {allFound && <Sparkles className="h-4 w-4 text-brand" />}
          <span>{status}</span>
        </p>

        {flipped.length === 2 && (
          <button
            type="button"
            onClick={coverMismatch}
            className="min-h-12 px-5 rounded-full bg-brand text-white text-sm font-semibold hover:bg-brand-hover cursor-pointer"
          >
            Cover cards
          </button>
        )}
      </div>
    </section>
  );
}
