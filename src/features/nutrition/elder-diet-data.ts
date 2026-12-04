import type { FoodDiaryEntry } from "@/lib/types";

export type ElderRecipeCategory =
  | "all"
  | "diabetic"
  | "soft"
  | "protein"
  | "vegan"
  | "snacks";

export type DietConditionFilter = "all" | "diabetic" | "bp" | "soft";

export interface ElderRecipe {
  id: string;
  title: string;
  titleBn: string;
  category: Exclude<ElderRecipeCategory, "all">;
  categories: Exclude<ElderRecipeCategory, "all">[];
  prepMinutes: number;
  difficulty: "Easy" | "Medium";
  difficultyLevel: 1 | 2 | 3 | 4 | 5;
  dietTag: string;
  dietTagBn: string;
  shortTag: string;
  shortTagBn: string;
  highlights: { en: string; bn: string }[];
  safetyNote: string;
  safetyNoteBn: string;
  image: string;
  description: string;
  descriptionBn: string;
  ingredients: string[];
  ingredientsBn: string[];
  voiceBn: string;
  voiceEn: string;
}

export interface DailyDietSlot {
  id: string;
  slot: FoodDiaryEntry["meal"];
  timeLabel: string;
  labelEn: string;
  labelBn: string;
  mealEn: string;
  mealBn: string;
  portionEn: string;
  portionBn: string;
  tagEn: string;
  tagBn: string;
  tipEn: string;
  tipBn: string;
  conditionTips: Record<
    Exclude<DietConditionFilter, "all">,
    { en: string; bn: string }
  >;
  image: string;
  voiceBn: string;
  voiceEn: string;
}

export interface AiPlateSample {
  id: string;
  name: string;
  nameBn: string;
  meal: FoodDiaryEntry["meal"];
  safetyBadge: string;
  safetyBadgeBn: string;
  image: string;
  pins: {
    labelEn: string;
    labelBn: string;
    positionClass: string;
  }[];
  items: {
    label: string;
    labelBn: string;
    benefit: string;
    benefitBn: string;
  }[];
}

export const ELDER_RECIPE_CATEGORIES: {
  id: ElderRecipeCategory;
  label: string;
  labelBn: string;
  emoji: string;
}[] = [
  { id: "all", label: "All", labelBn: "সব", emoji: "🥗" },
  { id: "diabetic", label: "Diabetic", labelBn: "সুগার", emoji: "🩸" },
  { id: "soft", label: "Soft", labelBn: "নরম", emoji: "🍲" },
  { id: "protein", label: "Protein", labelBn: "প্রোটিন", emoji: "🐟" },
  { id: "vegan", label: "Vegan", labelBn: "সবজি", emoji: "🥦" },
  { id: "snacks", label: "Snacks", labelBn: "নাশতা", emoji: "🥣" },
];

export const ELDER_RECIPES: ElderRecipe[] = [
  {
    id: "rec-quinoa-dal",
    title: "Quinoa & Moong Dal Bowl",
    titleBn: "কিনোয়া ও মুগ ডাল বোল",
    category: "vegan",
    categories: ["vegan", "diabetic", "soft"],
    prepMinutes: 25,
    difficulty: "Easy",
    difficultyLevel: 2,
    dietTag: "Low GI · High Fiber",
    dietTagBn: "লো-জিআই · বেশি আঁশ",
    shortTag: "Low GI",
    shortTagBn: "লো-জিআই",
    highlights: [
      { en: "High Fiber", bn: "বেশি আঁশ" },
      { en: "Steady Sugar", bn: "স্থিতিশীল সুগার" },
      { en: "Easy Digestion", bn: "সহজপাচ্য" },
    ],
    safetyNote: "Balances blood sugar & keeps digestion light",
    safetyNoteBn: "সুগার নিয়ন্ত্রণে রাখে ও সহজে হজম হয়",
    image: "/images/meal-veggie-bowl.jpg",
    description:
      "Gentle, protein-rich moong dal and warm quinoa paired with fresh cucumber, avocado, and leafy spinach.",
    descriptionBn:
      "সহজপাচ্য মুগ ডাল ও কিনোয়ার সাথে তাজা শসা, পালং শাক ও স্বাস্থ্যকর সবজির পুষ্টিকর বাটি।",
    ingredients: [
      "Moong dal (1/2 cup)",
      "Warm quinoa or red rice",
      "Baby spinach & cucumber",
      "1/4 ripe avocado",
      "Light olive oil & lemon",
    ],
    ingredientsBn: [
      "মুগ ডাল (আধা কাপ)",
      "নরম কিনোয়া বা লাল চালের ভাত",
      "পালং শাক ও শসা",
      "অল্প পাকা অ্যাভোকাডো",
      "সামান্য অলিভ অয়েল ও লেবু",
    ],
    voiceBn:
      "কিনোয়া ও মুগ ডাল বোল ব্লাড সুগার নিয়ন্ত্রণে সাহায্য করে এবং পেট হালকা রাখে।",
    voiceEn:
      "Quinoa and Moong Dal Bowl is high in fiber, gentle to chew, and helps keep blood sugar steady.",
  },
  {
    id: "rec-steamed-fish",
    title: "Herb Steamed Fish & Greens",
    titleBn: "ভাপা মাছ ও শাকসবজি",
    category: "protein",
    categories: ["protein", "diabetic"],
    prepMinutes: 20,
    difficulty: "Easy",
    difficultyLevel: 2,
    dietTag: "Heart & BP Safe",
    dietTagBn: "হার্ট ও প্রেশার বান্ধব",
    shortTag: "Low Salt",
    shortTagBn: "কম লবণ",
    highlights: [
      { en: "Lean Protein", bn: "হালকা প্রোটিন" },
      { en: "Low Sodium", bn: "কম লবণ" },
      { en: "Heart Safe", bn: "হার্ট বান্ধব" },
    ],
    safetyNote: "Low sodium omega-rich protein for muscle strength",
    safetyNoteBn: "কম লবণে তৈরি, হাড় ও পেশির শক্তির জন্য উত্তম",
    image: "/images/meal-fish-greens.jpg",
    description:
      "Heart-healthy tender baked fish fillet with sautéed leafy greens, soft rice, and a soft-boiled egg.",
    descriptionBn:
      "অল্প তেলে ভাপা নরম মাছ, সবুজ শাক, পরিমিত ভাত ও একটি নরম সেদ্ধ ডিমের সুষম খাবার।",
    ingredients: [
      "Tender fish fillet (120g)",
      "Soft steamed rice (small bowl)",
      "Low-salt sautéed spinach",
      "1 soft-boiled egg",
      "Fresh lemon wedge",
    ],
    ingredientsBn: [
      "নরম মাছের টুকরা (১২০ গ্রাম)",
      "পরিমিত নরম ভাত",
      "কম লবণে ভাজা পালং শাক",
      "১টি নরম সেদ্ধ ডিম",
      "এক টুকরা তাজা লেবু",
    ],
    voiceBn:
      "ভাপা মাছ ও শাকসবজি প্রেশার ও হার্টের জন্য নিরাপদ এবং বয়স্কদের পেশি সবল রাখে।",
    voiceEn:
      "Herb Steamed Fish and Greens is low in salt, heart-friendly, and rich in gentle protein.",
  },
  {
    id: "rec-soft-khichuri",
    title: "Warm Soft Veggie Khichuri",
    titleBn: "নরম সবজি খিচুড়ি",
    category: "soft",
    categories: ["soft", "diabetic"],
    prepMinutes: 25,
    difficulty: "Easy",
    difficultyLevel: 1,
    dietTag: "Easy Chew · Gentle",
    dietTagBn: "সহজ চিবানো · নরম",
    shortTag: "Soft",
    shortTagBn: "নরম",
    highlights: [
      { en: "Easy Chew", bn: "নরম খাবার" },
      { en: "Warm Comfort", bn: "আরামদায়ক" },
      { en: "Gentle Dal", bn: "হালকা ডাল" },
    ],
    safetyNote: "Soft texture ideal for gentle digestion at dinner",
    safetyNoteBn: "দাঁতে ব্যথা বা হজমের সমস্যায় রাতের জন্য চমৎকার",
    image: "/images/meal-veggie-bowl.jpg",
    description:
      "Easy-to-digest comforting rice and lentil khichuri simmered with sweet pumpkin, carrots, and mild cumin.",
    descriptionBn:
      "মিষ্টি কুমড়া, গাজর ও অল্প মসলায় রান্না করা গরম নরম খিচুড়ি, যা খুব সহজে হজম হয়।",
    ingredients: [
      "Brown rice & masoor dal",
      "Soft sweet pumpkin cubes",
      "Steamed diced carrots",
      "Pinch of turmeric & ginger",
      "1 tsp light olive oil or ghee",
    ],
    ingredientsBn: [
      "লাল চাল ও মসুর ডাল",
      "নরম মিষ্টি কুমড়া",
      "সেদ্ধ গাজরের টুকরা",
      "অল্প হলুদ ও আদা বাটা",
      "১ চা চামচ হালকা তেল বা ঘি",
    ],
    voiceBn:
      "নরম সবজি খিচুড়ি চিবানো ও হজমের জন্য খুব সহজ এবং সন্ধ্যায় শরীর আরাম রাখে।",
    voiceEn:
      "Warm Soft Veggie Khichuri is very easy to chew and gentle on digestion for dinner.",
  },
  {
    id: "rec-yogurt-fruit",
    title: "Tok Doi, Oats & Papaya",
    titleBn: "টক দই, ওটস ও পেঁপে",
    category: "snacks",
    categories: ["snacks", "diabetic", "soft"],
    prepMinutes: 10,
    difficulty: "Easy",
    difficultyLevel: 1,
    dietTag: "Calcium · Sugar Safe",
    dietTagBn: "ক্যালসিয়াম · সুগার বান্ধব",
    shortTag: "Calcium",
    shortTagBn: "ক্যালসিয়াম",
    highlights: [
      { en: "Bone Calcium", bn: "হাড়ের শক্তি" },
      { en: "No Added Sugar", bn: "চিনি ছাড়া" },
      { en: "Probiotic Gut", bn: "ভালো হজম" },
    ],
    safetyNote: "Unsweetened probiotic yogurt helps bones & gut health",
    safetyNoteBn: "চিনি ছাড়া টক দই হাড় মজবুত ও হজম ভালো রাখে",
    image: "/images/meal-oats-yogurt.jpg",
    description:
      "Calcium-rich probiotic yogurt topped with soft soaked oats, ripe papaya slices, banana, and crushed almonds.",
    descriptionBn:
      "ক্যালসিয়ামসমৃদ্ধ টক দইয়ের সাথে নরম ভেজানো ওটস, পাকা পেঁপে ও সামান্য বাদাম কুচি।",
    ingredients: [
      "Plain unsweetened yogurt (1 bowl)",
      "Soft soaked rolled oats (3 tbsp)",
      "Ripe papaya & banana slices",
      "Crushed roasted almonds",
    ],
    ingredientsBn: [
      "চিনি ছাড়া টক দই (১ বাটি)",
      "ভেজানো নরম ওটস (৩ চামচ)",
      "পাকা পেঁপে ও কলার টুকরা",
      "সামান্য ভাজা বাদাম কুচি",
    ],
    voiceBn:
      "চিনি ছাড়া টক দই, ওটস ও পেঁপে সকালের নাশতা বা বিকালের হালকা খাবারের জন্য দারুণ।",
    voiceEn:
      "Tok Doi, Oats and Papaya boosts bone calcium and keeps digestion comfortable without added sugar.",
  },
  {
    id: "rec-lau-soup",
    title: "Lau & Moong Dal Soup",
    titleBn: "লাউ ও মুগ ডালের স্যুপ",
    category: "diabetic",
    categories: ["diabetic", "soft", "vegan"],
    prepMinutes: 18,
    difficulty: "Easy",
    difficultyLevel: 1,
    dietTag: "Low Sodium · Soft",
    dietTagBn: "কম লবণ · হাইড্রেটিং",
    shortTag: "Hydrating",
    shortTagBn: "হাইড্রেটিং",
    highlights: [
      { en: "Cooling Lau", bn: "শরীর ঠান্ডা" },
      { en: "Diabetic Safe", bn: "সুগার বান্ধব" },
      { en: "Low Sodium", bn: "কম লবণ" },
    ],
    safetyNote: "Cooling hydration soup ideal for BP & diabetes",
    safetyNoteBn: "প্রেশার ও সুগার নিয়ন্ত্রণে রাখা হালকা ও তৃপ্তিদায়ক স্যুপ",
    image: "/images/meal-fish-greens.jpg",
    description:
      "Soothing bottle gourd (lau), spinach, and yellow moong dal clear soup finished with fresh lemon juice.",
    descriptionBn:
      "তাজা লাউ, পালং শাক ও মুগ ডাল দিয়ে তৈরি কম লবণের আরামদায়ক গরম স্যুপ।",
    ingredients: [
      "Tender bottle gourd / lau (1 cup)",
      "Yellow moong dal (1/3 cup)",
      "Fresh spinach leaves",
      "Roasted cumin & lemon squeeze",
    ],
    ingredientsBn: [
      "কচি লাউয়ের টুকরা (১ কাপ)",
      "হলুদ মুগ ডাল (১/৩ কাপ)",
      "তাজা পালং শাক",
      "ভাজা জিরা গুঁড়া ও লেবুর রস",
    ],
    voiceBn:
      "লাউ ও মুগ ডালের স্যুপ শরীরে পানির ভারসাম্য রাখে এবং রক্তের সুগার স্থিতিশীল রাখে।",
    voiceEn:
      "Lau and Moong Dal Soup is cooling, hydrating, and safe for both high blood pressure and diabetes.",
  },
  {
    id: "rec-citrus-greens",
    title: "Fresh Greens & Citrus Plate",
    titleBn: "তাজা সবজি ও ফল",
    category: "vegan",
    categories: ["vegan", "snacks", "diabetic"],
    prepMinutes: 10,
    difficulty: "Easy",
    difficultyLevel: 1,
    dietTag: "Vitamin C · Low GI",
    dietTagBn: "ভিটামিন সি · লো-জিআই",
    shortTag: "Vitamin C",
    shortTagBn: "ভিটামিন সি",
    highlights: [
      { en: "Vitamin C", bn: "ভিটামিন সি" },
      { en: "Natural Fiber", bn: "প্রাকৃতিক আঁশ" },
      { en: "Light Fresh", bn: "হালকা ও সতেজ" },
    ],
    safetyNote: "Antioxidant vitamin boost with natural fiber",
    safetyNoteBn: "রোগ প্রতিরোধ ক্ষমতা বাড়াতে সহায়ক প্রাকৃতিক আঁশ",
    image: "/images/nutrition-ai-scan.jpg",
    description:
      "Lightly steamed broccoli and cabbage served beside fresh orange and grapefruit segments for immune support.",
    descriptionBn:
      "হালকা ভাপানো ব্রকলি ও বাঁধাকপির সাথে তাজা কমলা ও জাম্বুরা জাতীয় ফলের সতেজ প্লেট।",
    ingredients: [
      "Lightly steamed broccoli florets",
      "Tender green cabbage leaves",
      "Fresh orange slices",
      "Pink grapefruit segments",
    ],
    ingredientsBn: [
      "হালকা ভাপানো ব্রকলি",
      "নরম সবুজ বাঁধাকপি",
      "তাজা কমলার কোয়া",
      "জাম্বুরা বা মাল্টার টুকরা",
    ],
    voiceBn:
      "তাজা সবজি ও ফল ভিটামিন সি জোগায় এবং শরীরের রোগ প্রতিরোধ ক্ষমতা বাড়ায়।",
    voiceEn:
      "Fresh Greens and Citrus Plate delivers natural vitamin C and gentle fiber without heavy meals.",
  },
];

export const ELDER_DAILY_DIET_PLAN: DailyDietSlot[] = [
  {
    id: "plan-morning",
    slot: "Breakfast",
    timeLabel: "8:00 AM",
    labelEn: "Morning",
    labelBn: "সকাল ৮:০০",
    mealEn: "Oats, Soft Egg & Ripe Papaya",
    mealBn: "ওটস, সেদ্ধ ডিম ও পাকা পেঁপে",
    portionEn: "1 warm bowl + 1 egg",
    portionBn: "১ বাটি ওটস + ১টি ডিম",
    tagEn: "Steady Energy",
    tagBn: "ধীরে সুগার ছাড়ে",
    tipEn: "Avoid white sugar; sweeten naturally with papaya.",
    tipBn: "চিনি বাদ দিয়ে পাকা পেঁপে দিয়ে খান।",
    conditionTips: {
      diabetic: {
        en: "Use unsweetened rolled oats & skip honey.",
        bn: "চিনি বা মধু ছাড়াই ওটস ও ডিম খান।",
      },
      bp: {
        en: "Skip table salt on the boiled egg; add black pepper.",
        bn: "ডিমে বাড়তি লবণ না দিয়ে গোলমরিচ ব্যবহার করুন।",
      },
      soft: {
        en: "Soak oats extra soft in warm milk and mash papaya.",
        bn: "ওটস দুধে নরম করে ভেজান ও পেঁপে চটকে নিন।",
      },
    },
    image: "/images/meal-oats-yogurt.jpg",
    voiceBn:
      "সকাল আটটায় ওটস, একটি সেদ্ধ ডিম ও পাকা পেঁপে খান। এটি সারা সকাল শক্তি জোগাবে।",
    voiceEn:
      "At 8 AM, enjoy warm oats with a soft-boiled egg and ripe papaya for steady morning energy.",
  },
  {
    id: "plan-lunch",
    slot: "Lunch",
    timeLabel: "1:30 PM",
    labelEn: "Lunch",
    labelBn: "দুপুর ১:৩০",
    mealEn: "Steamed Rui Fish, Moong Dal & Soft Rice",
    mealBn: "ভাপা রুই মাছ, মুগ ডাল ও নরম ভাত",
    portionEn: "1 fish piece + half cup rice",
    portionBn: "১ টুকরা মাছ + পরিমিত ভাত",
    tagEn: "Heart & Muscle",
    tagBn: "প্রোটিন ও হার্ট বান্ধব",
    tipEn: "Fill half the plate with leafy greens before rice.",
    tipBn: "ভাতের চেয়ে সবজি ও শাক বেশি রাখুন।",
    conditionTips: {
      diabetic: {
        en: "Keep rice to half cup & add extra spinach and dal.",
        bn: "ভাত আধা কাপ রেখে শাক ও ডাল বেশি নিন।",
      },
      bp: {
        en: "Cook fish with lemon and herbs instead of extra salt.",
        bn: "কম লবণে লেবু ও ধনেপাতা দিয়ে মাছ রান্না করুন।",
      },
      soft: {
        en: "Flake deboned fish softly into warm moong dal & rice.",
        bn: "কাঁটা বেছে মাছ নরম ডাল-ভাতে মিশিয়ে খান।",
      },
    },
    image: "/images/meal-fish-greens.jpg",
    voiceBn:
      "দুপুর দেড়টায় ভাপা মাছ, পাতলা মুগ ডাল ও শাকসবজির সাথে পরিমিত নরম ভাত খান।",
    voiceEn:
      "For lunch at 1:30 PM, have steamed fish, warm moong dal, greens, and a measured bowl of soft rice.",
  },
  {
    id: "plan-snack",
    slot: "Snack",
    timeLabel: "5:00 PM",
    labelEn: "Evening",
    labelBn: "বিকাল ৫:০০",
    mealEn: "Plain Tok Doi & Crushed Almonds",
    mealBn: "চিনি ছাড়া টক দই ও বাদাম",
    portionEn: "1 small bowl",
    portionBn: "১ ছোট বাটি",
    tagEn: "Bone Calcium",
    tagBn: "হাড় ও হজম",
    tipEn: "A gentle probiotic snack instead of fried tea biscuits.",
    tipBn: "ভাজা বিস্কুটের বদলে টক দই সবচেয়ে ভালো।",
    conditionTips: {
      diabetic: {
        en: "Unsweetened tok doi prevents evening sugar spikes.",
        bn: "টক দই বিকালের ব্লাড সুগার নিয়ন্ত্রণে রাখে।",
      },
      bp: {
        en: "Unsalted crushed almonds support healthy blood pressure.",
        bn: "লবণহীন বাদাম প্রেশার স্বাভাবিক রাখতে সাহায্য করে।",
      },
      soft: {
        en: "Finely powder the almonds or blend smoothly into yogurt.",
        bn: "বাদাম গুঁড়া করে দইয়ের সাথে মিশিয়ে নিন।",
      },
    },
    image: "/images/nutrition-ai-scan.jpg",
    voiceBn:
      "বিকাল পাঁচটায় ভাজা খাবারের বদলে এক বাটি টক দই ও সামান্য বাদাম খান।",
    voiceEn:
      "At 5 PM, replace fried snacks with plain tok doi yogurt and crushed almonds for calcium.",
  },
  {
    id: "plan-dinner",
    slot: "Dinner",
    timeLabel: "8:00 PM",
    labelEn: "Dinner",
    labelBn: "রাত ৮:০০",
    mealEn: "Soft Veggie Khichuri & Lau Soup",
    mealBn: "নরম সবজি খিচুড়ি ও লাউ স্যুপ",
    portionEn: "1 light warm bowl",
    portionBn: "১ বাটি হালকা খাবার",
    tagEn: "Light Sleep",
    tagBn: "ভালো ঘুম ও হজম",
    tipEn: "Eat 2 hours before sleep for calm overnight digestion.",
    tipBn: "ঘুমের অন্তত ২ ঘণ্টা আগে রাতের খাবার শেষ করুন।",
    conditionTips: {
      diabetic: {
        en: "Choose brown rice khichuri or heavy-lau soup portion.",
        bn: "লাল চালের পাতলা খিচুড়ি ও লাউ স্যুপ বেশি নিন।",
      },
      bp: {
        en: "Skip pickles (achar); flavor softly with ginger & cumin.",
        bn: "আচার বাদ দিয়ে আদা-জিরার স্বাদে কম লবণে খান।",
      },
      soft: {
        en: "Simmer extra soft so no hard chewing is needed at night.",
        bn: "রাতে খুব নরম করে রান্না করুন যাতে চিবানো সহজ হয়।",
      },
    },
    image: "/images/meal-veggie-bowl.jpg",
    voiceBn:
      "রাত আটটায় হালকা নরম সবজি খিচুড়ি বা লাউ স্যুপ খেলে হজম ভালো হয় ও ঘুম আরামদায়ক হয়।",
    voiceEn:
      "At 8 PM, a light warm bowl of soft veggie khichuri and lau soup supports restful sleep.",
  },
];

export const ELDER_DIET_RULES = {
  eatMore: [
    { en: "Leafy Greens", bn: "সবুজ শাক" },
    { en: "Moong & Masoor Dal", bn: "মুগ ও মসুর ডাল" },
    { en: "Steamed Fish", bn: "ভাপা বা ঝোল মাছ" },
    { en: "Plain Tok Doi", bn: "টক দই" },
    { en: "Bottle Gourd (Lau)", bn: "কচি লাউ ও পেঁপে" },
    { en: "6–8 Cups Water", bn: "৬–৮ গ্লাস পানি" },
  ],
  limit: [
    { en: "White Sugar", bn: "সাদা চিনি ও মিষ্টি" },
    { en: "Extra Table Salt", bn: "বাড়তি কাঁচা লবণ" },
    { en: "Deep-Fried Snacks", bn: "ভাজাপোড়া ও শিঙাড়া" },
    { en: "Pickles & Heavy Oil", bn: "আচার ও অতিরিক্ত তেল" },
  ],
};

export const ELDER_QUICK_PRESETS = [
  {
    emoji: "🍲",
    label: "Dal & Soft Rice",
    labelBn: "ডাল ও নরম ভাত",
    portion: "1 warm bowl",
    portionBn: "১ বাটি",
    image: "/images/meal-veggie-bowl.jpg",
  },
  {
    emoji: "🐟",
    label: "Steamed Fish & Greens",
    labelBn: "ভাপা মাছ ও শাক",
    portion: "1 plate",
    portionBn: "১ প্লেট",
    image: "/images/meal-fish-greens.jpg",
  },
  {
    emoji: "🥣",
    label: "Soft Veggie Khichuri",
    labelBn: "নরম সবজি খিচুড়ি",
    portion: "1 warm bowl",
    portionBn: "১ বাটি",
    image: "/images/meal-veggie-bowl.jpg",
  },
  {
    emoji: "🥛",
    label: "Tok Doi, Oats & Fruit",
    labelBn: "টক দই, ওটস ও ফল",
    portion: "1 small bowl",
    portionBn: "১ ছোট বাটি",
    image: "/images/meal-oats-yogurt.jpg",
  },
  {
    emoji: "🥬",
    label: "Lau & Moong Dal Soup",
    labelBn: "লাউ ও মুগ ডাল স্যুপ",
    portion: "1 mug",
    portionBn: "১ কাপ",
    image: "/images/meal-fish-greens.jpg",
  },
  {
    emoji: "🥚",
    label: "Boiled Egg & Atta Ruti",
    labelBn: "সেদ্ধ ডিম ও আটার রুটি",
    portion: "2 soft ruti",
    portionBn: "২টি রুটি",
    image: "/images/meal-fish-greens.jpg",
  },
  {
    emoji: "🍊",
    label: "Fresh Citrus & Greens",
    labelBn: "তাজা ফল ও সবজি",
    portion: "1 plate",
    portionBn: "১ প্লেট",
    image: "/images/nutrition-ai-scan.jpg",
  },
  {
    emoji: "🍵",
    label: "Warm Milk & Banana",
    labelBn: "হালকা দুধ ও কলা",
    portion: "1 glass",
    portionBn: "১ গ্লাস",
    image: "/images/meal-oats-yogurt.jpg",
  },
];

export const AI_PLATE_SAMPLES: AiPlateSample[] = [
  {
    id: "plate-citrus",
    name: "Fresh Citrus & Greens Plate",
    nameBn: "তাজা সবজি ও ফলের প্লেট",
    meal: "Snack",
    safetyBadge: "Diabetic & Heart Safe",
    safetyBadgeBn: "সুগার ও হার্ট বান্ধব",
    image: "/images/nutrition-ai-scan.jpg",
    pins: [
      {
        labelEn: "High Fiber",
        labelBn: "বেশি আঁশ",
        positionClass: "left-[9%] sm:left-[12%] top-[14%]",
      },
      {
        labelEn: "Vitamin C",
        labelBn: "ভিটামিন সি",
        positionClass: "left-[48%] top-[33%] -translate-x-1/2",
      },
      {
        labelEn: "Low Sugar",
        labelBn: "কম সুগার",
        positionClass: "right-[9%] sm:right-[12%] top-[15%]",
      },
    ],
    items: [
      {
        label: "Steamed Broccoli & Cabbage",
        labelBn: "ভাপানো ব্রকলি ও বাঁধাকপি",
        benefit: "Gentle fiber",
        benefitBn: "হজম সহায়ক আঁশ",
      },
      {
        label: "Fresh Orange Slices",
        labelBn: "তাজা কমলার কোয়া",
        benefit: "Vitamin C boost",
        benefitBn: "রোগ প্রতিরোধ শক্তি",
      },
      {
        label: "Pink Grapefruit",
        labelBn: "জাম্বুরা",
        benefit: "Low sugar fruit",
        benefitBn: "সুগার বান্ধব ফল",
      },
    ],
  },
  {
    id: "plate-fish",
    name: "Steamed Fish, Greens & Rice",
    nameBn: "ভাপা মাছ, শাক ও নরম ভাত",
    meal: "Lunch",
    safetyBadge: "Lean Protein · Low Salt",
    safetyBadgeBn: "হালকা প্রোটিন · কম লবণ",
    image: "/images/meal-fish-greens.jpg",
    pins: [
      {
        labelEn: "Lean Protein",
        labelBn: "হালকা প্রোটিন",
        positionClass: "left-[12%] top-[18%]",
      },
      {
        labelEn: "Low Salt",
        labelBn: "কম লবণ",
        positionClass: "left-[52%] top-[28%] -translate-x-1/2",
      },
      {
        labelEn: "Iron Rich",
        labelBn: "আয়রন",
        positionClass: "right-[12%] top-[22%]",
      },
    ],
    items: [
      {
        label: "Herb Steamed Fish",
        labelBn: "ভাপা মাছের টুকরা",
        benefit: "Heart & muscle strength",
        benefitBn: "হার্ট ও পেশির শক্তি",
      },
      {
        label: "Soft Steamed Rice",
        labelBn: "পরিমিত নরম ভাত",
        benefit: "Easy energy",
        benefitBn: "সহজপাচ্য শক্তি",
      },
      {
        label: "Spinach & Soft Egg",
        labelBn: "পালং শাক ও সেদ্ধ ডিম",
        benefit: "Natural iron & vitamins",
        benefitBn: "আয়রন ও ভিটামিন",
      },
    ],
  },
  {
    id: "plate-khichuri",
    name: "Soft Veggie Khichuri Bowl",
    nameBn: "নরম সবজি খিচুড়ি বাটি",
    meal: "Dinner",
    safetyBadge: "Easy Chew · Gentle",
    safetyBadgeBn: "নরম ও সহজপাচ্য",
    image: "/images/meal-veggie-bowl.jpg",
    pins: [
      {
        labelEn: "Easy Chew",
        labelBn: "নরম খাবার",
        positionClass: "left-[14%] top-[16%]",
      },
      {
        labelEn: "Plant Protein",
        labelBn: "ডাল প্রোটিন",
        positionClass: "left-[50%] top-[34%] -translate-x-1/2",
      },
      {
        labelEn: "Gentle",
        labelBn: "সহজপাচ্য",
        positionClass: "right-[14%] top-[20%]",
      },
    ],
    items: [
      {
        label: "Soft Rice & Moong Dal",
        labelBn: "নরম চাল ও মুগ ডাল",
        benefit: "Light digestion",
        benefitBn: "হালকা ও আরামদায়ক",
      },
      {
        label: "Fresh Garden Greens",
        labelBn: "তাজা শাকসবজি",
        benefit: "Daily fiber",
        benefitBn: "দৈনিক আঁশ",
      },
      {
        label: "Mild Spices",
        labelBn: "অল্প মসলা",
        benefit: "Stomach friendly",
        benefitBn: "পেটের জন্য ভালো",
      },
    ],
  },
];
