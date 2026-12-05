"use client";

import React, { useId } from "react";

export function BrandLogo({ className = "h-9 w-9" }: { className?: string }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="6" x2="44" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4D9CF0" />
          <stop offset="1" stopColor="#45CBB0" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill={`url(#${gradId})`} />
      <path
        d="M24 35C24 35 13 28.2 13 20.2C13 16.2 16.2 13.5 20 13.5C22 13.5 23.2 14.6 24 16C24.8 14.6 26 13.5 28 13.5C31.8 13.5 35 16.2 35 20.2C35 28.2 24 35 24 35Z"
        fill="#FFFFFF"
      />
      <circle cx="20.5" cy="21" r="2.2" fill="#4D9CF0" />
      <circle cx="27.5" cy="21" r="2.2" fill="#45CBB0" />
    </svg>
  );
}

/**
 * Floating blue-to-mint caring couple heart emblem for the Welcome splash screen.
 */
export function WelcomeCareEmblem({
  className = "h-16 w-16",
}: {
  className?: string;
}) {
  const baseId = useId();
  const leftId = `${baseId}-left`;
  const rightId = `${baseId}-right`;
  return (
    <svg
      viewBox="0 0 80 76"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id={leftId}
          x1="8"
          y1="12"
          x2="42"
          y2="68"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#4495EC" />
          <stop offset="1" stopColor="#56B5EB" />
        </linearGradient>
        <linearGradient
          id={rightId}
          x1="38"
          y1="10"
          x2="72"
          y2="68"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#45C2C9" />
          <stop offset="1" stopColor="#45D4AE" />
        </linearGradient>
      </defs>
      {/* Left elder/mother silhouette (sky blue) forming left side of heart */}
      <circle cx="27.5" cy="18.5" r="7.2" fill={`url(#${leftId})`} />
      <path
        d="M21.5 14C19.5 13 17.6 14.2 17.8 16.2C18 17.8 19.6 18.6 21 18"
        fill={`url(#${leftId})`}
      />
      <path
        d="M11 35.5C11 26.8 17.5 22.8 24.5 24.8C30 26.4 33.8 31.6 38.2 38.6C39.2 40.2 38.2 42.3 36.4 42.3C33.4 42.3 30.8 40.3 28.4 38.5C24.5 35.6 21.6 36.8 21.6 41.2C21.6 48.2 28.4 55.6 38.8 63.2C39.5 63.7 39.2 64.9 38.3 64.9C24.4 61.5 11 49.4 11 35.5Z"
        fill={`url(#${leftId})`}
      />
      {/* Right younger son/caregiver silhouette (mint teal) forming right side of heart */}
      <circle cx="52.5" cy="17.5" r="7.6" fill={`url(#${rightId})`} />
      <path
        d="M69 35.5C69 26.2 62.2 22.4 55.2 24.6C49.5 26.4 45.6 31.8 41.2 39.2C40.2 40.9 41.3 43 43.2 43C46.4 43 49.2 40.8 51.6 39C55.4 36.2 58.2 37.4 58.2 41.6C58.2 48.4 51.6 55.6 41.2 63.2C40.5 63.7 40.8 64.9 41.7 64.9C55.6 61.5 69 49.4 69 35.5Z"
        fill={`url(#${rightId})`}
      />
    </svg>
  );
}

export function WellnessScoreRing({
  score,
  label,
  statusText,
}: {
  score: number;
  label: string;
  statusText: string;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  // 270-degree open arc matching the reference design
  const arcLength = circumference * 0.75;
  const filled = arcLength * (clamped / 100);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative h-36 w-36 flex items-center justify-center">
        <svg
          viewBox="0 0 132 132"
          className="h-full w-full -rotate-[225deg]"
          aria-hidden="true"
        >
          {/* Background track */}
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="#DCEEFB"
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
          />
          {/* Progress arc */}
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="#4A9AEF"
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${circumference}`}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-serif text-4xl font-semibold text-ink tracking-tight leading-none">
            {clamped}
          </span>
        </div>
      </div>
      <div className="-mt-3 text-center">
        <p className="text-sm font-semibold text-ink">{label}</p>
        <p className="text-xs font-medium text-brand mt-0.5">{statusText}</p>
      </div>
    </div>
  );
}

export function MoodSunburstIllustration({
  mood = "good",
}: {
  mood?: "great" | "good" | "okay" | "tired";
}) {
  return (
    <svg
      viewBox="0 0 84 84"
      fill="none"
      aria-hidden="true"
      className="h-20 w-20 shrink-0"
    >
      <circle cx="42" cy="42" r="38" fill="#F8DEC6" opacity="0.65" />
      <circle cx="42" cy="42" r="28" fill="#F4C796" opacity="0.55" />
      <circle cx="42" cy="42" r="21" fill="#F4C07A" />
      <circle cx="35" cy="39" r="2.4" fill="#2A342E" />
      <circle cx="49" cy="39" r="2.4" fill="#2A342E" />
      {mood === "great" || mood === "good" ? (
        <path
          d="M34 46.5C36.2 50 47.8 50 50 46.5"
          stroke="#2A342E"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : mood === "okay" ? (
        <path
          d="M35 47.5H49"
          stroke="#2A342E"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M35 49C37.5 46.5 46.5 46.5 49 49"
          stroke="#2A342E"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function WalkingShoeIllustration() {
  return (
    <svg
      viewBox="0 0 112 76"
      fill="none"
      aria-hidden="true"
      className="h-16 w-24 shrink-0"
    >
      <ellipse cx="58" cy="67" rx="44" ry="5" fill="#E8DCCE" />
      <path
        d="M22 48C22 36 28 24 38 22C45 21 49 28 56 32C66 37 82 39 92 43C97 45 99 51 98 56C97 60 93 62 86 62H28C23 62 22 57 22 48Z"
        fill="#E5A24C"
      />
      <path
        d="M22 55H98C98 59.5 94 62 87 62H28C23.5 62 22 59 22 55Z"
        fill="#FFFDF9"
        stroke="#D4C5B4"
        strokeWidth="1.5"
      />
      <path
        d="M52 29L60 35M58 34L66 39M65 37L72 41"
        stroke="#FFFDF9"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M36 44C45 44 52 48 64 49"
        stroke="#FFFDF9"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

export function NatureWalkIllustration() {
  return (
    <svg
      viewBox="0 0 110 82"
      fill="none"
      aria-hidden="true"
      className="h-18 w-24 shrink-0"
    >
      <circle cx="84" cy="20" r="9" fill="#F3C98B" opacity="0.85" />
      <path
        d="M8 74C22 58 46 56 68 62C84 66 96 62 104 58V74H8Z"
        fill="#C9D8B6"
      />
      <path
        d="M36 74C52 60 76 58 104 64V74H36Z"
        fill="#A4BC8E"
      />
      {/* Tree 1 */}
      <rect x="33" y="42" width="5" height="24" rx="2" fill="#8C6D52" />
      <circle cx="35.5" cy="34" r="14" fill="#81A074" />
      <circle cx="44" cy="39" r="9" fill="#9BB68C" />
      {/* Tree 2 */}
      <rect x="74" y="48" width="4" height="18" rx="2" fill="#8C6D52" />
      <circle cx="76" cy="42" r="10" fill="#6F9065" />
    </svg>
  );
}
