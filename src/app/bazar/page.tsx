"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ShongiBazarView } from "@/features/bazar/ShongiBazarView";

export default function BazarPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
          বাজার · Shongi Bazar
        </h1>
        <ShongiBazarView />
      </div>
    </AppShell>
  );
}
