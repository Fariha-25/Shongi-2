"use client";

import React, { useState } from "react";
import { AlertTriangle, Phone, ShieldAlert, UserCheck } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useShongi } from "@/lib/store";
import { t } from "@/lib/i18n";
import { safeTelHref } from "@/lib/format";

export function EmergencyModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state, saveEmergencyContact } = useShongi();
  const dict = t(state.profile.language);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(state.emergencyContact.name);
  const [relationship, setRelationship] = useState(
    state.emergencyContact.relationship
  );
  const [phone, setPhone] = useState(state.emergencyContact.phone);

  const telHref = safeTelHref(state.emergencyContact.phone);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    saveEmergencyContact({
      name: name.trim(),
      relationship: relationship.trim(),
      phone: phone.trim(),
    });
    setEditing(false);
  }

  return (
    <Modal open={open} onClose={onClose} title={dict.emergency.title}>
      <div className="space-y-5">
        <div className="rounded-2xl bg-danger-soft border border-danger/20 p-4 flex gap-3 items-start">
          <AlertTriangle className="h-6 w-6 text-danger shrink-0 mt-0.5" />
          <p className="text-sm leading-relaxed text-ink">
            {dict.emergency.subtitle}
          </p>
        </div>

        <a
          href="tel:999"
          className="w-full min-h-14 rounded-2xl bg-danger text-white font-semibold text-lg px-5 py-3.5 flex items-center justify-center gap-3 shadow-sm hover:opacity-95 transition-opacity"
        >
          <Phone className="h-5 w-5" />
          <span>{dict.emergency.call999}</span>
        </a>

        <div className="rounded-2xl bg-canvas border border-border-soft p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-ink font-semibold min-w-0">
              <UserCheck className="h-5 w-5 text-brand shrink-0" />
              <span className="break-words">{dict.emergency.trustedTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setName(state.emergencyContact.name);
                setRelationship(state.emergencyContact.relationship);
                setPhone(state.emergencyContact.phone);
                setEditing((v) => !v);
              }}
              className="text-sm font-semibold text-brand-ink underline underline-offset-4 cursor-pointer min-h-12 px-3 shrink-0"
            >
              {editing ? "Cancel" : "Edit"}
            </button>
          </div>

          {!editing ? (
            telHref ? (
              <a
                href={telHref}
                className="w-full min-h-14 rounded-2xl bg-brand text-white font-semibold px-4 py-3 flex items-center justify-center gap-2.5 text-center leading-snug break-words hover:bg-brand-hover transition-colors"
              >
                <Phone className="h-5 w-5 shrink-0" />
                <span>
                  Call {state.emergencyContact.name}
                  {state.emergencyContact.relationship
                    ? ` (${state.emergencyContact.relationship})`
                    : ""}{" "}
                  · {state.emergencyContact.phone}
                </span>
              </a>
            ) : (
              <p className="text-sm text-ink-secondary">
                No trusted contact saved yet. Tap Edit to add a family member.
              </p>
            )
          ) : (
            <form onSubmit={handleSave} className="space-y-3 pt-1">
              <label className="block space-y-1">
                <span className="text-sm font-medium text-ink">Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. Emma Rahman"
                  className="w-full min-h-12 rounded-xl bg-surface border border-border-soft px-3.5 text-base text-ink"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-sm font-medium text-ink">
                  Relationship
                </span>
                <input
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="e.g. Daughter"
                  className="w-full min-h-12 rounded-xl bg-surface border border-border-soft px-3.5 text-base text-ink"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-sm font-medium text-ink">
                  Phone Number
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="+880 1711-002233"
                  className="w-full min-h-12 rounded-xl bg-surface border border-border-soft px-3.5 text-base text-ink"
                />
              </label>
              <button
                type="submit"
                className="w-full min-h-12 rounded-xl bg-brand text-white font-semibold hover:bg-brand-hover transition-colors cursor-pointer"
              >
                {dict.emergency.saveContact}
              </button>
            </form>
          )}
        </div>

        <p className="text-xs sm:text-sm text-ink-muted flex items-start gap-2 leading-relaxed">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{dict.emergency.disclaimer}</span>
        </p>
      </div>
    </Modal>
  );
}
