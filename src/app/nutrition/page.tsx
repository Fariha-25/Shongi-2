"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { NutritionHub } from "@/features/nutrition/NutritionHub";

export default function NutritionPage() {
  return (
    <AppShell>
      <NutritionHub showSugarAndHotlines={false} initialTab="diet" />
    </AppShell>
  );
}
