"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  Check,
  HeartHandshake,
  MapPin,
  Phone,
  Plus,
  Send,
  ShoppingBasket,
  Users,
  Video,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Modal } from "@/components/ui/Modal";
import { formatCallDateTime, safeTelHref } from "@/lib/format";
import { t } from "@/lib/i18n";
import { useShongi } from "@/lib/store";
import type { CommunityItem, FamilyContact, FamilyMessage } from "@/lib/types";

export function ConnectView() {
  const {
    state,
    addContact,
    sendFamilyReply,
    markMessageRead,
    toggleCommunityJoin,
    acknowledgeFamilyAlert,
    notify,
  } = useShongi();
  const dict = t(state.profile.language);

  const [addContactOpen, setAddContactOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<FamilyContact | null>(
    null
  );
  const [activeMessage, setActiveMessage] = useState<FamilyMessage | null>(
    null
  );
  const [activeCommunity, setActiveCommunity] = useState<CommunityItem | null>(
    null
  );
  const [replyText, setReplyText] = useState("");
  const [cName, setCName] = useState("");
  const [cRelation, setCRelation] = useState("");
  const [cPhone, setCPhone] = useState("");

  const nextVideoOrPhone =
    state.calls.find((c) => c.callType !== "appointment") ?? state.calls[0];

  const liveActiveMessage = activeMessage
    ? state.messages.find((m) => m.id === activeMessage.id) ?? activeMessage
    : null;

  const liveActiveCommunity = activeCommunity
    ? state.community.find((c) => c.id === activeCommunity.id) ??
      activeCommunity
    : null;

  function handleAddContact(e: React.FormEvent) {
    e.preventDefault();
    if (!cName.trim()) return;
    addContact({
      name: cName,
      relationship: cRelation.trim() || "Family",
      phone: cPhone.trim(),
    });
    setCName("");
    setCRelation("");
    setCPhone("");
    setAddContactOpen(false);
  }

  function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!liveActiveMessage || !replyText.trim()) return;
    sendFamilyReply(liveActiveMessage.id, replyText);
    setReplyText("");
  }

  const communityCards = [
    {
      item: state.community.find((c) => c.category === "events"),
      title: dict.connect.localEvents.title,
      desc: dict.connect.localEvents.desc,
      bg: "bg-rose-soft",
      iconColor: "text-[#C5635D]",
      Icon: MapPin,
    },
    {
      item: state.community.find((c) => c.category === "volunteer"),
      title: dict.connect.volunteer.title,
      desc: dict.connect.volunteer.desc,
      bg: "bg-sage-soft",
      iconColor: "text-brand",
      Icon: HeartHandshake,
    },
    {
      item: state.community.find((c) => c.category === "support"),
      title: dict.connect.supportGroups.title,
      desc: dict.connect.supportGroups.desc,
      bg: "bg-amber-soft",
      iconColor: "text-[#C58538]",
      Icon: Users,
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6 sm:space-y-7">
        {/* Clean Page Header */}
        <h1 className="font-serif text-[clamp(1.6rem,6.5vw,2.25rem)] font-semibold text-ink leading-tight">
          {dict.connect.title}
        </h1>

        {/* Active Parent Safety Alerts (only appears when triggered) */}
        {state.familyAlerts.some((a) => !a.acknowledged) && (
          <section
            role="alert"
            className="rounded-3xl bg-danger text-white p-4 sm:p-5 space-y-3 shadow-md"
          >
            <div className="flex items-center gap-2 font-extrabold text-lg">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <span>Parent Safety Alerts</span>
            </div>
            {state.familyAlerts
              .filter((a) => !a.acknowledged)
              .map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-2xl bg-white/15 p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-base break-words">{alert.title}</p>
                    <p className="text-sm opacity-95 mt-0.5 break-words">{alert.details}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => acknowledgeFamilyAlert(alert.id)}
                    className="min-h-12 px-5 rounded-full bg-white text-danger text-sm font-extrabold cursor-pointer shrink-0"
                  >
                    Okay
                  </button>
                </div>
              ))}
          </section>
        )}

        {/* Shared Bazar List (No Money / No Payment) */}
        {state.bazarOrders.some((o) => o.status === "pending_payment") && (
          <section className="shongi-peach-card rounded-3xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 font-extrabold text-lg text-ink">
              <ShoppingBasket className="h-6 w-6 text-brand shrink-0" />
              <span>Shared Bazar List</span>
            </div>
            {state.bazarOrders
              .filter((o) => o.status === "pending_payment")
              .map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl bg-surface border border-border-soft p-4"
                >
                  <p className="font-bold text-base text-ink break-words">
                    {order.items
                      .map((i) => `${i.quantityLabel} ${i.name}`)
                      .join(", ")}
                  </p>
                </div>
              ))}
          </section>
        )}

        {/* Clean Reference Layout: Family, Upcoming Call, Community, Messages */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7">
          <div className="lg:col-span-7 space-y-6 sm:space-y-7">
            {/* Family & Friends Circles */}
            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-ink">
                {dict.connect.familyFriends}
              </h2>

              <div className="flex items-start gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory pb-2">
                {state.contacts.map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setSelectedContact(person)}
                    className="flex flex-col items-center gap-2 shrink-0 snap-start w-22 group cursor-pointer"
                  >
                    <span
                      style={{ backgroundColor: person.avatarColor }}
                      className="h-18 w-18 rounded-full flex items-center justify-center text-xl font-bold text-ink border-2 border-surface shadow-sm group-hover:scale-105 transition-transform"
                    >
                      {person.initials}
                    </span>
                    <span className="text-base font-bold text-ink leading-tight truncate w-full text-center">
                      {person.name}
                    </span>
                    <span className="text-xs text-ink-secondary leading-tight truncate w-full text-center">
                      {person.relationship}
                    </span>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setAddContactOpen(true)}
                  className="flex flex-col items-center gap-2 shrink-0 snap-start w-22 cursor-pointer group"
                >
                  <span className="h-18 w-18 rounded-full bg-surface border-2 border-dashed border-border-soft flex items-center justify-center text-ink-secondary group-hover:border-brand group-hover:text-brand transition-colors">
                    <Plus className="h-7 w-7" />
                  </span>
                  <span className="text-sm font-bold text-ink-secondary text-center">
                    {dict.connect.addMore}
                  </span>
                </button>
              </div>
            </section>

            {/* Upcoming Call Peach Hero Card */}
            {nextVideoOrPhone && (
              <section className="shongi-peach-card rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-3 min-w-0 flex-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-secondary block">
                    {dict.connect.upcomingCall}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-ink leading-snug break-words">
                      {nextVideoOrPhone.callType === "video"
                        ? `Video call with ${nextVideoOrPhone.contactName}`
                        : nextVideoOrPhone.contactName}
                    </h3>
                    <p className="text-sm sm:text-base text-ink-secondary mt-1">
                      {formatCallDateTime(
                        nextVideoOrPhone.scheduledAt,
                        state.profile.language
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      notify(`Joining call with ${nextVideoOrPhone.contactName}...`)
                    }
                    className="w-full sm:w-auto min-h-13 px-7 rounded-full bg-brand text-white text-base font-bold hover:bg-brand-hover transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <Video className="h-5 w-5 shrink-0" />
                    <span>{dict.connect.join}</span>
                  </button>
                </div>
                <div className="relative w-full aspect-[16/9] sm:aspect-auto sm:h-34 sm:w-44 shrink-0 rounded-2xl overflow-hidden border border-[#EED2BC]">
                  <Image
                    src="/images/connect-videocall.jpg"
                    alt="Warm family video call"
                    fill
                    sizes="(max-width: 640px) 100vw, 180px"
                    className="object-cover"
                  />
                </div>
              </section>
            )}

            {/* Community 3-Card Row (Stacks horizontally on < 440px) */}
            <section className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-ink">
                {dict.connect.community}
              </h2>

              <div className="grid grid-cols-1 min-[440px]:grid-cols-3 gap-2.5 sm:gap-3">
                {communityCards.map(
                  ({ item, title, desc, bg, iconColor, Icon }) => (
                    <button
                      key={title}
                      type="button"
                      onClick={() => item && setActiveCommunity(item)}
                      className={`${bg} rounded-2xl sm:rounded-3xl px-4 py-3.5 min-[440px]:p-4 border border-white/80 flex flex-row min-[440px]:flex-col items-center justify-start min-[440px]:justify-center text-left min-[440px]:text-center gap-3 min-[440px]:gap-2.5 min-h-18 min-[440px]:min-h-[136px] hover:shadow-md transition-all cursor-pointer relative`}
                    >
                      {item?.joined && (
                        <span className="absolute top-2.5 right-2.5 h-6 w-6 rounded-full bg-brand text-white flex items-center justify-center">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                      <span
                        className={`h-12 w-12 rounded-2xl bg-surface/90 flex items-center justify-center shrink-0 ${iconColor}`}
                      >
                        <Icon className="h-6 w-6" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-bold text-ink leading-tight break-words">
                          {title}
                        </p>
                        <p className="min-[440px]:hidden text-xs text-ink-secondary mt-0.5 truncate">
                          {desc}
                        </p>
                      </div>
                    </button>
                  )
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Messages */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-ink">
              {dict.connect.messages}
            </h2>

            <div className="shongi-card rounded-[1.75rem] sm:rounded-[2rem] divide-y divide-border-soft overflow-hidden">
              {state.messages.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    markMessageRead(msg.id);
                    setActiveMessage(msg);
                  }}
                  className="w-full p-4 sm:p-5 flex items-center gap-3.5 sm:gap-4 text-left hover:bg-canvas transition-colors cursor-pointer"
                >
                  <span
                    style={{ backgroundColor: msg.avatarColor }}
                    className="h-12 w-12 sm:h-14 sm:w-14 rounded-full shrink-0 flex items-center justify-center font-bold text-base text-ink relative"
                  >
                    {msg.initials}
                    {msg.unread && (
                      <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-brand ring-2 ring-surface" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-base sm:text-lg text-ink truncate">
                        {msg.senderName}
                      </p>
                      <span className="text-xs sm:text-sm text-ink-muted shrink-0">
                        {msg.timeLabel}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-ink-secondary truncate mt-0.5">
                      {msg.preview}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Contact Quick Call Modal */}
      <Modal
        open={Boolean(selectedContact)}
        onClose={() => setSelectedContact(null)}
        title={selectedContact?.name ?? ""}
      >
        {selectedContact && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <span
                style={{ backgroundColor: selectedContact.avatarColor }}
                className="h-18 w-18 rounded-full flex items-center justify-center text-2xl font-bold text-ink"
              >
                {selectedContact.initials}
              </span>
              <div>
                <p className="text-xl font-bold text-ink">
                  {selectedContact.name}
                </p>
                <p className="text-base text-ink-secondary">
                  {selectedContact.relationship}
                </p>
                {selectedContact.phone && (
                  <p className="text-base font-bold text-brand mt-0.5">
                    {selectedContact.phone}
                  </p>
                )}
              </div>
            </div>

            {safeTelHref(selectedContact.phone) ? (
              <a
                href={safeTelHref(selectedContact.phone)}
                className="w-full min-h-15 rounded-2xl bg-brand text-white text-lg font-bold flex items-center justify-center gap-2.5 hover:bg-brand-hover"
              >
                <Phone className="h-6 w-6" />
                <span>Call {selectedContact.name}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  notify(`Calling ${selectedContact.name}...`);
                  setSelectedContact(null);
                }}
                className="w-full min-h-15 rounded-2xl bg-brand text-white text-lg font-bold flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Phone className="h-6 w-6" />
                <span>Call {selectedContact.name}</span>
              </button>
            )}
          </div>
        )}
      </Modal>

      {/* Message Thread Modal */}
      <Modal
        open={Boolean(liveActiveMessage)}
        onClose={() => setActiveMessage(null)}
        title={liveActiveMessage?.senderName ?? "Messages"}
      >
        {liveActiveMessage && (
          <div className="space-y-4">
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {liveActiveMessage.thread.map((item) => (
                <div
                  key={item.id}
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-base leading-relaxed ${
                    item.from === "me"
                      ? "ml-auto bg-brand text-white"
                      : "bg-canvas border border-border-soft text-ink"
                  }`}
                >
                  <p>{item.text}</p>
                  <p
                    className={`text-xs mt-1 ${
                      item.from === "me" ? "text-white/80" : "text-ink-muted"
                    }`}
                  >
                    {item.time}
                  </p>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendReply} className="flex items-center gap-2 pt-2">
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={dict.connect.typeReply}
                className="flex-1 min-w-0 min-h-13 rounded-2xl bg-canvas border border-border-soft px-4 text-base text-ink"
              />
              <button
                type="submit"
                className="min-h-13 px-4 sm:px-5 rounded-2xl bg-brand text-white font-bold flex items-center gap-1.5 hover:bg-brand-hover cursor-pointer shrink-0"
              >
                <Send className="h-5 w-5 shrink-0" />
                <span>{dict.connect.sendReply}</span>
              </button>
            </form>
          </div>
        )}
      </Modal>

      {/* Community Detail Modal */}
      <Modal
        open={Boolean(liveActiveCommunity)}
        onClose={() => setActiveCommunity(null)}
        title={liveActiveCommunity?.title ?? "Community"}
      >
        {liveActiveCommunity && (
          <div className="space-y-4">
            <p className="text-base text-ink-secondary leading-relaxed">
              {liveActiveCommunity.subtitle}
            </p>
            <div className="rounded-2xl bg-canvas border border-border-soft p-4 space-y-2 text-base">
              <p>
                <strong>When:</strong> {liveActiveCommunity.schedule}
              </p>
              <p>
                <strong>Where:</strong> {liveActiveCommunity.location}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleCommunityJoin(liveActiveCommunity.id)}
              className={`w-full min-h-14 rounded-2xl font-bold text-lg transition-colors cursor-pointer ${
                liveActiveCommunity.joined
                  ? "bg-sage-soft text-brand border border-brand/30"
                  : "bg-brand text-white hover:bg-brand-hover"
              }`}
            >
              {liveActiveCommunity.joined ? "Joined ✓" : "Join Group"}
            </button>
          </div>
        )}
      </Modal>

      {/* Add Family Contact Modal */}
      <Modal
        open={addContactOpen}
        onClose={() => setAddContactOpen(false)}
        title="Add Family Member"
      >
        <form onSubmit={handleAddContact} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-base font-semibold text-ink">Name</span>
            <input
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              required
              placeholder="e.g. Tariq"
              className="w-full min-h-13 rounded-xl bg-canvas border border-border-soft px-4 text-base text-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-base font-semibold text-ink">
              Relationship
            </span>
            <input
              value={cRelation}
              onChange={(e) => setCRelation(e.target.value)}
              placeholder="e.g. Son, Daughter"
              className="w-full min-h-13 rounded-xl bg-canvas border border-border-soft px-4 text-base text-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-base font-semibold text-ink">Phone</span>
            <input
              type="tel"
              value={cPhone}
              onChange={(e) => setCPhone(e.target.value)}
              placeholder="+880 1700-000000"
              className="w-full min-h-13 rounded-xl bg-canvas border border-border-soft px-4 text-base text-ink"
            />
          </label>
          <button
            type="submit"
            className="w-full min-h-14 rounded-2xl bg-brand text-white font-bold text-lg hover:bg-brand-hover cursor-pointer"
          >
            Save Contact
          </button>
        </form>
      </Modal>
    </AppShell>
  );
}
