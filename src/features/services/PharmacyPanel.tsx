"use client";

import React, { useState } from "react";
import { ExternalLink, ShoppingBag } from "lucide-react";
import { PrescriptionScanner } from "@/features/medications/PrescriptionScanner";
import { useShongi } from "@/lib/store";

const PHARMACIES = {
  arogga: {
    name: "Arogga",
    url: "https://www.arogga.com/category-home/medicines",
  },
  lazzpharma: {
    name: "Lazz Pharma",
    url: "https://www.lazzpharma.com/",
  },
} as const;

export function PharmacyPanel() {
  const { state } = useShongi();
  const [medicineName, setMedicineName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [pharmacy, setPharmacy] = useState<"arogga" | "lazzpharma">("arogga");
  const [handoff, setHandoff] = useState<{
    medicineName: string;
    quantity: number;
    pharmacyName: string;
    url: string;
  } | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!medicineName.trim()) return;
    const chosen = PHARMACIES[pharmacy];
    setHandoff({
      medicineName: medicineName.trim(),
      quantity,
      pharmacyName: chosen.name,
      url: chosen.url,
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Pharmacy Order Handoff */}
      <section className="lg:col-span-7 shongi-card rounded-[1.75rem] p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-11 w-11 rounded-2xl bg-sky-soft text-[#497BA3] flex items-center justify-center shrink-0">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Order Medicine
              </h2>
              <p className="text-sm text-ink-secondary">
                Select one of your saved medicines or open a Bangladesh pharmacy
                directly.
              </p>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-peach text-ink shrink-0">
            Handoff Preview
          </span>
        </div>

        {/* Saved Medicine Quick Chips */}
        {state.medications.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {state.medications.map((med) => (
              <button
                key={med.id}
                type="button"
                onClick={() => setMedicineName(med.label)}
                className={`min-h-12 px-3.5 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                  medicineName === med.label
                    ? "bg-brand text-white border-brand"
                    : "bg-canvas border-border-soft text-ink hover:bg-peach-soft"
                }`}
              >
                {med.label}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-ink">
              Medicine Name
            </span>
            <input
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
              required
              placeholder="Tap a medicine above or type name"
              className="w-full min-h-12 rounded-2xl bg-canvas border border-border-soft px-4 text-base text-ink"
            />
          </label>

          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-ink">Quantity</span>
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full min-h-12 rounded-2xl bg-canvas border border-border-soft px-3.5 text-base text-ink"
              >
                <option value={1}>1 pack / bottle</option>
                <option value={2}>2 packs / bottles</option>
                <option value={3}>3 packs / bottles</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-ink">Pharmacy</span>
              <select
                value={pharmacy}
                onChange={(e) =>
                  setPharmacy(e.target.value as "arogga" | "lazzpharma")
                }
                className="w-full min-h-12 rounded-2xl bg-canvas border border-border-soft px-3.5 text-base text-ink"
              >
                <option value="arogga">Arogga</option>
                <option value="lazzpharma">Lazz Pharma</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="submit"
              className="min-h-12 px-6 rounded-2xl bg-brand text-white font-semibold hover:bg-brand-hover transition-colors cursor-pointer"
            >
              Prepare Order
            </button>
            <a
              href={PHARMACIES.arogga.url}
              target="_blank"
              rel="noreferrer"
              className="min-h-12 px-4 rounded-2xl bg-canvas border border-border-soft font-semibold text-ink inline-flex items-center gap-1.5 hover:bg-peach-soft"
            >
              <span>Arogga</span>
              <ExternalLink className="h-4 w-4 text-brand" />
            </a>
            <a
              href={PHARMACIES.lazzpharma.url}
              target="_blank"
              rel="noreferrer"
              className="min-h-12 px-4 rounded-2xl bg-canvas border border-border-soft font-semibold text-ink inline-flex items-center gap-1.5 hover:bg-peach-soft"
            >
              <span>Lazz Pharma</span>
              <ExternalLink className="h-4 w-4 text-brand" />
            </a>
          </div>
        </form>

        {handoff && (
          <div className="rounded-2xl bg-sage-soft border border-brand/25 p-4 space-y-2.5">
            <p className="font-bold text-base text-ink">
              {handoff.medicineName} ({handoff.quantity}×) ·{" "}
              {handoff.pharmacyName}
            </p>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Direct pharmacy API checkout is coming soon. Continue on{" "}
              {handoff.pharmacyName}&apos;s website to verify price, upload any
              prescription, and complete your order safely.
            </p>
            <a
              href={handoff.url}
              target="_blank"
              rel="noreferrer"
              className="min-h-12 px-5 rounded-full bg-brand text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-brand-hover"
            >
              <span>Continue to {handoff.pharmacyName}</span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
          </div>
        )}
      </section>

      {/* Live Camera Prescription Scanner */}
      <div className="lg:col-span-5">
        <PrescriptionScanner compact />
      </div>
    </div>
  );
}
