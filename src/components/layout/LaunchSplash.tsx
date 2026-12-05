"use client";

import React, { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Download } from "lucide-react";
import { WelcomeCareEmblem } from "@/components/illustrations/BrandArtwork";
import { usePwa } from "@/components/pwa/PwaProvider";
import { SlideToUnlock } from "@/components/ui/SlideToUnlock";

/**
 * Full-screen Welcome splash modeled 1:1 after the ElderNet Dribbble screen:
 * floating blue-to-mint care emblem + "Shongi", seamless hands photo over soft
 * circular halo, "Welcome to Shongi Family", tiny pill indicator, and interactive
 * Slide-to-Unlock control. Always shown on load/refresh.
 */
export function LaunchSplash() {
  const pathname = usePathname();
  const { canInstall, isInstalled, promptInstall } = usePwa();
  const [dismissed, setDismissed] = useState(false);
  const [closing, setClosing] = useState(false);

  const visible = !dismissed && pathname !== "/welcome";

  function dismissSplash() {
    setClosing(true);
    setTimeout(() => {
      setDismissed(true);
      setClosing(false);
    }, 240);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Shongi Family"
      className={`fixed inset-0 z-[100] flex flex-col p-3 sm:p-8 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-gradient-to-br from-[#DEEEFD] via-[#F2FBF9] to-[#D6F7EE] transition-opacity duration-250 overflow-y-auto ${
        closing ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Responsive Card: Exact Mobile App Card (< lg) & Clean Website Split Hero (>= lg) */}
      <div className="my-auto mx-auto relative w-full max-w-[400px] lg:max-w-5xl rounded-[2rem] sm:rounded-[2.6rem] bg-white border border-white/90 shadow-[0_26px_70px_rgba(68,158,236,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
        {/* Top/Side pale sky-blue to mint-aqua mist matching the Dribbble top glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-gradient-to-r from-[#E6F3FF]/90 via-[#EFF9FC]/70 to-[#DCF9F0]/90 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />

        {/* Soft pale circular halo centered behind logo & hands (mobile) */}
        <div
          aria-hidden="true"
          className="lg:hidden pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 h-[min(310px,82vw)] w-[min(310px,82vw)] rounded-full bg-[#F5F7FA]/85"
        />

        {/* Left / Mobile Single-Column Content */}
        <div className="relative z-10 lg:col-span-6 pt-6 pb-6 sm:pt-10 sm:pb-9 px-5 sm:px-8 lg:p-14 flex flex-col items-center lg:items-start text-center lg:text-left">
          {/* Floating Emblem + Bold Wordmark */}
          <div className="flex flex-col lg:flex-row items-center gap-1.5 lg:gap-3.5">
            <WelcomeCareEmblem className="h-[60px] w-[64px] sm:h-[68px] sm:w-[72px] lg:h-16 lg:w-16" />
            <span className="text-[1.75rem] sm:text-[1.9rem] lg:text-[2.1rem] font-extrabold tracking-tight text-[#1E242B] leading-none">
              Shongi
            </span>
          </div>

          {/* Mobile Edge-to-Edge Seamless Hands Photo over Soft Circle Halo */}
          <div className="lg:hidden relative w-[calc(100%+2.5rem)] -mx-5 sm:w-[calc(100%+4rem)] sm:-mx-8 my-3 sm:my-5 aspect-[16/11] max-h-[34dvh] overflow-hidden">
            <Image
              src="/images/splash-son-mother-hands.jpg"
              alt="Younger son's hands gently holding his elderly mother's hands"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center mix-blend-multiply"
            />
          </div>

          {/* Clean Dribbble Typography: light/regular + bold sky-blue accent */}
          <h1 className="mt-1 sm:mt-2 lg:mt-8 text-[clamp(1.65rem,7vw,2.25rem)] lg:text-[2.9rem] font-light text-[#232A32] leading-[1.2] tracking-tight">
            Welcome to{" "}
            <span className="font-extrabold text-[#4A9AEF]">Shongi</span>
            <span className="block text-[clamp(1.2rem,5vw,1.55rem)] lg:text-[2rem] font-normal text-[#2D3640] mt-1">
              Family
            </span>
          </h1>

          {/* Signature Tiny Outlined-to-Solid Pill Progress Bar */}
          <div
            aria-hidden="true"
            className="mt-4 mb-5 sm:mt-6 sm:mb-7 h-[7px] w-11 rounded-full border border-[#232A32]/75 bg-white overflow-hidden flex justify-end"
          >
            <span className="h-full w-1/2 rounded-full bg-[#232A32]" />
          </div>

          {/* Interactive Slide-to-Unlock Pill */}
          <div className="w-full flex flex-col items-center lg:items-start gap-3">
            <SlideToUnlock
              onUnlock={dismissSplash}
              label="Slide to unlock Shongi Family"
            />

            {canInstall && !isInstalled && (
              <button
                type="button"
                onClick={() => void promptInstall()}
                className="min-h-12 px-5 rounded-full bg-[#F4FAFE] border border-border-soft text-ink font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-sky-soft cursor-pointer"
              >
                <Download className="h-4 w-4 text-brand" />
                <span>Install App</span>
              </button>
            )}
          </div>
        </div>

        {/* Desktop Website Right Showcase with Matching Soft Circle Halo & Seamless Hands */}
        <div className="hidden lg:flex lg:col-span-6 relative min-h-[540px] items-center justify-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[400px] w-[400px] rounded-full bg-[#F5F7FA]/90"
          />
          <div className="relative w-full aspect-[4/3]">
            <Image
              src="/images/splash-son-mother-hands.jpg"
              alt="Younger son's hands gently holding his elderly mother's hands"
              fill
              priority
              sizes="50vw"
              className="object-contain object-center mix-blend-multiply"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
