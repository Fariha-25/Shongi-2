"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Droplet,
  ExternalLink,
  MapPin,
  Phone,
  Pill,
  Radio,
  ShieldAlert,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { speakBangla } from "@/lib/bangla-voice";
import { safeTelHref } from "@/lib/format";
import { useShongi } from "@/lib/store";

export function SosBroadcastModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state, pushFamilyAlert } = useShongi();
  const [gpsStatus, setGpsStatus] = useState<"locating" | "ready" | "fallback">(
    "locating"
  );
  const [gps, setGps] = useState<{ lat: number; lng: number; label: string }>({
    lat: 23.7461,
    lng: 90.3742,
    label: state.medicalProfile.homeAddress,
  });
  const [broadcastSent, setBroadcastSent] = useState(false);
  const sentThisOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      sentThisOpenRef.current = false;
      const resetId = setTimeout(() => {
        setBroadcastSent(false);
        setGpsStatus("locating");
      }, 0);
      return () => clearTimeout(resetId);
    }

    if (sentThisOpenRef.current) return;
    sentThisOpenRef.current = true;

    const dispatchSos = (loc: { lat: number; lng: number; label: string }) => {
      const medsSummary = state.medications
        .map((m) => `${m.label} [${m.genericName}]`)
        .join(", ");

      pushFamilyAlert({
        severity: "red",
        kind: "sos",
        title: `1-Tap RED SOS Broadcast — ${state.profile.fullName}`,
        details: `Blood Group: ${state.medicalProfile.bloodGroup} | Allergies: ${state.medicalProfile.allergies.join(", ") || "None"} | Active Meds: ${medsSummary}`,
        gps: loc,
      });
      setBroadcastSent(true);
      speakBangla(
        "জরুরি এস ও এস বার্তা আপনার লোকেশন, রক্তের গ্রুপ ও ওষুধের তালিকাসহ পরিবারের কাছে পাঠানো হয়েছে। অনুগ্রহ করে শান্ত থাকুন।"
      );
    };

    if (typeof navigator !== "undefined" && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const liveLoc = {
            lat: Number(pos.coords.latitude.toFixed(5)),
            lng: Number(pos.coords.longitude.toFixed(5)),
            label: `Live GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
          };
          setGps(liveLoc);
          setGpsStatus("ready");
          dispatchSos(liveLoc);
        },
        () => {
          const fallbackLoc = {
            lat: 23.7461,
            lng: 90.3742,
            label: state.medicalProfile.homeAddress,
          };
          setGps(fallbackLoc);
          setGpsStatus("fallback");
          dispatchSos(fallbackLoc);
        },
        { timeout: 4500, enableHighAccuracy: true }
      );
    } else {
      const fallbackId = setTimeout(() => {
        const fallbackLoc = {
          lat: 23.7461,
          lng: 90.3742,
          label: state.medicalProfile.homeAddress,
        };
        setGps(fallbackLoc);
        setGpsStatus("fallback");
        dispatchSos(fallbackLoc);
      }, 0);
      return () => clearTimeout(fallbackId);
    }
  }, [
    open,
    pushFamilyAlert,
    state.medicalProfile.allergies,
    state.medicalProfile.bloodGroup,
    state.medicalProfile.homeAddress,
    state.medications,
    state.profile.fullName,
  ]);

  const trustedTel = safeTelHref(state.emergencyContact.phone);
  const mapsUrl = `https://www.google.com/maps?q=${gps.lat},${gps.lng}`;

  return (
    <Modal open={open} onClose={onClose} title="🚨 Red SOS Emergency Broadcast">
      <div className="space-y-4">
        {/* Live Broadcast Status */}
        <div
          role="alert"
          className="rounded-2xl bg-[#C62828] text-white p-4 space-y-1.5 shadow-sm"
        >
          <div className="flex items-center gap-2 font-extrabold text-base">
            {broadcastSent ? (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            ) : (
              <Radio className="h-5 w-5 shrink-0 animate-pulse" />
            )}
            <span>
              {broadcastSent
                ? "Broadcast Sent to Family Dashboard & Contacts!"
                : "Broadcasting live GPS & medical profile..."}
            </span>
          </div>
          <p className="text-xs sm:text-sm opacity-95">
            পরিবারের ড্যাশবোর্ডে আপনার লোকেশন, রক্তের গ্রুপ, অ্যালার্জি ও ওষুধের
            তালিকা পাঠানো হয়েছে।
          </p>
        </div>

        {/* Immediate Direct Call Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href="tel:999"
            className="min-h-14 rounded-2xl bg-[#C62828] hover:bg-[#A81E1E] text-white font-extrabold text-base px-4 py-3 flex items-center justify-center gap-2.5 text-center leading-snug shadow-sm"
          >
            <Phone className="h-5 w-5 shrink-0" />
            <span>Call 999 (Emergency)</span>
          </a>

          {trustedTel && (
            <a
              href={trustedTel}
              className="min-h-14 rounded-2xl bg-brand hover:bg-brand-hover text-white font-bold text-base px-4 py-3 flex items-center justify-center gap-2.5 text-center leading-snug shadow-sm"
            >
              <Phone className="h-5 w-5 shrink-0" />
              <span className="break-words">Call {state.emergencyContact.name}</span>
            </a>
          )}
        </div>

        {/* Broadcasted Medical & GPS Packet */}
        <div className="rounded-2xl bg-canvas border border-border-soft p-4 space-y-3 text-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <MapPin className="h-5 w-5 text-danger shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-bold text-ink">
                  {gpsStatus === "ready"
                    ? "Live GPS Location"
                    : gpsStatus === "locating"
                      ? "Locating GPS..."
                      : "Saved Home Location"}
                </p>
                <p className="text-xs sm:text-sm text-ink-secondary mt-0.5 break-words">{gps.label}</p>
              </div>
            </div>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-11 px-3 rounded-full bg-surface border border-border-soft text-xs font-bold text-brand-ink inline-flex items-center gap-1 hover:bg-sky-soft shrink-0"
            >
              <span>Map</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 pt-2 border-t border-border-soft">
            <div className="rounded-xl bg-surface border border-border-soft p-3">
              <p className="text-xs font-bold text-ink-muted flex items-center gap-1">
                <Droplet className="h-3.5 w-3.5 text-danger shrink-0" />
                BLOOD GROUP
              </p>
              <p className="text-xl font-extrabold text-danger mt-0.5">
                {state.medicalProfile.bloodGroup}
              </p>
            </div>
            <div className="rounded-xl bg-surface border border-border-soft p-3">
              <p className="text-xs font-bold text-ink-muted flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5 text-accent shrink-0" />
                ALLERGIES
              </p>
              <p className="text-xs sm:text-sm font-bold text-ink mt-1 break-words">
                {state.medicalProfile.allergies.join(", ") || "None"}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-border-soft space-y-1.5">
            <p className="text-xs font-bold text-ink-muted flex items-center gap-1.5">
              <Pill className="h-3.5 w-3.5 text-brand shrink-0" />
              ACTIVE MEDICATIONS BROADCASTED
            </p>
            <ul className="space-y-1 text-xs sm:text-sm text-ink">
              {state.medications.map((m) => (
                <li key={m.id} className="font-medium break-words">
                  • <strong>{m.label}</strong> ({m.genericName}) — {m.dosage}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-ink-muted flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Broadcasts to your Family Dashboard immediately. Tap 999 or your
            trusted contact button above to open your phone dialer directly.
          </span>
        </p>
      </div>
    </Modal>
  );
}
