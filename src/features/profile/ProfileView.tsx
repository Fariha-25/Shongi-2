"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Contrast,
  Download,
  Languages,
  LogIn,
  LogOut,
  PauseCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Type,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmergencyModal } from "@/components/modals/EmergencyModal";
import { usePwa } from "@/components/pwa/PwaProvider";
import { Modal } from "@/components/ui/Modal";
import { t } from "@/lib/i18n";
import { useShongi } from "@/lib/store";

export function ProfileView() {
  const {
    state,
    setLanguage,
    updateA11y,
    signInDemo,
    signOutDemo,
    resetDemoData,
    notify,
  } = useShongi();
  const { canInstall, isInstalled, promptInstall } = usePwa();
  const dict = t(state.profile.language);

  const [authOpen, setAuthOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [nameInput, setNameInput] = useState(state.profile.fullName);
  const [emailInput, setEmailInput] = useState(state.profile.email);

  async function handleInstall() {
    const res = await promptInstall();
    if (res === "accepted") {
      notify("Shongi is installing onto your device!");
    } else if (res === "unavailable") {
      notify(dict.profile.pwaHint);
    }
  }

  function handleDemoAuth(e: React.FormEvent) {
    e.preventDefault();
    signInDemo(nameInput, emailInput);
    setAuthOpen(false);
  }

  const a11yControls = [
    {
      key: "largeText" as const,
      title: dict.profile.largeText,
      desc: dict.profile.largeTextDesc,
      Icon: Type,
      checked: state.a11y.largeText,
    },
    {
      key: "highContrast" as const,
      title: dict.profile.highContrast,
      desc: dict.profile.highContrastDesc,
      Icon: Contrast,
      checked: state.a11y.highContrast,
    },
    {
      key: "reducedMotion" as const,
      title: dict.profile.reducedMotion,
      desc: dict.profile.reducedMotionDesc,
      Icon: PauseCircle,
      checked: state.a11y.reducedMotion,
    },
  ];

  return (
    <AppShell mobileTitle={dict.profile.title} showMobileBack>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-ink">
            {dict.profile.title}
          </h1>
          <p className="text-sm text-ink-secondary mt-0.5">
            Personalize text size, contrast, language, and app installation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Account + Reading & Comfort */}
          <div className="lg:col-span-7 space-y-6">
            {/* Profile Hero Card */}
            <section className="shongi-peach-card rounded-[1.75rem] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-brand text-white font-serif text-2xl font-semibold flex items-center justify-center shadow-sm">
                  {state.profile.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-ink">
                    {state.profile.fullName}
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    {state.profile.isSignedIn
                      ? state.profile.email
                      : dict.profile.demoMode}
                  </p>
                </div>
              </div>

              {state.profile.isSignedIn ? (
                <button
                  type="button"
                  onClick={signOutDemo}
                  className="min-h-11 px-5 rounded-full bg-surface border border-[#E7C9B0] text-sm font-semibold text-ink inline-flex items-center gap-2 hover:bg-canvas cursor-pointer"
                >
                  <LogOut className="h-4 w-4 text-brand" />
                  <span>{dict.profile.signOutBtn}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="min-h-11 px-5 rounded-full bg-brand text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-brand-hover cursor-pointer"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{dict.profile.signInBtn}</span>
                </button>
              )}
            </section>

            {/* Reading & Comfort Accessibility Toggles */}
            <section className="shongi-card rounded-[1.75rem] p-5 sm:p-6 space-y-4">
              <h2 className="font-serif text-xl font-semibold text-ink">
                {dict.profile.readingComfort}
              </h2>

              <div className="space-y-3">
                {a11yControls.map(({ key, title, desc, Icon, checked }) => (
                  <button
                    key={key}
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => updateA11y({ [key]: !checked })}
                    className={`w-full rounded-2xl border p-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                      checked
                        ? "bg-sage-soft border-brand"
                        : "bg-canvas border-border-soft hover:bg-peach-soft/60"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="h-10 w-10 rounded-xl bg-surface flex items-center justify-center text-brand shrink-0">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-bold text-base text-ink">{title}</p>
                        <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
                          {desc}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`h-7 w-12 rounded-full p-1 transition-colors shrink-0 flex items-center ${
                        checked ? "bg-brand justify-end" : "bg-[#D5CCC0] justify-start"
                      }`}
                    >
                      <span className="h-5 w-5 rounded-full bg-white shadow-xs" />
                    </span>
                  </button>
                ))}
              </div>

              <div className="rounded-2xl bg-canvas border border-border-soft p-4 text-sm text-ink">
                <strong>Live Preview:</strong> Your next check-in with Emma is
                at 4:00 PM today.
              </div>
            </section>
          </div>

          {/* Right Column: Language, PWA Install, Emergency & Utilities */}
          <div className="lg:col-span-5 space-y-6">
            {/* Language Switcher */}
            <section className="shongi-card rounded-[1.75rem] p-5 sm:p-6 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <Languages className="h-5 w-5 text-brand" />
                <h2 className="font-serif text-xl font-semibold text-ink">
                  {dict.profile.languageTitle}
                </h2>
              </div>
              <p className="text-sm text-ink-secondary">
                {dict.profile.languageDesc}
              </p>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`min-h-12 rounded-2xl font-semibold border transition-colors cursor-pointer ${
                    state.profile.language === "en"
                      ? "bg-brand text-white border-brand"
                      : "bg-canvas border-border-soft text-ink hover:bg-peach-soft"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("bn")}
                  className={`min-h-12 rounded-2xl font-semibold border transition-colors cursor-pointer ${
                    state.profile.language === "bn"
                      ? "bg-brand text-white border-brand"
                      : "bg-canvas border-border-soft text-ink hover:bg-peach-soft"
                  }`}
                >
                  বাংলা (Bangla)
                </button>
              </div>
            </section>

            {/* Progressive Web App Install Card */}
            <section className="shongi-card rounded-[1.75rem] p-5 sm:p-6 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <Download className="h-5 w-5 text-brand" />
                <h2 className="font-serif text-xl font-semibold text-ink">
                  {dict.profile.pwaTitle}
                </h2>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {dict.profile.pwaDesc}
              </p>
              <button
                type="button"
                onClick={handleInstall}
                disabled={isInstalled}
                className={`w-full min-h-12 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-colors ${
                  isInstalled
                    ? "bg-sage-soft text-brand cursor-default"
                    : "bg-brand text-white hover:bg-brand-hover cursor-pointer"
                }`}
              >
                <Download className="h-4 w-4" />
                <span>
                  {isInstalled
                    ? dict.profile.pwaInstalled
                    : canInstall
                      ? dict.profile.pwaInstallBtn
                      : dict.profile.pwaInstallBtn}
                </span>
              </button>
              <p className="text-xs text-ink-muted leading-relaxed">
                {dict.profile.pwaHint}
              </p>
            </section>

            {/* Emergency Contact & Utilities */}
            <section className="shongi-card rounded-[1.75rem] p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-ink">
                  {dict.profile.emergencyTitle}
                </h2>
                <ShieldCheck className="h-5 w-5 text-brand" />
              </div>
              <div className="rounded-2xl bg-canvas border border-border-soft p-3.5 text-sm">
                <p className="font-bold text-ink">
                  {state.emergencyContact.name || "Not set"}{" "}
                  {state.emergencyContact.relationship && (
                    <span className="font-normal text-ink-secondary">
                      ({state.emergencyContact.relationship})
                    </span>
                  )}
                </p>
                <p className="text-brand font-medium mt-0.5">
                  {state.emergencyContact.phone || "Add phone number"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEmergencyOpen(true)}
                className="w-full min-h-12 rounded-2xl bg-danger-soft text-danger font-semibold flex items-center justify-center gap-2 hover:bg-danger hover:text-white transition-colors cursor-pointer"
              >
                <AlertTriangle className="h-4 w-4" />
                <span>Manage Emergency Contact</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-border-soft">
                <Link
                  href="/welcome"
                  className="min-h-11 rounded-xl bg-canvas border border-border-soft text-xs font-semibold text-ink flex items-center justify-center gap-1.5 hover:bg-peach-soft"
                >
                  <Sparkles className="h-3.5 w-3.5 text-brand" />
                  <span>{dict.profile.viewWelcome}</span>
                </Link>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="min-h-11 rounded-xl bg-canvas border border-border-soft text-xs font-semibold text-ink-secondary flex items-center justify-center gap-1.5 hover:text-ink cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{dict.profile.resetDemo}</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Demo Auth Modal */}
      <Modal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        title="Personalize Your Profile"
      >
        <form onSubmit={handleDemoAuth} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-ink">Full Name</span>
            <input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              required
              className="w-full min-h-12 rounded-xl bg-canvas border border-border-soft px-4 text-base text-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-ink">Email</span>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
              className="w-full min-h-12 rounded-xl bg-canvas border border-border-soft px-4 text-base text-ink"
            />
          </label>
          <button
            type="submit"
            className="w-full min-h-13 rounded-2xl bg-brand text-white font-semibold hover:bg-brand-hover cursor-pointer"
          >
            Save Profile
          </button>
        </form>
      </Modal>

      <EmergencyModal
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
      />
    </AppShell>
  );
}
