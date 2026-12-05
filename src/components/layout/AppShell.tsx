"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Contrast,
  Gamepad2,
  HeartPulse,
  Home,
  Languages,
  LayoutGrid,
  MessageCircle,
  PauseCircle,
  Pill,
  ScanLine,
  Settings,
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
  fixedViewport?: boolean;
}

const MORE_PATHS = ["/health", "/nutrition", "/connect", "/scan", "/profile"];

export function AppShell({
  children,
  showMobileBack = false,
  mobileRightAction,
  fixedViewport = false,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, setLanguage, updateA11y, toast } = useShongi();
  const [sosOpen, setSosOpen] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);

  const moreCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const moreTriggerRef = useRef<HTMLButtonElement | null>(null);

  const isBn = state.profile.language === "bn";

  useEffect(() => {
    if (!moreSheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const triggerEl = moreTriggerRef.current;

    const raf = requestAnimationFrame(() => {
      moreCloseBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreSheetOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      triggerEl?.focus();
    };
  }, [moreSheetOpen]);

  // 4 Primary Tabs + 5th "More" Sheet Trigger on mobile & tablet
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

  // Secondary destinations inside the accessible "More" drawer
  const moreNavTiles = [
    {
      href: "/health",
      label: isBn ? "খাবার" : "Food",
      icon: Utensils,
      tone: "bg-sky-soft text-brand-ink border-border-soft",
    },
    {
      href: "/connect",
      label: isBn ? "পরিবার" : "Family",
      icon: Users,
      tone: "bg-sage-soft text-mint-ink border-[#C6ECE0]",
    },
    {
      href: "/scan",
      label: isBn ? "প্রেসক্রিপশন" : "Scan Rx",
      icon: ScanLine,
      tone: "bg-lavender-soft text-[#3D3470] border-[#D8DDF8]",
    },
    {
      href: "/nutrition",
      label: isBn ? "পুষ্টি" : "Nutrition",
      icon: HeartPulse,
      tone: "bg-amber-soft text-[#7A4F16] border-[#F4DEC0]",
    },
    {
      href: "/services?tab=care",
      label: isBn ? "খেলা" : "Brain Games",
      icon: Gamepad2,
      tone: "bg-rose-soft text-[#8C2F39] border-[#F6D5DA]",
    },
    {
      href: "/profile",
      label: isBn ? "সেটিংস" : "Settings",
      icon: Settings,
      tone: "bg-canvas text-ink border-border-soft",
    },
  ];

  const isMoreRouteActive = MORE_PATHS.some((p) => pathname.startsWith(p));

  return (
    <div
      className={`${
        fixedViewport ? "h-dvh overflow-hidden" : "min-h-dvh"
      } flex flex-col lg:flex-row text-ink`}
    >
      {/* WCAG Keyboard Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:px-4 focus:py-3 focus:rounded-full focus:bg-brand-ink focus:text-white focus:font-bold focus:shadow-lg"
      >
        {isBn ? "মূল অংশে যান" : "Skip to main content"}
      </a>

      {/* Desktop Calm Luminous White Sidebar (>= 1024px) */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 bg-surface/95 backdrop-blur-md border-r border-border-soft px-5 py-7 sticky top-0 h-dvh justify-between lg:overflow-y-auto"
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
                  ? "bg-sky-soft border-brand text-brand-ink"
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

      {/* Mobile & Tablet Content Column */}
      <div
        className={`flex-1 min-w-0 flex flex-col ${
          fixedViewport ? "min-h-0 overflow-hidden" : ""
        }`}
      >
        {/* Compact Sticky Mobile & Tablet Header (< 1024px) */}
        <header className="lg:hidden shrink-0 sticky top-0 z-20 bg-surface/95 backdrop-blur-md border-b border-border-soft pt-safe">
          <div className="max-w-5xl mx-auto px-3 min-[360px]:px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 min-w-0">
              {showMobileBack && pathname !== "/" && (
                <button
                  type="button"
                  onClick={() => router.back()}
                  aria-label={isBn ? "পেছনে যান" : "Go back"}
                  className="min-h-12 min-w-11 -ml-1.5 rounded-full text-ink hover:bg-canvas flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="h-5 w-5" strokeWidth={2.3} />
                </button>
              )}
              <Link
                href="/"
                className="min-h-12 flex items-center gap-1.5 min-[360px]:gap-2 rounded-2xl pr-1 min-w-0"
              >
                <BrandLogo className="h-8 w-8 min-[360px]:h-9 min-[360px]:w-9 shrink-0" />
                <span className="text-[1.15rem] min-[360px]:text-xl sm:text-2xl font-extrabold tracking-tight text-ink leading-none">
                  Shongi
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {mobileRightAction}
              <button
                type="button"
                onClick={() =>
                  setLanguage(state.profile.language === "en" ? "bn" : "en")
                }
                aria-label={
                  isBn ? "Switch language to English" : "ভাষা বাংলায় পরিবর্তন করুন"
                }
                className="min-h-12 px-2.5 min-[360px]:px-3.5 rounded-full bg-canvas border border-border-soft text-xs min-[360px]:text-sm font-extrabold text-ink inline-flex items-center justify-center gap-1 min-[360px]:gap-1.5 hover:bg-sky-soft transition-colors cursor-pointer"
              >
                <Languages className="h-4 w-4 text-brand-ink shrink-0" />
                <span className="leading-none">{isBn ? "EN" : "বাংলা"}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  updateA11y({ largeText: !state.a11y.largeText })
                }
                aria-pressed={state.a11y.largeText}
                aria-label={
                  isBn
                    ? "লেখা বড় বা স্বাভাবিক করুন"
                    : "Toggle larger text size"
                }
                className={`min-h-12 min-w-12 px-2.5 min-[360px]:px-3 rounded-full border text-xs min-[360px]:text-sm font-extrabold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  state.a11y.largeText
                    ? "bg-sky-soft border-brand text-brand-ink"
                    : "bg-canvas border-border-soft text-ink hover:bg-sky-soft"
                }`}
              >
                <Type className="h-4 w-4 shrink-0" />
                <span className="leading-none">A+</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main
          id="main-content"
          className={
            fixedViewport
              ? "flex-1 min-w-0 min-h-0 w-full max-w-5xl mx-auto px-3.5 min-[360px]:px-4 sm:px-6 lg:px-8 xl:px-9 pt-2 sm:pt-3.5 lg:pt-5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-6 flex flex-col overflow-hidden"
              : "flex-1 min-w-0 w-full max-w-5xl mx-auto px-3.5 min-[360px]:px-4 sm:px-6 lg:px-8 xl:px-9 pt-4 sm:pt-5 lg:pt-8 pb-main-safe lg:pb-14"
          }
        >
          {children}
        </main>
      </div>

      {/* ================================================================
          MOBILE & TABLET FIXED 5-TAB BOTTOM NAVIGATION (< 1024px)
          Home · Talk · Meds · Bazar · More
         ================================================================ */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/96 backdrop-blur-lg border-t border-border-soft shadow-[0_-6px_24px_rgba(45,118,186,0.10)] pb-safe"
      >
        <div className="max-w-2xl mx-auto px-1 sm:px-3 pt-1.5 grid grid-cols-5 gap-0.5 sm:gap-2">
          {primaryTabs.map((item) => {
            const Icon = item.icon;
            const active =
              !moreSheetOpen &&
              (item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreSheetOpen(false)}
                aria-current={active ? "page" : undefined}
                className="min-h-[54px] min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 px-0.5 py-1 transition-colors"
              >
                <span
                  className={`px-3 py-1 rounded-full flex items-center justify-center transition-all ${
                    active
                      ? "elder-gradient text-white shadow-xs"
                      : "text-ink-secondary"
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={2.2} />
                </span>
                <span
                  className={`text-[clamp(11px,3vw,13px)] leading-tight tracking-tight truncate max-w-full ${
                    active
                      ? "font-extrabold text-brand-ink"
                      : "font-semibold text-ink-secondary"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}

          {/* 5th Tab: More */}
          <button
            ref={moreTriggerRef}
            type="button"
            onClick={() => setMoreSheetOpen((v) => !v)}
            aria-expanded={moreSheetOpen}
            aria-haspopup="dialog"
            className="min-h-[54px] min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 px-0.5 py-1 transition-colors cursor-pointer"
          >
            <span
              className={`px-3 py-1 rounded-full flex items-center justify-center transition-all ${
                moreSheetOpen || isMoreRouteActive
                  ? "elder-gradient text-white shadow-xs"
                  : "text-ink-secondary"
              }`}
            >
              <LayoutGrid className="h-5 w-5 shrink-0" strokeWidth={2.2} />
            </span>
            <span
              className={`text-[clamp(11px,3vw,13px)] leading-tight tracking-tight truncate max-w-full ${
                moreSheetOpen || isMoreRouteActive
                  ? "font-extrabold text-brand-ink"
                  : "font-semibold text-ink-secondary"
              }`}
            >
              {isBn ? "আরও" : "More"}
            </span>
          </button>
        </div>
      </nav>

      {/* ================================================================
          ACCESSIBLE "MORE" DRAWER: Food, Family, Scan Rx, Language, Text Size, SOS
         ================================================================ */}
      {moreSheetOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px] flex items-end lg:items-center justify-center p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMoreSheetOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="more-menu-heading"
            className="w-full max-w-lg rounded-t-[2rem] sm:rounded-[2rem] bg-surface border border-border-soft shadow-2xl max-h-[85dvh] overflow-y-auto overscroll-contain p-4 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-5"
          >
            <div
              aria-hidden="true"
              className="sm:hidden h-1.5 w-12 rounded-full bg-border-soft mx-auto -mt-1"
            />

            <div className="flex items-center justify-between gap-3">
              <h2
                id="more-menu-heading"
                className="text-xl sm:text-2xl font-extrabold text-ink min-w-0 truncate"
              >
                {isBn ? "আরও সেবা ও সেটিংস" : "More & Settings"}
              </h2>
              <button
                ref={moreCloseBtnRef}
                type="button"
                onClick={() => setMoreSheetOpen(false)}
                aria-label={isBn ? "মেনু বন্ধ করুন" : "Close more menu"}
                className="min-h-12 min-w-12 rounded-full bg-canvas border border-border-soft text-ink flex items-center justify-center hover:bg-sky-soft cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Secondary Destinations Grid */}
            <div className="shongi-quick-grid grid grid-cols-1 min-[350px]:grid-cols-2 gap-3">
              {moreNavTiles.map(({ href, label, icon: Icon, tone }) => {
                const baseHref = href.split("?")[0];
                const isActive =
                  href === "/services?tab=care"
                    ? pathname === "/services"
                    : pathname.startsWith(baseHref);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMoreSheetOpen(false)}
                    className={`min-h-16 p-3 sm:p-3.5 rounded-2xl border flex items-center gap-2.5 sm:gap-3 text-left transition-all active:scale-[0.98] min-w-0 ${
                      isActive
                        ? "elder-gradient text-white border-transparent shadow-sm"
                        : `${tone} hover:brightness-97`
                    }`}
                  >
                    <span
                      className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isActive ? "bg-white/20 text-white" : "bg-surface/90"
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2.2} />
                    </span>
                    <span className="text-[clamp(0.85rem,3.6vw,1rem)] font-extrabold leading-tight break-words min-w-0">
                      {label}
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Quick Language & Accessibility Controls */}
            <div className="rounded-2xl bg-canvas border border-border-soft p-3.5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-ink-secondary">
                <Languages className="h-4 w-4 text-brand-ink shrink-0" />
                <span>{isBn ? "ভাষা ও পড়ার সুবিধা" : "Language & Reading"}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  aria-pressed={state.profile.language === "en"}
                  className={`min-h-12 rounded-xl text-sm font-extrabold border transition-colors cursor-pointer ${
                    state.profile.language === "en"
                      ? "elder-gradient text-white border-transparent shadow-xs"
                      : "bg-surface border-border-soft text-ink hover:bg-sky-soft"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("bn")}
                  aria-pressed={state.profile.language === "bn"}
                  className={`min-h-12 rounded-xl text-sm font-extrabold border transition-colors cursor-pointer ${
                    state.profile.language === "bn"
                      ? "elder-gradient text-white border-transparent shadow-xs"
                      : "bg-surface border-border-soft text-ink hover:bg-sky-soft"
                  }`}
                >
                  বাংলা
                </button>
              </div>

              <div className="space-y-2">
                {[
                  {
                    key: "largeText" as const,
                    label: isBn ? "বড় লেখা (A+)" : "Larger Text (A+)",
                    checked: state.a11y.largeText,
                    Icon: Type,
                  },
                  {
                    key: "highContrast" as const,
                    label: isBn ? "বেশি কনট্রাস্ট" : "High Contrast",
                    checked: state.a11y.highContrast,
                    Icon: Contrast,
                  },
                  {
                    key: "reducedMotion" as const,
                    label: isBn ? "কম অ্যানিমেশন" : "Less Motion",
                    checked: state.a11y.reducedMotion,
                    Icon: PauseCircle,
                  },
                ].map(({ key, label, checked, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => updateA11y({ [key]: !checked })}
                    className={`w-full min-h-12 rounded-xl border px-3.5 py-2 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      checked
                        ? "bg-sky-soft border-brand text-ink"
                        : "bg-surface border-border-soft text-ink hover:bg-sky-soft/60"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-sm font-bold min-w-0">
                      <Icon className="h-4 w-4 text-brand-ink shrink-0" />
                      <span className="truncate">{label}</span>
                    </span>
                    <span
                      className={`h-6 w-11 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                        checked
                          ? "bg-brand justify-end"
                          : "bg-[#C7D7E6] justify-start"
                      }`}
                    >
                      <span className="h-5 w-5 rounded-full bg-white shadow-xs" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Emergency SOS CTA */}
            <button
              type="button"
              onClick={() => {
                setMoreSheetOpen(false);
                setSosOpen(true);
              }}
              className="w-full min-h-14 rounded-2xl bg-[#C82828] hover:bg-[#A91F1F] text-white text-base font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <span>{isBn ? "জরুরি SOS" : "Emergency SOS"}</span>
            </button>
          </div>
        </div>
      )}

      {/* 1-Tap Red SOS Emergency Broadcast Modal */}
      <SosBroadcastModal open={sosOpen} onClose={() => setSosOpen(false)} />

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] lg:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[min(calc(100vw-2rem),26rem)] px-5 py-3.5 rounded-full elder-gradient text-white text-sm sm:text-base font-bold shadow-lg text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
