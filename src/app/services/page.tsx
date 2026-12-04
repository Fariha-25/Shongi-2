import React, { Suspense } from "react";
import { ServicesView } from "@/features/services/ServicesView";

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-canvas flex items-center justify-center text-ink-secondary font-medium">
          Loading Shongi services...
        </div>
      }
    >
      <ServicesView />
    </Suspense>
  );
}
