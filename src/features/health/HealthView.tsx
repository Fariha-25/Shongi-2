"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { NutritionHub } from "@/features/nutrition/NutritionHub";

export function HealthView() {
  return (
    <AppShell>
      <NutritionHub showSugarAndHotlines />
    </AppShell>
  );
}
