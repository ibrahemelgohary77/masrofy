import { getBudgetCycle, isDateInCycle, type BudgetCycle } from "./cycle";

export type Expense = {
  id: string;
  date: string;
  category: string;
  amount: number;
  note: string;
};

const STORAGE_KEY = "@masrofy/expenses/v1";
const CUSTOM_CATEGORIES_KEY = "@masrofy/custom-categories/v1";
const CATEGORY_BUDGETS_KEY = "@masrofy/category-budgets/v1";
const NO_SPEND_DAYS_KEY = "@masrofy/no-spend-days/v1";

export type CategoryBudgets = Record<string, number>;

export type CategoryBudgetStatus = {
  category: string;
  budget: number;
  spent: number;
  pct: number;
  remaining: number;
  status: "ok" | "approaching" | "exceeded";
};

export const DEFAULT_EXPENSE_CATEGORIES: string[] = [
  "أكل وشرب",
  "مواصلات",
  "فواتير",
  "سكن وإيجار",
  "صحة وعلاج",
  "مشتريات",
  "خروجات وكافيه",
  "أخرى",
];

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function todayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function monthKey(date = new Date()): string {
  return todayKey(date).slice(0, 7);
}

export function yearKey(date = new Date()): string {
  return String(date.getFullYear());
}

export function parseDateKey(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return new Date();
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day, 12, 0, 0);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function loadExpenses(): Expense[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isExpense)
      .map((item) => ({ ...item, amount: roundMoney(item.amount) }))
      .sort(sortNewestFirst);
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCustomCategories(): string[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_CATEGORIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .map((item) => item.trim());
  } catch {
    return [];
  }
}

export function saveCustomCategories(categories: string[]): void {
  try {
    window.localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(categories));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/** الأيام اللي الشخص أكّد فيها إنه ما صرفش حاجة (YYYY-MM-DD). */
export function loadNoSpendDays(): string[] {
  try {
    const raw = window.localStorage.getItem(NO_SPEND_DAYS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (item): item is string => typeof item === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item),
    );
    return Array.from(new Set(valid)).sort().slice(-400);
  } catch {
    return [];
  }
}

export function saveNoSpendDays(days: string[]): void {
  try {
    window.localStorage.setItem(NO_SPEND_DAYS_KEY, JSON.stringify(Array.from(new Set(days)).sort().slice(-400)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCategoryBudgets(): CategoryBudgets {
  try {
    const raw = window.localStorage.getItem(CATEGORY_BUDGETS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean: CategoryBudgets = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof k === "string" && k.trim() && typeof v === "number" && Number.isFinite(v) && v > 0) {
        clean[k.trim()] = roundMoney(v);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveCategoryBudgets(budgets: CategoryBudgets): void {
  try {
    window.localStorage.setItem(CATEGORY_BUDGETS_KEY, JSON.stringify(budgets));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function evaluateCategoryBudgets(
  expenses: Expense[],
  budgets: CategoryBudgets,
  date = new Date(),
  /** دورة الميزانية (من يوم القبض). لو مش متحددة بنفترض الشهر الميلادي. */
  cycle: BudgetCycle = getBudgetCycle(date, 1),
): CategoryBudgetStatus[] {
  const spentByCategory = new Map<string, number>();
  for (const item of expenses) {
    if (!isDateInCycle(item.date, cycle)) continue;
    spentByCategory.set(item.category, roundMoney((spentByCategory.get(item.category) ?? 0) + item.amount));
  }

  return Object.entries(budgets)
    .filter(([, budget]) => typeof budget === "number" && Number.isFinite(budget) && budget > 0)
    .map(([category, budget]) => {
      const spent = spentByCategory.get(category) ?? 0;
      const pct = Math.round((spent / budget) * 100);
      const remaining = roundMoney(budget - spent);
      const status: CategoryBudgetStatus["status"] =
        spent >= budget ? "exceeded" : spent >= budget * 0.8 ? "approaching" : "ok";
      return {
        category,
        budget,
        spent,
        pct,
        remaining,
        status,
      };
    })
    .sort((a, b) => b.pct - a.pct);
}

export type DailyCategoryLimit = {
  category: string;
  monthlyBudget: number;
  spentThisMonth: number;
  spentToday: number;
  /** المسموح تصرفه النهارده في الفئة دي (ثابت طول اليوم). */
  dailyAllowance: number;
  /** الباقي من مسموح النهارده (سالب لو عدّى). */
  todayRemaining: number;
  monthRemaining: number;
  daysLeft: number;
  pct: number;
  status: "ok" | "approaching" | "exceeded";
  monthExceeded: boolean;
};

/**
 * بيحوّل ليمت الشهر لكل فئة لرقم يومي: (الباقي من الليمت قبل النهارده) ÷ (الأيام المتبقية بما فيها النهارده).
 * الرقم ما بيقلّش لما تصرف النهارده، عشان الشخص يعرف يومه يمشي بكام ومايتعدّاهوش.
 */
/** زيادة صغيرة (جنيهات قليلة أو 5%) مش بتتعتبر تعدّي، عشان الرقيب ما يزعجش على فرق تافه. */
function overshootTolerance(allowance: number): number {
  return Math.max(5, allowance * 0.05);
}

export function evaluateDailyCategoryLimits(
  expenses: Expense[],
  budgets: CategoryBudgets,
  date = new Date(),
  /** دورة الميزانية (من يوم القبض). لو مش متحددة بنفترض الشهر الميلادي. */
  cycle: BudgetCycle = getBudgetCycle(date, 1),
): DailyCategoryLimit[] {
  const today = todayKey(date);
  const daysLeft = cycle.daysLeft;
  const monthSpent = new Map<string, number>();
  const todaySpent = new Map<string, number>();
  for (const item of expenses) {
    if (!isDateInCycle(item.date, cycle)) continue;
    monthSpent.set(item.category, roundMoney((monthSpent.get(item.category) ?? 0) + item.amount));
    if (item.date === today) {
      todaySpent.set(item.category, roundMoney((todaySpent.get(item.category) ?? 0) + item.amount));
    }
  }

  return Object.entries(budgets)
    .filter(([, budget]) => typeof budget === "number" && Number.isFinite(budget) && budget > 0)
    .map(([category, budget]) => {
      const spentThisMonth = monthSpent.get(category) ?? 0;
      const spentToday = todaySpent.get(category) ?? 0;
      const remainingBeforeToday = roundMoney(budget - (spentThisMonth - spentToday));
      const dailyAllowance = remainingBeforeToday > 0 ? Math.floor(remainingBeforeToday / daysLeft) : 0;
      const monthExceeded = spentThisMonth >= budget;
      const todayRemaining = roundMoney(dailyAllowance - spentToday);
      const pct =
        dailyAllowance > 0 ? Math.round((spentToday / dailyAllowance) * 100) : spentToday > 0 ? 100 : 0;
      const status: DailyCategoryLimit["status"] =
        monthExceeded || spentToday > dailyAllowance + overshootTolerance(dailyAllowance)
          ? "exceeded"
          : dailyAllowance > 0 && spentToday >= dailyAllowance * 0.8
            ? "approaching"
            : "ok";
      return {
        category,
        monthlyBudget: budget,
        spentThisMonth,
        spentToday,
        dailyAllowance,
        todayRemaining,
        monthRemaining: roundMoney(budget - spentThisMonth),
        daysLeft,
        pct,
        status,
        monthExceeded,
      };
    })
    .sort((a, b) => b.pct - a.pct);
}

export type SpendingPlanProgress = {
  dailyTarget: number;
  todaySpent: number;
  todayRemaining: number;
  weeklyTarget: number;
  weekSpent: number;
  weekRemaining: number;
  todayStatus: "ok" | "approaching" | "exceeded";
};

/** خطة الصرف اليومي والأسبوعي العامة (من دخلك وخطتك)، من غير الإيجار. */
export function buildSpendingPlanProgress({
  expenses,
  weeklyTarget,
  weeklySpend,
  date = new Date(),
}: {
  expenses: Expense[];
  weeklyTarget: number;
  weeklySpend: number;
  date?: Date;
}): SpendingPlanProgress | null {
  if (!(weeklyTarget > 0)) return null;
  const today = todayKey(date);
  const todaySpent = sumExpenses(
    expenses.filter((item) => item.date === today && item.category !== "سكن وإيجار"),
  );
  const dailyTarget = Math.floor(weeklyTarget / 7);
  const todayRemaining = Math.round(dailyTarget - todaySpent);
  // أرقام الخطة بتتعرض بالجنيه الكامل من غير سنتات
  const weeklyRounded = Math.round(weeklyTarget);
  return {
    dailyTarget,
    todaySpent: Math.round(todaySpent),
    todayRemaining,
    weeklyTarget: weeklyRounded,
    weekSpent: Math.round(weeklySpend),
    weekRemaining: weeklyRounded - Math.round(weeklySpend),
    todayStatus:
      todaySpent > dailyTarget + overshootTolerance(dailyTarget)
        ? "exceeded"
        : todaySpent >= dailyTarget * 0.8
          ? "approaching"
          : "ok",
  };
}

export function sumExpenses(expenses: Expense[]): number {
  return roundMoney(expenses.reduce((total, expense) => total + roundMoney(expense.amount), 0));
}

export function sumForMonth(expenses: Expense[], date = new Date()): number {
  const month = monthKey(date);
  return sumExpenses(expenses.filter((expense) => expense.date.startsWith(month)));
}

export function sumForCycle(expenses: Expense[], cycle: BudgetCycle): number {
  return sumExpenses(expenses.filter((expense) => isDateInCycle(expense.date, cycle)));
}

export function sumForYear(expenses: Expense[], date = new Date()): number {
  const year = yearKey(date);
  return sumExpenses(expenses.filter((expense) => expense.date.startsWith(year)));
}

export function formatMoney(value: number): string {
  return `${new Intl.NumberFormat("ar-EG-u-nu-latn", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(roundMoney(value))} ج.م`;
}

export function formatArabicWeekday(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-EG-u-nu-latn", {
    weekday: "long",
  }).format(date);
}

export function formatArabicDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-EG-u-nu-latn", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatShortArabicDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-EG-u-nu-latn", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function isExpense(value: unknown): value is Expense {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Expense>;
  return (
    typeof item.id === "string" &&
    typeof item.date === "string" &&
    typeof item.category === "string" &&
    typeof item.amount === "number" &&
    Number.isFinite(item.amount) &&
    item.amount > 0 &&
    typeof item.note === "string"
  );
}

function sortNewestFirst(a: Expense, b: Expense): number {
  return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
}

const DISMISSED_SUGGESTIONS_KEY = "@masrofy/dismissed-category-suggestions/v1";

export type CategorySuggestion = {
  suggestedCategory: string;
  matchedExpenseIds: string[];
  matchCount: number;
  totalSpent: number;
  sampleNotes: string[];
  source: "theme" | "keyword";
};

export function loadDismissedCategorySuggestions(): string[] {
  try {
    const raw = window.localStorage.getItem(DISMISSED_SUGGESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  } catch {
    return [];
  }
}

export function saveDismissedCategorySuggestions(categories: string[]): void {
  try {
    window.localStorage.setItem(DISMISSED_SUGGESTIONS_KEY, JSON.stringify(categories));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function normalizeNoteText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const NOTE_CATEGORY_CLUSTERS: { category: string; keywords: string[] }[] = [
  {
    category: "قهوة ومشروبات",
    keywords: [
      "قهوه",
      "نسكافيه",
      "كابتشينو",
      "لاتيه",
      "شاي",
      "عصير",
      "ستاربكس",
      "موكا",
      "سحلب",
      "اسبريسو",
      "coffee",
      "starbucks",
      "latte",
    ],
  },
  {
    category: "ديليفري وطلبات",
    keywords: [
      "ديليفري",
      "دليفري",
      "طلبات",
      "منيو",
      "توصيل",
      "اوردر",
      "بيتزا",
      "شاورما",
      "برجر",
      "talabat",
      "elmenus",
      "breadfast",
    ],
  },
  {
    category: "أوبر وكريم",
    keywords: [
      "اوبر",
      "كريم",
      "اندرايف",
      "ان درايف",
      "ديدي",
      "تاكسي",
      "توصيله",
      "uber",
      "careem",
      "indrive",
      "didi",
    ],
  },
  {
    category: "بنزين وصيانة",
    keywords: [
      "بنزين",
      "بنزينه",
      "سولار",
      "تفويل",
      "زيت",
      "كاوتش",
      "غسيل عربيه",
      "صيانه عربيه",
      "ميكانيكي",
      "جراج",
      "باركينج",
      "ركنه",
    ],
  },
  {
    category: "إنترنت وموبايل",
    keywords: [
      "باقه",
      "شحن",
      "رصيد",
      "نت",
      "انترنت",
      "راوتر",
      "فودافون",
      "اورانج",
      "اتصالات",
      "وي",
      "vodafone",
      "orange",
    ],
  },
  {
    category: "اشتراكات وتطبيقات",
    keywords: [
      "اشتراك",
      "نتفلكس",
      "نتفليكس",
      "شاهد",
      "سبوتيفاي",
      "يوتيوب",
      "تطبيق",
      "بريميوم",
      "netflix",
      "spotify",
      "icloud",
    ],
  },
  {
    category: "جيم ورياضة",
    keywords: ["جيم", "كوتش", "سباحه", "ملعب", "كوره", "رياضه", "فتنس", "تمرين", "gym"],
  },
  {
    category: "تعليم وكورسات",
    keywords: ["كورس", "كورسات", "كتاب", "كتب", "درس", "دروس", "جامعه", "مدرسه", "مكتبه", "تدريب"],
  },
  {
    category: "ملابس وإكسسوارات",
    keywords: ["هدوم", "ملابس", "تيشيرت", "بنطلون", "جزمه", "كوتشي", "شنطه", "عبايه", "فستان", "شوز"],
  },
  {
    category: "عناية شخصية",
    keywords: ["حلاقه", "حلاق", "كوافير", "شامبو", "برفان", "عطر", "سكين كير", "مكياج"],
  },
  {
    category: "أطفال وحضانة",
    keywords: ["حضانه", "بامبرز", "حفاضات", "لبن اطفال", "العاب", "طفل", "اولاد"],
  },
  {
    category: "هدايا ومناسبات",
    keywords: ["هديه", "هدايا", "عيد ميلاد", "فرح", "نقطه", "عزومه", "مناسبه", "عيديه"],
  },
  {
    category: "سفر وفسح",
    keywords: ["سفر", "تذكره", "فندق", "مصيف", "رحله", "سينما", "ملاهي", "تذاكر"],
  },
  {
    category: "أدوات منزلية",
    keywords: ["منظفات", "مسحوق", "صابون", "لمبه", "سباكه", "كهربائي", "تصليح", "مطبخ"],
  },
  {
    category: "سجاير وفيب",
    keywords: ["سجاير", "سجائر", "فيب", "ليكويد", "معسل", "دخان", "تبغ", "vape"],
  },
];

const ARABIC_STOP_WORDS = new Set([
  "من",
  "في",
  "على",
  "الي",
  "عن",
  "مع",
  "او",
  "و",
  "ثم",
  "ده",
  "دي",
  "اللي",
  "بتاع",
  "بتاعه",
  "عشان",
  "علشان",
  "عند",
  "قبل",
  "بعد",
  "تحت",
  "فوق",
  "كل",
  "بعض",
  "يوم",
  "النهارده",
  "امبارح",
  "بكره",
  "شهر",
  "اسبوع",
  "سنه",
  "مبلغ",
  "مصروف",
  "مصاريف",
  "شراء",
  "دفع",
  "حساب",
  "فلوس",
  "جنيه",
  "قسط",
  "حاجه",
  "مشوار",
  "مره",
  "بسيط",
  "سريع",
  "جديد",
  "قديم",
]);

function noteMatchesKeyword(normalizedNote: string, tokens: Set<string>, keyword: string): boolean {
  const normKw = normalizeNoteText(keyword);
  if (!normKw) return false;
  if (normKw.includes(" ")) {
    return normalizedNote.includes(normKw);
  }
  if (tokens.has(normKw)) return true;
  if (normKw.length >= 3 && tokens.has(`ال${normKw}`)) return true;
  if (normKw.length >= 3 && tokens.has(`و${normKw}`)) return true;
  if (normKw.length >= 3 && tokens.has(`ب${normKw}`)) return true;
  if (normKw.length >= 3 && tokens.has(`ل${normKw}`)) return true;
  return false;
}

export function suggestCategoriesFromNotes(
  expenses: Expense[],
  existingCategories: string[],
  dismissedCategories: string[] = [],
): CategorySuggestion[] {
  const existingNorm = new Set(existingCategories.map((c) => normalizeNoteText(c)));
  const dismissedNorm = new Set(dismissedCategories.map((c) => normalizeNoteText(c)));

  const expensesWithNotes = expenses.filter((e) => e.note && e.note.trim().length >= 2);
  if (expensesWithNotes.length === 0) return [];

  const suggestions: CategorySuggestion[] = [];
  const clusteredExpenseIds = new Set<string>();

  for (const cluster of NOTE_CATEGORY_CLUSTERS) {
    const clusterNorm = normalizeNoteText(cluster.category);
    if (existingNorm.has(clusterNorm) || dismissedNorm.has(clusterNorm)) continue;

    const matched: Expense[] = [];
    for (const item of expensesWithNotes) {
      if (normalizeNoteText(item.category) === clusterNorm) continue;
      const normNote = normalizeNoteText(item.note);
      const tokens = new Set(normNote.split(" ").filter(Boolean));
      const hits = cluster.keywords.some((kw) => noteMatchesKeyword(normNote, tokens, kw));
      if (hits) {
        matched.push(item);
      }
    }

    if (matched.length >= 2) {
      matched.forEach((m) => clusteredExpenseIds.add(m.id));
      const totalSpent = roundMoney(matched.reduce((sum, m) => sum + m.amount, 0));
      const sampleNotes = Array.from(new Set(matched.map((m) => m.note.trim()))).slice(0, 3);
      suggestions.push({
        suggestedCategory: cluster.category,
        matchedExpenseIds: matched.map((m) => m.id),
        matchCount: matched.length,
        totalSpent,
        sampleNotes,
        source: "theme",
      });
    }
  }

  // Fallback discovery: repeated custom keywords not covered by curated clusters
  const keywordBuckets = new Map<
    string,
    { expenses: Expense[]; surfaceCounts: Map<string, number> }
  >();

  for (const item of expensesWithNotes) {
    if (clusteredExpenseIds.has(item.id)) continue;
    const rawTokens = item.note
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter(Boolean);
    const seenInExpense = new Set<string>();

    for (const rawTok of rawTokens) {
      let normTok = normalizeNoteText(rawTok);
      if (normTok.startsWith("ال") && normTok.length > 4) {
        normTok = normTok.slice(2);
      }
      if (
        normTok.length < 3 ||
        /^\d+$/.test(normTok) ||
        ARABIC_STOP_WORDS.has(normTok) ||
        existingNorm.has(normTok) ||
        dismissedNorm.has(normTok) ||
        seenInExpense.has(normTok)
      ) {
        continue;
      }
      seenInExpense.add(normTok);

      const bucket = keywordBuckets.get(normTok) ?? {
        expenses: [],
        surfaceCounts: new Map<string, number>(),
      };
      bucket.expenses.push(item);
      const cleanSurface = rawTok.trim();
      bucket.surfaceCounts.set(cleanSurface, (bucket.surfaceCounts.get(cleanSurface) ?? 0) + 1);
      keywordBuckets.set(normTok, bucket);
    }
  }

  for (const [normKey, bucket] of keywordBuckets.entries()) {
    if (bucket.expenses.length < 2) continue;
    // Pick most frequent original spelling as suggested label
    let bestLabel = normKey;
    let bestCount = -1;
    for (const [surface, cnt] of bucket.surfaceCounts.entries()) {
      if (cnt > bestCount) {
        bestCount = cnt;
        bestLabel = surface;
      }
    }
    const labelNorm = normalizeNoteText(bestLabel);
    if (existingNorm.has(labelNorm) || dismissedNorm.has(labelNorm)) continue;

    const totalSpent = roundMoney(bucket.expenses.reduce((sum, m) => sum + m.amount, 0));
    const sampleNotes = Array.from(new Set(bucket.expenses.map((m) => m.note.trim()))).slice(0, 3);
    suggestions.push({
      suggestedCategory: bestLabel,
      matchedExpenseIds: bucket.expenses.map((m) => m.id),
      matchCount: bucket.expenses.length,
      totalSpent,
      sampleNotes,
      source: "keyword",
    });
  }

  return suggestions
    .sort((a, b) => {
      if (a.source !== b.source) return a.source === "theme" ? -1 : 1;
      if (b.matchCount !== a.matchCount) return b.matchCount - a.matchCount;
      return b.totalSpent - a.totalSpent;
    })
    .slice(0, 4);
}

export function suggestCategoryForNote(
  note: string,
  existingCategories: string[],
): { category: string; isExisting: boolean } | null {
  const normNote = normalizeNoteText(note);
  if (normNote.length < 2) return null;
  const tokens = new Set(normNote.split(" ").filter(Boolean));
  const existingMap = new Map(existingCategories.map((c) => [normalizeNoteText(c), c]));

  for (const cluster of NOTE_CATEGORY_CLUSTERS) {
    const hits = cluster.keywords.some((kw) => noteMatchesKeyword(normNote, tokens, kw));
    if (hits) {
      const existingMatch = existingMap.get(normalizeNoteText(cluster.category));
      return {
        category: existingMatch ?? cluster.category,
        isExisting: Boolean(existingMatch),
      };
    }
  }
  return null;
}

function escapeCsvCell(raw: string | number): string {
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? String(roundMoney(raw)) : "0";
  }
  const normalized = raw.replace(/\r\n|\r|\n/g, " ").trim();
  const safe = /^[=+\-@\t]/.test(normalized) ? `'${normalized}` : normalized;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildExpensesCsv(expenses: Expense[]): string {
  const headers = ["التاريخ", "التصنيف", "المبلغ (ج.م)", "الملاحظة"];
  const sorted = [...expenses].sort(sortNewestFirst);
  const rows = sorted.map((item) =>
    [
      escapeCsvCell(item.date),
      escapeCsvCell(item.category),
      escapeCsvCell(item.amount),
      escapeCsvCell(item.note ?? ""),
    ].join(","),
  );
  return `\uFEFF${[headers.map(escapeCsvCell).join(","), ...rows].join("\r\n")}`;
}

export function downloadExpensesCsv(expenses: Expense[], filename?: string): boolean {
  if (expenses.length === 0 || typeof document === "undefined") return false;
  const csv = buildExpensesCsv(expenses);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename ?? `masrofy-expenses-${todayKey()}.csv`;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
