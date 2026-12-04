export type Language = "en" | "bn";

export type MoodLevel = "great" | "good" | "okay" | "tired";

export interface UserProfile {
  id: string;
  name: string;
  fullName: string;
  email: string;
  timezone: string;
  language: Language;
  isSignedIn: boolean;
  hasSeenWelcome: boolean;
}

export interface AccessibilitySettings {
  largeText: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
}

export interface Medication {
  id: string;
  label: string;
  genericName: string;
  dosage: string;
  instructions: string;
  reminderTime: string; // HH:mm 24h
  taken: boolean;
  confirmedAt?: string;
  snoozedUntil?: string;
  stripImage?: string;
  childVoiceScriptBn?: string;
  recordedAudioUrl?: string;
}

export interface MedicalSafetyProfile {
  bloodGroup: string;
  allergies: string[];
  conditions: string[];
  homeAddress: string;
}

export type BazarCategory = "groceries" | "medicines" | "strips" | "adult-care";

export interface BazarGuardWarning {
  condition: string;
  messageBanglish: string;
  swapLabel: string;
  swapPriceBdt: number;
}

export interface BazarCartItem {
  id: string;
  name: string;
  quantityLabel: string;
  category: BazarCategory;
  priceBdt: number;
  guardWarning?: BazarGuardWarning;
  swappedFrom?: string;
}

export interface MonthlyEssential {
  id: string;
  name: string;
  quantityLabel: string;
  category: BazarCategory;
  priceBdt: number;
  active: boolean;
  nextDeliveryLabel: string;
}

export type BazarOrderStatus =
  | "pending_payment"
  | "paid"
  | "packing"
  | "out_for_delivery"
  | "delivered";

export interface FamilyBazarOrder {
  id: string;
  items: BazarCartItem[];
  totalBdt: number;
  status: BazarOrderStatus;
  createdAt: string;
  paidBy?: string;
  paymentMethod?: string;
  deliveryEta?: string;
}

export interface FamilyAlert {
  id: string;
  severity: "red" | "amber" | "info";
  kind:
    | "sos"
    | "missed-checkin"
    | "symptom"
    | "duplicate-med"
    | "bazar-checkout";
  title: string;
  details: string;
  gps?: { lat: number; lng: number; label: string };
  createdAt: string;
  acknowledged: boolean;
}

export interface WeeklyAdherenceDay {
  date: string; // YYYY-MM-DD
  dayLabel: string;
  isToday: boolean;
  isFuture: boolean;
  takenOnTime: boolean;
}

export type SugarTiming = "Fasting" | "After Meal" | "Bedtime";

export interface SugarReading {
  id: string;
  mmol: number;
  timing: SugarTiming;
  timeLabel: string;
  recordedAt: string;
}

export interface HealthVitals {
  steps: number;
  stepsGoal: number;
  heartRate: number;
  sleepHours: number;
  sleepMinutes: number;
  waterCups: number;
  waterGoal: number;
  dailyCheckInDone: boolean;
  dailyMood?: MoodLevel;
  dailyNote?: string;
}

export interface FamilyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  avatarColor: string;
  initials: string;
  isTrustedEmergency?: boolean;
}

export interface ScheduledCall {
  id: string;
  contactId?: string;
  contactName: string;
  relationship?: string;
  callType: "video" | "phone" | "appointment";
  locationOrNote?: string;
  scheduledAt: string; // ISO string
}

export interface FamilyMessage {
  id: string;
  senderName: string;
  senderRole: string;
  avatarColor: string;
  initials: string;
  preview: string;
  timeLabel: string;
  unread: boolean;
  thread: {
    id: string;
    from: "them" | "me";
    text: string;
    time: string;
  }[];
}

export interface CommunityItem {
  id: string;
  category: "events" | "volunteer" | "support";
  title: string;
  subtitle: string;
  schedule: string;
  location: string;
  joined: boolean;
}

export interface FoodDiaryEntry {
  id: string;
  meal: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  food: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  timeLabel: string;
  image?: string;
  loggedAt: string;
}

export interface HealthyRecipe {
  id: string;
  title: string;
  category: "soft" | "protein" | "vegan" | "snacks";
  prepMinutes: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  difficulty: "Easy" | "Medium";
  difficultyLevel: 1 | 2 | 3 | 4 | 5;
  image: string;
  description: string;
  ingredients: string[];
}

export interface CompanionChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface ShongiStoreState {
  profile: UserProfile;
  a11y: AccessibilitySettings;
  medications: Medication[];
  weekChecklist: WeeklyAdherenceDay[];
  vitals: HealthVitals;
  contacts: FamilyContact[];
  calls: ScheduledCall[];
  messages: FamilyMessage[];
  community: CommunityItem[];
  foodDiary: FoodDiaryEntry[];
  dailyCalorieGoal: number;
  favoriteRecipeIds: string[];
  companionMessages: CompanionChatMessage[];
  emergencyContact: EmergencyContact;
  medicalProfile: MedicalSafetyProfile;
  familyAlerts: FamilyAlert[];
  bazarCart: BazarCartItem[];
  monthlyEssentials: MonthlyEssential[];
  bazarOrders: FamilyBazarOrder[];
  sugarReadings: SugarReading[];
}
