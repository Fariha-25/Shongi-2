import type {
  HealthyRecipe,
  ShongiStoreState,
  WeeklyAdherenceDay,
} from "./types";

export const HEALTHY_RECIPES: HealthyRecipe[] = [
  {
    id: "rec-quinoa-dal",
    title: "Quinoa & Moong Dal Bowl",
    category: "vegan",
    prepMinutes: 25,
    calories: 520,
    protein: 24,
    carbs: 66,
    fat: 14,
    difficulty: "Easy",
    difficultyLevel: 2,
    image: "/images/meal-veggie-bowl.jpg",
    description:
      "Gentle, protein-rich moong dal and warm quinoa paired with fresh cucumber, avocado, and leafy spinach.",
    ingredients: [
      "Moong dal (1/2 cup)",
      "Warm quinoa or soft rice",
      "Baby spinach & cucumber",
      "1/4 ripe avocado",
      "Light olive oil & lemon",
    ],
  },
  {
    id: "rec-steamed-fish",
    title: "Herb Steamed Fish & Greens",
    category: "protein",
    prepMinutes: 20,
    calories: 490,
    protein: 38,
    carbs: 42,
    fat: 16,
    difficulty: "Easy",
    difficultyLevel: 2,
    image: "/images/meal-fish-greens.jpg",
    description:
      "Heart-healthy tender baked fish fillet with sautéed leafy greens, soft rice, and a soft-boiled egg.",
    ingredients: [
      "Tender fish fillet (120g)",
      "Soft steamed rice",
      "Sautéed spinach & garlic",
      "1 soft-boiled egg",
      "Fresh lemon wedge",
    ],
  },
  {
    id: "rec-soft-khichuri",
    title: "Warm Soft Veggie Khichuri",
    category: "soft",
    prepMinutes: 30,
    calories: 440,
    protein: 18,
    carbs: 64,
    fat: 11,
    difficulty: "Easy",
    difficultyLevel: 1,
    image: "/images/meal-veggie-bowl.jpg",
    description:
      "Easy-to-digest comforting rice and red lentil khichuri simmered with pumpkin, carrots, and mild cumin.",
    ingredients: [
      "Rice & masoor dal",
      "Soft sweet pumpkin",
      "Steamed carrots",
      "Pinch of turmeric & ginger",
      "1 tsp ghee",
    ],
  },
  {
    id: "rec-yogurt-fruit",
    title: "Creamy Yogurt, Oats & Fruit",
    category: "snacks",
    prepMinutes: 10,
    calories: 260,
    protein: 12,
    carbs: 38,
    fat: 6,
    difficulty: "Easy",
    difficultyLevel: 1,
    image: "/images/nutrition-ai-scan.jpg",
    description:
      "Calcium-rich probiotic yogurt topped with soft soaked oats, ripe banana slices, and a drizzle of honey.",
    ingredients: [
      "Plain low-fat yogurt (1 bowl)",
      "Soft rolled oats",
      "Half ripe banana",
      "Crushed almonds",
    ],
  },
];

export const QUICK_FOOD_PRESETS = [
  { emoji: "🍲", label: "Dal & Soft Rice", calories: 380, protein: 16, carbs: 62, fat: 7 },
  { emoji: "🐟", label: "Steamed Fish & Greens", calories: 420, protein: 34, carbs: 28, fat: 15 },
  { emoji: "🥚", label: "Boiled Egg & Ruti", calories: 290, protein: 15, carbs: 34, fat: 10 },
  { emoji: "🥣", label: "Soft Khichuri", calories: 440, protein: 18, carbs: 64, fat: 11 },
  { emoji: "🍌", label: "Banana & Milk", calories: 220, protein: 9, carbs: 36, fat: 5 },
  { emoji: "🥬", label: "Mixed Leafy Soup", calories: 180, protein: 8, carbs: 24, fat: 6 },
  { emoji: "🥛", label: "Plain Yogurt Bowl", calories: 160, protein: 10, carbs: 16, fat: 5 },
  { emoji: "🍊", label: "Fresh Citrus & Fruit", calories: 140, protein: 3, carbs: 32, fat: 1 },
];

const STATIC_WEEK_CHECKLIST: WeeklyAdherenceDay[] = [
  { date: "2026-05-18", dayLabel: "Mon", isToday: false, isFuture: false, takenOnTime: true },
  { date: "2026-05-19", dayLabel: "Tue", isToday: false, isFuture: false, takenOnTime: true },
  { date: "2026-05-20", dayLabel: "Wed", isToday: false, isFuture: false, takenOnTime: false },
  { date: "2026-05-21", dayLabel: "Thu", isToday: false, isFuture: false, takenOnTime: true },
  { date: "2026-05-22", dayLabel: "Fri", isToday: true, isFuture: false, takenOnTime: false },
  { date: "2026-05-23", dayLabel: "Sat", isToday: false, isFuture: true, takenOnTime: false },
  { date: "2026-05-24", dayLabel: "Sun", isToday: false, isFuture: true, takenOnTime: false },
];

export function buildCurrentWeekChecklist(): WeeklyAdherenceDay[] {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun..6=Sat
  const mondayOffset = (dayOfWeek + 6) % 7;
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const todayIso = now.toISOString().slice(0, 10);

  return labels.map((dayLabel, idx) => {
    const d = new Date(now);
    d.setDate(now.getDate() - mondayOffset + idx);
    const iso = d.toISOString().slice(0, 10);
    const isToday = iso === todayIso;
    const isFuture = iso > todayIso;
    return {
      date: iso,
      dayLabel,
      isToday,
      isFuture,
      takenOnTime: !isFuture && !isToday && idx !== 2,
    };
  });
}

export function createInitialState(): ShongiStoreState {
  return {
    profile: {
      id: "demo-anita",
      name: "Anita",
      fullName: "Anita Rahman",
      email: "anita@shongi.care",
      timezone: "Asia/Dhaka",
      language: "en",
      isSignedIn: false,
      hasSeenWelcome: false,
    },
    a11y: {
      largeText: false,
      highContrast: false,
      reducedMotion: false,
    },
    medications: [
      {
        id: "med-bp",
        label: "Camlo 5mg (Pressure)",
        genericName: "Amlodipine",
        dosage: "1 tablet",
        instructions: "After breakfast",
        reminderTime: "08:00",
        taken: false,
        stripImage: "/images/med-strip-bp.jpg",
        childVoiceScriptBn:
          "মা, নাশতার পরের প্রেসারের ওষুধটা খেয়ে নাও। এক গ্লাস পানি দিয়ে ক্যামলো পাঁচ মিলিগ্রাম একটা ট্যাবলেট খাও।",
      },
      {
        id: "med-vitd",
        label: "D-Rise Vitamin D",
        genericName: "Cholecalciferol (Vitamin D3)",
        dosage: "1 softgel capsule",
        instructions: "After breakfast",
        reminderTime: "09:00",
        taken: false,
        stripImage: "/images/med-strip-vitamin.jpg",
        childVoiceScriptBn:
          "মা, সকালের ভিটামিন ডি ক্যাপসুলটা খেয়ে নাও। নাশতার পর একটা সোনালি ক্যাপসুল খাবে।",
      },
      {
        id: "med-evening",
        label: "Coralcal-D (Calcium)",
        genericName: "Calcium Carbonate + Vitamin D3",
        dosage: "1 tablet",
        instructions: "After dinner",
        reminderTime: "20:30",
        taken: false,
        stripImage: "/images/med-strip-bp.jpg",
        childVoiceScriptBn:
          "রাতের খাবারের পর ক্যালসিয়ামের ওষুধটা খেতে ভুলো না যেন। খেয়ে একটু বিশ্রাম নাও।",
      },
    ],
    weekChecklist: STATIC_WEEK_CHECKLIST,
    vitals: {
      steps: 4230,
      stepsGoal: 6000,
      heartRate: 72,
      sleepHours: 6,
      sleepMinutes: 45,
      waterCups: 5,
      waterGoal: 8,
      dailyCheckInDone: false,
    },
    contacts: [
      {
        id: "contact-emma",
        name: "Emma",
        relationship: "Daughter",
        phone: "+880 1711-002233",
        avatarColor: "#E8C5B0",
        initials: "EM",
        isTrustedEmergency: true,
      },
      {
        id: "contact-james",
        name: "James",
        relationship: "Son",
        phone: "+880 1711-445566",
        avatarColor: "#C5D7CA",
        initials: "JA",
      },
      {
        id: "contact-sophia",
        name: "Sophia",
        relationship: "Granddaughter",
        phone: "+880 1812-778899",
        avatarColor: "#DFD5EC",
        initials: "SO",
      },
      {
        id: "contact-amina",
        name: "Amina",
        relationship: "Sister",
        phone: "+880 1911-334455",
        avatarColor: "#F2D5CE",
        initials: "AM",
      },
    ],
    calls: [
      {
        id: "call-emma",
        contactId: "contact-emma",
        contactName: "Emma",
        relationship: "Daughter",
        callType: "video",
        locationOrNote: "Family catch-up video call",
        scheduledAt: "2026-05-24T10:00:00.000Z",
      },
      {
        id: "call-doctor",
        contactName: "Doctor Appointment",
        relationship: "Dr. Farhana Kabir",
        callType: "appointment",
        locationOrNote: "City Health Clinic",
        scheduledAt: "2026-05-25T04:00:00.000Z",
      },
      {
        id: "call-james",
        contactId: "contact-james",
        contactName: "James",
        relationship: "Son",
        callType: "phone",
        locationOrNote: "Weekend check-in",
        scheduledAt: "2026-05-26T13:30:00.000Z",
      },
    ],
    messages: [
      {
        id: "msg-emma",
        senderName: "Emma",
        senderRole: "Daughter",
        avatarColor: "#E8C5B0",
        initials: "EM",
        preview: "Hope you're having a great day!",
        timeLabel: "10:30 AM",
        unread: true,
        thread: [
          {
            id: "m1",
            from: "them",
            text: "Good morning Ma! Hope you're having a great day!",
            time: "10:28 AM",
          },
          {
            id: "m2",
            from: "them",
            text: "Looking forward to our video call at 4:00 PM today.",
            time: "10:30 AM",
          },
        ],
      },
      {
        id: "msg-care",
        senderName: "Care Team",
        senderRole: "City Health Clinic",
        avatarColor: "#C5D7CA",
        initials: "CT",
        preview: "Your appointment is confirmed.",
        timeLabel: "Yesterday",
        unread: false,
        thread: [
          {
            id: "c1",
            from: "them",
            text: "Hello Anita, your routine check-up at City Health Clinic is confirmed for 10:00 AM tomorrow.",
            time: "Yesterday",
          },
        ],
      },
    ],
    community: [
      {
        id: "com-walk",
        category: "events",
        title: "Morning Botanical Walk",
        subtitle: "Gentle 20-minute guided walk & tea",
        schedule: "Sat · 7:30 AM",
        location: "Ramna Green Park",
        joined: true,
      },
      {
        id: "com-vol",
        category: "volunteer",
        title: "Storytelling with Kids",
        subtitle: "Share folk tales at the local library",
        schedule: "Tue · 4:00 PM",
        location: "Dhanmondi Community Hall",
        joined: false,
      },
      {
        id: "com-sup",
        category: "support",
        title: "Tea & Companionship Circle",
        subtitle: "Warm conversation group for seniors",
        schedule: "Thu · 5:00 PM",
        location: "Online & In-person",
        joined: false,
      },
    ],
    foodDiary: [
      {
        id: "food-2",
        meal: "Lunch",
        food: "Steamed Fish, Dal & Greens",
        portion: "One bowl",
        calories: 640,
        protein: 44,
        carbs: 68,
        fat: 18,
        timeLabel: "01:30 PM",
        image: "/images/meal-fish-greens.jpg",
        loggedAt: "2026-05-24T07:30:00.000Z",
      },
      {
        id: "food-1",
        meal: "Breakfast",
        food: "Soft Egg, Oats & Banana",
        portion: "One plate",
        calories: 480,
        protein: 28,
        carbs: 58,
        fat: 14,
        timeLabel: "08:30 AM",
        image: "/images/meal-veggie-bowl.jpg",
        loggedAt: "2026-05-24T02:30:00.000Z",
      },
    ],
    dailyCalorieGoal: 1800,
    favoriteRecipeIds: ["rec-quinoa-dal"],
    companionMessages: [
      {
        id: "comp-welcome",
        role: "assistant",
        content:
          "নমস্কার! আমি সঙ্গী, আপনার আন্তরিক বন্ধু। আজ আপনার মন ও শরীর কেমন আছে?",
        createdAt: "2026-05-24T02:00:00.000Z",
      },
    ],
    emergencyContact: {
      name: "Emma Rahman",
      relationship: "Daughter",
      phone: "+880 1711-002233",
    },
    medicalProfile: {
      bloodGroup: "B+",
      allergies: ["Penicillin", "Sulfa drugs"],
      conditions: [
        "Type 2 Diabetes (High Sugar)",
        "Hypertension (High BP)",
      ],
      homeAddress: "House 18, Road 7, Dhanmondi, Dhaka 1205",
    },
    familyAlerts: [],
    bazarCart: [
      {
        id: "bazar-init-1",
        name: "Deshi Masoor Dal",
        quantityLabel: "2 kg",
        category: "groceries",
        priceBdt: 290,
      },
      {
        id: "bazar-init-2",
        name: "Regular White Sugar (Chini)",
        quantityLabel: "1 kg",
        category: "groceries",
        priceBdt: 135,
        guardWarning: {
          condition: "Diabetes",
          messageBanglish:
            "Ma, apnar sugar ache — regular chini-r bodole Zero-Calorie Sugar-Free Stevia ta add korbo?",
          swapLabel: "Sugar-Free Stevia Pack (Diabetic Safe)",
          swapPriceBdt: 260,
        },
      },
    ],
    monthlyEssentials: [
      {
        id: "mo-rice",
        name: "Low-GI Brown Diabetic Rice (Chal)",
        quantityLabel: "5 kg",
        category: "groceries",
        priceBdt: 550,
        active: true,
        nextDeliveryLabel: "1st of every month",
      },
      {
        id: "mo-oil",
        name: "Heart-Healthy Rice Bran Oil",
        quantityLabel: "2 liter",
        category: "groceries",
        priceBdt: 430,
        active: true,
        nextDeliveryLabel: "1st of every month",
      },
      {
        id: "mo-med",
        name: "Camlo 5mg (Monthly Pressure Pack)",
        quantityLabel: "3 strips",
        category: "medicines",
        priceBdt: 270,
        active: true,
        nextDeliveryLabel: "1st of every month",
      },
      {
        id: "mo-strips",
        name: "Accu-Chek Blood-Sugar Test Strips",
        quantityLabel: "50 pcs box",
        category: "strips",
        priceBdt: 1250,
        active: true,
        nextDeliveryLabel: "1st of every month",
      },
      {
        id: "mo-care",
        name: "Gentle Adult Care & Hygiene Pack",
        quantityLabel: "1 pack",
        category: "adult-care",
        priceBdt: 780,
        active: false,
        nextDeliveryLabel: "1st of every month",
      },
    ],
    bazarOrders: [
      {
        id: "ord-prev-1",
        items: [
          {
            id: "old-1",
            name: "Heart-Healthy Rice Bran Oil",
            quantityLabel: "2 liter",
            category: "groceries",
            priceBdt: 430,
          },
          {
            id: "old-2",
            name: "Accu-Chek Blood-Sugar Test Strips",
            quantityLabel: "50 pcs box",
            category: "strips",
            priceBdt: 1250,
          },
        ],
        totalBdt: 1680,
        status: "delivered",
        createdAt: "2026-05-15T06:00:00.000Z",
        paidBy: "Emma (London · International Card)",
        paymentMethod: "Visa •••• 4242",
        deliveryEta: "Delivered to Dhanmondi Doorstep",
      },
    ],
    sugarReadings: [
      {
        id: "sug-1",
        mmol: 6.4,
        timing: "Fasting",
        timeLabel: "Today · 08:15 AM",
        recordedAt: "2026-05-24T02:15:00.000Z",
      },
      {
        id: "sug-2",
        mmol: 7.6,
        timing: "After Meal",
        timeLabel: "Yesterday · 02:30 PM",
        recordedAt: "2026-05-23T08:30:00.000Z",
      },
      {
        id: "sug-3",
        mmol: 6.8,
        timing: "Bedtime",
        timeLabel: "Yesterday · 10:00 PM",
        recordedAt: "2026-05-23T16:00:00.000Z",
      },
      {
        id: "sug-4",
        mmol: 8.4,
        timing: "After Meal",
        timeLabel: "2 days ago · 02:00 PM",
        recordedAt: "2026-05-22T08:00:00.000Z",
      },
      {
        id: "sug-5",
        mmol: 6.1,
        timing: "Fasting",
        timeLabel: "3 days ago · 08:00 AM",
        recordedAt: "2026-05-21T02:00:00.000Z",
      },
    ],
  };
}

export function generateCompanionReply(
  userMessage: string,
  language: "en" | "bn"
): string {
  const lower = userMessage.toLowerCase();
  const isBanglaInput = /[\u0980-\u09ff]/u.test(userMessage) || language === "bn";

  if (
    lower.includes("emergency") ||
    lower.includes("chest pain") ||
    lower.includes("fell") ||
    lower.includes("help me") ||
    lower.includes("জরুরি")
  ) {
    return isBanglaInput
      ? "আপনি যদি এখন বিপদে থাকেন বা খুব অসুস্থ বোধ করেন, অনুগ্রহ করে এখনই ৯৯৯ নম্বরে কল করুন এবং আপনার প্রিয়জনকে জানান। আমি একজন এআই সঙ্গী, তাই জরুরি সাহায্য পাঠাতে পারি না।"
      : "If you are in urgent danger or feeling unwell right now, please call 999 or your trusted family member immediately. As an AI companion, I cannot call for help directly.";
  }

  if (
    lower.includes("medicine") ||
    lower.includes("pill") ||
    lower.includes("dose") ||
    lower.includes("ওষুধ")
  ) {
    return isBanglaInput
      ? "আপনার ওষুধের তালিকা স্বাস্থ্য পাতায় দেখতে পারেন। ওষুধের মাত্রা বা পরিবর্তনের জন্য সবসময় আপনার ডাক্তারের পরামর্শ নিন। আজ কি সকালের নাশতা হয়েছে?"
      : "You can check your daily reminders anytime on the Health page. Always follow your doctor's instructions for dosages. Have you had a glass of water recently?";
  }

  if (
    lower.includes("lonely") ||
    lower.includes("alone") ||
    lower.includes("sad") ||
    lower.includes("tired") ||
    lower.includes("একা") ||
    lower.includes("খারাপ")
  ) {
    return isBanglaInput
      ? "আপনার মনের কথা বলার জন্য ধন্যবাদ। মাঝে মাঝে মন খারাপ বা একা লাগা খুবই স্বাভাবিক। চাইলে আজ এম্মাকে একটু ফোন করতে পারেন, অথবা আমরা আরও কিছুক্ষণ গল্প করতে পারি।"
      : "Thank you for sharing that with me. It is completely okay to feel quiet or tired sometimes. Would you like to give Emma a quick call later, or shall we chat a bit about your favorite memories?";
  }

  if (
    lower.includes("walk") ||
    lower.includes("good") ||
    lower.includes("happy") ||
    lower.includes("great") ||
    lower.includes("ভালো")
  ) {
    return isBanglaInput
      ? "শুনে খুব ভালো লাগলো! ছোট ছোট সুন্দর মুহূর্তগুলোই দিনকে আনন্দের করে তোলে। আজ বিকেলে কী করার পরিকল্পনা আছে?"
      : "That is wonderful to hear! Gentle moments like that truly brighten the day. What are you looking forward to most this afternoon?";
  }

  return isBanglaInput
    ? "আমি মনোযোগ দিয়ে শুনছি। আপনার দিনটি নিয়ে আরও বলুন—আজ কি কোনো পছন্দের খাবার খেয়েছেন, নাকি পরিবারের কারও সাথে কথা হয়েছে?"
    : "I am right here listening. Tell me a little more about your day — did you enjoy a nice cup of tea, or have you spoken with family today?";
}
