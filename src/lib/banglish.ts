/**
 * Clean phonetic Bengali Unicode -> readable Banglish (Romanized Bangla) converter.
 * Used so Bangla speech-to-text transcripts and any Bengali phrases read cleanly
 * in Latin script and speak reliably with female browser TTS voices.
 */

const COMMON_PHRASES: [RegExp, string][] = [
  [/নমস্কার/g, "Nomoshkar"],
  [/আসসালামু আলাইকুম/g, "Assalamu Alaikum"],
  [/সঙ্গী/g, "Shongi"],
  [/আপনি/g, "apni"],
  [/আপনার/g, "apnar"],
  [/আপনাকে/g, "apnake"],
  [/আমি/g, "ami"],
  [/আমার/g, "amar"],
  [/আমাকে/g, "amake"],
  [/কেমন/g, "kemon"],
  [/আছেন/g, "achen"],
  [/আছি/g, "achi"],
  [/ভালো/g, "bhalo"],
  [/খারাপ/g, "kharap"],
  [/একটু/g, "ektu"],
  [/একা/g, "eka"],
  [/লাগছে/g, "lagche"],
  [/গল্প/g, "golpo"],
  [/করবেন/g, "korben"],
  [/ধন্যবাদ/g, "dhonnobad"],
  [/ওষুধ/g, "oshudh"],
  [/খাবার/g, "khabar"],
  [/খেয়েছি/g, "kheyechi"],
  [/পরে/g, "pore"],
  [/খাবো/g, "khabo"],
  [/পরিবার/g, "poribar"],
  [/পরিবারের/g, "poribarer"],
  [/জরুরি/g, "joruri"],
  [/সাবধান/g, "shabdhan"],
  [/ডাক্তার/g, "daktar"],
  [/সকাল/g, "shokal"],
  [/সকালে/g, "shokale"],
  [/বিকেল/g, "bikel"],
  [/রাত/g, "raat"],
  [/দিন/g, "din"],
  [/আজ/g, "aj"],
  [/আজকে/g, "ajke"],
  [/মন/g, "mon"],
  [/শরীর/g, "shorir"],
  [/চা/g, "cha"],
  [/পানি/g, "pani"],
  [/কথা/g, "kotha"],
  [/বলুন/g, "bolun"],
  [/শুনছি/g, "shunchi"],
  [/অনুগ্রহ/g, "onugroho"],
  [/করে/g, "kore"],
  [/এখনই/g, "ekhoni"],
  [/প্রেসক্রিপশন/g, "prescription"],
  [/ট্যাবলেট/g, "tablet"],
  [/ক্যাপসুল/g, "capsule"],
  [/প্রেসার/g, "pressure"],
  [/ডায়াবেটিস/g, "diabetes"],
  [/গ্যাস্ট্রিক/g, "gastric"],
];

const VOWELS: Record<string, string> = {
  অ: "o",
  আ: "a",
  ই: "i",
  ঈ: "ee",
  উ: "u",
  ঊ: "oo",
  ঋ: "ri",
  এ: "e",
  ঐ: "oi",
  ও: "o",
  ঔ: "ou",
};

const VOWEL_SIGNS: Record<string, string> = {
  "া": "a",
  "ি": "i",
  "ী": "ee",
  "ু": "u",
  "ূ": "oo",
  "ৃ": "ri",
  "ে": "e",
  "ৈ": "oi",
  "ো": "o",
  "ৌ": "ou",
};

const CONSONANTS: Record<string, string> = {
  ক: "k",
  খ: "kh",
  গ: "g",
  ঘ: "gh",
  ঙ: "ng",
  চ: "ch",
  ছ: "chh",
  জ: "j",
  ঝ: "jh",
  ঞ: "n",
  ট: "t",
  ঠ: "th",
  ড: "d",
  ঢ: "dh",
  ণ: "n",
  ত: "t",
  থ: "th",
  দ: "d",
  ধ: "dh",
  ন: "n",
  প: "p",
  ফ: "f",
  ব: "b",
  ভ: "bh",
  ম: "m",
  য: "j",
  র: "r",
  ল: "l",
  শ: "sh",
  ষ: "sh",
  স: "s",
  হ: "h",
  ড়: "r",
  ঢ়: "rh",
  য়: "y",
  ৎ: "t",
  "ং": "ng",
  "ঃ": "h",
  "ঁ": "n",
};

const DIGITS: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

export function hasBengaliScript(text: string): boolean {
  return /[\u0980-\u09ff]/u.test(text);
}

export function bengaliToBanglish(input: string): string {
  if (!hasBengaliScript(input)) return input;

  let text = input.replace(/।/g, ".");
  for (const [pattern, replacement] of COMMON_PHRASES) {
    text = text.replace(pattern, replacement);
  }

  let out = "";
  const chars = Array.from(text);

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];

    if (DIGITS[ch]) {
      out += DIGITS[ch];
      continue;
    }
    if (VOWELS[ch]) {
      out += VOWELS[ch];
      continue;
    }
    if (VOWEL_SIGNS[ch]) {
      out += VOWEL_SIGNS[ch];
      continue;
    }
    if (ch === "্") {
      // Hasanta suppresses inherent vowel
      continue;
    }
    if (CONSONANTS[ch]) {
      out += CONSONANTS[ch];
      const followedByVowelSign = Boolean(next && VOWEL_SIGNS[next]);
      const followedByHasanta = next === "্";
      const followedBySpaceOrEnd = !next || /[\s.,!?;:\-()"]/.test(next);
      // Add subtle inherent 'o' only mid-word before another consonant
      if (
        !followedByVowelSign &&
        !followedByHasanta &&
        !followedBySpaceOrEnd &&
        CONSONANTS[next]
      ) {
        out += "o";
      }
      continue;
    }
    out += ch;
  }

  return out
    .replace(/\s+/g, " ")
    .replace(/\s+([.,!?])/g, "$1")
    .trim();
}
