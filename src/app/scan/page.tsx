"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PrescriptionScanner } from "@/features/medications/PrescriptionScanner";

export default function ScanPrescriptionPage() {
  return (
    <AppShell>
      <div className="space-y-5 sm:space-y-6">
        <h1 className="text-[clamp(1.55rem,6vw,2.25rem)] font-extrabold text-ink leading-tight">
          প্রেসক্রিপশন · Scan Rx
        </h1>
        <PrescriptionScanner />
      </div>
    </AppShell>
  );
}
