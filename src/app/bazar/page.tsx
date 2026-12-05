"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ShongiBazarView } from "@/features/bazar/ShongiBazarView";

export default function BazarPage() {
  return (
    <AppShell>
      <div className="space-y-5 sm:space-y-6">
        <h1 className="text-[clamp(1.55rem,6vw,2.25rem)] font-extrabold text-ink leading-tight">
          বাজার · Shongi Bazar
        </h1>
        <ShongiBazarView />
      </div>
    </AppShell>
  );
}
