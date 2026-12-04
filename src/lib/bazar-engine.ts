import { bengaliToBanglish, hasBengaliScript } from "./banglish";
import type {
  BazarCartItem,
  BazarCategory,
  BazarGuardWarning,
} from "./types";

interface CatalogEntry {
  keywords: string[];
  canonicalName: string;
  defaultUnit: string;
  unitPriceBdt: number;
  category: BazarCategory;
}

const BAZAR_CATALOG: CatalogEntry[] = [
  {
    keywords: ["chal", "rice", "miniket", "nazirshail"],
    canonicalName: "Miniket White Rice (Chal)",
    defaultUnit: "kg",
    unitPriceBdt: 78,
    category: "groceries",
  },
  {
    keywords: ["tel", "oil", "soybean", "soya"],
    canonicalName: "Soybean Cooking Oil (Tel)",
    defaultUnit: "liter",
    unitPriceBdt: 175,
    category: "groceries",
  },
  {
    keywords: ["dim", "egg", "eggs"],
    canonicalName: "Fresh Farm Eggs (Dim)",
    defaultUnit: "dozen",
    unitPriceBdt: 155,
    category: "groceries",
  },
  {
    keywords: ["chini", "sugar", "mishti"],
    canonicalName: "Regular White Sugar (Chini)",
    defaultUnit: "kg",
    unitPriceBdt: 135,
    category: "groceries",
  },
  {
    keywords: ["dal", "masoor", "moong", "lentil"],
    canonicalName: "Deshi Masoor Dal",
    defaultUnit: "kg",
    unitPriceBdt: 145,
    category: "groceries",
  },
  {
    keywords: ["lobon", "salt"],
    canonicalName: "Regular Table Salt (Lobon)",
    defaultUnit: "pack",
    unitPriceBdt: 42,
    category: "groceries",
  },
  {
    keywords: ["chanachur", "chips", "achar", "pickle"],
    canonicalName: "Spiced Chanachur / Pickle",
    defaultUnit: "pack",
    unitPriceBdt: 95,
    category: "groceries",
  },
  {
    keywords: ["biscuit", "cake", "cookie"],
    canonicalName: "Sweet Cream Biscuits",
    defaultUnit: "pack",
    unitPriceBdt: 85,
    category: "groceries",
  },
  {
    keywords: ["dudh", "milk"],
    canonicalName: "Low-Fat Fresh Milk (Dudh)",
    defaultUnit: "liter",
    unitPriceBdt: 95,
    category: "groceries",
  },
  {
    keywords: ["ata", "atta", "flour"],
    canonicalName: "Whole Wheat Atta",
    defaultUnit: "kg",
    unitPriceBdt: 68,
    category: "groceries",
  },
  {
    keywords: ["cha", "tea"],
    canonicalName: "Sylhet Green & Black Tea",
    defaultUnit: "pack",
    unitPriceBdt: 210,
    category: "groceries",
  },
  {
    keywords: ["strip", "glucose", "sugar strip", "accu"],
    canonicalName: "Blood-Sugar Test Strips (50 pcs)",
    defaultUnit: "box",
    unitPriceBdt: 1250,
    category: "strips",
  },
  {
    keywords: ["diaper", "adult care", "wipes", "pad"],
    canonicalName: "Adult Care Comfort Pack",
    defaultUnit: "pack",
    unitPriceBdt: 780,
    category: "adult-care",
  },
  {
    keywords: ["alu", "potato"],
    canonicalName: "Fresh Potatoes (Alu)",
    defaultUnit: "kg",
    unitPriceBdt: 55,
    category: "groceries",
  },
  {
    keywords: ["kola", "banana"],
    canonicalName: "Ripe Sagar Bananas (Kola)",
    defaultUnit: "dozen",
    unitPriceBdt: 110,
    category: "groceries",
  },
];

export function evaluateHealthGuard(
  itemName: string,
  conditions: string[],
  parentCallName = "Ma"
): BazarGuardWarning | undefined {
  const lower = itemName.toLowerCase();
  const condText = conditions.join(" ").toLowerCase();
  const hasDiabetes =
    condText.includes("diabet") || condText.includes("sugar");
  const hasHypertension =
    condText.includes("hypertens") ||
    condText.includes("bp") ||
    condText.includes("pressure");
  const hasKidney = condText.includes("kidney") || condText.includes("renal");

  // Skip items already swapped to healthy alternatives
  if (
    lower.includes("sugar-free") ||
    lower.includes("stevia") ||
    lower.includes("brown") ||
    lower.includes("diabetic") ||
    lower.includes("rice bran") ||
    lower.includes("low-sodium") ||
    lower.includes("oats")
  ) {
    return undefined;
  }

  if (hasDiabetes && (lower.includes("sugar") || lower.includes("chini"))) {
    return {
      condition: "Diabetes",
      messageBanglish: `${parentCallName}, apnar sugar ache — regular chini-r bodole Zero-Calorie Sugar-Free Stevia ta add korbo?`,
      swapLabel: "Sugar-Free Stevia Pack (Diabetic Safe)",
      swapPriceBdt: 260,
    };
  }

  if (hasDiabetes && (lower.includes("white rice") || lower.includes("miniket"))) {
    return {
      condition: "Diabetes",
      messageBanglish: `${parentCallName}, apnar sugar ache — regular shada chal-er bodole Low-GI Brown Diabetic Chal add korbo?`,
      swapLabel: "Low-GI Brown Diabetic Rice (Chal)",
      swapPriceBdt: 110,
    };
  }

  if (hasDiabetes && (lower.includes("biscuit") || lower.includes("cake"))) {
    return {
      condition: "Diabetes",
      messageBanglish: `${parentCallName}, mishti biscuit-e sugar beshi — er bodole Sugar-Free Oats Digestive Biscuit add korbo?`,
      swapLabel: "Sugar-Free Oats Digestive Biscuits",
      swapPriceBdt: 140,
    };
  }

  if (
    hasHypertension &&
    (lower.includes("soybean") || lower.includes("cooking oil"))
  ) {
    return {
      condition: "Hypertension",
      messageBanglish: `${parentCallName}, apnar pressure ache — regular soybean tel-er bodole Heart-Healthy Rice Bran Oil add korbo?`,
      swapLabel: "Heart-Healthy Rice Bran Oil (Tel)",
      swapPriceBdt: 215,
    };
  }

  if (
    (hasHypertension || hasKidney) &&
    (lower.includes("salt") ||
      lower.includes("lobon") ||
      lower.includes("chanachur") ||
      lower.includes("pickle"))
  ) {
    return {
      condition: hasKidney ? "Kidney Care" : "Hypertension",
      messageBanglish: `${parentCallName}, beshi lobon apnar pressure o kidney-r jonno bhalo na — er bodole Low-Sodium Heart Salt / Unsalted Muri add korbo?`,
      swapLabel: "Low-Sodium Heart-Safe Salt & Roasted Muri",
      swapPriceBdt: 110,
    };
  }

  if (
    hasKidney &&
    (lower.includes("potato") ||
      lower.includes("alu") ||
      lower.includes("banana") ||
      lower.includes("kola"))
  ) {
    return {
      condition: "Kidney Care",
      messageBanglish: `${parentCallName}, kidney care-er jonno potassium kom rakha bhalo — er bodole Fresh Apple ba Lau (Bottle Gourd) add korbo?`,
      swapLabel: "Kidney-Friendly Lau & Fresh Apple Pack",
      swapPriceBdt: 160,
    };
  }

  return undefined;
}

/**
 * Parses natural Bangla / Banglish / English spoken bazar lists such as:
 * "5 kg chal, 2 liter tel, 1 dozen dim, 1 kg chini"
 */
export function parseVoiceBazarList(
  rawSpoken: string,
  conditions: string[],
  parentCallName = "Ma"
): BazarCartItem[] {
  const normalized = hasBengaliScript(rawSpoken)
    ? bengaliToBanglish(rawSpoken)
    : rawSpoken;

  // Split by commas, semicolons, "and", "ar", "ebong", or before a new number+unit phrase
  const segments = normalized
    .replace(/\b(and|ebong|ar)\b/gi, ",")
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const results: BazarCartItem[] = [];
  const baseId = Date.now();

  segments.forEach((seg, idx) => {
    const qtyMatch = seg.match(
      /^(\d+(?:\.\d+)?)\s*(kg|kilo|g|gram|liter|litre|l|dozen|dozon|pcs|piece|pack|box|bottle|ta|ti)?\s*(.*)$/i
    );

    const qtyNum = qtyMatch ? Number(qtyMatch[1]) : 1;
    const rawUnit = qtyMatch?.[2]?.toLowerCase() ?? "";
    const itemText = (qtyMatch?.[3] || seg).trim();
    if (!itemText) return;

    const lowerItem = itemText.toLowerCase();
    const matched = BAZAR_CATALOG.find((entry) =>
      entry.keywords.some((kw) => lowerItem.includes(kw))
    );

    const name = matched
      ? matched.canonicalName
      : itemText.charAt(0).toUpperCase() + itemText.slice(1);
    const unit = rawUnit || matched?.defaultUnit || "pack";
    const quantityLabel = `${qtyNum} ${unit}`;
    const multiplier = unit === "g" || unit === "gram" ? qtyNum / 1000 : qtyNum;
    const priceBdt = Math.max(
      30,
      Math.round((matched?.unitPriceBdt ?? 120) * Math.max(0.5, multiplier))
    );
    const guardWarning = evaluateHealthGuard(name, conditions, parentCallName);

    results.push({
      id: `bazar-${baseId}-${idx}`,
      name,
      quantityLabel,
      category: matched?.category ?? "groceries",
      priceBdt,
      guardWarning,
    });
  });

  return results;
}

export function buildCartReadbackBanglish(
  items: BazarCartItem[],
  parentCallName = "Ma"
): string {
  if (!items.length) {
    return `${parentCallName}, apnar bazar list ekhon khali ache. Microphone-e chap diye bolun ki ki lagbe.`;
  }
  const listText = items
    .map((it) => `${it.quantityLabel} ${it.name.split("(")[0].trim()}`)
    .join(", ");
  const flagged = items.find((it) => it.guardWarning);

  const guardPart = flagged?.guardWarning
    ? ` Ekta health poramorsho ache: ${flagged.guardWarning.messageBanglish}`
    : " Shob item apnar shasther jonno nirapod ache.";

  return `${parentCallName}, apnar bazar list-e add hoyeche: ${listText}.${guardPart}`;
}
