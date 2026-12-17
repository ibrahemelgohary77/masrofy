/**
 * محلل التسجيل السريع: بيحوّل سطر زي "50 أكل" أو "أكل ٥٠" أو "2 ألف إيجار" لمصروف.
 * ده نفس السطر اللي الشخص بيكتبه في إشعار التسجيل السريع من غير ما يفتح التطبيق.
 */

export type QuickEntry = { amount: number; category: string | null; note: string };

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function normalizeDigits(text: string): string {
  return text
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/٫/g, ".")
    .replace(/[،٬]/g, ",");
}

/** توحيد الحروف عشان "اكل" و"أكل" و"إيجار" و"ايجار" يتطابقوا. */
function fold(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
}

const CATEGORY_KEYWORDS: { category: string; words: string[] }[] = [
  { category: "سكن وإيجار", words: ["ايجار", "اجار", "سكن"] },
  { category: "فواتير", words: ["فاتوره", "فواتير", "كهربا", "كهرباء", "غاز", "نت", "انترنت", "تليفون", "رصيد", "شحن"] },
  { category: "مواصلات", words: ["مواصلات", "اوبر", "كريم", "تاكسي", "ميكروباص", "مترو", "اتوبيس", "بنزين", "موقف", "توكتوك", "سواق"] },
  { category: "صحة وعلاج", words: ["دوا", "دواء", "صيدليه", "دكتور", "كشف", "علاج", "تحليل", "اشعه"] },
  { category: "خروجات وكافيه", words: ["قهوه", "كافيه", "كوفي", "سينما", "خروجه", "خروجات", "مول"] },
  { category: "مشتريات", words: ["هدوم", "ملابس", "جزمه", "حذاء", "شنطه", "مشتريات"] },
  {
    category: "أكل وشرب",
    words: ["اكل", "اكله", "وجبه", "غدا", "غداء", "عشا", "عشاء", "فطار", "فطور", "ساندوتش", "سندوتش", "شاورما", "بيتزا", "مطعم", "بقاله", "سوبر", "خضار", "فاكهه", "عيش", "لحمه", "فراخ", "شاي", "عصير"],
  },
];

const MULTIPLIERS: Record<string, number> = { الف: 1000, ألف: 1000, k: 1000 };
const CURRENCY_WORDS = new Set(["جنيه", "جنيها", "ج", "جم", "ج.م", "egp", "le"]);

export function inferCategory(text: string, allowed?: string[]): string | null {
  const tokens = fold(text).split(/[^\u0600-\u06FFa-z0-9]+/).filter(Boolean);
  for (const { category, words } of CATEGORY_KEYWORDS) {
    if (allowed && !allowed.includes(category)) continue;
    if (tokens.some((token) => words.some((w) => token === fold(w) || (w.length > 3 && token.startsWith(fold(w)))))) {
      return category;
    }
  }
  return null;
}

export function parseQuickEntry(raw: string, allowedCategories?: string[]): QuickEntry | null {
  const text = normalizeDigits(String(raw ?? "")).trim();
  if (!text) return null;

  // رقم بفاصلة آلاف (1,200) أو عشري (30.5)
  const match = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)/.exec(text);
  if (!match) return null;
  let amount = Number(match[1].replace(/,/g, ""));
  if (!Number.isFinite(amount)) return null;

  const before = text.slice(0, match.index);
  let after = text.slice(match.index + match[1].length);

  // "2 ألف" / "3k"
  const mult = /^\s*(ألف|الف|k)(?![\u0600-\u06FFa-z])/i.exec(after);
  if (mult) {
    amount *= MULTIPLIERS[mult[1].toLowerCase()] ?? 1;
    after = after.slice(mult[0].length);
  }
  amount = Math.round(amount * 100) / 100;
  if (!(amount > 0)) return null;

  const note = `${before} ${after}`
    .split(/\s+/)
    .filter((word) => word && !CURRENCY_WORDS.has(word.toLowerCase()))
    .join(" ")
    .trim();

  return { amount, category: inferCategory(note, allowedCategories), note };
}
