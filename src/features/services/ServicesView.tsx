"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Gamepad2, MessageCircle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { BanglaGamesPanel } from "@/features/services/BanglaGamesPanel";
import { CompanionPanel } from "@/features/services/CompanionPanel";
import { useShongi } from "@/lib/store";

type ServiceTab = "companion" | "care";

function normalizeTab(value: string | null): ServiceTab {
  if (value === "care" || value === "activities" || value === "games") {
    return "care";
  }
  return "companion";
}

export function ServicesView() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const paramTab = normalizeTab(tabParam);
  const [override, setOverride] = useState<{
    forParam: string | null;
    tab: ServiceTab;
  } | null>(null);

  const selectedTab =
    override && override.forParam === tabParam ? override.tab : paramTab;

  const { state } = useShongi();
  const isBn = state.profile.language === "bn";

  const tabs: { id: ServiceTab; label: string; Icon: React.ElementType }[] = [
    { id: "companion", label: isBn ? "কথা" : "Talk", Icon: MessageCircle },
    { id: "care", label: isBn ? "খেলা" : "Games", Icon: Gamepad2 },
  ];

  return (
    <AppShell>
      <div className="space-y-5 sm:space-y-6">
        <div
          role="tablist"
          aria-label="Talk and Games"
          className="grid grid-cols-2 gap-3 max-w-md mx-auto"
        >
          {tabs.map(({ id, label, Icon }) => {
            const active = selectedTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setOverride({ forParam: tabParam, tab: id })}
                className={`min-h-13 sm:min-h-14 rounded-full px-4 sm:px-5 text-base sm:text-lg font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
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

        {selectedTab === "companion" && <CompanionPanel />}
        {selectedTab === "care" && <BanglaGamesPanel />}
      </div>
    </AppShell>
  );
}
