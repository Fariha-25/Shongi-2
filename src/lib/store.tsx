"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  buildCurrentWeekChecklist,
  createInitialState,
  generateCompanionReply,
} from "./mock-data";
import type {
  AccessibilitySettings,
  BazarCartItem,
  BazarOrderStatus,
  EmergencyContact,
  FamilyAlert,
  FamilyBazarOrder,
  FamilyContact,
  FoodDiaryEntry,
  Language,
  MedicalSafetyProfile,
  MoodLevel,
  ScheduledCall,
  ShongiStoreState,
  SugarReading,
  SugarTiming,
} from "./types";

const STORAGE_KEY = "shongi.web.state.v1";

interface ShongiContextValue {
  state: ShongiStoreState;
  hydrated: boolean;
  toast: string | null;
  notify: (message: string) => void;
  setLanguage: (lang: Language) => void;
  updateA11y: (patch: Partial<AccessibilitySettings>) => void;
  completeWelcome: (userName?: string) => void;
  signInDemo: (name: string, email: string) => void;
  signOutDemo: () => void;
  // Wellness & Vitals
  submitDailyCheckIn: (mood: MoodLevel, note?: string) => void;
  incrementWater: () => void;
  addSteps: (amount: number) => void;
  // Medications
  toggleMedicationTaken: (id: string) => void;
  snoozeMedication: (id: string, minutes?: number) => void;
  saveMedVoiceClip: (id: string, audioDataUrl?: string) => void;
  addMedication: (input: {
    label: string;
    genericName?: string;
    dosage: string;
    instructions: string;
    reminderTime: string;
  }) => void;
  deleteMedication: (id: string) => void;
  toggleAdherenceDay: (date: string) => void;
  // Parent Safety & Family Alerts
  pushFamilyAlert: (
    alert: Omit<FamilyAlert, "id" | "createdAt" | "acknowledged">
  ) => void;
  acknowledgeFamilyAlert: (id: string) => void;
  updateMedicalProfile: (patch: Partial<MedicalSafetyProfile>) => void;
  // Shongi Bazar & Family Checkout
  addBazarItems: (items: BazarCartItem[]) => void;
  removeBazarItem: (id: string) => void;
  swapBazarItemToHealthy: (id: string) => void;
  clearBazarCart: () => void;
  toggleMonthlyEssential: (id: string) => void;
  addMonthlyBundleToCart: () => void;
  submitFamilyBazarOrder: () => FamilyBazarOrder | null;
  payFamilyBazarOrder: (orderId: string, paidBy: string, method: string) => void;
  advanceBazarOrderStatus: (orderId: string) => void;
  // Blood Sugar Tracking
  addSugarReading: (mmol: number, timing: SugarTiming) => void;
  deleteSugarReading: (id: string) => void;
  // Connect: Contacts, Calls, Messages, Community
  addContact: (input: Omit<FamilyContact, "id" | "initials" | "avatarColor">) => void;
  addCall: (input: Omit<ScheduledCall, "id">) => void;
  deleteCall: (id: string) => void;
  sendFamilyReply: (messageId: string, text: string) => void;
  markMessageRead: (messageId: string) => void;
  toggleCommunityJoin: (id: string) => void;
  // Services: Food & Companion
  addFoodEntry: (
    input: Omit<FoodDiaryEntry, "id" | "loggedAt" | "timeLabel"> & {
      timeLabel?: string;
    }
  ) => void;
  updateFoodEntry: (
    id: string,
    patch: Partial<Omit<FoodDiaryEntry, "id">>
  ) => void;
  deleteFoodEntry: (id: string) => void;
  toggleFavoriteRecipe: (recipeId: string) => void;
  sendCompanionMessage: (
    content: string,
    voiceLanguage?: "bn-BD" | "en-US"
  ) => Promise<{ reply: string; source: "gemini" | "fallback"; notice?: string } | null>;
  companionLoading: boolean;
  companionNotice: string | null;
  companionSource: "gemini" | "fallback" | null;
  clearCompanionChat: () => void;
  // Emergency & Reset
  saveEmergencyContact: (contact: EmergencyContact) => void;
  resetDemoData: () => void;
}

const ShongiContext = createContext<ShongiContextValue | null>(null);

const AVATAR_PALETTE = ["#E8C5B0", "#C5D7CA", "#DFD5EC", "#F2D5CE", "#CBE0F2"];

export function ShongiProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ShongiStoreState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [companionLoading, setCompanionLoading] = useState(false);
  const [companionNotice, setCompanionNotice] = useState<string | null>(null);
  const [companionSource, setCompanionSource] = useState<
    "gemini" | "fallback" | null
  >(null);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  // Hydrate from localStorage on client
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<ShongiStoreState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
            profile: { ...prev.profile, ...(parsed.profile ?? {}) },
            a11y: { ...prev.a11y, ...(parsed.a11y ?? {}) },
            vitals: { ...prev.vitals, ...(parsed.vitals ?? {}) },
            emergencyContact: {
              ...prev.emergencyContact,
              ...(parsed.emergencyContact ?? {}),
            },
            medicalProfile: {
              ...prev.medicalProfile,
              ...(parsed.medicalProfile ?? {}),
            },
            familyAlerts: parsed.familyAlerts ?? prev.familyAlerts,
            bazarCart: parsed.bazarCart ?? prev.bazarCart,
            monthlyEssentials:
              parsed.monthlyEssentials ?? prev.monthlyEssentials,
            bazarOrders: parsed.bazarOrders ?? prev.bazarOrders,
            sugarReadings: parsed.sugarReadings ?? prev.sugarReadings,
            medications: (parsed.medications ?? prev.medications).map((m, idx) => ({
              ...m,
              genericName:
                m.genericName ||
                (m.label.toLowerCase().includes("amlodipine") ||
                m.label.toLowerCase().includes("camlo")
                  ? "Amlodipine"
                  : m.label.toLowerCase().includes("vitamin d")
                    ? "Cholecalciferol (Vitamin D3)"
                    : "General Supplement"),
              stripImage:
                m.stripImage ||
                (idx % 2 === 0
                  ? "/images/med-strip-bp.jpg"
                  : "/images/med-strip-vitamin.jpg"),
              childVoiceScriptBn:
                m.childVoiceScriptBn ||
                `মা, এখন ${m.label} খাওয়ার সময় হয়েছে। অনুগ্রহ করে এক গ্লাস পানি দিয়ে ওষুধটা খেয়ে নাও।`,
            })),
            dailyCalorieGoal: parsed.dailyCalorieGoal ?? prev.dailyCalorieGoal,
            favoriteRecipeIds:
              parsed.favoriteRecipeIds ?? prev.favoriteRecipeIds,
            foodDiary: (parsed.foodDiary ?? prev.foodDiary).map((entry) => ({
              ...entry,
              calories: entry.calories ?? 380,
              protein: entry.protein ?? 18,
              carbs: entry.carbs ?? 46,
              fat: entry.fat ?? 12,
              timeLabel: entry.timeLabel ?? "12:30 PM",
            })),
          }));
        } else {
          setState((prev) => ({
            ...prev,
            weekChecklist: buildCurrentWeekChecklist(),
          }));
        }
      } catch {
        // Fall back to fresh sample data
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Apply senior accessibility classes + document language on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("a11y-large-text", state.a11y.largeText);
    root.classList.toggle("a11y-high-contrast", state.a11y.highContrast);
    root.classList.toggle("a11y-reduced-motion", state.a11y.reducedMotion);
    root.lang = state.profile.language;
  }, [state.a11y, state.profile.language]);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, language },
    }));
  }, []);

  const updateA11y = useCallback((patch: Partial<AccessibilitySettings>) => {
    setState((prev) => ({
      ...prev,
      a11y: { ...prev.a11y, ...patch },
    }));
  }, []);

  const completeWelcome = useCallback((userName?: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        hasSeenWelcome: true,
        name: userName?.trim() || prev.profile.name,
      },
    }));
  }, []);

  const signInDemo = useCallback(
    (name: string, email: string) => {
      const cleanName = name.trim() || "Anita";
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          name: cleanName.split(/\s+/)[0],
          fullName: cleanName,
          email: email.trim() || prev.profile.email,
          isSignedIn: true,
          hasSeenWelcome: true,
        },
      }));
      notify(`Welcome, ${cleanName.split(/\s+/)[0]}!`);
    },
    [notify]
  );

  const signOutDemo = useCallback(() => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, isSignedIn: false },
    }));
    notify("Switched to Sample Day mode.");
  }, [notify]);

  const submitDailyCheckIn = useCallback(
    (mood: MoodLevel, note?: string) => {
      setState((prev) => ({
        ...prev,
        vitals: {
          ...prev.vitals,
          dailyCheckInDone: true,
          dailyMood: mood,
          dailyNote: note?.trim() || prev.vitals.dailyNote,
        },
      }));
      notify("Daily wellness check-in saved!");
    },
    [notify]
  );

  const incrementWater = useCallback(() => {
    setState((prev) => ({
      ...prev,
      vitals: {
        ...prev.vitals,
        waterCups: Math.min(prev.vitals.waterGoal + 4, prev.vitals.waterCups + 1),
      },
    }));
    notify("Added 1 cup of water.");
  }, [notify]);

  const addSteps = useCallback(
    (amount: number) => {
      setState((prev) => ({
        ...prev,
        vitals: {
          ...prev.vitals,
          steps: prev.vitals.steps + amount,
        },
      }));
      notify(`Great walk! Added +${amount} steps.`);
    },
    [notify]
  );

  const toggleMedicationTaken = useCallback(
    (id: string) => {
      setState((prev) => {
        const medications = prev.medications.map((med) =>
          med.id === id
            ? {
                ...med,
                taken: !med.taken,
                confirmedAt: !med.taken ? new Date().toISOString() : undefined,
              }
            : med
        );
        const allTaken = medications.length > 0 && medications.every((m) => m.taken);
        const weekChecklist = prev.weekChecklist.map((day) =>
          day.isToday && allTaken ? { ...day, takenOnTime: true } : day
        );
        return { ...prev, medications, weekChecklist };
      });
      notify("Medication status updated.");
    },
    [notify]
  );

  const snoozeMedication = useCallback(
    (id: string, minutes = 10) => {
      const until = new Date(Date.now() + minutes * 60 * 1000).toISOString();
      setState((prev) => ({
        ...prev,
        medications: prev.medications.map((med) =>
          med.id === id ? { ...med, snoozedUntil: until } : med
        ),
      }));
      notify(`Snoozed for ${minutes} minutes (পরে খাবো).`);
    },
    [notify]
  );

  const saveMedVoiceClip = useCallback(
    (id: string, audioDataUrl?: string) => {
      setState((prev) => ({
        ...prev,
        medications: prev.medications.map((med) =>
          med.id === id ? { ...med, recordedAudioUrl: audioDataUrl } : med
        ),
      }));
      notify(
        audioDataUrl
          ? "Saved family voice clip for this medication!"
          : "Removed custom voice clip."
      );
    },
    [notify]
  );

  const addMedication = useCallback(
    (input: {
      label: string;
      genericName?: string;
      dosage: string;
      instructions: string;
      reminderTime: string;
    }) => {
      const id = `med-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        medications: [
          ...prev.medications,
          {
            id,
            label: input.label.trim(),
            genericName: input.genericName?.trim() || input.label.trim(),
            dosage: input.dosage.trim() || "1 tablet",
            instructions: input.instructions.trim() || "With water",
            reminderTime: input.reminderTime,
            taken: false,
            stripImage: "/images/med-strip-bp.jpg",
            childVoiceScriptBn: `মা, এখন ${input.label.trim()} খাওয়ার সময় হয়েছে। অনুগ্রহ করে নিয়ম অনুযায়ী খেয়ে নাও।`,
          },
        ].sort((a, b) => a.reminderTime.localeCompare(b.reminderTime)),
      }));
      notify(`Added ${input.label.trim()} to your schedule.`);
    },
    [notify]
  );

  const pushFamilyAlert = useCallback(
    (alert: Omit<FamilyAlert, "id" | "createdAt" | "acknowledged">) => {
      const entry: FamilyAlert = {
        ...alert,
        id: `alert-${Date.now()}`,
        createdAt: new Date().toISOString(),
        acknowledged: false,
      };
      setState((prev) => ({
        ...prev,
        familyAlerts: [entry, ...prev.familyAlerts].slice(0, 20),
      }));
      notify(`Family Alert Sent: ${alert.title}`);
    },
    [notify]
  );

  const acknowledgeFamilyAlert = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      familyAlerts: prev.familyAlerts.map((a) =>
        a.id === id ? { ...a, acknowledged: true } : a
      ),
    }));
  }, []);

  const updateMedicalProfile = useCallback(
    (patch: Partial<MedicalSafetyProfile>) => {
      setState((prev) => ({
        ...prev,
        medicalProfile: { ...prev.medicalProfile, ...patch },
      }));
      notify("Medical safety profile updated.");
    },
    [notify]
  );

  const addBazarItems = useCallback(
    (items: BazarCartItem[]) => {
      if (!items.length) return;
      setState((prev) => ({
        ...prev,
        bazarCart: [...items, ...prev.bazarCart],
      }));
      notify(`Added ${items.length} item${items.length > 1 ? "s" : ""} to Shongi Bazar cart.`);
    },
    [notify]
  );

  const removeBazarItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      bazarCart: prev.bazarCart.filter((item) => item.id !== id),
    }));
  }, []);

  const swapBazarItemToHealthy = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        bazarCart: prev.bazarCart.map((item) => {
          if (item.id !== id || !item.guardWarning) return item;
          return {
            ...item,
            swappedFrom: item.name,
            name: item.guardWarning.swapLabel,
            priceBdt: item.guardWarning.swapPriceBdt,
            guardWarning: undefined,
          };
        }),
      }));
      notify("Swapped to doctor-friendly nutrition choice!");
    },
    [notify]
  );

  const clearBazarCart = useCallback(() => {
    setState((prev) => ({ ...prev, bazarCart: [] }));
  }, []);

  const toggleMonthlyEssential = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      monthlyEssentials: prev.monthlyEssentials.map((m) =>
        m.id === id ? { ...m, active: !m.active } : m
      ),
    }));
  }, []);

  const addMonthlyBundleToCart = useCallback(() => {
    setState((prev) => {
      const activeItems = prev.monthlyEssentials.filter((m) => m.active);
      if (!activeItems.length) return prev;
      const now = Date.now();
      const existingNames = new Set(
        prev.bazarCart.map((c) => c.name.toLowerCase())
      );
      const additions: BazarCartItem[] = activeItems
        .filter((m) => !existingNames.has(m.name.toLowerCase()))
        .map((m, idx) => ({
          id: `mo-cart-${now}-${idx}`,
          name: m.name,
          quantityLabel: m.quantityLabel,
          category: m.category,
          priceBdt: m.priceBdt,
        }));
      return {
        ...prev,
        bazarCart: [...additions, ...prev.bazarCart],
      };
    });
    notify("1-Tap Monthly Essentials added to your bazar cart!");
  }, [notify]);

  const submitFamilyBazarOrder = useCallback((): FamilyBazarOrder | null => {
    if (!state.bazarCart.length) return null;
    const totalBdt = state.bazarCart.reduce((s, it) => s + it.priceBdt, 0);
    const order: FamilyBazarOrder = {
      id: `ord-${Date.now()}`,
      items: state.bazarCart,
      totalBdt,
      status: "pending_payment",
      createdAt: new Date().toISOString(),
      deliveryEta: "Awaiting Family Checkout",
    };

    const alertEntry: FamilyAlert = {
      id: `alert-bazar-${Date.now()}`,
      severity: "info",
      kind: "bazar-checkout",
      title: `Shared Bazar List (${state.bazarCart.length} items)`,
      details: `${state.profile.fullName} shared a bazar list: ${state.bazarCart
        .map((i) => `${i.quantityLabel} ${i.name}`)
        .slice(0, 4)
        .join(", ")}.`,
      createdAt: new Date().toISOString(),
      acknowledged: false,
    };

    setState((prev) => ({
      ...prev,
      bazarCart: [],
      bazarOrders: [order, ...prev.bazarOrders],
      familyAlerts: [alertEntry, ...prev.familyAlerts].slice(0, 20),
    }));
    notify("Bazar list shared with family.");
    return order;
  }, [notify, state.bazarCart, state.profile.fullName]);

  const payFamilyBazarOrder = useCallback(
    (orderId: string, paidBy: string, method: string) => {
      setState((prev) => ({
        ...prev,
        bazarOrders: prev.bazarOrders.map((ord) =>
          ord.id === orderId
            ? {
                ...ord,
                status: "paid",
                paidBy,
                paymentMethod: method,
                deliveryEta: "Estimated doorstep delivery: Today 5:30 PM",
              }
            : ord
        ),
      }));
      notify(`Paid by ${paidBy}! Doorstep delivery scheduled.`);
    },
    [notify]
  );

  const advanceBazarOrderStatus = useCallback((orderId: string) => {
    const flow: BazarOrderStatus[] = [
      "pending_payment",
      "paid",
      "packing",
      "out_for_delivery",
      "delivered",
    ];
    const etaMap: Record<BazarOrderStatus, string> = {
      pending_payment: "Awaiting Family Checkout",
      paid: "Confirmed — Preparing at Shongi Partner",
      packing: "Freshly packing groceries & medicines",
      out_for_delivery: "Rider on the way to Dhanmondi doorstep (15 mins)",
      delivered: "Delivered safely to doorstep ✓",
    };
    setState((prev) => ({
      ...prev,
      bazarOrders: prev.bazarOrders.map((ord) => {
        if (ord.id !== orderId) return ord;
        const idx = flow.indexOf(ord.status);
        const next = flow[Math.min(flow.length - 1, idx + 1)];
        return { ...ord, status: next, deliveryEta: etaMap[next] };
      }),
    }));
  }, []);

  const addSugarReading = useCallback(
    (mmol: number, timing: SugarTiming) => {
      const clean = Math.max(1.5, Math.min(30, Number(mmol.toFixed(1))));
      const now = new Date();
      const timeStr = new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(now);
      const entry: SugarReading = {
        id: `sug-${Date.now()}`,
        mmol: clean,
        timing,
        timeLabel: `Today · ${timeStr}`,
        recordedAt: now.toISOString(),
      };

      const isUrgent = clean < 3.9 || clean >= 13.0;
      setState((prev) => ({
        ...prev,
        sugarReadings: [entry, ...prev.sugarReadings].slice(0, 30),
        familyAlerts: isUrgent
          ? [
              {
                id: `alert-sug-${Date.now()}`,
                severity: "red" as const,
                kind: "symptom" as const,
                title: `Urgent Blood Sugar Alert: ${clean} mmol/L (${timing})`,
                details: `${prev.profile.fullName} logged a ${clean < 3.9 ? "very low" : "very high"} blood sugar reading of ${clean} mmol/L. Please check in right away.`,
                createdAt: now.toISOString(),
                acknowledged: false,
              },
              ...prev.familyAlerts,
            ].slice(0, 20)
          : prev.familyAlerts,
      }));
      notify(
        isUrgent
          ? `Saved ${clean} mmol/L — Family Alert sent!`
          : `Sugar reading ${clean} mmol/L saved.`
      );
    },
    [notify]
  );

  const deleteSugarReading = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      sugarReadings: prev.sugarReadings.filter((r) => r.id !== id),
    }));
  }, []);

  const deleteMedication = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        medications: prev.medications.filter((m) => m.id !== id),
      }));
      notify("Medication removed.");
    },
    [notify]
  );

  const toggleAdherenceDay = useCallback((date: string) => {
    setState((prev) => ({
      ...prev,
      weekChecklist: prev.weekChecklist.map((day) =>
        day.date === date && !day.isFuture
          ? { ...day, takenOnTime: !day.takenOnTime }
          : day
      ),
    }));
  }, []);

  const addContact = useCallback(
    (input: Omit<FamilyContact, "id" | "initials" | "avatarColor">) => {
      const cleanName = input.name.trim();
      const initials = cleanName
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("");
      setState((prev) => ({
        ...prev,
        contacts: [
          ...prev.contacts,
          {
            ...input,
            id: `contact-${Date.now()}`,
            name: cleanName,
            initials: initials || "FR",
            avatarColor:
              AVATAR_PALETTE[prev.contacts.length % AVATAR_PALETTE.length],
          },
        ],
      }));
      notify(`${cleanName} added to Family & Friends.`);
    },
    [notify]
  );

  const addCall = useCallback(
    (input: Omit<ScheduledCall, "id">) => {
      setState((prev) => ({
        ...prev,
        calls: [
          ...prev.calls,
          { ...input, id: `call-${Date.now()}` },
        ].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)),
      }));
      notify(`Scheduled with ${input.contactName}.`);
    },
    [notify]
  );

  const deleteCall = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        calls: prev.calls.filter((c) => c.id !== id),
      }));
      notify("Schedule item cancelled.");
    },
    [notify]
  );

  const sendFamilyReply = useCallback((messageId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              unread: false,
              preview: `You: ${clean}`,
              timeLabel: "Just now",
              thread: [
                ...msg.thread,
                {
                  id: `reply-${Date.now()}`,
                  from: "me",
                  text: clean,
                  time: "Just now",
                },
              ],
            }
          : msg
      ),
    }));
  }, []);

  const markMessageRead = useCallback((messageId: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((msg) =>
        msg.id === messageId ? { ...msg, unread: false } : msg
      ),
    }));
  }, []);

  const toggleCommunityJoin = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        community: prev.community.map((item) =>
          item.id === id ? { ...item, joined: !item.joined } : item
        ),
      }));
      notify("Community membership updated.");
    },
    [notify]
  );

  const addFoodEntry = useCallback(
    (
      input: Omit<FoodDiaryEntry, "id" | "loggedAt" | "timeLabel"> & {
        timeLabel?: string;
      }
    ) => {
      const now = new Date();
      const timeLabel =
        input.timeLabel ||
        new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(now);
      setState((prev) => ({
        ...prev,
        foodDiary: [
          {
            ...input,
            id: `food-${Date.now()}`,
            timeLabel,
            loggedAt: now.toISOString(),
          },
          ...prev.foodDiary,
        ],
      }));
      notify(`Logged ${input.food} (${input.calories} kcal).`);
    },
    [notify]
  );

  const updateFoodEntry = useCallback(
    (id: string, patch: Partial<Omit<FoodDiaryEntry, "id">>) => {
      setState((prev) => ({
        ...prev,
        foodDiary: prev.foodDiary.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
      notify("Meal updated.");
    },
    [notify]
  );

  const deleteFoodEntry = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        foodDiary: prev.foodDiary.filter((item) => item.id !== id),
      }));
      notify("Meal removed from today's log.");
    },
    [notify]
  );

  const toggleFavoriteRecipe = useCallback((recipeId: string) => {
    setState((prev) => {
      const exists = prev.favoriteRecipeIds.includes(recipeId);
      return {
        ...prev,
        favoriteRecipeIds: exists
          ? prev.favoriteRecipeIds.filter((id) => id !== recipeId)
          : [...prev.favoriteRecipeIds, recipeId],
      };
    });
  }, []);

  const sendCompanionMessage = useCallback(
    async (
      content: string,
      voiceLanguage: "bn-BD" | "en-US" = "bn-BD"
    ): Promise<{
      reply: string;
      source: "gemini" | "fallback";
      notice?: string;
    } | null> => {
      const clean = content.trim();
      if (!clean) return null;

      const userMsgId = `u-${Date.now()}`;
      const now = new Date().toISOString();
      const historySnapshot = state.companionMessages.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      setState((prev) => ({
        ...prev,
        companionMessages: [
          ...prev.companionMessages,
          { id: userMsgId, role: "user", content: clean, createdAt: now },
        ],
      }));

      setCompanionLoading(true);
      try {
        const res = await fetch("/api/companion", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: clean,
            history: historySnapshot,
            voiceLanguage,
            userName: state.profile.name,
          }),
        });

        const data = (await res.json()) as {
          reply?: string;
          source?: "gemini" | "fallback";
          notice?: string;
          error?: string;
        };

        const replyText =
          data.reply?.trim() ||
          generateCompanionReply(
            clean,
            voiceLanguage === "bn-BD" ? "bn" : "en"
          );
        const source = data.source ?? "fallback";

        setCompanionSource(source);
        setCompanionNotice(data.notice ?? null);

        setState((prev) => ({
          ...prev,
          companionMessages: [
            ...prev.companionMessages,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              content: replyText,
              createdAt: new Date().toISOString(),
            },
          ],
        }));

        return { reply: replyText, source, notice: data.notice };
      } catch {
        const fallback = generateCompanionReply(
          clean,
          voiceLanguage === "bn-BD" ? "bn" : "en"
        );
        setCompanionSource("fallback");
        setCompanionNotice(
          "Could not reach the server; using warm offline companion reply."
        );
        setState((prev) => ({
          ...prev,
          companionMessages: [
            ...prev.companionMessages,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              content: fallback,
              createdAt: new Date().toISOString(),
            },
          ],
        }));
        return { reply: fallback, source: "fallback" };
      } finally {
        setCompanionLoading(false);
      }
    },
    [state.companionMessages, state.profile.name]
  );

  const clearCompanionChat = useCallback(() => {
    setCompanionNotice(null);
    setState((prev) => ({
      ...prev,
      companionMessages: [
        {
          id: `comp-reset-${Date.now()}`,
          role: "assistant",
          content:
            "নমস্কার! আমি সঙ্গী, আপনার আন্তরিক বন্ধু। আজ আপনার দিন কেমন কাটছে?",
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  }, []);

  const saveEmergencyContact = useCallback(
    (contact: EmergencyContact) => {
      setState((prev) => ({ ...prev, emergencyContact: contact }));
      notify("Trusted emergency contact saved.");
    },
    [notify]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    fresh.profile.hasSeenWelcome = true;
    setState(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    notify("Sample data reset.");
  }, [notify]);

  const value = useMemo<ShongiContextValue>(
    () => ({
      state,
      hydrated,
      toast,
      notify,
      setLanguage,
      updateA11y,
      completeWelcome,
      signInDemo,
      signOutDemo,
      submitDailyCheckIn,
      incrementWater,
      addSteps,
      toggleMedicationTaken,
      snoozeMedication,
      saveMedVoiceClip,
      addMedication,
      deleteMedication,
      toggleAdherenceDay,
      pushFamilyAlert,
      acknowledgeFamilyAlert,
      updateMedicalProfile,
      addBazarItems,
      removeBazarItem,
      swapBazarItemToHealthy,
      clearBazarCart,
      toggleMonthlyEssential,
      addMonthlyBundleToCart,
      submitFamilyBazarOrder,
      payFamilyBazarOrder,
      advanceBazarOrderStatus,
      addSugarReading,
      deleteSugarReading,
      addContact,
      addCall,
      deleteCall,
      sendFamilyReply,
      markMessageRead,
      toggleCommunityJoin,
      addFoodEntry,
      updateFoodEntry,
      deleteFoodEntry,
      toggleFavoriteRecipe,
      sendCompanionMessage,
      companionLoading,
      companionNotice,
      companionSource,
      clearCompanionChat,
      saveEmergencyContact,
      resetDemoData,
    }),
    [
      state,
      hydrated,
      toast,
      notify,
      setLanguage,
      updateA11y,
      completeWelcome,
      signInDemo,
      signOutDemo,
      submitDailyCheckIn,
      incrementWater,
      addSteps,
      toggleMedicationTaken,
      snoozeMedication,
      saveMedVoiceClip,
      addMedication,
      deleteMedication,
      toggleAdherenceDay,
      pushFamilyAlert,
      acknowledgeFamilyAlert,
      updateMedicalProfile,
      addBazarItems,
      removeBazarItem,
      swapBazarItemToHealthy,
      clearBazarCart,
      toggleMonthlyEssential,
      addMonthlyBundleToCart,
      submitFamilyBazarOrder,
      payFamilyBazarOrder,
      advanceBazarOrderStatus,
      addSugarReading,
      deleteSugarReading,
      addContact,
      addCall,
      deleteCall,
      sendFamilyReply,
      markMessageRead,
      toggleCommunityJoin,
      addFoodEntry,
      updateFoodEntry,
      deleteFoodEntry,
      toggleFavoriteRecipe,
      sendCompanionMessage,
      companionLoading,
      companionNotice,
      companionSource,
      clearCompanionChat,
      saveEmergencyContact,
      resetDemoData,
    ]
  );

  return (
    <ShongiContext.Provider value={value}>{children}</ShongiContext.Provider>
  );
}

export function useShongi() {
  const ctx = useContext(ShongiContext);
  if (!ctx) throw new Error("useShongi must be used inside ShongiProvider");
  return ctx;
}
