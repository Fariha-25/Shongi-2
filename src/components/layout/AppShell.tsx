"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Gamepad2,
  HeartPulse,
  Home,
  Languages,
  LifeBuoy,
  MessageCircle,
  Pill,
  ScanLine,
  ShieldAlert,
  ShoppingBasket,
  Type,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/illustrations/BrandArtwork";
import { SosBroadcastModal } from "@/features/parent/SosBroadcastModal";
import { useShongi } from "@/lib/store";

interface AppShellProps {
  children: React.ReactNode;
  mobileTitle?: string;
  showMobileBack?: boolean;
  mobileRightAction?: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { state, setLanguage, updateA11y, toast } = useShongi();
  const [sosOpen, setSosOpen] = useState(false);
  const [helpSheetOpen, setHelpSheetOpen] = useState(false);

  const isBn = state.profile.language === "bn";

  // 4 Primary Tabs + 5th "Help is Here (24)" Menu — matches Dribbble ElderNet bottom bar!
  const primaryTabs = [
    { href: "/", label: isBn ? "হোম" : "Home", icon: Home },
    {
      href: "/services",
      label: isBn ? "কথা" : "Talk",
      icon: MessageCircle,
    },
    {
      href: "/parent",
      label: isBn ? "ওষুধ" : "Meds",
      icon: Pill,
    },
    {
      href: "/bazar",
      label: isBn ? "বাজার" : "Bazar",
      icon: ShoppingBasket,
    },
  ];

  const desktopNav = [
    ...primaryTabs,
    { href: "/health", label: isBn ? "খাবার" : "Food", icon: Utensils },
    { href: "/connect", label: isBn ? "পরিবার" : "Family", icon: Users },
  ];

  // Exact 6 sky-blue tiles inside the curved "Help is Here" sheet from Dribbble mockup
  const helpTiles = [
    {
      href: "/health",
      label: isBn ? "খাবার" : "Food",
      icon: Utensils,
    },
    {
      href: "/parent",
      label: isBn ? "ওষুধ" : "Medicines",
      icon: Pill,
    },
    {
      href: "/scan",
      label: isBn ? "প্রেসক্রিপশন" : "Scan Rx",
      icon: ScanLine,
    },
    {
      href: "/nutrition",
      label: isBn ? "পুষ্টি" : "Nutrition",
      icon: HeartPulse,
    },
    {
      href: "/connect",
      label: isBn ? "পরিবার" : "Family",
      icon: Users,
    },
    {
      href: "/services?tab=care",
      label: isBn ? "খেলা" : "Brain Games",
      icon: Gamepad2,
    },
  ];

  return (
    <div className="min-h-dvh flex flex-col md:flex-row text-ink">
      {/* Desktop Calm Luminous White Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex md:flex-col md:w-68 lg:w-72 shrink-0 bg-surface/95 backdrop-blur-md border-r border-border-soft px-5 py-7 sticky top-0 h-dvh justify-between"
      >
        <div className="space-y-7">
          <Link
            href="/"
            className="flex items-center gap-3 px-2 py-1 rounded-2xl hover:bg-canvas transition-colors"
          >
            <BrandLogo className="h-11 w-11 shrink-0" />
            <span className="text-3xl font-extrabold tracking-tight text-ink leading-none">
              Shongi
            </span>
          </Link>

          <nav className="space-y-1.5">
            {desktopNav.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3.5 min-h-13 px-4 rounded-full text-lg font-bold transition-all ${
                    active
                      ? "elder-gradient text-white shadow-md"
                      : "text-ink-secondary hover:bg-canvas hover:text-ink"
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={2.2} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-border-soft">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                setLanguage(state.profile.language === "en" ? "bn" : "en")
              }
              className="min-h-12 rounded-full bg-canvas border border-border-soft px-3 text-base font-bold text-ink flex items-center justify-center gap-1.5 hover:bg-sky-soft cursor-pointer"
            >
              <Languages className="h-5 w-5 text-brand" />
              <span>{isBn ? "EN" : "বাংলা"}</span>
            </button>
            <button
              type="button"
              onClick={() => updateA11y({ largeText: !state.a11y.largeText })}
              aria-pressed={state.a11y.largeText}
              className={`min-h-12 rounded-full border px-3 text-base font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                state.a11y.largeText
                  ? "bg-sky-soft border-brand text-brand"
                  : "bg-canvas border-border-soft text-ink hover:bg-sky-soft"
              }`}
            >
              <Type className="h-5 w-5" />
              <span>A+</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSosOpen(true)}
            className="w-full min-h-14 rounded-full bg-[#D93B3B] hover:bg-[#BC2B2B] text-white text-base font-extrabold px-4 flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <ShieldAlert className="h-5 w-5" />
            <span>{isBn ? "জরুরি SOS" : "Emergency SOS"}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area — Headerless, airy, large-print */}
      <main
        id="main-content"
        className="flex-1 min-w-0 w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-9 pt-5 md:pt-8 pb-32 md:pb-14"
      >
        {children}
      </main>

      {/* ================================================================
          MOBILE SIGNATURE CONNECTED PILL-WAVE BOTTOM BAR (Dribbble Style)
         ================================================================ */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-3 inset-x-3 z-30 max-w-md mx-auto pb-safe"
      >
        <div className="elder-gradient rounded-full p-2 shadow-[0_12px_30px_rgba(68,158,236,0.35)] flex items-center justify-between gap-1">
          {primaryTabs.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                aria-label={item.label}
                className={`min-h-12 rounded-full flex items-center justify-center gap-2 transition-all ${
                  active
                    ? "bg-white text-ink font-extrabold px-5 shadow-sm"
                    : "w-12 text-white/95 hover:bg-white/15"
                }`}
              >
                <Icon className="h-6 w-6 shrink-0" strokeWidth={2.2} />
                {active && <span className="text-base leading-none">{item.label}</span>}
              </Link>
            );
          })}

          {/* Rightmost 24/7 "Help is Here" Bubble Trigger */}
          <button
            type="button"
            onClick={() => setHelpSheetOpen((v) => !v)}
            aria-label="Help is Here menu"
            aria-expanded={helpSheetOpen}
            className={`min-h-12 w-12 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
              helpSheetOpen
                ? "bg-white text-[#45CBB0] shadow-sm"
                : "bg-white/20 text-white hover:bg-white/30"
            }`}
          >
            <LifeBuoy className="h-6 w-6" strokeWidth={2.3} />
          </button>
        </div>
      </nav>

      {/* ================================================================
          CURVED WHITE "Help is Here" 6-TILE POPUP (Right Dribbble Phone!)
         ================================================================ */}
      {helpSheetOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/35 backdrop-blur-xs flex items-end md:items-center justify-center p-4 pb-24 md:pb-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHelpSheetOpen(false);
          }}
        >
          <div className="w-full max-w-sm rounded-[2.75rem] bg-white p-6 shadow-2xl border border-border-soft space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-ink mx-auto pl-8">
                Help is <span className="text-brand">Here</span>
              </h2>
              <button
                type="button"
                onClick={() => setHelpSheetOpen(false)}
                aria-label="Close help menu"
                className="h-10 w-10 rounded-full bg-canvas text-ink flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 2x3 Solid Sky-Blue Rounded Tiles */}
            <div className="grid grid-cols-2 gap-3.5">
              {helpTiles.map(({ href, label, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setHelpSheetOpen(false)}
                  className="rounded-[1.75rem] bg-[#4E9BEF] hover:bg-[#3A89DF] text-white p-5 min-h-28 flex flex-col items-center justify-center gap-2 text-center shadow-sm transition-transform active:scale-95"
                >
                  <Icon className="h-7 w-7" strokeWidth={2.2} />
                  <span className="text-base font-bold leading-tight">
                    {label}
                  </span>
                </Link>
              ))}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setHelpSheetOpen(false);
                  setSosOpen(true);
                }}
                className="w-full min-h-14 rounded-full bg-[#D93B3B] text-white text-lg font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <ShieldAlert className="h-5 w-5" />
                <span>{isBn ? "জরুরি SOS" : "Emergency SOS"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Mobile Red SOS Floating Pill */}
      <button
        type="button"
        onClick={() => setSosOpen(true)}
        aria-label="Emergency SOS"
        className="md:hidden fixed right-4 bottom-24 z-30 min-h-12 px-4 rounded-full bg-[#D93B3B] text-white font-extrabold text-sm flex items-center gap-1.5 shadow-lg ring-4 ring-white active:scale-95 cursor-pointer"
      >
        <ShieldAlert className="h-5 w-5 shrink-0" />
        <span>SOS</span>
      </button>

      {/* 1-Tap Red SOS Emergency Broadcast Modal */}
      <SosBroadcastModal open={sosOpen} onClose={() => setSosOpen(false)} />

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-26 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3.5 rounded-full elder-gradient text-white text-base font-bold shadow-lg max-w-[90vw] text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
