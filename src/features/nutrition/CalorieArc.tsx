"use client";

import React from "react";
import { Utensils } from "lucide-react";

interface CalorieArcProps {
  completed: number;
  goal: number;
  dateLabel: string;
  valueLabel: string;
  subLabel: string;
  ariaLabel: string;
  segments?: number;
}

/**
 * Segmented semi-circular meal progress arc styled in Shongi's ElderNet
 * sky-blue and mint-teal palette matching the Medicine & Safety section.
 */
export function CalorieArc({
  completed,
  goal,
  dateLabel,
  valueLabel,
  subLabel,
  ariaLabel,
  segments = 8,
}: CalorieArcProps) {
  const ratio = Math.max(0, Math.min(1, completed / Math.max(1, goal)));
  const filledCount = Math.round(ratio * segments);

  const cx = 160;
  const cy = 152;
  const outerR = 132;
  const innerR = 88;
  const totalSpan = 190;
  const startOffset = 185;
  const step = totalSpan / segments;
  const gapDeg = 4.2;

  function polar(r: number, deg: number) {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy - r * Math.sin(rad),
    };
  }

  function segmentPath(index: number) {
    const a1 = startOffset - index * step - gapDeg / 2;
    const a2 = startOffset - (index + 1) * step + gapDeg / 2;

    const p1 = polar(outerR, a1);
    const p2 = polar(outerR, a2);
    const p3 = polar(innerR, a2);
    const p4 = polar(innerR, a1);

    return [
      `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${outerR} ${outerR} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
      `A ${innerR} ${innerR} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
      "Z",
    ].join(" ");
  }

  return (
    <div className="relative flex flex-col items-center justify-center pt-1 pb-2">
      <svg
        viewBox="0 0 320 178"
        className="w-full max-w-[260px] sm:max-w-[296px] h-auto overflow-visible"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient
            id="mealArcGrad"
            x1="0%"
            y1="50%"
            x2="100%"
            y2="50%"
          >
            <stop offset="0%" stopColor="#4D9CF0" />
            <stop offset="100%" stopColor="#44CBB1" />
          </linearGradient>
        </defs>
        {Array.from({ length: segments }, (_, i) => {
          const isFilled = i < filledCount;
          return (
            <path
              key={i}
              d={segmentPath(i)}
              fill={isFilled ? "url(#mealArcGrad)" : "#DCEEFB"}
              stroke={isFilled ? "#4A9AEF" : "#DCEEFB"}
              strokeWidth="7"
              strokeLinejoin="round"
              className="transition-colors duration-500"
            />
          );
        })}
      </svg>

      {/* Center Readout nestled cleanly inside the arch */}
      <div className="absolute bottom-2 inset-x-0 flex flex-col items-center text-center pointer-events-none px-4">
        <Utensils
          className="h-4.5 w-4.5 text-brand-ink mb-1"
          aria-hidden="true"
        />
        <span className="text-xs font-medium text-ink-muted">{dateLabel}</span>
        <span className="text-[clamp(1.3rem,5.8vw,2rem)] font-extrabold text-ink tracking-tight leading-none mt-1">
          {valueLabel}
        </span>
        <span className="text-xs sm:text-sm font-semibold text-brand-ink mt-1.5">
          {subLabel}
        </span>
      </div>
    </div>
  );
}
