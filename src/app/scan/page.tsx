"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PrescriptionScanner } from "@/features/medications/PrescriptionScanner";

export default function ScanPrescriptionPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
          প্রেসক্রিপশন · Scan Rx
        </h1>
        <PrescriptionScanner />
      </div>
    </AppShell>
  );
}
