import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BellRing,
  BookOpen,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Filter,
  Flag,
  GraduationCap,
  History,
  Lightbulb,
  ListChecks,
  Loader2,
  Lock,
  Menu,
  MessageSquare,
  Moon,
  Pencil,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Share,
  Smartphone,
  Sparkles,
  Sun,
  Tag,
  Trash2,
  TrendingUp,
  WifiOff,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { isNativeApp } from "./lib/api";
import {
  getQuickAddPlugin,
  importQuickAddEntries,
  loadQuickAddPref,
  quickAddAvailable,
  saveQuickAddPref,
} from "./lib/quickAddNative";
import { evaluateObservation, evaluateRecentSpend, type ObservationStatus } from "./lib/observation";
import {
  capWeeklyTargetByGoal,
  describeGoalReality,
  evaluateGoalReality,
  parseGoalText,
  type GoalReality,
} from "./lib/goalReality";
import {
  DEFAULT_INCOME_SETTINGS,
  getBudgetCycle,
  isDateInCycle,
  loadIncomeEntries,
  loadIncomeSettings,
  saveIncomeEntries,
  saveIncomeSettings,
  sumExtraIncome,
  type IncomeEntry,
  type IncomeSettings,
} from "./lib/cycle";
import { createBackup, parseBackup, restoreBackup, type BackupFile } from "./lib/backup";
import { buildTestReport, readDiagnostics } from "./lib/diagnostics";
import { PRIVACY_POINTS, WELCOME_SEEN_KEY } from "./lib/privacy";
import {
  buildMissionReminder,
  cancelNativeDailyReminder,
  cancelSmartCheckins,
  isNativeReminderAvailable,
  planCheckins,
  requestNativeNotificationPermission,
  scheduleSmartCheckins,
} from "./lib/notify";
import { useOnlineStatus, usePWAInstall } from "./hooks/usePWAInstall";
import {
  buildExpenseFeedback,
  evaluateAdherence,
  evaluateWatchdog,
  type AdherenceSummary,
  type ExpenseFeedback,
  type WatchdogStatus,
} from "./lib/watchdog";
import {
  type CategoryBudgets,
  type CategoryBudgetStatus,
  type CategorySuggestion,
  DEFAULT_EXPENSE_CATEGORIES,
  downloadExpensesCsv,
  evaluateCategoryBudgets,
  evaluateDailyCategoryLimits,
  buildSpendingPlanProgress,
  type DailyCategoryLimit,
  type SpendingPlanProgress,
  type Expense,
  formatArabicDate,
  formatArabicWeekday,
  formatMoney,
  formatShortArabicDate,
  loadCategoryBudgets,
  loadNoSpendDays,
  saveNoSpendDays,
  loadCustomCategories,
  loadDismissedCategorySuggestions,
  loadExpenses,
  monthKey,
  parseDateKey,
  roundMoney,
  saveCategoryBudgets,
  saveCustomCategories,
  saveDismissedCategorySuggestions,
  saveExpenses,
  suggestCategoriesFromNotes,
  suggestCategoryForNote,
  sumExpenses,
  sumForMonth,
  sumForCycle,
  sumForYear,
  todayKey,
} from "./lib/expenses";
import {
  analyzeLoggingInactivity,
  analyzeMonthlyRunRate,
  applyLedgerEntryToProfile,
  buildPlan,
  buildSavingsTimelineFromLedger,
  type ContextualDailyTip,
  CORE_LESSONS,
  type DailyLessonPace,
  type DailyLessonSchedule,
  DEFAULT_DAILY_HABIT_REMINDER_TIME,
  DEFAULT_REMINDER_TIME,
  evaluateGrowTrackAccess,
  evaluateWeeklySpendingLimit,
  type FinancialPlan,
  type FinancialProfile,
  formatArabicDuration,
  formatReminderTimeArabic,
  generatePersonalizedFinancialTips,
  getContextualDailyTip,
  getDailyLessonSchedule,
  getDaysAtLesson,
  getNextUnfinishedCoreLesson,
  getJourneyGuide,
  getStage,
  GROW_MONEY_LESSONS,
  type GrowTrackStatus,
  type JourneyAction,
  type JourneyGuide,
  investmentReadiness,
  debtProgressFromLedger,
  ledgerFeedbackMessage,
  isMonthlyUpdateDue,
  type LedgerActionType,
  ledgerActionLabel,
  type Lesson,
  type LessonProgressMeta,
  LESSONS,
  loadCompletedLessons,
  loadDailyHabitReminderPreference,
  loadDailyHabitReminderTime,
  loadDailyLessonPace,
  loadDailyTipReminderPreference,
  loadFinancialProfile,
  loadLessonProgressMeta,
  loadProgressLedger,
  loadProgressMeta,
  loadReminderPreference,
  loadReminderTime,
  loadSmartReminderPreference,
  type MonthlyRunRateAnalysis,
  type ProgressLedgerEntry,
  type ProgressMeta,
  recordLessonCompletedToday,
  recordLessonVisit,
  saveCompletedLessons,
  saveDailyHabitReminderPreference,
  saveDailyHabitReminderTime,
  saveDailyTipReminderPreference,
  saveFinancialProfile,
  saveProgressLedger,
  saveProgressMeta,
  saveReminderPreference,
  saveReminderTime,
  saveSmartReminderPreference,
  type SavingsTimelinePoint,
  type SmartInactivityInsight,
  stageLabel,
  stageMessage,
  weeklyActions,
} from "./lib/finance";

const C = {
  background: "var(--c-background)",
  surface: "var(--c-surface)",
  inputBg: "var(--c-input-bg)",
  readerBg: "var(--c-reader-bg)",
  navBg: "var(--c-nav-bg)",
  text: "var(--c-text)",
  muted: "var(--c-muted)",
  line: "var(--c-line)",
  divider: "var(--c-divider)",
  gridLine: "var(--c-grid-line)",
  purple: "var(--c-purple)",
  purpleDark: "var(--c-purple-dark)",
  purpleSoft: "var(--c-purple-soft)",
  purpleBorder: "var(--c-purple-border)",
  aqua: "var(--c-aqua)",
  aquaDark: "var(--c-aqua-dark)",
  aquaBtn: "var(--c-aqua-btn)",
  aquaSoft: "var(--c-aqua-soft)",
  aquaBorder: "var(--c-aqua-border)",
  yellow: "var(--c-yellow)",
  yellowSoft: "var(--c-yellow-soft)",
  amberText: "var(--c-amber-text)",
  amberBtn: "var(--c-amber-btn)",
  amberBorder: "var(--c-amber-border)",
  coral: "var(--c-coral)",
  coralSoft: "var(--c-coral-soft)",
  coralBorder: "var(--c-coral-border)",
  red: "var(--c-red)",
  redBtn: "var(--c-red-btn)",
};

const CHART_COLORS = [
  "#6747F5",
  "#27C3B1",
  "#FF6B58",
  "#FFC94F",
  "#4A2ED1",
  "#147F75",
  "#8D79FA",
  "#E57399",
];

const ARABIC_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const ARABIC_WEEKDAY_SHORT = ["سبت", "أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"];

export type ExpenseAdvancedFilter = {
  startDate: string;
  endDate: string;
  minAmount: string;
  maxAmount: string;
  category: string;
};

const EMPTY_ADVANCED_FILTER: ExpenseAdvancedFilter = {
  startDate: "",
  endDate: "",
  minAmount: "",
  maxAmount: "",
  category: "",
};

type Journey = "home" | "tracker" | "about" | "learn" | "settings" | "goals";
type GoalsTab = "plan" | "summary";
type EntryPath = "manage" | "debt" | "income";
type ExpenseForm = { date: string; category: string; amount: string; note: string };

// date فاضي = "النهارده" دايمًا (حتى لو التطبيق فضل مفتوح بعد منتصف الليل). بيتحدد بس لو الشخص اختار تاريخ تاني.
const EMPTY_FORM: ExpenseForm = { date: "", category: "", amount: "", note: "" };
const JOURNEY_KEY = "@masrofy/journey/v3";
const REMINDER_FIRED_KEY = "@masrofy/daily-reminder-last-fired/v1";
const SMART_REMINDER_FIRED_KEY = "@masrofy/smart-reminder-last-fired/v1";
const DAILY_HABIT_REMINDER_FIRED_KEY = "@masrofy/daily-habit-reminder-last-fired/v1";
const DAILY_TIP_FIRED_KEY = "@masrofy/daily-tip-last-fired/v1";
const OVER_INCOME_ALERT_KEY = "@masrofy/over-income-alert/v1";
const CATEGORY_BUDGET_ALERT_KEY = "@masrofy/category-budget-alert/v1";
// قرار منتج: التطبيق هدفه إن الشخص يبطّل يستلف ويصرف على الضروري، مش إنه يبقى مستثمر. فكروت الاستثمار والنصايح الذكية مقفولة افتراضيًا.
const SHOW_INVESTMENT_PROMOS = false;
const SHOW_SMART_TIPS = false;

/** دخل الدورة الإضافي (للدخل غير الثابت). بنقراه في شاشة الخطة من غير ما نمرّره عبر كل الـ props. */
const ExtraIncomeContext = createContext(0);

const THEME_KEY = "@masrofy/dark-mode/v1";

function lessonFor(path: EntryPath, profile: FinancialProfile): string {
  const goalText = (profile.goal ?? "").trim();
  const hasAmountInText =
    /[0-9٠-٩]/.test(goalText) && /(?:حوش|أحوش|احوش|توفير|أوفر|اوفر|جمع|أجمع|اجمع|هدف|ألف|الف|جنيه|جواز|شقة|عربية|سفر|مشروع)/.test(goalText);
  const hasSavingsGoal =
    (typeof profile.goalAmount === "number" && profile.goalAmount > 0) ||
    hasAmountInText ||
    /(?:حوش|أحوش|احوش|توفير|أوفر|اوفر|تحويش|جواز|زواج|شقة|عربية|سيارة|مشروع|سفر|ادخار)/.test(goalText);

  const surplus = profile.income - profile.monthlyEssentials - profile.debtPayment;

  if (hasSavingsGoal) {
    if (surplus <= 0) return "spending-plan";
    const target = profile.goalAmount && profile.goalAmount > 0 ? profile.goalAmount : 0;
    const monthsNeeded = target > 0 ? Math.ceil(target / surplus) : 0;
    if (monthsNeeded > 36) return "spending-plan";
    return "saving-system";
  }

  if (/(?:دين|ديون|قسط|أقساط|اقساط|سداد|مديون)/.test(goalText)) {
    return "debt-order";
  }

  if (/(?:مصروف|مصاريف|ميزانية|عجز|دخل|فائض|صرف)/.test(goalText)) {
    return "spending-plan";
  }

  if (goalText.length > 0) return "saving-system";
  if (path === "debt") return "debt-order";
  if (path === "income") return "spending-plan";
  if (profile.savings <= 0) return "money-map";
  return "saving-system";
}

function parseAmount(value: string | undefined): number {
  let normalized = (value ?? "")
    .trim()
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/٫/g, ".")
    .replace(/٬/g, "")
    .replace(/\s+/g, "");

  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(normalized)) {
    normalized = normalized.replace(/,/g, "");
  } else {
    normalized = normalized.replace(/,/g, ".");
  }

  normalized = normalized.replace(/[^0-9.-]/g, "");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed > 0 ? roundMoney(parsed) : 0;
}

export default function App() {
  const [journey, setJourney] = useState<Journey>("home");
  const [goalsTab, setGoalsTab] = useState<GoalsTab>("plan");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [profile, setProfile] = useState<FinancialProfile | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [dailyPace, setDailyPace] = useState<DailyLessonPace>(() => loadDailyLessonPace());
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState(DEFAULT_REMINDER_TIME);
  const [reminderNoticeVisible, setReminderNoticeVisible] = useState(false);
  const [smartReminderEnabled, setSmartReminderEnabled] = useState(true);
  const [smartReminderNotice, setSmartReminderNotice] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [dailyHabitReminderEnabled, setDailyHabitReminderEnabled] = useState(false);
  const [dailyHabitReminderTime, setDailyHabitReminderTime] = useState(
    DEFAULT_DAILY_HABIT_REMINDER_TIME,
  );
  const [dailyHabitReminderNotice, setDailyHabitReminderNotice] = useState<{
    label: string;
    why: string;
    cta: string;
    action: JourneyAction;
    remaining: number;
  } | null>(null);
  const [dailyTipReminderEnabled, setDailyTipReminderEnabled] = useState(false);
  const [remindersModalOpen, setRemindersModalOpen] = useState(false);
  const [progressLedger, setProgressLedger] = useState<ProgressLedgerEntry[]>([]);
  const [progressMeta, setProgressMeta] = useState<ProgressMeta | null>(null);
  const [lessonProgressMeta, setLessonProgressMeta] = useState<LessonProgressMeta | null>(null);
  const [overIncomeNotice, setOverIncomeNotice] = useState<{
    monthTotal: number;
    income: number;
    excess: number;
  } | null>(null);
  const [lessonId, setLessonId] = useState("money-map");
  const [readingMode, setReadingMode] = useState(false);
  const [readerFontScale, setReaderFontScale] = useState<0 | 1 | 2>(1);
  const [showReport, setShowReport] = useState(false);
  const [form, setForm] = useState<ExpenseForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expenseError, setExpenseError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);
  const [historyMode, setHistoryMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [advancedFilter, setAdvancedFilter] = useState<ExpenseAdvancedFilter>(EMPTY_ADVANCED_FILTER);
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudgets>({});
  const [categoryBudgetNotice, setCategoryBudgetNotice] = useState<CategoryBudgetStatus | null>(null);
  const [dismissedCategorySuggestions, setDismissedCategorySuggestions] = useState<string[]>([]);
  const [categoryOrganizedNotice, setCategoryOrganizedNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [progressNotice, setProgressNotice] = useState<string | null>(null);
  const [welcomeOpen, setWelcomeOpen] = useState(() => {
    try {
      return window.localStorage.getItem(WELCOME_SEEN_KEY) === null;
    } catch {
      return false;
    }
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(THEME_KEY) === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", darkMode ? "#0F1320" : "#6747F5");
    }
    try {
      window.localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
    } catch {
      // Ignore storage error
    }
  }, [darkMode]);

  const clearAllAppStorage = useCallback(() => {
    try {
      const keys = Object.keys(window.localStorage).filter(
        (key) =>
          key.startsWith("@masrofy/") &&
          key !== THEME_KEY &&
          key !== WELCOME_SEEN_KEY &&
          key !== "@masrofy/diag/v1",
      );
      for (const key of keys) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const resetToNewUser = useCallback(() => {
    clearAllAppStorage();
    setExpenses([]);
    setCustomCategories([]);
    setCategoryBudgets({});
    setNoSpendDays([]);
    void getQuickAddPlugin()?.disable();
    setQuickAddEnabled(false);
    setIncomeSettings(DEFAULT_INCOME_SETTINGS);
    setIncomeEntries([]);
    setCategoryBudgetNotice(null);
    setDismissedCategorySuggestions([]);
    setCategoryOrganizedNotice(null);
    setProfile(null);
    setCompleted([]);
    setDailyPace(loadDailyLessonPace());
    setProgressLedger([]);
    setProgressMeta(null);
    setLessonProgressMeta(null);
    setReminderEnabled(false);
    setReminderTime(DEFAULT_REMINDER_TIME);
    setReminderNoticeVisible(false);
    setSmartReminderEnabled(true);
    setSmartReminderNotice(null);
    setDailyHabitReminderEnabled(false);
    setDailyHabitReminderTime(DEFAULT_DAILY_HABIT_REMINDER_TIME);
    setDailyHabitReminderNotice(null);
    setDailyTipReminderEnabled(false);
    setRemindersModalOpen(false);
    setOverIncomeNotice(null);
    setLessonId("money-map");
    setReadingMode(false);
    setShowReport(false);
    setHistoryMode(false);
    setSearchQuery("");
    setAdvancedFilter(EMPTY_ADVANCED_FILTER);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setConfirmReset(false);
    setGoalsTab("plan");
    setJourney("home");
  }, [clearAllAppStorage]);

  const moveTo = useCallback((next: Journey) => {
    setReadingMode(false);
    setJourney(next);
    try {
      window.localStorage.setItem(JOURNEY_KEY, next);
    } catch {
      // Ignore storage error
    }
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("reset") === "1") {
        clearAllAppStorage();
        params.delete("reset");
        const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}${window.location.hash}`;
        window.history.replaceState({}, "", nextUrl);
      }

      const storedExpenses = loadExpenses();
      const storedCustomCategories = loadCustomCategories();
      const storedCategoryBudgets = loadCategoryBudgets();
      const storedDismissedSuggestions = loadDismissedCategorySuggestions();
      const storedProfile = loadFinancialProfile();
      const storedCompleted = loadCompletedLessons();
      const storedLedger = loadProgressLedger();
      const storedProgressMeta = loadProgressMeta();
      const storedLessonMeta = loadLessonProgressMeta();
      const storedReminder = loadReminderPreference();
      const storedReminderTime = loadReminderTime();
      const storedSmartReminder = loadSmartReminderPreference();
      const storedDailyHabitReminder = loadDailyHabitReminderPreference();
      const storedDailyHabitTime = loadDailyHabitReminderTime();
      const storedDailyTipReminder = loadDailyTipReminderPreference();

      setExpenses(storedExpenses);
      setCustomCategories(storedCustomCategories);
      setCategoryBudgets(storedCategoryBudgets);
      setDismissedCategorySuggestions(storedDismissedSuggestions);
      setProfile(storedProfile);
      setCompleted(storedCompleted);
      setDailyPace(loadDailyLessonPace());
      setProgressLedger(storedLedger);
      setProgressMeta(storedProgressMeta);
      setLessonProgressMeta(storedLessonMeta);
      setReminderEnabled(storedReminder);
      setReminderTime(storedReminderTime);
      setSmartReminderEnabled(storedSmartReminder);
      setDailyHabitReminderEnabled(storedDailyHabitReminder);
      setDailyHabitReminderTime(storedDailyHabitTime);
      setDailyTipReminderEnabled(storedDailyTipReminder);
      const firstUnfinishedId =
        LESSONS.find((item) => !storedCompleted.includes(item.id))?.id ?? CORE_LESSONS[0].id;
      const metaLessonId = storedLessonMeta?.lessonId;
      const initialLesson =
        metaLessonId && !storedCompleted.includes(metaLessonId)
          ? metaLessonId
          : storedProfile && !storedCompleted.includes(lessonFor("manage", storedProfile))
            ? lessonFor("manage", storedProfile)
            : firstUnfinishedId;
      setLessonId(initialLesson);
      const recorded = recordLessonVisit(initialLesson);
      setLessonProgressMeta(recorded);

      if (storedProfile || storedExpenses.length > 0) {
        const savedJourney = window.localStorage.getItem(JOURNEY_KEY);
        if (savedJourney === "plan" || savedJourney === "chat") {
          setGoalsTab("plan");
          setJourney("goals");
        } else if (savedJourney === "summary" || savedJourney === "lesson") {
          setGoalsTab("summary");
          setJourney("goals");
        } else if (savedJourney === "goals") {
          setJourney("goals");
        } else if (savedJourney === "about") {
          setJourney("about");
        } else if (savedJourney === "learn") {
          setJourney("learn");
        } else if (savedJourney === "home") {
          setJourney("home");
        } else if (savedJourney === "settings") {
          setJourney("settings");
        } else {
          setJourney("tracker");
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);


  const currentTodayKey = todayKey();
  const selectedDate = form.date || currentTodayKey;
  const selectedDateObj = useMemo(() => parseDateKey(selectedDate), [selectedDate]);

  const todayExpenses = useMemo(
    () => expenses.filter((item) => item.date === currentTodayKey),
    [expenses, currentTodayKey],
  );
  const todayTotal = useMemo(() => sumExpenses(todayExpenses), [todayExpenses]);
  const monthTotal = useMemo(() => sumForMonth(expenses), [expenses]);
  const yearTotal = useMemo(() => sumForYear(expenses), [expenses]);

  // يوم القبض والدخل غير الثابت: بنحسب الميزانية على "دورة" من يوم القبض مش الشهر الميلادي
  const [incomeSettings, setIncomeSettings] = useState<IncomeSettings>(() => loadIncomeSettings());
  const [incomeEntries, setIncomeEntries] = useState<IncomeEntry[]>(() => loadIncomeEntries());
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const budgetCycle = useMemo(
    () => getBudgetCycle(new Date(), incomeSettings.payday),
    // currentTodayKey بيخلّي الدورة تتحدّث لما اليوم يتغير
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [incomeSettings.payday, currentTodayKey],
  );
  const extraIncomeThisCycle = useMemo(
    () => sumExtraIncome(incomeEntries, budgetCycle),
    [incomeEntries, budgetCycle],
  );
  const cycleTotal = useMemo(() => sumForCycle(expenses, budgetCycle), [expenses, budgetCycle]);

  const selectedDayExpenses = useMemo(
    () => expenses.filter((item) => item.date === selectedDate),
    [expenses, selectedDate],
  );
  const selectedDayTotal = useMemo(() => sumExpenses(selectedDayExpenses), [selectedDayExpenses]);
  const selectedMonthTotal = useMemo(
    () => sumForCycle(expenses, getBudgetCycle(selectedDateObj, incomeSettings.payday)),
    [expenses, selectedDateObj, incomeSettings.payday],
  );
  const selectedYearTotal = useMemo(
    () => sumForYear(expenses, selectedDateObj),
    [expenses, selectedDateObj],
  );

  const [noSpendDays, setNoSpendDays] = useState<string[]>(() => loadNoSpendDays());

  // مرحلة الملاحظة: لو الشخص ماكتبش مصروفه الشهري، مش بنخمّن. بنقيسه من تسجيله 7 أيام
  const observation = useMemo(
    () => evaluateObservation({ expenses, noSpendDays, now: new Date() }),
    // currentTodayKey بيخلّي الحساب يتحدّث لما اليوم يتغير
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [expenses, noSpendDays, currentTodayKey],
  );
  // بعد أسبوع الملاحظة التقدير بيتحدّث من آخر 30 يوم تسجيل، فأي مصروف كبير مرة واحدة بيدوب مع الوقت
  const recentSpend = useMemo(
    () => evaluateRecentSpend({ expenses, noSpendDays, now: new Date() }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [expenses, noSpendDays, currentTodayKey],
  );
  const essentialsUnknown = Boolean(profile) && (profile?.monthlyEssentials ?? 0) <= 0;
  const observing = essentialsUnknown && !observation.complete;
  const usesObservedSpend = essentialsUnknown && observation.complete;

  const runRateInfo = useMemo(() => analyzeMonthlyRunRate(expenses), [expenses]);
  const effectiveMonthlySpend = Math.max(
    monthTotal,
    runRateInfo.projectedMonthlyTotal,
    usesObservedSpend ? recentSpend.projectedMonthly : 0,
  );

  const stage = getStage(profile, effectiveMonthlySpend);
  // الدخل الإضافي المسجّل في الدورة بيتضاف للدخل الأساسي في الخطة
  const planProfile = useMemo(
    () => (profile ? { ...profile, income: profile.income + extraIncomeThisCycle } : null),
    [profile, extraIncomeThisCycle],
  );
  const plan = planProfile ? buildPlan(planProfile, effectiveMonthlySpend) : null;
  const goalReality = useMemo(() => {
    if (!profile || !profile.goalAmount || !profile.goalMonths) return null;
    const monthlySpend = essentialsUnknown
      ? observation.complete
        ? recentSpend.projectedMonthly
        : null
      : Math.max(profile.monthlyEssentials, effectiveMonthlySpend);
    return evaluateGoalReality({
      income: profile.income + extraIncomeThisCycle,
      savings: profile.savings,
      debtPayment: profile.debtPayment,
      goalAmount: profile.goalAmount,
      goalMonths: profile.goalMonths,
      observedMonthlySpend: monthlySpend,
    });
  }, [profile, essentialsUnknown, observation.complete, recentSpend.projectedMonthly, effectiveMonthlySpend, extraIncomeThisCycle]);
  const weeklyPlan = weeklyActions(stage);
  const uniqueLoggedDays = useMemo(
    () => new Set(expenses.map((item) => item.date)).size,
    [expenses],
  );
  const growTrackStatus = useMemo(
    () => evaluateGrowTrackAccess({ profile, uniqueLoggedDays }),
    [profile, uniqueLoggedDays],
  );
  const availableLessons = useMemo(
    () => (growTrackStatus.unlocked ? LESSONS : CORE_LESSONS),
    [growTrackStatus.unlocked],
  );
  const lesson =
    availableLessons.find((item) => item.id === lessonId) ?? availableLessons[0] ?? CORE_LESSONS[0];
  const nextCoreLesson = useMemo(
    () => getNextUnfinishedCoreLesson(completed, growTrackStatus.unlocked),
    [completed, growTrackStatus.unlocked],
  );
  const dailySchedule = useMemo(
    () =>
      getDailyLessonSchedule({
        completedIds: completed,
        pace: dailyPace,
        trackLessons: availableLessons,
      }),
    [completed, dailyPace, availableLessons],
  );
  const todayCompletedLessons = useMemo(
    () =>
      dailySchedule.todayCompletedIds
        .map((id) => LESSONS.find((item) => item.id === id))
        .filter((item): item is Lesson => Boolean(item)),
    [dailySchedule.todayCompletedIds],
  );
  const inactivityInsight = useMemo(
    () => analyzeLoggingInactivity(expenses, new Date(), noSpendDays),
    [expenses, noSpendDays],
  );

  const daysAtLesson = useMemo(
    () => getDaysAtLesson(lessonProgressMeta, lessonId),
    [lessonProgressMeta, lessonId],
  );
  const dailyTip = useMemo(
    () =>
      getContextualDailyTip({
        currentLessonId: lessonId,
        daysAtLesson,
        completedLessonIds: completed,
        stage,
      }),
    [lessonId, daysAtLesson, completed, stage],
  );

  const monthlyUpdateDue = useMemo(
    () => Boolean(profile) && isMonthlyUpdateDue(progressLedger, progressMeta),
    [profile, progressLedger, progressMeta],
  );
  const loggedToday = useMemo(
    () => expenses.some((item) => item.date === todayKey()) || noSpendDays.includes(todayKey()),
    [expenses, noSpendDays],
  );
  const journeyGuide = useMemo(
    () =>
      getJourneyGuide({
        completedIds: completed,
        uniqueLoggedDays,
        loggedToday,
        profile,
        stage,
        schedule: dailySchedule,
        monthlyUpdateDue,
        growUnlocked: growTrackStatus.unlocked,
      }),
    [completed, uniqueLoggedDays, loggedToday, profile, stage, dailySchedule, monthlyUpdateDue, growTrackStatus.unlocked],
  );

  const categoryBudgetStatuses = useMemo(
    () => evaluateCategoryBudgets(expenses, categoryBudgets, new Date(), budgetCycle),
    [expenses, categoryBudgets, budgetCycle],
  );
  const categoryBudgetAlerts = useMemo(
    () => categoryBudgetStatuses.filter((item) => item.status !== "ok"),
    [categoryBudgetStatuses],
  );
  const monthlySpentByCategory = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const item of expenses) {
      if (!isDateInCycle(item.date, budgetCycle)) continue;
      totals[item.category] = roundMoney((totals[item.category] ?? 0) + item.amount);
    }
    return totals;
  }, [expenses, budgetCycle]);

  const allCategories = useMemo(() => {
    const merged = [...DEFAULT_EXPENSE_CATEGORIES, ...customCategories];
    const seen = new Set<string>();
    return merged.filter((cat) => {
      const normalized = cat.trim();
      if (!normalized || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    });
  }, [customCategories]);

  // أزرار التسجيل السريع: ترتيب ثابت بالأكتر استخدامًا في الحياة اليومية، والباقي تحت "غير كده"
  const quickCategories = useMemo(() => {
    const priority = ["أكل وشرب", "مواصلات", "خروجات وكافيه", "مشتريات", "فواتير", "صحة وعلاج"];
    const base = priority.filter((name) => allCategories.includes(name));
    const custom = allCategories.filter((name) => !priority.includes(name) && name !== "أخرى" && name !== "سكن وإيجار");
    return [...base, ...custom].slice(0, 7);
  }, [allCategories]);

  const categorySuggestions = useMemo(
    () => suggestCategoriesFromNotes(expenses, allCategories, dismissedCategorySuggestions),
    [expenses, allCategories, dismissedCategorySuggestions],
  );

  const visibleExpenses = useMemo(() => {
    if (!historyMode) return selectedDayExpenses;
    const q = searchQuery.trim().toLowerCase();
    const minVal = parsePositiveInputNumber(advancedFilter.minAmount);
    const maxVal = parsePositiveInputNumber(advancedFilter.maxAmount);
    return expenses
      .filter((item) => {
        if (q) {
          const hay = `${item.category} ${item.note} ${item.amount} ${item.date}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (advancedFilter.category && item.category !== advancedFilter.category) return false;
        if (advancedFilter.startDate && item.date < advancedFilter.startDate) return false;
        if (advancedFilter.endDate && item.date > advancedFilter.endDate) return false;
        if (minVal > 0 && item.amount < minVal) return false;
        if (maxVal > 0 && item.amount > maxVal) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  }, [expenses, historyMode, searchQuery, advancedFilter, selectedDayExpenses]);
  const visibleTotal = useMemo(() => sumExpenses(visibleExpenses), [visibleExpenses]);

  const weeklySpendingInfo = useMemo(() => {
    const base = evaluateWeeklySpendingLimit({
      expenses,
      profile: planProfile,
      plan,
      fixedRentTotal: runRateInfo.fixedRentTotal,
    });
    // سقف الأسبوع/اليوم بيتربط بالهدف عشان الرقيب مايسمحش بأكتر من اللي هدف الشخص بيسمح بيه
    return {
      ...base,
      weeklyTarget: capWeeklyTargetByGoal(base.weeklyTarget, goalReality, runRateInfo.fixedRentTotal),
    };
  }, [expenses, planProfile, plan, runRateInfo.fixedRentTotal, goalReality]);

  const dailyCategoryLimits = useMemo(
    () => (observing ? [] : evaluateDailyCategoryLimits(expenses, categoryBudgets, new Date(), budgetCycle)),
    // currentTodayKey بيخلّي الأرقام تتحدّث لما اليوم يتغير
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [expenses, categoryBudgets, budgetCycle, observing, currentTodayKey],
  );
  const spendingPlanProgress = useMemo(
    () =>
      observing
        ? null
        : buildSpendingPlanProgress({
            expenses,
            weeklyTarget: weeklySpendingInfo.weeklyTarget,
            weeklySpend: weeklySpendingInfo.weeklySpend,
          }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [expenses, observing, weeklySpendingInfo.weeklyTarget, weeklySpendingInfo.weeklySpend, currentTodayKey],
  );

  // الرقيب محتاج يعرف الوقت: بنحدّثه كل دقيقة ولما التطبيق يرجع للواجهة
  const [clockNow, setClockNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setClockNow(new Date());
    const interval = window.setInterval(tick, 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const watchdogStatus = useMemo(
    () =>
      evaluateWatchdog({
        expenses,
        limits: dailyCategoryLimits,
        plan: spendingPlanProgress,
        noSpendDays,
        observation: observing ? { daysDone: observation.daysDone, daysNeeded: observation.daysNeeded } : null,
        now: clockNow,
      }),
    [expenses, dailyCategoryLimits, spendingPlanProgress, noSpendDays, observing, observation.daysDone, observation.daysNeeded, clockNow],
  );
  const adherence = useMemo(
    () =>
      evaluateAdherence({
        expenses,
        dailyTarget: spendingPlanProgress?.dailyTarget ?? 0,
        noSpendDays,
        now: clockNow,
      }),
    [expenses, spendingPlanProgress?.dailyTarget, noSpendDays, clockNow],
  );
  const [expenseFeedback, setExpenseFeedback] = useState<ExpenseFeedback | null>(null);
  useEffect(() => {
    if (!expenseFeedback) return;
    const timer = window.setTimeout(
      () => setExpenseFeedback(null),
      expenseFeedback.level === "alert" ? 12000 : 6000,
    );
    return () => window.clearTimeout(timer);
  }, [expenseFeedback]);

  const verifiedWeeklyIds = useMemo(() => {
    const trackedDays = new Set(expenses.map((item) => item.date));
    return weeklyPlan
      .filter((item) => {
        if (item.id === "log-today") return todayExpenses.length > 0;
        if (item.id === "log-3-days") return trackedDays.size >= 3;
        if (item.id === "log-7-days") return trackedDays.size >= 7;
        if (item.id === "debt-details") {
          return Boolean(
            profile &&
              (profile.debts === 0 || (profile.debts > 0 && profile.debtPayment > 0)),
          );
        }
        if (item.id === "goal-set") return Boolean(profile?.goal.trim());
        if (item.id === "weekly-limit") return weeklySpendingInfo.withinLimit;
        return false;
      })
      .map((item) => item.id);
  }, [expenses, profile, todayExpenses.length, weeklyPlan, weeklySpendingInfo.withinLimit]);

  const openGoalsTab = (tab: GoalsTab = "plan") => {
    setGoalsTab(tab);
    moveTo("goals");
  };

  const [quickFormOpen, setQuickFormOpen] = useState(false);
  const [quickFormFromAbout, setQuickFormFromAbout] = useState(false);

  useEffect(() => {
    if (!progressNotice) return;
    const timer = window.setTimeout(() => setProgressNotice(null), 7000);
    return () => window.clearTimeout(timer);
  }, [progressNotice]);

  const submitQuickProfile = (next: FinancialProfile) => {
    saveFinancialProfile(next);
    setProfile(next);
    const initialMeta: ProgressMeta = {
      lastMonthlyCheckInMonth: monthKey(),
      lastUpdatedAt: todayKey(),
    };
    saveProgressMeta(initialMeta);
    setProgressMeta(initialMeta);
    setQuickFormOpen(false);
    try {
      window.localStorage.setItem(JOURNEY_KEY, "goals");
    } catch {
      // Ignore storage error
    }
    setGoalsTab("plan");
    setJourney("goals");
  };

  const openPlanTab = () => {
    setGoalsTab("plan");
    moveTo("goals");
  };

  const runJourneyAction = (action: JourneyAction) => {
    setReadingMode(false);
    if (action.kind === "lesson") {
      openLessonReader(action.lessonId);
    } else if (action.kind === "tracker") {
      moveTo("tracker");
    } else if (action.kind === "plan") {
      openPlanTab();
    } else if (action.kind === "checkin") {
      openGoalsTab("plan");
    } else if (action.kind === "learn") {
      moveTo("learn");
    }
  };

  const selectLesson = useCallback((nextId: string) => {
    setLessonId(nextId);
    setLessonProgressMeta(recordLessonVisit(nextId));
  }, []);

  const markLessonCompleted = useCallback((id: string) => {
    setCompleted((prev) => {
      if (prev.includes(id)) return prev;
      const nextCompleted = [...prev, id];
      saveCompletedLessons(nextCompleted);
      return nextCompleted;
    });
    const nextPace = recordLessonCompletedToday(id);
    setDailyPace(nextPace);
  }, []);

  const openLessonReader = useCallback(
    (targetId?: string) => {
      if (dailySchedule.reachedDailyCap || (!dailySchedule.nextTodayLesson && dailySchedule.allLessonsCompleted)) {
        setReadingMode(false);
        setJourney("learn");
        try {
          window.localStorage.setItem(JOURNEY_KEY, "learn");
        } catch {
          // Ignore storage error
        }
        return;
      }
      const nextUnfinished =
        dailySchedule.nextTodayLesson ??
        availableLessons.find((item) => !completed.includes(item.id)) ??
        availableLessons[0] ??
        nextCoreLesson;
      const resolvedId = targetId && !completed.includes(targetId) ? targetId : nextUnfinished.id;
      setLessonId(resolvedId);
      setLessonProgressMeta(recordLessonVisit(resolvedId));
      setJourney("learn");
      setReadingMode(true);
      try {
        window.localStorage.setItem(JOURNEY_KEY, "learn");
      } catch {
        // Ignore storage error
      }
    },
    [
      availableLessons,
      completed,
      dailySchedule.allLessonsCompleted,
      dailySchedule.nextTodayLesson,
      dailySchedule.reachedDailyCap,
      nextCoreLesson,
    ],
  );

  const goToNextLessonInCurriculum = useCallback(() => {
    const freshPace = loadDailyLessonPace();
    const freshCompleted = loadCompletedLessons();
    const freshSchedule = getDailyLessonSchedule({
      completedIds: freshCompleted,
      pace: freshPace,
      trackLessons: availableLessons,
    });
    if (freshSchedule.reachedDailyCap) {
      setReadingMode(false);
      return;
    }
    const nextItem = freshSchedule.nextTodayLesson;
    if (nextItem) {
      setLessonId(nextItem.id);
      setLessonProgressMeta(recordLessonVisit(nextItem.id));
      return;
    }
    setReadingMode(false);
    moveTo("tracker");
  }, [moveTo, availableLessons]);

  const handleAddLedgerEntry = (input: {
    type: LedgerActionType;
    amount: number;
    monthlyPayment?: number;
    note?: string;
    date?: string;
  }) => {
    if (!profile) return;
    const entryDate = input.date || todayKey();
    const newEntry: ProgressLedgerEntry = {
      id: `ledger-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: entryDate,
      type: input.type,
      amount: roundMoney(input.amount),
      monthlyPayment:
        typeof input.monthlyPayment === "number" && input.monthlyPayment > 0
          ? roundMoney(input.monthlyPayment)
          : undefined,
      note: input.note?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    const nextLedger = [newEntry, ...progressLedger];
    setProgressLedger(nextLedger);
    saveProgressLedger(nextLedger);

    const nextProfile = applyLedgerEntryToProfile(profile, newEntry);
    setProfile(nextProfile);
    saveFinancialProfile(nextProfile);
    setProgressNotice(
      ledgerFeedbackMessage(profile, nextProfile, newEntry, progressLedger, effectiveMonthlySpend),
    );

    const nextMeta: ProgressMeta = {
      lastMonthlyCheckInMonth: entryDate.slice(0, 7),
      lastUpdatedAt: todayKey(),
    };
    setProgressMeta(nextMeta);
    saveProgressMeta(nextMeta);
  };

  const handleConfirmMonthlyCheckIn = () => {
    const nextMeta: ProgressMeta = {
      lastMonthlyCheckInMonth: monthKey(),
      lastUpdatedAt: todayKey(),
    };
    setProgressMeta(nextMeta);
    saveProgressMeta(nextMeta);
  };

  useEffect(() => {
    if (!readingMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setReadingMode(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [readingMode]);

  const toggleReminder = async () => {
    if (reminderEnabled) {
      setReminderEnabled(false);
      saveReminderPreference(false);
      return;
    }
    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        if (Notification.permission === "default") {
          await Notification.requestPermission();
        }
      } catch {
        // Ignore browser notification permission restrictions in iframe
      }
    }
    setReminderEnabled(true);
    saveReminderPreference(true);
  };

  const changeReminderTime = (nextTime: string) => {
    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(nextTime)) return;
    setReminderTime(nextTime);
    saveReminderTime(nextTime);
    try {
      const now = new Date();
      const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (nextTime > nowHHMM) {
        window.localStorage.removeItem(REMINDER_FIRED_KEY);
      }
    } catch {
      // Ignore storage error
    }
  };

  useEffect(() => {
    if (!reminderEnabled) return;

    const triggerReminderIfDue = async () => {
      const now = new Date();
      const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (nowHHMM < reminderTime) return;

      const today = todayKey(now);
      try {
        if (window.localStorage.getItem(REMINDER_FIRED_KEY) === today) return;
        window.localStorage.setItem(REMINDER_FIRED_KEY, today);
      } catch {
        // Continue showing in-app notice even if storage fails
      }

      setReminderNoticeVisible(true);

      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        const title = "مصروفي — وقت تسجيل مصروفك";
        const options: NotificationOptions = {
          body: "صرفت حاجة النهارده؟ سجّلها في ثواني عشان تحافظ على اللي في إيدك.",
          icon: "/pwa-192x192.png",
          dir: "rtl",
          lang: "ar",
        };
        try {
          if ("serviceWorker" in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg?.showNotification) {
              await reg.showNotification(title, options);
              return;
            }
          }
          new Notification(title, options);
        } catch {
          // Ignore notification delivery error in restricted browser contexts
        }
      }
    };

    void triggerReminderIfDue();
    const interval = window.setInterval(() => {
      void triggerReminderIfDue();
    }, 30 * 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void triggerReminderIfDue();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [reminderEnabled, reminderTime]);

  const toggleSmartReminder = async () => {
    if (smartReminderEnabled) {
      setSmartReminderEnabled(false);
      saveSmartReminderPreference(false);
      setSmartReminderNotice(null);
      return;
    }
    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        if (Notification.permission === "default") {
          await Notification.requestPermission();
        }
      } catch {
        // Ignore browser notification permission restrictions in iframe
      }
    }
    try {
      window.localStorage.removeItem(SMART_REMINDER_FIRED_KEY);
    } catch {
      // Ignore storage error
    }
    setSmartReminderEnabled(true);
    saveSmartReminderPreference(true);
  };

  useEffect(() => {
    if (loading) return;
    if (!smartReminderEnabled || !inactivityInsight.isInactive) {
      setSmartReminderNotice(null);
      return;
    }

    const triggerSmartReminder = async () => {
      const token = `${todayKey()}::${inactivityInsight.latestDate ?? "none"}`;
      try {
        if (window.localStorage.getItem(SMART_REMINDER_FIRED_KEY) === token) return;
        window.localStorage.setItem(SMART_REMINDER_FIRED_KEY, token);
      } catch {
        // Continue showing in-app notice even if storage fails
      }

      setSmartReminderNotice({
        title: inactivityInsight.title,
        message: inactivityInsight.message,
      });

      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        const options: NotificationOptions = {
          body: inactivityInsight.message,
          icon: "/pwa-192x192.png",
          dir: "rtl",
          lang: "ar",
        };
        try {
          if ("serviceWorker" in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg?.showNotification) {
              await reg.showNotification(inactivityInsight.title, options);
              return;
            }
          }
          new Notification(inactivityInsight.title, options);
        } catch {
          // Ignore notification delivery error in restricted browser contexts
        }
      }
    };

    void triggerSmartReminder();
    const interval = window.setInterval(() => {
      void triggerSmartReminder();
    }, 60 * 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void triggerSmartReminder();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [loading, smartReminderEnabled, inactivityInsight]);

  // إشعار التسجيل السريع (أندرويد): الشخص بيكتب "50 أكل" من شريط الإشعارات، ونستورده لما التطبيق يفتح
  const [quickAddEnabled, setQuickAddEnabled] = useState<boolean>(() => loadQuickAddPref() && quickAddAvailable());
  const syncQuickAdd = useCallback(async () => {
    const plugin = getQuickAddPlugin();
    if (!plugin || !loadQuickAddPref()) return;
    try {
      const { entries } = await plugin.drain();
      if (entries.length > 0) {
        const { expenses: imported, failed } = importQuickAddEntries(entries, allCategories);
        if (imported.length > 0) {
          setExpenses((prev) => {
            const known = new Set(prev.map((item) => item.id));
            const fresh = imported.filter((item) => !known.has(item.id));
            if (fresh.length === 0) return prev;
            const next = [...fresh, ...prev];
            saveExpenses(next);
            return next;
          });
          setNoSpendDays((prev) => {
            const dates = new Set(imported.map((item) => item.date));
            const remaining = prev.filter((day) => !dates.has(day));
            if (remaining.length !== prev.length) saveNoSpendDays(remaining);
            return remaining.length !== prev.length ? remaining : prev;
          });
        }
        setExpenseFeedback(
          failed.length === 0
            ? { level: "ok", title: `اتضاف ${imported.length} من الإشعار`, body: "اتسجّلوا في مصروفاتك." }
            : {
                level: "watch",
                title: imported.length > 0 ? `اتضاف ${imported.length}، و${failed.length} مش مفهوم` : "مفهمتش اللي اتكتب في الإشعار",
                body: `«${failed[0]}». اكتب المبلغ الأول، مثال: 50 أكل.`,
              },
        );
      }
      await plugin.refresh();
    } catch (err) {
      console.error("Quick add sync error:", err);
    }
  }, [allCategories]);

  useEffect(() => {
    if (loading || !quickAddEnabled) return;
    void syncQuickAdd();
    const onVisible = () => {
      if (document.visibilityState === "visible") void syncQuickAdd();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [loading, quickAddEnabled, syncQuickAdd]);

  const toggleQuickAdd = async () => {
    const plugin = getQuickAddPlugin();
    if (!plugin) return;
    if (quickAddEnabled) {
      await plugin.disable();
      saveQuickAddPref(false);
      setQuickAddEnabled(false);
      return;
    }
    const allowed = await requestNativeNotificationPermission();
    if (!allowed) {
      setExpenseFeedback({
        level: "watch",
        title: "الإشعارات مقفولة",
        body: "اسمح لمصروفي بالإشعارات من إعدادات التليفون عشان الإشعار يظهر.",
      });
      return;
    }
    await plugin.enable();
    saveQuickAddPref(true);
    setQuickAddEnabled(true);
    setExpenseFeedback({
      level: "ok",
      title: "إشعار التسجيل السريع اشتغل",
      body: "هتلاقيه في شريط الإشعارات. اكتب فيه المبلغ والوصف.",
    });
  };

  // تنبيهات المساء الذكية على الموبايل: بتتجدول لأيام جاية وبتتخطى النهارده لو الشخص سجّل
  useEffect(() => {
    if (loading || !isNativeReminderAvailable()) return;
    if (!dailyHabitReminderEnabled) {
      void cancelSmartCheckins();
      return;
    }
    const today = todayKey();
    const loggedToday = expenses.some((item) => item.date === today) || noSpendDays.includes(today);
    void cancelNativeDailyReminder(); // تذكير قديم ثابت كان بيزنّ كل يوم
    void scheduleSmartCheckins(
      planCheckins({
        now: new Date(),
        timeHHMM: dailyHabitReminderTime,
        loggedToday,
        dailyTarget: spendingPlanProgress?.dailyTarget ?? 0,
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    loading,
    dailyHabitReminderEnabled,
    dailyHabitReminderTime,
    expenses,
    noSpendDays,
    spendingPlanProgress?.dailyTarget,
    currentTodayKey,
  ]);

  const toggleDailyHabitReminder = async () => {
    if (dailyHabitReminderEnabled) {
      setDailyHabitReminderEnabled(false);
      saveDailyHabitReminderPreference(false);
      setDailyHabitReminderNotice(null);
      void cancelNativeDailyReminder();
      return;
    }
    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        if (Notification.permission === "default") {
          await Notification.requestPermission();
        }
      } catch {
        // Ignore browser notification permission restrictions in iframe
      }
    }
    try {
      const now = new Date();
      const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (dailyHabitReminderTime > nowHHMM) {
        window.localStorage.removeItem(DAILY_HABIT_REMINDER_FIRED_KEY);
      }
    } catch {
      // Ignore storage error
    }
    setDailyHabitReminderEnabled(true);
    saveDailyHabitReminderPreference(true);
  };

  const changeDailyHabitReminderTime = (nextTime: string) => {
    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(nextTime)) return;
    setDailyHabitReminderTime(nextTime);
    saveDailyHabitReminderTime(nextTime);
    try {
      const now = new Date();
      const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (nextTime > nowHHMM) {
        window.localStorage.removeItem(DAILY_HABIT_REMINDER_FIRED_KEY);
      }
    } catch {
      // Ignore storage error
    }
  };

  useEffect(() => {
    if (loading) return;

    if (!dailyHabitReminderEnabled || journeyGuide.next === null) {
      setDailyHabitReminderNotice(null);
      return;
    }

    const triggerDailyHabitIfDue = async () => {
      const now = new Date();
      const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (nowHHMM < dailyHabitReminderTime) return;

      const currentToday = todayKey(now);
      const missionNext = journeyGuide.next;
      if (!missionNext) {
        setDailyHabitReminderNotice(null);
        return;
      }

      try {
        if (window.localStorage.getItem(DAILY_HABIT_REMINDER_FIRED_KEY) === currentToday) return;
        window.localStorage.setItem(DAILY_HABIT_REMINDER_FIRED_KEY, currentToday);
      } catch {
        // Continue showing in-app notice even if storage fails
      }

      const remaining = journeyGuide.mission.filter((item) => !item.done).length;
      setDailyHabitReminderNotice({
        label: missionNext.label,
        why: missionNext.why,
        cta: missionNext.cta,
        action: missionNext.action,
        remaining,
      });

      const reminderText = buildMissionReminder(journeyGuide);
      if (
        reminderText &&
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        const title = reminderText.title;
        const body = reminderText.body;
        const options: NotificationOptions = {
          body,
          icon: "/pwa-192x192.png",
          dir: "rtl",
          lang: "ar",
        };
        try {
          if ("serviceWorker" in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg?.showNotification) {
              await reg.showNotification(title, options);
              return;
            }
          }
          new Notification(title, options);
        } catch {
          // Ignore notification delivery error in restricted browser contexts
        }
      }
    };

    void triggerDailyHabitIfDue();
    const interval = window.setInterval(() => {
      void triggerDailyHabitIfDue();
    }, 30 * 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void triggerDailyHabitIfDue();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [loading, dailyHabitReminderEnabled, dailyHabitReminderTime, journeyGuide]);

  const toggleDailyTipReminder = async () => {
    if (dailyTipReminderEnabled) {
      setDailyTipReminderEnabled(false);
      saveDailyTipReminderPreference(false);
      return;
    }
    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        if (Notification.permission === "default") {
          await Notification.requestPermission();
        }
      } catch {
        // Ignore browser notification permission restrictions in iframe
      }
    }
    setDailyTipReminderEnabled(true);
    saveDailyTipReminderPreference(true);
  };

  useEffect(() => {
    if (loading || !dailyTipReminderEnabled) return;
    const today = todayKey();
    const token = `${today}::${dailyTip.id}`;
    try {
      if (window.localStorage.getItem(DAILY_TIP_FIRED_KEY) === token) return;
      window.localStorage.setItem(DAILY_TIP_FIRED_KEY, token);
    } catch {
      // Continue safely
    }

    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      const title = `مصروفي · نصيحة اليوم: ${dailyTip.title}`;
      const options: NotificationOptions = {
        body: dailyTip.text,
        icon: "/pwa-192x192.png",
        dir: "rtl",
        lang: "ar",
      };
      try {
        if ("serviceWorker" in navigator) {
          void navigator.serviceWorker.getRegistration().then((reg) => {
            if (reg?.showNotification) {
              return reg.showNotification(title, options);
            }
            new Notification(title, options);
          });
        } else {
          new Notification(title, options);
        }
      } catch {
        // Ignore notification errors
      }
    }
  }, [loading, dailyTipReminderEnabled, dailyTip]);

  useEffect(() => {
    if (loading) return;
    const effectiveIncome = (profile?.income ?? 0) + extraIncomeThisCycle;
    if (!profile || effectiveIncome <= 0 || cycleTotal <= effectiveIncome) {
      setOverIncomeNotice(null);
      try {
        window.localStorage.removeItem(OVER_INCOME_ALERT_KEY);
      } catch {
        // Ignore storage error
      }
      return;
    }

    const income = effectiveIncome;
    const excess = roundMoney(cycleTotal - income);
    const alertToken = `${budgetCycle.startKey}::${Math.round(cycleTotal)}::${Math.round(income)}`;

    try {
      if (window.localStorage.getItem(OVER_INCOME_ALERT_KEY) === alertToken) {
        return;
      }
      window.localStorage.setItem(OVER_INCOME_ALERT_KEY, alertToken);
    } catch {
      // Continue showing in-app alert even if storage fails
    }

    setOverIncomeNotice({ monthTotal: cycleTotal, income, excess });

    const notifyOverIncome = async () => {
      if (typeof window === "undefined" || !("Notification" in window) || Notification.permission !== "granted") {
        return;
      }
      const title = "تحذير: مصروفات الشهر تخطت دخلك!";
      const options: NotificationOptions = {
        body: `مصروفاتك الشهر ده وصلت ${formatMoney(cycleTotal)} وتخطت دخلك (${formatMoney(income)}) بزيادة ${formatMoney(excess)}.`,
        icon: "/pwa-192x192.png",
        dir: "rtl",
        lang: "ar",
      };
      try {
        if ("serviceWorker" in navigator) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg?.showNotification) {
            await reg.showNotification(title, options);
            return;
          }
        }
        new Notification(title, options);
      } catch {
        // Ignore notification delivery error in restricted browser contexts
      }
    };

    void notifyOverIncome();
  }, [loading, profile, cycleTotal, extraIncomeThisCycle, budgetCycle.startKey]);

  const resetExpenseForm = () => {
    // بعد تعديل مصروف قديم بنرجع لـ "النهارده"، مش بنكمّل بتاريخه القديم
    setForm((prev) => ({ ...EMPTY_FORM, date: editingId ? "" : prev.date }));
    setEditingId(null);
    setExpenseError("");
  };

  const addCustomCategory = (name: string) => {
    const normalized = name.trim().replace(/\s+/g, " ");
    if (!normalized) return;
    const existingMatch = allCategories.find((cat) => cat === normalized);
    if (!existingMatch) {
      const next = [...customCategories, normalized];
      setCustomCategories(next);
      saveCustomCategories(next);
    }
    setForm((prev) => ({ ...prev, category: existingMatch ?? normalized }));
    setExpenseError("");
  };

  const removeCustomCategory = (name: string) => {
    const next = customCategories.filter((cat) => cat !== name);
    setCustomCategories(next);
    saveCustomCategories(next);
    setForm((prev) => (prev.category === name ? { ...prev, category: "" } : prev));
  };

  const applySuggestedCategory = (suggestion: CategorySuggestion, reorganizePast: boolean) => {
    const catName = suggestion.suggestedCategory.trim();
    if (!catName) return;

    if (!allCategories.includes(catName)) {
      const nextCategories = [...customCategories, catName];
      setCustomCategories(nextCategories);
      saveCustomCategories(nextCategories);
    }

    if (reorganizePast && suggestion.matchedExpenseIds.length > 0) {
      const idSet = new Set(suggestion.matchedExpenseIds);
      const nextExpenses = expenses.map((item) =>
        idSet.has(item.id) ? { ...item, category: catName } : item,
      );
      setExpenses(nextExpenses);
      saveExpenses(nextExpenses);
      setCategoryOrganizedNotice(
        `تمت إضافة تصنيف «${catName}» وتنظيم ${suggestion.matchCount} مصروفات سابقة تحته تلقائيًا.`,
      );
    } else {
      setCategoryOrganizedNotice(`تمت إضافة تصنيف «${catName}» إلى قائمتك بنجاح.`);
    }

    setForm((prev) => (!prev.category ? { ...prev, category: catName } : prev));
    setExpenseError("");
  };

  const dismissCategorySuggestion = (categoryName: string) => {
    setDismissedCategorySuggestions((prev) => {
      if (prev.includes(categoryName)) return prev;
      const next = [...prev, categoryName];
      saveDismissedCategorySuggestions(next);
      return next;
    });
  };

  const updateCategoryBudget = (category: string, amount: number) => {
    const trimmed = category.trim();
    if (!trimmed) return;
    setCategoryBudgets((prev) => {
      const next = { ...prev };
      if (amount > 0 && Number.isFinite(amount)) {
        next[trimmed] = roundMoney(amount);
      } else {
        delete next[trimmed];
      }
      saveCategoryBudgets(next);
      return next;
    });
  };

  useEffect(() => {
    if (loading || categoryBudgetAlerts.length === 0) return;
    const mostCritical = categoryBudgetAlerts[0];
    if (!mostCritical) return;
    const token = `${monthKey()}::${mostCritical.category}::${mostCritical.status}::${Math.round(mostCritical.spent)}`;
    try {
      const lastToken = window.localStorage.getItem(CATEGORY_BUDGET_ALERT_KEY);
      if (lastToken === token) return;
      window.localStorage.setItem(CATEGORY_BUDGET_ALERT_KEY, token);
    } catch {
      // Ignore storage error
    }

    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      const isExceeded = mostCritical.status === "exceeded";
      const title = isExceeded
        ? `تجاوزت ميزانية «${mostCritical.category}»!`
        : `قربت على حد ميزانية «${mostCritical.category}»`;
      const body = isExceeded
        ? `صرفت ${formatMoney(mostCritical.spent)} في «${mostCritical.category}» والحد المحدد ${formatMoney(mostCritical.budget)}.`
        : `صرفت ${formatMoney(mostCritical.spent)} من ${formatMoney(mostCritical.budget)} (${mostCritical.pct}%) في «${mostCritical.category}».`;
      const options: NotificationOptions = {
        body,
        icon: "/pwa-192x192.png",
        dir: "rtl",
        lang: "ar",
      };
      try {
        if ("serviceWorker" in navigator) {
          void navigator.serviceWorker.getRegistration().then((reg) => {
            if (reg?.showNotification) {
              return reg.showNotification(title, options);
            }
            new Notification(title, options);
          });
        } else {
          new Notification(title, options);
        }
      } catch {
        // Ignore notification errors
      }
    }
  }, [loading, categoryBudgetAlerts]);

  // لما الشخص يختار فئة، رسالة "اختار التصنيف" تختفي
  useEffect(() => {
    if (form.category && expenseError.startsWith("اختار التصنيف")) setExpenseError("");
  }, [form.category, expenseError]);

  const markNoSpendToday = () => {
    const today = todayKey();
    if (noSpendDays.includes(today)) return;
    const next = [...noSpendDays, today];
    setNoSpendDays(next);
    saveNoSpendDays(next);
    setExpenseFeedback({
      level: "ok",
      title: "اتسجّل: يوم من غير صرف",
      body: spendingPlanProgress
        ? `وفّرت ${formatMoney(spendingPlanProgress.dailyTarget)} من يومك. كمّل كده.`
        : "كمّل كده. كل يوم زي ده بيقرّبك من أهدافك.",
    });
  };

  const updateIncomeSettings = (next: IncomeSettings) => {
    setIncomeSettings(next);
    saveIncomeSettings(next);
  };

  const addIncomeEntry = (amount: number, note: string) => {
    const entry: IncomeEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: todayKey(),
      amount,
      note,
    };
    const next = [...incomeEntries, entry];
    setIncomeEntries(next);
    saveIncomeEntries(next);
    setExpenseFeedback({
      level: "ok",
      title: "اتسجّل دخلك",
      body: `${formatMoney(amount)} اتضافوا لدخل الدورة الحالية وخطتك اتحدّثت.`,
    });
  };

  const deleteIncomeEntry = (id: string) => {
    const next = incomeEntries.filter((entry) => entry.id !== id);
    setIncomeEntries(next);
    saveIncomeEntries(next);
  };

  const undoNoSpendToday = () => {
    const today = todayKey();
    const next = noSpendDays.filter((day) => day !== today);
    setNoSpendDays(next);
    saveNoSpendDays(next);
  };

  const saveExpense = () => {
    // الفئة مطلوبة بس لو الشخص حاطط ليمت على فئات. غير كده بنسيبها اختيارية عشان التسجيل يفضل أبسط ما يمكن
    const hasCategoryLimits = Object.values(categoryBudgets).some((amount) => Number(amount) > 0);
    const category = form.category.trim() || (hasCategoryLimits ? "" : "أخرى");
    const value = parseAmount(form.amount);
    if (value <= 0) {
      setExpenseError("اكتب مبلغًا أكبر من صفر");
      return;
    }
    if (!category) {
      // من غير فئة مفيش ليمت ولا رقيب يشتغل صح، فمش هنسجّل "أخرى" بصمت
      setExpenseError("اختار التصنيف الأول عشان نحسبه على حدّه");
      return;
    }
    const item: Expense = {
      id: editingId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: form.date || todayKey(),
      category,
      amount: roundMoney(value),
      note: form.note.trim(),
    };
    const next = editingId
      ? expenses.map((old) => (old.id === editingId ? item : old))
      : [item, ...expenses];
    setExpenses(next);
    saveExpenses(next);
    if (noSpendDays.includes(item.date)) {
      const remaining = noSpendDays.filter((day) => day !== item.date);
      setNoSpendDays(remaining);
      saveNoSpendDays(remaining);
    }

    // الرقيب: رد فوري بعد كل تسجيل جديد
    let watchdogFeedback: ExpenseFeedback | null = null;
    if (!editingId) {
      const nowDate = new Date();
      const weekly = evaluateWeeklySpendingLimit({
        expenses: next,
        profile: planProfile,
        plan,
        fixedRentTotal: runRateInfo.fixedRentTotal,
        now: nowDate,
      });
      const feedback = buildExpenseFeedback({
        expense: item,
        limits: evaluateDailyCategoryLimits(next, categoryBudgets, nowDate, budgetCycle),
        plan: buildSpendingPlanProgress({
          expenses: next,
          weeklyTarget: capWeeklyTargetByGoal(weekly.weeklyTarget, goalReality, runRateInfo.fixedRentTotal),
          weeklySpend: weekly.weeklySpend,
          date: nowDate,
        }),
        now: nowDate,
      });
      watchdogFeedback = feedback;
      setExpenseFeedback(feedback);
    }

    // إشعار ميزانية الشهر القديم: بنعرضه بس لو الرقيب ما نبّهش بحاجة أخطر (عشان ما نكرّرش نفس الرسالة)
    if (
      isDateInCycle(item.date, budgetCycle) &&
      categoryBudgets[category] > 0 &&
      (!watchdogFeedback || watchdogFeedback.level === "ok")
    ) {
      const updatedStatuses = evaluateCategoryBudgets(next, categoryBudgets, new Date(), budgetCycle);
      const matched = updatedStatuses.find((s) => s.category === category);
      if (matched && matched.status !== "ok") {
        setCategoryBudgetNotice(matched);
      }
    }

    if (!analyzeLoggingInactivity(next).isInactive) {
      setSmartReminderNotice(null);
      try {
        window.localStorage.removeItem(SMART_REMINDER_FIRED_KEY);
      } catch {
        // Ignore storage error
      }
    }
    const updatedTodayCount = next.filter((e) => e.date === todayKey()).length;
    if (updatedTodayCount >= 3) {
      setDailyHabitReminderNotice(null);
    }
    resetExpenseForm();
  };

  const deleteExpense = () => {
    if (!pendingDelete) return;
    const deletedId = pendingDelete.id;
    const next = expenses.filter((item) => item.id !== deletedId);
    setExpenses(next);
    saveExpenses(next);
    if (editingId === deletedId) resetExpenseForm();
    setPendingDelete(null);
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6"
        style={{ backgroundColor: C.background }}
      >
        <Loader2 className="w-9 h-9 animate-spin" style={{ color: C.purple }} />
        <p className="mt-3 text-sm font-bold" style={{ color: C.muted }}>
          بنجهز رحلتك المالية...
        </p>
      </div>
    );
  }

  const isReadingLesson = readingMode && journey === "learn";
  const goalsAlertActive =
    monthlyUpdateDue || categoryBudgetAlerts.length > 0 || (Boolean(profile) && monthTotal > (profile?.income ?? 0));

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full"
      style={{ backgroundColor: isReadingLesson ? C.readerBg : C.background, color: C.text }}
    >
      <ExtraIncomeContext.Provider value={extraIncomeThisCycle}>
<main
        className={`mx-auto flex flex-col gap-4 ${
          isReadingLesson
            ? "max-w-[580px] px-5 pt-4 pb-12"
            : "max-w-[480px] px-[18px] pt-3 pb-24"
        }`}
      >
        {!isReadingLesson ? (
          <AppHeader
            journey={journey}
            goalsAlertActive={goalsAlertActive}
            onSelect={(next) => {
              if (next === "goals") {
                openGoalsTab("plan");
              } else {
                moveTo(next);
              }
            }}
            onGoHome={() => moveTo("home")}
          />
        ) : null}

        {!isReadingLesson ? (
          <WatchdogStrip
            status={watchdogStatus}
            onOpen={() => {
              if (watchdogStatus.action === "plan") {
                setQuickFormFromAbout(true);
                setQuickFormOpen(true);
              } else {
                moveTo("tracker");
              }
            }}
          />
        ) : null}

        {journey === "home" ? (
          <HomeLanding
            onStartPlan={() => {
              setQuickFormFromAbout(true);
              setQuickFormOpen(true);
            }}
            hasProfile={Boolean(profile)}
          />
        ) : null}

        {journey === "about" ? (
          <AboutView
            onGoLearn={() => moveTo("learn")}
            onGoTracker={() => moveTo("tracker")}
            onOpenGoals={() => openGoalsTab("plan")}
            onBackHome={() => moveTo("home")}
          />
        ) : null}

        {journey === "learn" ? (
          readingMode ? (
            <LessonReaderView
              lesson={lesson}
              dailySchedule={dailySchedule}
              growUnlocked={growTrackStatus.unlocked}
              fontScale={readerFontScale}
              onChangeFontScale={setReaderFontScale}
              isDone={completed.includes(lesson.id)}
              onMarkCompleted={markLessonCompleted}
              onGoNextLesson={goToNextLessonInCurriculum}
              onGoTracker={() => {
                setReadingMode(false);
                moveTo("tracker");
              }}
              onExit={() => setReadingMode(false)}
            />
          ) : (
            <LearnHubView
              completed={completed}
              dailySchedule={dailySchedule}
              growStatus={growTrackStatus}
              onStartLesson={(id) => openLessonReader(id)}
              onGoTracker={() => moveTo("tracker")}
              onOpenPlan={openPlanTab}
            />
          )
        ) : null}

        {journey === "tracker" ? (
          <TrackerStep
            hasProfile={Boolean(profile)}
            todayTotal={todayTotal}
            categories={allCategories}
            customCategories={customCategories}
            onAddCategory={addCustomCategory}
            onRemoveCategory={removeCustomCategory}
            categoryOrganizedNotice={categoryOrganizedNotice}
            onDismissOrganizedNotice={() => setCategoryOrganizedNotice(null)}
            categoryBudgets={categoryBudgets}
            categoryBudgetStatuses={categoryBudgetStatuses}
            monthlySpentByCategory={monthlySpentByCategory}
            dailyCategoryLimits={dailyCategoryLimits}
            spendingPlanProgress={spendingPlanProgress}
            onStartPlan={() => setQuickFormOpen(true)}
            isNoSpendToday={noSpendDays.includes(currentTodayKey)}
            onMarkNoSpend={markNoSpendToday}
            onUndoNoSpend={undoNoSpendToday}
            cycleLabel={incomeSettings.payday === 1 ? "صرفت الشهر ده" : "صرفت من يوم القبض"}
            incomeType={incomeSettings.incomeType}
            baseIncome={profile?.income ?? 0}
            extraIncome={extraIncomeThisCycle}
            onOpenIncomeEntry={() => setIncomeModalOpen(true)}
            adherence={adherence}
            simpleMode={observing || !profile}
            quickCategories={quickCategories}
            observationProgress={observing ? { daysDone: observation.daysDone, daysNeeded: observation.daysNeeded } : null}
            onUpdateCategoryBudget={updateCategoryBudget}
            selectedDate={selectedDate}
            isSelectedToday={selectedDate === currentTodayKey}
            selectedDayCount={selectedDayExpenses.length}
            dayTotal={selectedDayTotal}
            monthTotal={selectedMonthTotal}
            form={form}
            setForm={setForm}
            editingId={editingId}
            editingExpense={editingId ? expenses.find((e) => e.id === editingId) ?? null : null}
            setEditingId={setEditingId}
            error={expenseError}
            onSave={saveExpense}
            onReset={resetExpenseForm}
            onDelete={setPendingDelete}
            historyMode={historyMode}
            setHistoryMode={setHistoryMode}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            advancedFilter={advancedFilter}
            setAdvancedFilter={setAdvancedFilter}
            visibleExpenses={visibleExpenses}
            visibleTotal={visibleTotal}
          />
        ) : null}

        {journey === "goals" && !observing ? (
          <JourneyNextBar guide={journeyGuide} onRun={runJourneyAction} />
        ) : null}

        {journey === "goals" ? (
          <GoalsHubView
            activeTab={goalsTab}
            onSelectTab={setGoalsTab}
            profile={profile}
            plan={plan}
            stage={stage}
            monthTotal={monthTotal}
            effectiveMonthlySpend={effectiveMonthlySpend}
            runRateInfo={runRateInfo}
            yearTotal={yearTotal}
            todayTotal={todayTotal}
            weeklySpendingInfo={weeklySpendingInfo}
            expenses={expenses}
            categoryBudgets={categoryBudgets}
            categoryBudgetStatuses={categoryBudgetStatuses}
            weeklyPlan={weeklyPlan}
            verifiedIds={verifiedWeeklyIds}
            progressLedger={progressLedger}
            monthlyUpdateDue={monthlyUpdateDue}
            onAddLedgerEntry={handleAddLedgerEntry}
            onConfirmMonthlyCheckIn={handleConfirmMonthlyCheckIn}
            observation={usesObservedSpend ? recentSpend : observation}
            observing={observing}
            usesObservedSpend={usesObservedSpend}
            goalReality={goalReality}
            onQuickForm={() => setQuickFormOpen(true)}
            growUnlocked={growTrackStatus.unlocked}
            onOpenGrow={() => {
              const target = GROW_MONEY_LESSONS.find((item) => !completed.includes(item.id)) ?? GROW_MONEY_LESSONS[0];
              openLessonReader(target.id);
            }}
            onOpenNextLesson={() => openLessonReader()}
            onGoTracker={() => moveTo("tracker")}
            onOpenReminders={() => setRemindersModalOpen(true)}
            activeRemindersCount={
              Number(reminderEnabled) +
              Number(smartReminderEnabled) +
              Number(dailyHabitReminderEnabled) +
              Number(dailyTipReminderEnabled)
            }
            onOpenReport={() => setShowReport(true)}
          />
        ) : null}

        {journey === "settings" ? (
          <SettingsView
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
            activeRemindersCount={
              Number(reminderEnabled) +
              Number(smartReminderEnabled) +
              Number(dailyHabitReminderEnabled) +
              Number(dailyTipReminderEnabled)
            }
            onOpenReminders={() => setRemindersModalOpen(true)}
            quickAddAvailable={quickAddAvailable()}
            quickAddEnabled={quickAddEnabled}
            onToggleQuickAdd={() => void toggleQuickAdd()}
            incomeSettings={incomeSettings}
            onChangeIncomeSettings={updateIncomeSettings}
            onOpenIncomeEntry={() => setIncomeModalOpen(true)}
            expenseCount={expenses.length}
            onExportCsv={() => downloadExpensesCsv(expenses)}
            canReset={Boolean(profile || expenses.length > 0 || completed.length > 0)}
            onResetRequest={() => setConfirmReset(true)}
          />
        ) : null}

      </main>
</ExtraIncomeContext.Provider>

      {!isReadingLesson ? (
        <BottomTabBar
          active={journey}
          onSelect={(next) => moveTo(next)}
        />
      ) : null}

      <ReportModal
        visible={showReport}
        profile={profile}
        plan={plan}
        stage={stage}
        monthTotal={monthTotal}
        effectiveMonthlySpend={effectiveMonthlySpend}
        runRateInfo={runRateInfo}
        yearTotal={yearTotal}
        todayTotal={todayTotal}
        checked={verifiedWeeklyIds}
        totalActions={weeklyPlan.length}
        onClose={() => setShowReport(false)}
      />

      {welcomeOpen ? (
        <WelcomeModal
          onStart={() => {
            try {
              window.localStorage.setItem(WELCOME_SEEN_KEY, "1");
            } catch {
              // ignore
            }
            setWelcomeOpen(false);
          }}
        />
      ) : null}

      {progressNotice ? (
        <div
          className="fixed left-0 right-0 bottom-24 z-50 flex justify-center px-4"
          onClick={() => setProgressNotice(null)}
        >
          <div
            className="max-w-[420px] w-full rounded-[18px] px-4 py-3 text-sm font-black leading-[22px] shadow-xl text-white text-center cursor-pointer"
            style={{ backgroundColor: C.aquaBtn }}
          >
            {progressNotice}
          </div>
        </div>
      ) : null}

      {quickFormOpen ? (
        <QuickProfileModal
          initial={profile}
          initialSettings={incomeSettings}
          onClose={() => {
            setQuickFormOpen(false);
            setQuickFormFromAbout(false);
          }}
          onSubmit={(next, settings) => {
            setIncomeSettings(settings);
            saveIncomeSettings(settings);
            submitQuickProfile(next);
            if (quickFormFromAbout && !(next.goalAmount && next.goalMonths)) {
              // من غير هدف مكتوب: نبدأ بالتسجيل على طول. ولو فيه هدف نفضل في شاشة الخطة عشان يشوف حسبته فورًا
              moveTo("tracker");
            }
            setQuickFormFromAbout(false);
          }}
        />
      ) : null}

      <RemindersModal
        visible={remindersModalOpen}
        onClose={() => setRemindersModalOpen(false)}
        reminderEnabled={reminderEnabled}
        reminderTime={reminderTime}
        onToggleReminder={() => void toggleReminder()}
        onChangeReminderTime={changeReminderTime}
        smartReminderEnabled={smartReminderEnabled}
        onToggleSmartReminder={() => void toggleSmartReminder()}
        inactivityInsight={inactivityInsight}
        dailyHabitReminderEnabled={dailyHabitReminderEnabled}
        dailyHabitReminderTime={dailyHabitReminderTime}
        onToggleDailyHabitReminder={() => void toggleDailyHabitReminder()}
        onChangeDailyHabitReminderTime={changeDailyHabitReminderTime}
        todayLoggedCount={todayExpenses.length}
        dailyTipReminderEnabled={dailyTipReminderEnabled}
        onToggleDailyTipReminder={() => void toggleDailyTipReminder()}
      />

      {pendingDelete ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ backgroundColor: "rgba(23,33,61,0.42)" }}
          onClick={() => setPendingDelete(null)}
        >
          <div
            className="w-full max-w-[380px] rounded-[24px] p-[22px] flex flex-col items-center text-center shadow-xl"
            style={{ backgroundColor: C.surface }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="w-[52px] h-[52px] rounded-[18px] flex items-center justify-center mb-3"
              style={{ backgroundColor: C.coralSoft }}
            >
              <Trash2 className="w-[26px] h-[26px]" style={{ color: C.red }} />
            </div>
            <h3 className="text-[19px] font-black" style={{ color: C.text }}>
              نحذف المصروف؟
            </h3>
            <p className="text-sm leading-[22px] mt-2" style={{ color: C.muted }}>
              هنحذف «{pendingDelete.category}» بقيمة {formatMoney(pendingDelete.amount)}.
            </p>
            <div className="w-full flex gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="flex-1 min-h-[47px] rounded-[13px] text-sm font-extrabold cursor-pointer transition-opacity hover:opacity-90"
                style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
              >
                رجوع
              </button>
              <button
                type="button"
                onClick={deleteExpense}
                className="flex-1 min-h-[47px] rounded-[13px] text-sm font-extrabold text-white cursor-pointer transition-opacity hover:opacity-90"
                style={{ backgroundColor: C.redBtn }}
              >
                حذف
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {incomeModalOpen ? (
        <IncomeEntryModal
          entries={incomeEntries.filter((entry) => isDateInCycle(entry.date, budgetCycle))}
          baseIncome={profile?.income ?? 0}
          cycleRange={`${budgetCycle.startKey} ← ${budgetCycle.endKey}`}
          onAdd={addIncomeEntry}
          onDelete={deleteIncomeEntry}
          onClose={() => setIncomeModalOpen(false)}
        />
      ) : null}

      {confirmReset ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ backgroundColor: "rgba(23,33,61,0.45)" }}
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[24px] p-[22px] flex flex-col items-center text-center shadow-xl"
            style={{ backgroundColor: C.surface }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="w-[52px] h-[52px] rounded-[18px] flex items-center justify-center mb-3"
              style={{ backgroundColor: C.purpleSoft }}
            >
              <RotateCcw className="w-[24px] h-[24px]" style={{ color: C.purple }} />
            </div>
            <h3 className="text-[19px] font-black" style={{ color: C.text }}>
              نبدأ من الأول كأول مستخدم؟
            </h3>
            <p className="text-sm leading-[22px] mt-2" style={{ color: C.muted }}>
              هيتم مسح المحادثة والخطة والمصروفات المحفوظة عشان تجرب التطبيق من البداية خالص.
            </p>
            <div className="w-full flex gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 min-h-[47px] rounded-[13px] text-sm font-extrabold cursor-pointer transition-opacity hover:opacity-90"
                style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={resetToNewUser}
                className="flex-1 min-h-[47px] rounded-[13px] text-sm font-extrabold text-white cursor-pointer transition-opacity hover:opacity-90"
                style={{ backgroundColor: C.coral }}
              >
                نعم، ابدأ من جديد
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {overIncomeNotice ||
      expenseFeedback ||
      categoryBudgetNotice ||
      smartReminderNotice ||
      dailyHabitReminderNotice ||
      reminderNoticeVisible ? (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-[448px] flex flex-col gap-2">
          {overIncomeNotice ? (
            <div
              role="alert"
              className="rounded-[18px] p-3.5 flex items-start justify-between gap-2.5 shadow-xl"
              style={{ backgroundColor: C.redBtn, color: "#FFFFFF" }}
            >
              <button
                type="button"
                onClick={() => {
                  setOverIncomeNotice(null);
                  openGoalsTab("summary");
                }}
                className="flex-1 flex items-start gap-2.5 text-right cursor-pointer"
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: C.yellow }} />
                <div>
                  <div className="text-xs font-black">تحذير: مصروفات الشهر تخطت دخلك!</div>
                  <div className="text-[11px] leading-[17px] opacity-95 mt-0.5">
                    إجمالي مصروفات الشهر ({formatMoney(overIncomeNotice.monthTotal)}) عدّى دخلك الشهري (
                    {formatMoney(overIncomeNotice.income)}) بزيادة {formatMoney(overIncomeNotice.excess)}.
                  </div>
                  <div className="text-[11px] font-black mt-1.5 underline underline-offset-2" style={{ color: C.yellow }}>
                    راجع مصروفاتك دلوقتي
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setOverIncomeNotice(null)}
                aria-label="إغلاق تحذير تجاوز الدخل"
                className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 cursor-pointer"
                style={{ backgroundColor: "rgba(255,255,255,0.18)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          {expenseFeedback ? (
            <div
              role="status"
              className="rounded-[18px] p-3.5 flex items-start justify-between gap-2.5 shadow-xl"
              style={{
                backgroundColor:
                  expenseFeedback.level === "alert"
                    ? C.redBtn
                    : expenseFeedback.level === "watch"
                      ? C.amberBtn
                      : C.aquaBtn,
                color: "#FFFFFF",
              }}
            >
              <div className="flex items-start gap-2.5 text-right">
                <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-black">{expenseFeedback.title}</div>
                  <div className="text-[11px] leading-[17px] opacity-95 mt-0.5">{expenseFeedback.body}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExpenseFeedback(null)}
                aria-label="إغلاق"
                className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 cursor-pointer"
                style={{ backgroundColor: "rgba(255,255,255,0.18)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          {categoryBudgetNotice ? (
            <div
              role="alert"
              className="rounded-[18px] p-3.5 flex items-start justify-between gap-2.5 shadow-xl"
              style={{
                backgroundColor: categoryBudgetNotice.status === "exceeded" ? C.redBtn : C.amberBtn,
                color: "#FFFFFF",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setCategoryBudgetNotice(null);
                  moveTo("tracker");
                }}
                className="flex-1 flex items-start gap-2.5 text-right cursor-pointer"
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: C.yellow }} />
                <div>
                  <div className="text-xs font-black">
                    {categoryBudgetNotice.status === "exceeded"
                      ? `تجاوزت ميزانية «${categoryBudgetNotice.category}»!`
                      : `تنبيه: قربت على حد ميزانية «${categoryBudgetNotice.category}»`}
                  </div>
                  <div className="text-[11px] leading-[17px] opacity-95 mt-0.5">
                    صرفت {formatMoney(categoryBudgetNotice.spent)} من أصل {formatMoney(categoryBudgetNotice.budget)} ({categoryBudgetNotice.pct}%).
                    {categoryBudgetNotice.remaining > 0
                      ? ` باقي لك ${formatMoney(categoryBudgetNotice.remaining)}.`
                      : categoryBudgetNotice.remaining < 0
                        ? ` زيادة ${formatMoney(Math.abs(categoryBudgetNotice.remaining))}.`
                        : ""}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setCategoryBudgetNotice(null)}
                aria-label="إغلاق تنبيه ميزانية التصنيف"
                className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 cursor-pointer"
                style={{ backgroundColor: "rgba(255,255,255,0.18)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          {smartReminderNotice ? (
            <div
              className="rounded-[18px] p-3.5 flex items-start justify-between gap-2.5 shadow-xl"
              style={{
                background: "linear-gradient(135deg, #6747F5 0%, #4A2ED1 100%)",
                color: "#FFFFFF",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setSmartReminderNotice(null);
                  moveTo("tracker");
                }}
                className="flex-1 flex items-start gap-2.5 text-right cursor-pointer"
              >
                <Sparkles className="w-5 h-5 shrink-0 mt-0.5" style={{ color: C.yellow }} />
                <div>
                  <div className="text-xs font-black">{smartReminderNotice.title}</div>
                  <div className="text-[11px] leading-[17px] opacity-95 mt-0.5">
                    {smartReminderNotice.message}
                  </div>
                  <div className="text-[11px] font-black mt-1.5 underline underline-offset-2" style={{ color: C.yellow }}>
                    سجّل مصروف دلوقتي
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setSmartReminderNotice(null)}
                aria-label="إغلاق التذكير الذكي"
                className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 cursor-pointer"
                style={{ backgroundColor: "rgba(255,255,255,0.16)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          {dailyHabitReminderNotice ? (
            <div
              className="rounded-[18px] p-3.5 flex items-start justify-between gap-2.5 shadow-xl"
              style={{
                background: "linear-gradient(135deg, #147F75 0%, #27C3B1 100%)",
                color: "#FFFFFF",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  const action = dailyHabitReminderNotice.action;
                  setDailyHabitReminderNotice(null);
                  runJourneyAction(action);
                }}
                className="flex-1 flex items-start gap-2.5 text-right cursor-pointer"
              >
                <Sparkles className="w-5 h-5 shrink-0 mt-0.5" style={{ color: C.yellow }} />
                <div>
                  <div className="text-xs font-black">
                    مهمتك النهارده: {dailyHabitReminderNotice.remaining === 1 ? "فاضل خطوة واحدة" : `فاضل ${dailyHabitReminderNotice.remaining} خطوات صغيرة`}
                  </div>
                  <div className="text-[11px] leading-[17px] opacity-95 mt-0.5">
                    {dailyHabitReminderNotice.label}. {dailyHabitReminderNotice.why}
                  </div>
                  <div className="text-[11px] font-black mt-1.5 underline underline-offset-2" style={{ color: C.yellow }}>
                    {dailyHabitReminderNotice.cta}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setDailyHabitReminderNotice(null)}
                aria-label="إغلاق تذكير العادة اليومية"
                className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 cursor-pointer"
                style={{ backgroundColor: "rgba(255,255,255,0.16)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          {reminderNoticeVisible ? (
            <div
              className="rounded-[18px] p-3.5 flex items-center justify-between gap-2.5 shadow-xl"
              style={{ backgroundColor: C.aquaBtn, color: "#FFFFFF" }}
            >
              <button
                type="button"
                onClick={() => {
                  setReminderNoticeVisible(false);
                  moveTo("tracker");
                }}
                className="flex-1 flex items-center gap-2.5 text-right cursor-pointer"
              >
                <BellRing className="w-5 h-5 shrink-0" />
                <div>
                  <div className="text-xs font-black">وقت تسجيل مصروفات النهارده</div>
                  <div className="text-[11px] opacity-90">اضغط هنا عشان تسجل مصروفك في ثواني</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setReminderNoticeVisible(false)}
                aria-label="إغلاق التذكير"
                className="w-8 h-8 rounded-[10px] flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: "rgba(255,255,255,0.16)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <OfflineIndicator />
    </div>
  );
}

function AppHeader({
  journey,
  goalsAlertActive,
  onSelect,
  onGoHome,
}: {
  journey: Journey;
  goalsAlertActive: boolean;
  onSelect: (tab: Journey) => void;
  onGoHome: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const menuItems: {
    id: Extract<Journey, "about" | "learn" | "goals" | "settings">;
    label: string;
    icon: typeof Sparkles;
    hasAlert?: boolean;
  }[] = [
    { id: "about", label: "من نحن", icon: Sparkles },
    { id: "learn", label: "اتعلّم", icon: GraduationCap },
    { id: "goals", label: "تابع أهدافك وملخصك", icon: Flag, hasAlert: goalsAlertActive },
    { id: "settings", label: "الإعدادات", icon: Settings },
  ];

  return (
    <header className="relative min-h-[52px] flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={() => {
          setMenuOpen(false);
          onGoHome();
        }}
        className="flex items-center gap-2 shrink-0 cursor-pointer hover:opacity-90"
      >
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm shrink-0"
          style={{ backgroundColor: C.purple }}
        >
          <Sparkles className="w-[18px] h-[18px] text-white" />
        </div>
        <span className="text-[17px] font-black leading-tight whitespace-nowrap" style={{ color: C.text }}>
          مصروفي
        </span>
      </button>

      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="القائمة"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          className="relative min-w-[44px] min-h-[44px] rounded-[13px] flex items-center justify-center cursor-pointer transition-colors hover:opacity-90"
          style={{
            backgroundColor: menuOpen ? C.purpleSoft : C.surface,
            border: `1px solid ${menuOpen ? C.purpleBorder : C.line}`,
            color: menuOpen ? C.purpleDark : C.text,
          }}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          {goalsAlertActive && !menuOpen ? (
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full absolute top-1.5 right-1.5"
              style={{ backgroundColor: C.coral }}
            />
          ) : null}
        </button>

        {menuOpen ? (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <div
              role="menu"
              aria-label="خيارات القائمة"
              className="absolute left-0 top-[52px] z-50 w-56 rounded-[18px] p-1.5 flex flex-col gap-1 shadow-xl text-right"
              style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
            >
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = journey === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelect(item.id);
                    }}
                    className="w-full min-h-[44px] px-3 rounded-[12px] flex items-center gap-2.5 text-sm font-black cursor-pointer transition-colors hover:opacity-90"
                    style={{
                      backgroundColor: isActive ? C.purpleSoft : "transparent",
                      color: isActive ? C.purpleDark : C.text,
                    }}
                  >
                    <Icon
                      className="w-4 h-4 shrink-0"
                      style={{ color: isActive ? C.purpleDark : C.purple }}
                    />
                    <span className="flex-1 text-right whitespace-nowrap">{item.label}</span>
                    {item.hasAlert ? (
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: C.coral }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </>
        ) : null}
      </div>
    </header>
  );
}

function BottomTabBar({
  active,
  onSelect,
}: {
  active: Journey;
  onSelect: (tab: Journey) => void;
}) {
  const tabs: {
    id: Extract<Journey, "home" | "tracker">;
    label: string;
    icon: typeof Receipt;
  }[] = [
    { id: "home", label: "إيه هو مصروفي", icon: Sparkles },
    { id: "tracker", label: "التسجيل", icon: Receipt },
  ];

  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md"
      style={{
        backgroundColor: C.navBg,
        borderColor: C.line,
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div className="max-w-[480px] mx-auto grid grid-cols-2 h-16 px-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className="min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors relative"
              style={{ color: isActive ? C.purpleDark : C.muted }}
            >
              <span
                className="relative w-12 h-7 rounded-full flex items-center justify-center transition-colors"
                style={{ backgroundColor: isActive ? C.purpleSoft : "transparent" }}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
              </span>
              <span
                className="text-[11px] leading-none whitespace-nowrap"
                style={{ fontWeight: isActive ? 900 : 700 }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function DailyTipCard({
  tip,
  onOpenLesson,
}: {
  tip: ContextualDailyTip;
  onOpenLesson: () => void;
}) {
  return (
    <div
      className="rounded-[20px] p-4 flex flex-col gap-2 text-right"
      style={{ backgroundColor: C.yellowSoft, border: `1px solid ${C.amberBorder}` }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: C.surface }}
          >
            <Lightbulb className="w-4 h-4" style={{ color: C.amberText }} />
          </div>
          <span className="text-[11px] font-black" style={{ color: C.amberText }}>
            {tip.badge}
          </span>
        </div>

        {tip.source === "lesson" ? (
          <button
            type="button"
            onClick={onOpenLesson}
            className="h-7 px-2.5 rounded-[9px] text-[11px] font-black cursor-pointer hover:opacity-90 shrink-0"
            style={{ backgroundColor: C.surface, color: C.purpleDark }}
          >
            اقرأ الدرس
          </button>
        ) : null}
      </div>

      <div className="text-sm font-black leading-snug" style={{ color: C.text }}>
        {tip.title}
      </div>
      <p className="text-xs leading-[20px]" style={{ color: C.text }}>
        {tip.text}
      </p>
      <div className="text-[10px] font-bold" style={{ color: C.amberText }}>
        {tip.dayLabel}
      </div>
    </div>
  );
}


function JourneyNextBar({
  guide,
  onRun,
}: {
  guide: JourneyGuide;
  onRun: (action: JourneyAction) => void;
}) {
  const next = guide.next;
  return (
    <div
      className="rounded-[16px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-right"
      style={{ backgroundColor: C.purpleSoft, border: `1px solid ${C.purpleBorder}` }}
    >
      <div className="min-w-0">
        <div className="text-[10px] font-black" style={{ color: C.purpleDark }}>
          الخطوة الجاية في رحلتك
        </div>
        <div className="text-[13px] font-black truncate" style={{ color: C.text }}>
          {next ? next.label : "خلصت مهمة النهارده 👏"}
        </div>
      </div>
      {next ? (
        <button
          type="button"
          onClick={() => onRun(next.action)}
          className="min-h-[38px] px-3.5 rounded-[11px] text-xs font-black text-white shrink-0 cursor-pointer hover:opacity-90"
          style={{ backgroundColor: C.purple }}
        >
          {next.cta}
        </button>
      ) : null}
    </div>
  );
}

function InvestmentReadinessCard({
  profile,
  monthlySpend,
  growUnlocked,
  onOpenGrow,
}: {
  profile: FinancialProfile;
  monthlySpend: number;
  growUnlocked: boolean;
  onOpenGrow: () => void;
}) {
  const readiness = investmentReadiness(profile, monthlySpend);
  return (
    <div
      className="rounded-[20px] p-4 flex flex-col gap-2.5 text-right"
      style={{
        backgroundColor: readiness.ready ? C.aquaSoft : C.surface,
        border: `1px solid ${readiness.ready ? C.aquaBorder : C.line}`,
      }}
    >
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5" style={{ color: readiness.ready ? C.aquaDark : C.purple }} />
        <h3 className="text-[15px] font-black" style={{ color: C.text }}>
          {readiness.ready ? "جاهز تبدأ تتعلم الاستثمار" : "الطريق للاستثمار"}
        </h3>
      </div>
      <ul className="flex flex-col gap-1.5">
        {readiness.items.map((item) => (
          <li key={item.id} className="flex items-center gap-2 text-xs font-bold" style={{ color: C.text }}>
            <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: item.ok ? C.aquaDark : C.muted }} />
            <span>
              {item.label}: <span style={{ color: C.muted }}>{item.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      {readiness.ready && growUnlocked ? (
        <>
          <p className="text-xs leading-[20px]" style={{ color: C.text }}>
            الاستثمار فيه مخاطرة ومفيش عائد مضمون. ابدأ بالتعلم، وبعدها بجزء صغير من فائضك.
          </p>
          <button
            type="button"
            onClick={onOpenGrow}
            className="min-h-[42px] rounded-[12px] text-xs font-black text-white cursor-pointer hover:opacity-90"
            style={{ backgroundColor: C.aquaBtn }}
          >
            افتح دروس تنمية الأموال
          </button>
        </>
      ) : (
        <p className="text-[11px] leading-[18px]" style={{ color: C.muted }}>
          الأولوية دلوقتي للأمان. لما النقط دي تكتمل بنفتحلك دروس الاستثمار.
        </p>
      )}
    </div>
  );
}

function IncomeSettingsFields({
  value,
  onChange,
}: {
  value: IncomeSettings;
  onChange: (next: IncomeSettings) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5 text-right">
      <label className="flex flex-col gap-1">
        <span className="text-xs font-black" style={{ color: C.text }}>
          بتقبض يوم كام في الشهر؟
        </span>
        <select
          value={value.payday}
          onChange={(e) => onChange({ ...value, payday: Number(e.target.value) })}
          className="w-full min-h-[44px] rounded-[12px] px-3.5 text-sm font-bold outline-none cursor-pointer"
          style={{ backgroundColor: C.inputBg, border: `1px solid ${C.line}`, color: C.text }}
        >
          {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
            <option key={day} value={day}>
              {day === 1 ? "أول الشهر (1)" : `يوم ${day}`}
            </option>
          ))}
        </select>
        <span className="text-[11px] leading-[17px]" style={{ color: C.muted }}>
          الميزانية والليمتات بتتحسب من يوم القبض لحد اليوم اللي قبل القبض الجاي.
        </span>
      </label>
      <label className="flex items-start gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={value.incomeType === "irregular"}
          onChange={(e) => onChange({ ...value, incomeType: e.target.checked ? "irregular" : "fixed" })}
          className="mt-1 w-4 h-4 shrink-0"
        />
        <span>
          <span className="block text-xs font-black" style={{ color: C.text }}>
            دخلي مش ثابت (يومية أو شغل حر)
          </span>
          <span className="block text-[11px] leading-[17px]" style={{ color: C.muted }}>
            اكتب أقل دخل بيجيلك في الشهر، وسجّل أي دخل زيادة أول ما ييجي والخطة هتتحدّث.
          </span>
        </span>
      </label>
    </div>
  );
}

function IrregularIncomeBar({
  baseIncome,
  extraIncome,
  onOpen,
}: {
  baseIncome: number;
  extraIncome: number;
  onOpen: () => void;
}) {
  return (
    <div
      className="rounded-[18px] px-3.5 py-3 flex items-center justify-between gap-3 text-right"
      style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
    >
      <div className="min-w-0">
        <div className="text-[11px] font-black" style={{ color: C.text }}>
          دخل الدورة دي: {formatMoney(baseIncome + extraIncome)}
        </div>
        <div className="text-[10px] leading-[16px] mt-0.5" style={{ color: C.muted }}>
          {extraIncome > 0
            ? `${formatMoney(baseIncome)} أساسي + ${formatMoney(extraIncome)} زيادة`
            : "دخلك مش ثابت؟ سجّل أي دخل جديد أول ما ييجي."}
        </div>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="min-h-[38px] px-3 rounded-[11px] text-[11px] font-black text-white shrink-0 cursor-pointer hover:opacity-90"
        style={{ backgroundColor: C.purple }}
      >
        + دخل جديد
      </button>
    </div>
  );
}

function IncomeEntryModal({
  entries,
  baseIncome,
  cycleRange,
  onAdd,
  onDelete,
  onClose,
}: {
  entries: IncomeEntry[];
  baseIncome: number;
  cycleRange: string;
  onAdd: (amount: number, note: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const submit = () => {
    const value = parseAmount(amount);
    if (!(value > 0)) {
      setError("اكتب مبلغًا أكبر من صفر");
      return;
    }
    onAdd(value, note.trim());
    setAmount("");
    setNote("");
    setError("");
  };
  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="income-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      style={{ backgroundColor: "rgba(23,33,61,0.45)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] max-h-[92vh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] p-[22px] flex flex-col gap-3 shadow-xl text-right"
        style={{ backgroundColor: C.surface }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="income-modal-title" className="text-[18px] font-black text-center" style={{ color: C.text }}>
          سجّل دخل جديد
        </h3>
        <p className="text-xs leading-[19px] text-center" style={{ color: C.muted }}>
          الدورة الحالية: {cycleRange}. الدخل الأساسي {formatMoney(baseIncome)}، وأي دخل بتسجّله هنا بيتضاف وخطتك بتتحدّث.
        </p>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-black" style={{ color: C.text }}>
            المبلغ (جنيه)
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError("");
            }}
            aria-label="مبلغ الدخل"
            className="w-full min-h-[44px] rounded-[12px] px-3.5 text-sm font-bold outline-none"
            style={{ backgroundColor: C.inputBg, border: `1px solid ${C.line}`, color: C.text }}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-black" style={{ color: C.text }}>
            ملاحظة (اختياري)
          </span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="مثال: شغلانة جانبية"
            className="w-full min-h-[44px] rounded-[12px] px-3.5 text-sm font-bold outline-none"
            style={{ backgroundColor: C.inputBg, border: `1px solid ${C.line}`, color: C.text }}
          />
        </label>
        {error ? (
          <p role="alert" className="text-xs font-bold" style={{ color: C.red }}>
            {error}
          </p>
        ) : null}
        <button
          type="button"
          onClick={submit}
          className="w-full min-h-[48px] rounded-[13px] text-sm font-extrabold text-white cursor-pointer hover:opacity-90"
          style={{ backgroundColor: C.purple }}
        >
          إضافة الدخل
        </button>
        {entries.length > 0 ? (
          <div className="flex flex-col gap-1.5 pt-2" style={{ borderTop: `1px solid ${C.divider}` }}>
            <div className="text-xs font-black" style={{ color: C.text }}>
              دخل الدورة دي (إجمالي {formatMoney(total)})
            </div>
            {[...entries]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-2 text-[12px]">
                  <span style={{ color: C.text }}>
                    {formatMoney(entry.amount)} · {entry.date}
                    {entry.note ? ` · ${entry.note}` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    aria-label="حذف الدخل"
                    className="text-[11px] font-black underline cursor-pointer shrink-0"
                    style={{ color: C.red }}
                  >
                    حذف
                  </button>
                </div>
              ))}
          </div>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-[13px] text-sm font-bold cursor-pointer"
          style={{ color: C.muted }}
        >
          إغلاق
        </button>
      </div>
    </div>
  );
}

function QuickProfileModal({
  initial,
  initialSettings,
  onClose,
  onSubmit,
}: {
  initial?: FinancialProfile | null;
  initialSettings?: IncomeSettings;
  onClose: () => void;
  onSubmit: (profile: FinancialProfile, settings: IncomeSettings) => void;
}) {
  const [settings, setSettings] = useState<IncomeSettings>(initialSettings ?? DEFAULT_INCOME_SETTINGS);
  const pre = (value?: number) => (value && value > 0 ? String(value) : "");
  const [income, setIncome] = useState(pre(initial?.income));
  const [essentials, setEssentials] = useState(pre(initial?.monthlyEssentials));
  const [debts, setDebts] = useState(pre(initial?.debts));
  const [debtPay, setDebtPay] = useState(pre(initial?.debtPayment));
  const [savings, setSavings] = useState(pre(initial?.savings));
  const [goal, setGoal] = useState(initial?.goal ?? "");
  const [goalAmount, setGoalAmount] = useState(pre(initial?.goalAmount));
  const [goalMonths, setGoalMonths] = useState(pre(initial?.goalMonths));
  const [moreOpen, setMoreOpen] = useState(
    Boolean(initial && initial.monthlyEssentials > 0) ||
      (initialSettings?.payday ?? 1) !== 1 ||
      initialSettings?.incomeType === "irregular",
  );

  const num = (raw: string) => {
    const value = parseAmount(raw);
    return Number.isFinite(value) && value > 0 ? value : 0;
  };
  const incomeValue = num(income);
  const debtValue = num(debts);
  const debtPayValue = num(debtPay);
  const valid = incomeValue > 0;

  const submit = () => {
    if (!valid) return;
    const monthsToClear = debtValue > 0 && debtPayValue > 0 ? Math.ceil(debtValue / debtPayValue) : 0;
    // لو الشخص كتب المبلغ والمدة في جملة الهدف بدل الخانات، بنفهمهم منها
    const fromText = parseGoalText(goal);
    const amount = num(goalAmount) || fromText.amount || 0;
    const months = Math.round(num(goalMonths)) || fromText.months || 0;
    onSubmit({
      income: incomeValue,
      monthlyEssentials: num(essentials),
      debts: debtValue,
      debtPayment: debtValue > 0 ? debtPayValue : 0,
      debtMonths: monthsToClear,
      debtInstallmentsRemaining: monthsToClear,
      savings: num(savings),
      goal: goal.trim() || (amount > 0 ? `أحوّش ${amount} جنيه` : ""),
      goalAmount: amount > 0 ? amount : undefined,
      goalMonths: months > 0 ? months : undefined,
      spendingHabits: [],
      savingOpportunity: "",
      coachAnalysis: "",
    } as FinancialProfile, settings);
  };

  const field = (
    label: string,
    value: string,
    setValue: (v: string) => void,
    hint?: string,
    numeric = true,
  ) => (
    <label className="flex flex-col gap-1 text-right">
      <span className="text-xs font-black" style={{ color: C.text }}>
        {label}
      </span>
      <input
        type="text"
        inputMode={numeric ? "decimal" : "text"}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full min-h-[44px] rounded-[12px] px-3.5 text-sm font-bold outline-none"
        style={{ backgroundColor: C.inputBg, border: `1px solid ${C.line}`, color: C.text }}
      />
      {hint ? (
        <span className="text-[11px] leading-[17px]" style={{ color: C.muted }}>
          {hint}
        </span>
      ) : null}
    </label>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      style={{ backgroundColor: "rgba(23,33,61,0.45)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] max-h-[92vh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] p-[22px] flex flex-col gap-3 shadow-xl"
        style={{ backgroundColor: C.surface }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-[18px] font-black text-center" style={{ color: C.text }}>
          خلّينا نفهم وضعك المالي
        </h3>
        <p className="text-xs leading-[19px] text-center" style={{ color: C.muted }}>
          جاوب على قد ما تعرف. هنحسب هدفك فورًا من أرقامك، وبعد 7 أيام تسجيل نبني خطتك على صرفك الفعلي. وتقدر تعدّل بعدين.
        </p>
        {field(
          settings.incomeType === "irregular" ? "أقل دخل بيجيلك في الشهر (جنيه) *" : "دخلك الشهري (جنيه) *",
          income,
          setIncome,
        )}
        {field("إجمالي ديونك وأقساطك المتبقية", debts, setDebts, "لو مفيش ديون سيبه فاضي.")}
        {debtValue > 0
          ? field(
              "بتدفع كام في الشهر للديون؟",
              debtPay,
              setDebtPay,
              "لو مفيش قسط شهري ثابت سيبه فاضي.",
            )
          : null}
        {field("معاك تحويشة كام دلوقتي؟", savings, setSavings)}
        {field("هدفك (اختياري)", goal, setGoal, "مثال: أحوّش 300 ألف في سنتين، أو جهاز عروسة", false)}
        <div className="grid grid-cols-2 gap-2">
          {field("المبلغ المطلوب", goalAmount, setGoalAmount)}
          {field("في كام شهر؟", goalMonths, setGoalMonths)}
        </div>

        <button
          type="button"
          onClick={() => setMoreOpen((open) => !open)}
          aria-expanded={moreOpen}
          className="text-xs font-black text-right underline cursor-pointer"
          style={{ color: C.purpleDark }}
        >
          {moreOpen ? "إخفاء التفاصيل" : "تفاصيل أكتر (يوم القبض، دخل مش ثابت، مصروفك لو عارفه)"}
        </button>
        {moreOpen ? (
          <div className="flex flex-col gap-3 rounded-[14px] p-3" style={{ backgroundColor: C.background }}>
            <IncomeSettingsFields value={settings} onChange={setSettings} />
            {field(
              "مصروفك الشهري التقريبي",
              essentials,
              setEssentials,
              "لو مش عارفه سيبه فاضي. مش هنخمّن: هنقيسه من تسجيلك لمدة 7 أيام.",
            )}
          </div>
        ) : null}

        <div className="flex flex-col gap-2 mt-1">
          <button
            type="button"
            disabled={!valid}
            onClick={submit}
            className="w-full min-h-[48px] rounded-[13px] text-sm font-extrabold text-white cursor-pointer hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed"
            style={{ backgroundColor: C.purple }}
          >
            اعمل خطة صرفي
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[42px] rounded-[13px] text-sm font-extrabold cursor-pointer"
            style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}

function HomeLanding({
  onStartPlan,
  hasProfile,
}: {
  onStartPlan: () => void;
  hasProfile: boolean;
}) {
  return (
    <div className="flex flex-col gap-3.5 text-right">
      <div
        className="rounded-[24px] p-5 flex flex-col gap-2.5"
        style={{ backgroundColor: C.purple }}
      >
        <div className="text-[12px] font-black text-white/80">إيه هو مصروفي؟</div>
        <h1 className="text-[22px] leading-[33px] font-black text-white">
          تعرف فلوسك رايحة فين، وترجعلك بإيه
        </h1>
        <p className="text-[13px] leading-[22px] text-white/90">
          مصروفي تطبيق مصري اتعمل عشان يساعدك تفهم مصروفك وتبطّل تستلف عشان تكمّل الشهر. هدفنا إنك تصرف على الضروري، وتبقى مديون أقل، ولما الفلوس تتوفر تبقى أهدافك على بعد خطوة.
        </p>
        <button
          type="button"
          onClick={onStartPlan}
          className="mt-2 w-full rounded-[16px] p-3 flex items-center gap-3 text-right cursor-pointer hover:opacity-95"
          style={{ backgroundColor: C.surface, color: C.text }}
        >
          <span
            className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
          >
            <ListChecks className="w-5 h-5" />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-[13px] font-black">
              {hasProfile ? "راجع أرقامك وحدّث خطتك" : "ابدأ من هنا: جاوب كام سؤال"}
            </span>
            <span className="block text-[11px] leading-[17px] mt-0.5" style={{ color: C.muted }}>
              هنفهم وضعك المالي ونعملك خطة صرف يومي وأسبوعي.
            </span>
          </span>
          <ChevronLeft className="w-4 h-4 shrink-0" style={{ color: C.muted }} />
        </button>
      </div>
    </div>
  );
}

function AboutView({
  onGoLearn,
  onGoTracker,
  onOpenGoals,
  onBackHome,
}: {
  onGoLearn: () => void;
  onGoTracker: () => void;
  onOpenGoals: () => void;
  onBackHome: () => void;
}) {
  const [aboutTab, setAboutTab] = useState<"mission" | "how" | "principles">("mission");

  const shift = (from: string, to: string) => (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <div
        className="rounded-[12px] px-3 py-2 text-[12px] font-bold leading-[18px]"
        style={{ backgroundColor: C.coralSoft, color: C.text, border: `1px solid ${C.coralBorder}` }}
      >
        {from}
      </div>
      <ChevronLeft className="w-4 h-4 shrink-0" style={{ color: C.muted }} />
      <div
        className="rounded-[12px] px-3 py-2 text-[12px] font-bold leading-[18px]"
        style={{ backgroundColor: C.aquaSoft, color: C.text, border: `1px solid ${C.aquaBorder}` }}
      >
        {to}
      </div>
    </div>
  );

  const step = (n: number, title: string, body: string, Icon: typeof GraduationCap, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      className="flex items-start gap-3 text-right cursor-pointer hover:opacity-90 py-1"
    >
      <span
        className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
        style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
      >
        <Icon className="w-[18px] h-[18px]" />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-[13px] font-black" style={{ color: C.text }}>
          {n}. {title}
        </span>
        <span className="block text-[12px] leading-[19px] mt-0.5" style={{ color: C.muted }}>
          {body}
        </span>
      </span>
      <ChevronLeft className="w-4 h-4 shrink-0 mt-1" style={{ color: C.muted }} />
    </button>
  );

  return (
    <div className="flex flex-col gap-3.5 text-right">
      <div
        className="rounded-[22px] p-4 flex items-center justify-between gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-[13px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: C.purpleSoft }}
          >
            <Sparkles className="w-5 h-5" style={{ color: C.purple }} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[17px] font-black leading-tight" style={{ color: C.text }}>
              من نحن
            </h2>
            <p className="text-[11px] mt-0.5" style={{ color: C.muted }}>
              فكرة مصروفي، طريقة الاستخدام، ومبادئنا
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[38px] px-3 rounded-[11px] text-xs font-black shrink-0 cursor-pointer hover:opacity-90"
          style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
        >
          رجوع
        </button>
      </div>

      <div
        role="tablist"
        aria-label="أقسام من نحن"
        className="grid grid-cols-3 gap-1 p-1 rounded-[16px]"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        {(
          [
            { id: "mission", label: "بنغيّر إيه؟" },
            { id: "how", label: "هتستخدمه إزاي؟" },
            { id: "principles", label: "مبادئنا" },
          ] as const
        ).map((item) => {
          const active = aboutTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setAboutTab(item.id)}
              className="min-h-[40px] px-1.5 rounded-[12px] text-[11px] sm:text-xs font-black whitespace-nowrap cursor-pointer transition-colors"
              style={active ? { backgroundColor: C.purple, color: "#FFFFFF" } : { color: C.muted }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <section
        className="rounded-[22px] p-4 flex flex-col gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        {aboutTab === "mission" ? (
          <>
            <h3 className="text-[15px] font-black" style={{ color: C.text }}>
              بنحاول نغيّر إيه؟
            </h3>
            <div className="flex flex-col gap-2">
              {shift("أصرف على مزاجي من غير حساب وأتفاجئ آخر الشهر", "أصرف للضروري وبس وأعرف حد يومي قبل ما أشتري")}
              {shift("أستلف أو آخد قرض عشان أكمّل الشهر وأغرق في الديون", "خطة واضحة تمنعني أستلف وتخليني أسدد وأقفل ديوني")}
              {shift("أكسل بعد أول يوم وأسيب مصروفي سايح زي ما هو", "دقيقة في اليوم تغيّر عادتي وتفكّرني بمصلحتي قبل ما أضيع")}
              {shift("ما بحوّشش جنيه وكل أهدافي كلام على الفاضي", "أصرف على قد الضروري، أحوّش الباقي، وبعدها أحقق أهدافي")}
            </div>
          </>
        ) : aboutTab === "how" ? (
          <>
            <h3 className="text-[15px] font-black" style={{ color: C.text }}>
              هتستخدمه إزاي؟
            </h3>
            <div className="flex flex-col gap-3">
              {step(1, "خطة التعلم", "درسين بس في اليوم بالمصري عن الميزانية والديون والادخار، من غير تعقيد.", GraduationCap, onGoLearn)}
              {step(2, "التسجيل اليومي", "دقيقة في اليوم تسجّل فيها صرفت إيه، والتطبيق يوريك الصورة الكاملة.", Receipt, onGoTracker)}
              {step(3, "أهدافي وتقاريري", "خطة سداد أو ادخار على قد دخلك فعلاً مع متابعة تطور مدخراتك.", Flag, onOpenGoals)}
            </div>
          </>
        ) : (
          <>
            <h3 className="text-[15px] font-black" style={{ color: C.text }}>
              مبادئنا
            </h3>
            <ul className="flex flex-col gap-2.5">
              {[
                "مش هدفنا الربح. التطبيق مش بيبيعلك حاجة ومش بيروّجلك منتجات مالية.",
                "مش بنقولك استثمر. الأولوية إنك تخرج من الدين وتصرف على الضروري.",
                "من غير لوم ولا تقليل منك. أي حد ممكن يتلخبط في فلوسه، والعادة بتتغيّر بالتدريج.",
                "خصوصيتك أولاً. بياناتك بتتحفظ على جهازك، وتقدر تمسحها في أي وقت من الإعدادات.",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2 text-[12px] leading-[19px]" style={{ color: C.text }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-[1px]" style={{ color: C.aquaDark }} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <p className="text-[11px] leading-[18px] text-center px-2" style={{ color: C.muted }}>
        المحتوى تعليمي وإرشادي لتنظيم مصروفاتك، ومش استشارة مالية أو استثمارية مرخّصة.
      </p>
    </div>
  );
}

function LearnHubView({
  completed,
  dailySchedule,
  growStatus,
  onStartLesson,
  onGoTracker,
  onOpenPlan,
}: {
  completed: string[];
  dailySchedule: DailyLessonSchedule;
  growStatus: GrowTrackStatus;
  onStartLesson: (id: string) => void;
  onGoTracker: () => void;
  onOpenPlan: () => void;
}) {
  const currentLesson = dailySchedule.nextTodayLesson;
  const allCoreCompleted = CORE_LESSONS.every((l) => completed.includes(l.id));
  const coreDoneNeedApplication = allCoreCompleted && !growStatus.unlocked;

  return (
    <div className="flex flex-col gap-4">
      <section
        className="rounded-[24px] p-5 flex flex-col gap-4 text-right"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="text-[11px] font-black" style={{ color: C.purpleDark }}>
          خطة التعلم · درس اليوم
        </div>
        {coreDoneNeedApplication ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-black" style={{ color: C.amberText }}>
              <Lock className="w-4 h-4 shrink-0" />
              <span>أتممت الدروس الأساسية</span>
            </div>
            <p className="text-xs leading-[21px] font-bold" style={{ color: C.text }}>
              {growStatus.reasonText}
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={onGoTracker}
                className="flex-1 min-h-[46px] rounded-[14px] flex items-center justify-center gap-2 text-xs font-black text-white cursor-pointer hover:opacity-95"
                style={{ backgroundColor: C.aquaBtn }}
              >
                <Receipt className="w-4 h-4" />
                <span>انتقل للتطبيق اليومي</span>
              </button>
              <button
                type="button"
                onClick={onOpenPlan}
                className="min-h-[46px] px-4 rounded-[14px] flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer hover:opacity-90"
                style={{ backgroundColor: C.background, color: C.purpleDark, border: `1px solid ${C.purpleBorder}` }}
              >
                <Flag className="w-4 h-4" />
                <span>تابع أهدافك وديونك</span>
              </button>
            </div>
          </div>
        ) : dailySchedule.reachedDailyCap ? (
          <div className="flex flex-col gap-3">
            <h2 className="text-[19px] font-black" style={{ color: C.text }}>
              عاش! خلّصت درسين النهارده 🎉
            </h2>
            <p className="text-[13px] leading-[21px]" style={{ color: C.muted }}>
              كفاية درسين في اليوم عشان المعلومة تثبت — دلوقتي وقت التطبيق في مصروفاتك، وبكرة يتفتحلك الدرس الجاي.
            </p>
            <button
              type="button"
              onClick={onGoTracker}
              className="w-full min-h-[48px] rounded-[14px] flex items-center justify-center gap-2 text-sm font-black text-white cursor-pointer hover:opacity-95"
              style={{ backgroundColor: C.aquaBtn }}
            >
              <Receipt className="w-4 h-4" />
              <span>انتقل للتطبيق اليومي</span>
            </button>
          </div>
        ) : currentLesson ? (
          <>
            <div>
              <h2 className="text-[20px] font-black leading-snug" style={{ color: C.text }}>
                {currentLesson.title}
              </h2>
              <p className="text-[13px] leading-[21px] mt-1.5" style={{ color: C.muted }}>
                {currentLesson.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartLesson(currentLesson.id)}
              className="w-full min-h-[50px] rounded-[15px] flex items-center justify-center gap-2 px-4 text-sm font-black text-white cursor-pointer hover:opacity-95"
              style={{ backgroundColor: C.coral }}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>ابدأ الدرس</span>
            </button>
          </>
        ) : (
          <div className="flex flex-col gap-3">
            <h2 className="text-[19px] font-black" style={{ color: C.text }}>
              أتممت كل الدروس المتاحة 🎉
            </h2>
            <button
              type="button"
              onClick={onGoTracker}
              className="w-full min-h-[48px] rounded-[14px] flex items-center justify-center gap-2 text-sm font-black text-white cursor-pointer hover:opacity-95"
              style={{ backgroundColor: C.aquaBtn }}
            >
              <Receipt className="w-4 h-4" />
              <span>انتقل للتطبيق اليومي</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function NoPlanYetCard({ onQuickForm }: { onQuickForm: () => void }) {
  return (
    <div
      className="rounded-[22px] p-5 flex flex-col gap-3 text-right"
      style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
    >
      <h3 className="text-[16px] font-black" style={{ color: C.text }}>
        لسه ما عملناش خطتك
      </h3>
      <p className="text-[13px] leading-[22px]" style={{ color: C.muted }}>
        جاوب على كام سؤال عن دخلك وتحويشتك وهدفك، وهنبني الخطة على أرقامك إنت، من غير ما نفترض حاجة.
      </p>
      <button
        type="button"
        onClick={onQuickForm}
        className="min-h-[48px] rounded-[14px] text-sm font-extrabold text-white cursor-pointer hover:opacity-90"
        style={{ backgroundColor: C.purple }}
      >
        ابدأ الأسئلة
      </button>
    </div>
  );
}

function GoalLines({ goal }: { goal: GoalReality }) {
  return (
    <ul className="flex flex-col gap-2">
      {describeGoalReality(goal).map((line) => (
        <li key={line} className="text-[13px] leading-[22px]" style={{ color: C.text }}>
          {line}
        </li>
      ))}
    </ul>
  );
}

function ObservationCard({
  observation,
  goalReality,
  onGoTracker,
  onQuickForm,
}: {
  observation: ObservationStatus;
  goalReality: GoalReality | null;
  onGoTracker: () => void;
  onQuickForm: () => void;
}) {
  return (
    <div className="flex flex-col gap-3.5 text-right">
      <div
        className="rounded-[22px] p-5 flex flex-col gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[16px] font-black" style={{ color: C.text }}>
            بنقيس عاداتك الحقيقية
          </h3>
          <span className="text-[12px] font-black" style={{ color: C.purpleDark }}>
            يوم {observation.daysDone} من {observation.daysNeeded}
          </span>
        </div>
        <div className="flex gap-1.5" aria-hidden="true">
          {Array.from({ length: observation.daysNeeded }, (_, i) => (
            <span
              key={i}
              className="h-2 flex-1 rounded-full"
              style={{ backgroundColor: i < observation.daysDone ? C.purple : C.purpleSoft }}
            />
          ))}
        </div>
        <p className="text-[13px] leading-[22px]" style={{ color: C.muted }}>
          سجّل كل مصروف أول بأول حتى لو صغير. ولو يوم ما صرفتش حاجة اضغط «ما صرفتش النهارده»، وهو بيتحسب يوم كامل. بعد {observation.daysNeeded} أيام نبني خطتك على صرفك الفعلي، مش على تخمين.
        </p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onGoTracker}
            className="flex-1 min-h-[46px] rounded-[13px] text-sm font-extrabold text-white cursor-pointer hover:opacity-90"
            style={{ backgroundColor: C.purple }}
          >
            سجّل مصروف
          </button>
          <button
            type="button"
            onClick={onQuickForm}
            className="min-h-[46px] px-4 rounded-[13px] text-sm font-bold cursor-pointer"
            style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
          >
            عدّل إجاباتي
          </button>
        </div>
      </div>
      {goalReality ? (
        <div
          className="rounded-[22px] p-5 flex flex-col gap-2.5"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          <h3 className="text-[15px] font-black" style={{ color: C.text }}>
            حسبة هدفك من أرقامك
          </h3>
          <GoalLines goal={goalReality} />
        </div>
      ) : null}
    </div>
  );
}

function ObservationResultCard({
  observation,
  goalReality,
}: {
  observation: ObservationStatus | null;
  goalReality: GoalReality | null;
}) {
  return (
    <div
      className="rounded-[22px] p-5 flex flex-col gap-3 text-right"
      style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
    >
      {observation ? (
        <div className="flex flex-col gap-1.5">
          <h3 className="text-[15px] font-black" style={{ color: C.text }}>
            اللي لقيناه في آخر {observation.daysDone} يوم تسجيل
          </h3>
          <p className="text-[13px] leading-[22px]" style={{ color: C.text }}>
            بتصرف حوالي {formatMoney(observation.avgDaily)} في اليوم، يعني تقريبًا {formatMoney(observation.projectedMonthly)} في الشهر.
          </p>
          {observation.topCategories.length > 0 ? (
            <p className="text-[12px] leading-[20px]" style={{ color: C.muted }}>
              أكتر حاجات بتصرف عليها: {observation.topCategories.map((c) => `${c.category} (${c.share}٪)`).join("، ")}.
            </p>
          ) : null}
        </div>
      ) : null}
      {goalReality ? (
        <div className="flex flex-col gap-2">
          {observation ? null : (
            <h3 className="text-[15px] font-black" style={{ color: C.text }}>
              حسبة هدفك
            </h3>
          )}
          <GoalLines goal={goalReality} />
        </div>
      ) : null}
    </div>
  );
}

function GoalsHubView({
  activeTab,
  onSelectTab,
  profile,
  plan,
  stage,
  monthTotal,
  effectiveMonthlySpend,
  runRateInfo,
  yearTotal,
  todayTotal,
  weeklySpendingInfo,
  expenses,
  categoryBudgets,
  categoryBudgetStatuses,
  weeklyPlan,
  verifiedIds,
  progressLedger,
  monthlyUpdateDue,
  onAddLedgerEntry,
  onConfirmMonthlyCheckIn,
  observation,
  observing,
  usesObservedSpend,
  goalReality,
  onQuickForm,
  growUnlocked,
  onOpenGrow,
  onOpenNextLesson,
  onGoTracker,
  onOpenReminders,
  activeRemindersCount,
  onOpenReport,
}: {
  activeTab: GoalsTab;
  onSelectTab: (tab: GoalsTab) => void;
  profile: FinancialProfile | null;
  plan: FinancialPlan | null;
  stage: ReturnType<typeof getStage>;
  monthTotal: number;
  effectiveMonthlySpend: number;
  runRateInfo: MonthlyRunRateAnalysis;
  yearTotal: number;
  todayTotal: number;
  weeklySpendingInfo: {
    weeklySpend: number;
    weeklyTarget: number;
    hasLoggedThisWeek: boolean;
    withinLimit: boolean;
  };
  expenses: Expense[];
  categoryBudgets: CategoryBudgets;
  categoryBudgetStatuses: CategoryBudgetStatus[];
  weeklyPlan: { id: string; title: string; detail: string }[];
  verifiedIds: string[];
  progressLedger: ProgressLedgerEntry[];
  monthlyUpdateDue: boolean;
  onAddLedgerEntry: (input: {
    type: LedgerActionType;
    amount: number;
    monthlyPayment?: number;
    note?: string;
    date?: string;
  }) => void;
  onConfirmMonthlyCheckIn: () => void;
  observation: ObservationStatus;
  observing: boolean;
  usesObservedSpend: boolean;
  goalReality: GoalReality | null;
  onQuickForm: () => void;
  growUnlocked: boolean;
  onOpenGrow: () => void;
  onOpenNextLesson: () => void;
  onGoTracker: () => void;
  onOpenReminders: () => void;
  activeRemindersCount: number;
  onOpenReport: () => void;
}) {
  return (
    <div className="flex flex-col gap-3.5">
      <div
        className="rounded-[22px] p-4 flex items-center justify-between gap-2.5 text-right"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-10 h-10 rounded-[13px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: C.purpleSoft }}
          >
            <Flag className="w-5 h-5" style={{ color: C.purple }} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[16px] font-black leading-tight" style={{ color: C.text }}>
              تابع أهدافك وبياناتك
            </h2>
            <p className="text-[11px] truncate mt-0.5" style={{ color: C.muted }}>
              {profile
                ? `${profile.goal ? `هدفك: ${profile.goal}` : "بياناتك محدثة"} · دخل ${formatMoney(profile.income)}`
                : "احفظ بياناتك وهدفك وشوف تقارير صرفك أول بأول"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {profile && !observing ? (
            <button
              type="button"
              onClick={onOpenReport}
              aria-label="ملخص الأرقام السريع"
              title="ملخص الأرقام السريع"
              className="min-h-[38px] px-2.5 rounded-[11px] text-[11px] font-black cursor-pointer hover:opacity-90"
              style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
            >
              نتيجتك
            </button>
          ) : null}
          <button
            type="button"
            onClick={onOpenReminders}
            aria-label="التذكيرات"
            title="إدارة التذكيرات"
            className="w-[38px] h-[38px] rounded-[11px] flex items-center justify-center cursor-pointer hover:opacity-85 relative"
            style={{ backgroundColor: C.background, border: `1px solid ${C.line}`, color: C.text }}
          >
            <BellRing className="w-4 h-4" />
            {activeRemindersCount > 0 ? (
              <span
                className="w-2 h-2 rounded-full absolute top-1.5 right-1.5"
                style={{ backgroundColor: C.aquaBtn }}
              />
            ) : null}
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="أقسام متابعة الأهداف"
        className="grid grid-cols-2 gap-1 p-1 rounded-[16px]"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "plan"}
          onClick={() => onSelectTab("plan")}
          className="min-h-[42px] px-2 rounded-[12px] text-xs font-black cursor-pointer transition-colors"
          style={
            activeTab === "plan"
              ? { backgroundColor: C.purple, color: "#FFFFFF" }
              : { color: C.muted }
          }
        >
          أهدافي وبياناتي
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "summary"}
          onClick={() => onSelectTab("summary")}
          className="min-h-[42px] px-2 rounded-[12px] text-xs font-black cursor-pointer transition-colors"
          style={
            activeTab === "summary"
              ? { backgroundColor: C.purple, color: "#FFFFFF" }
              : { color: C.muted }
          }
        >
          ملخصي والتقارير
        </button>
      </div>

      {activeTab === "plan" ? (
        !profile ? (
          <NoPlanYetCard onQuickForm={onQuickForm} />
        ) : observing ? (
          <ObservationCard
            observation={observation}
            goalReality={goalReality}
            onGoTracker={onGoTracker}
            onQuickForm={onQuickForm}
          />
        ) : (
          <>
          {goalReality || usesObservedSpend ? (
            <ObservationResultCard
              observation={usesObservedSpend ? observation : null}
              goalReality={goalReality}
            />
          ) : null}
          <PlanOverview
            profile={profile}
            plan={plan}
            stage={stage}
            monthTotal={monthTotal}
            effectiveMonthlySpend={effectiveMonthlySpend}
            runRateInfo={runRateInfo}
            weeklySpendingInfo={weeklySpendingInfo}
            expenses={expenses}
            categoryBudgetStatuses={categoryBudgetStatuses}
            weeklyPlan={weeklyPlan}
            verifiedIds={verifiedIds}
            progressLedger={progressLedger}
            monthlyUpdateDue={monthlyUpdateDue}
            onAddLedgerEntry={onAddLedgerEntry}
            onConfirmMonthlyCheckIn={onConfirmMonthlyCheckIn}
            onNewPlan={onQuickForm}
            onGoTracker={onGoTracker}
            growUnlocked={growUnlocked}
            onOpenGrow={onOpenGrow}
          />
          </>
        )
      ) : (
        <SummaryView
          expenses={expenses}
          monthTotal={monthTotal}
          effectiveMonthlySpend={effectiveMonthlySpend}
          runRateInfo={runRateInfo}
          yearTotal={yearTotal}
          todayTotal={todayTotal}
          profile={profile}
          plan={plan}
          stage={stage}
          categoryBudgets={categoryBudgets}
          categoryBudgetStatuses={categoryBudgetStatuses}
          progressLedger={progressLedger}
          onGoTracker={onGoTracker}
          onGoPlan={() => onSelectTab("plan")}
        />
      )}
    </div>
  );
}

const LEDGER_ACTIONS: LedgerActionType[] = [
  "debt-payment",
  "debt-payoff",
  "saving-deposit",
  "saving-withdraw",
  "income-change",
  "new-debt",
];

function PlanOverview({
  profile,
  plan,
  stage,
  monthTotal,
  effectiveMonthlySpend,
  runRateInfo,
  weeklySpendingInfo,
  expenses,
  categoryBudgetStatuses,
  weeklyPlan,
  verifiedIds,
  progressLedger,
  monthlyUpdateDue,
  onAddLedgerEntry,
  onConfirmMonthlyCheckIn,
  onNewPlan,
  onGoTracker,
  growUnlocked,
  onOpenGrow,
}: {
  growUnlocked: boolean;
  onOpenGrow: () => void;
  profile: FinancialProfile;
  plan: FinancialPlan | null;
  stage: ReturnType<typeof getStage>;
  monthTotal: number;
  effectiveMonthlySpend: number;
  runRateInfo: MonthlyRunRateAnalysis;
  weeklySpendingInfo: {
    weeklySpend: number;
    weeklyTarget: number;
    hasLoggedThisWeek: boolean;
    withinLimit: boolean;
  };
  expenses: Expense[];
  categoryBudgetStatuses: CategoryBudgetStatus[];
  weeklyPlan: { id: string; title: string; detail: string }[];
  verifiedIds: string[];
  progressLedger: ProgressLedgerEntry[];
  monthlyUpdateDue: boolean;
  onAddLedgerEntry: (input: {
    type: LedgerActionType;
    amount: number;
    monthlyPayment?: number;
    note?: string;
    date?: string;
  }) => void;
  onConfirmMonthlyCheckIn: () => void;
  onNewPlan: () => void;
  onGoTracker: () => void;
}) {
  const [ledgerAction, setLedgerAction] = useState<LedgerActionType | null>(null);
  const [ledgerAmount, setLedgerAmount] = useState("");
  const [ledgerInstallment, setLedgerInstallment] = useState("");
  const [ledgerNote, setLedgerNote] = useState("");
  const [ledgerError, setLedgerError] = useState("");

  const extraIncome = useContext(ExtraIncomeContext);
  const displayIncome = profile.income + extraIncome;
  const essentials = roundMoney(Math.max(profile.monthlyEssentials, effectiveMonthlySpend));
  const freeCash = roundMoney(displayIncome - essentials - profile.debtPayment);
  const emergencyTarget = plan?.emergencyTarget ?? roundMoney(essentials * 3);
  const debtProgress = debtProgressFromLedger(profile, progressLedger);
  const savingsPct =
    emergencyTarget > 0 ? Math.min(100, Math.round((profile.savings / emergencyTarget) * 100)) : 0;

  const personalizedTips = useMemo(
    () =>
      generatePersonalizedFinancialTips({
        expenses,
        profile,
        monthTotal: effectiveMonthlySpend,
        categoryBudgetStatuses,
      }),
    [expenses, profile, effectiveMonthlySpend, categoryBudgetStatuses],
  );

  const openLedgerForm = (action: LedgerActionType) => {
    setLedgerAction((prev) => (prev === action ? null : action));
    setLedgerError("");
    setLedgerNote("");
    if (action === "debt-payment") {
      const suggestedDebtPay = Math.min(
        profile.debts,
        Math.round(plan?.recommendedDebtPayment || profile.debtPayment),
      );
      setLedgerAmount(suggestedDebtPay > 0 ? String(suggestedDebtPay) : "");
    } else if (action === "debt-payoff") {
      setLedgerAmount(profile.debts > 0 ? String(profile.debts) : "");
    } else if (action === "income-change") {
      setLedgerAmount(profile.income > 0 ? String(profile.income) : "");
    } else {
      setLedgerAmount("");
    }
    setLedgerInstallment("");
  };

  const submitLedgerForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ledgerAction) return;
    const parsedAmount =
      ledgerAction === "debt-payoff" && !ledgerAmount.trim()
        ? profile.debts
        : parsePositiveInputNumber(ledgerAmount);
    if (parsedAmount <= 0) {
      setLedgerError("اكتب مبلغًا صحيحًا أكبر من صفر");
      return;
    }
    const parsedInstallment =
      ledgerAction === "new-debt" ? parsePositiveInputNumber(ledgerInstallment) : undefined;
    onAddLedgerEntry({
      type: ledgerAction,
      amount: parsedAmount,
      monthlyPayment: parsedInstallment && parsedInstallment > 0 ? parsedInstallment : undefined,
      note: ledgerNote.trim() || undefined,
    });
    setLedgerAction(null);
    setLedgerAmount("");
    setLedgerInstallment("");
    setLedgerNote("");
    setLedgerError("");
  };

  return (
    <div className="flex flex-col gap-3.5">
      <div
        className="rounded-[24px] p-5"
        style={{ background: "linear-gradient(145deg, #6747F5 0%, #5234D6 100%)" }}
      >
        <div className="text-xs font-black" style={{ color: C.yellow }}>
          {stageLabel(stage)}
        </div>
        <h2 className="text-[21px] font-black text-white mt-1 leading-snug">
          {plan?.title ?? "خطتك المالية"}
        </h2>
        <p className="text-xs leading-[20px] mt-1.5" style={{ color: "#EAE5FF" }}>
          {plan?.message ?? stageMessage(stage)}
        </p>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="rounded-[14px] p-3" style={{ backgroundColor: "rgba(255,255,255,0.14)" }}>
            <div className="text-[10px] font-bold" style={{ color: "#E3DFFF" }}>
              الدخل الشهري
            </div>
            <div className="text-base font-black text-white mt-0.5 tabular-nums">
              {formatMoney(displayIncome)}
            </div>
            {extraIncome > 0 ? (
              <div className="text-[10px] mt-0.5" style={{ color: "#E3DFFF" }}>
                شامل {formatMoney(extraIncome)} دخل زيادة
              </div>
            ) : null}
          </div>
          <div className="rounded-[14px] p-3" style={{ backgroundColor: "rgba(255,255,255,0.14)" }}>
            <div className="text-[10px] font-bold" style={{ color: "#E3DFFF" }}>
              {freeCash < 0 ? "العجز الشهري" : "الفائض الشهري"}
            </div>
            <div
              className="text-base font-black mt-0.5 tabular-nums"
              style={{ color: freeCash < 0 ? "#FFD2CC" : C.yellow }}
            >
              {freeCash < 0 ? `-${formatMoney(Math.abs(freeCash))}` : formatMoney(freeCash)}
            </div>
          </div>
        </div>
      </div>

      {runRateInfo.isRunRateProjected && runRateInfo.projectedMonthlyTotal > monthTotal ? (
        <div
          className="rounded-[18px] p-3.5 flex items-start gap-2.5 text-right"
          style={{ backgroundColor: C.yellowSoft, border: `1px solid ${C.amberBorder}` }}
        >
          <TrendingUp className="w-4 h-4 shrink-0 mt-0.5" style={{ color: C.amberText }} />
          <div className="text-xs leading-[19px]" style={{ color: C.text }}>
            <span className="font-black" style={{ color: C.amberText }}>
              قياس معدل الصرف الشهري:
            </span>{" "}
            المسجّل حتى الآن {formatMoney(monthTotal)} على مدار {runRateInfo.activeSpanDays} أيام (متوسط يومي متغير{" "}
            {formatMoney(runRateInfo.dailyVariableBurnRate)}) — بمعدلك ده متوقع توصل لـ{" "}
            <strong className="tabular-nums">{formatMoney(runRateInfo.projectedMonthlyTotal)}</strong> بنهاية الشهر، وعشان كده الخطة محسوبة على المعدل المتوقع مش الرقم المبكر.
          </div>
        </div>
      ) : null}

      {monthlyUpdateDue ? (
        <div
          className="rounded-[20px] p-4 flex flex-col gap-2.5 text-right"
          style={{ backgroundColor: C.purpleSoft, border: `1px solid ${C.purpleBorder}` }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 shrink-0" style={{ color: C.purple }} />
              <span className="text-xs font-black" style={{ color: C.purpleDark }}>
                تحديث شهري لحالتك
              </span>
            </div>
            <span
              className="px-2 py-0.5 rounded-[8px] text-[10px] font-black text-white"
              style={{ backgroundColor: C.purple }}
            >
              مراجعة الشهر
            </span>
          </div>
          <p className="text-xs leading-[19px]" style={{ color: C.text }}>
            عدّى شهر على آخر تحديث لرصيد ديونك أو توفيرك. سجّل قسط أو إيداع من دفتر التقدّم تحت، أو أكّد إن وضعك زي ما هو.
          </p>
          <div className="flex flex-wrap gap-2">
            {profile.debts > 0 ? (
              <button
                type="button"
                onClick={() => openLedgerForm("debt-payment")}
                className="h-9 px-3 rounded-[10px] text-xs font-black text-white cursor-pointer"
                style={{ backgroundColor: C.purple }}
              >
                تسجيل قسط دين
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => openLedgerForm("saving-deposit")}
              className="h-9 px-3 rounded-[10px] text-xs font-black text-white cursor-pointer"
              style={{ backgroundColor: C.aquaBtn }}
            >
              إيداع توفير
            </button>
            <button
              type="button"
              onClick={onConfirmMonthlyCheckIn}
              className="h-9 px-3 rounded-[10px] text-xs font-black cursor-pointer"
              style={{ backgroundColor: C.surface, color: C.text, border: `1px solid ${C.line}` }}
            >
              لا تغيير هذا الشهر
            </button>
          </div>
        </div>
      ) : null}

      <div
        className="rounded-[20px] p-4 flex flex-col gap-3 text-right"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-black" style={{ color: C.text }}>
              كارت التقدّم ودفتر التحديثات
            </h3>
            <p className="text-[11px]" style={{ color: C.muted }}>
              أي سداد أو توفير أو تعديل بيتحسب فورًا ويحدّث خطتك ومرحلتك
            </p>
          </div>
          <span
            className="px-2.5 py-1 rounded-[9px] text-[10px] font-black"
            style={{ backgroundColor: C.aquaSoft, color: C.aquaDark }}
          >
            {stageLabel(stage)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-[14px] p-3" style={{ backgroundColor: C.background }}>
            <div className="text-[10px] font-bold" style={{ color: C.muted }}>
              الديون المتبقية
            </div>
            <div
              className="text-sm font-black mt-0.5 tabular-nums"
              style={{ color: profile.debts > 0 ? C.coral : C.aquaDark }}
            >
              {profile.debts > 0 ? formatMoney(profile.debts) : "خالص 0 ج.م"}
            </div>
            {profile.debts > 0 && profile.debtPayment > 0 ? (
              <div className="text-[10px] mt-0.5 tabular-nums" style={{ color: C.muted }}>
                القسط: {formatMoney(profile.debtPayment)}/شهر
              </div>
            ) : null}
          </div>

          <div className="rounded-[14px] p-3" style={{ backgroundColor: C.background }}>
            <div className="text-[10px] font-bold" style={{ color: C.muted }}>
              صندوق الأمان والتوفير
            </div>
            <div className="text-sm font-black mt-0.5 tabular-nums" style={{ color: C.aquaDark }}>
              {formatMoney(profile.savings)}
            </div>
            <div className="text-[10px] mt-0.5 tabular-nums" style={{ color: C.muted }}>
              الهدف الآمن: {formatMoney(emergencyTarget)} ({savingsPct}%)
            </div>
          </div>
        </div>

        <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.background }}>
          <div
            className="h-2 rounded-full transition-all"
            style={{
              width: `${Math.max(profile.savings > 0 ? 4 : 0, savingsPct)}%`,
              backgroundColor: C.aquaBtn,
            }}
          />
        </div>

        {debtProgress ? (
          <div className="flex flex-col gap-1">
            <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.background }}>
              <div
                className="h-2 rounded-full transition-all"
                style={{ width: `${debtProgress.pct}%`, backgroundColor: C.coral }}
              />
            </div>
            <div className="text-[11px] font-bold tabular-nums" style={{ color: C.muted }}>
              سددت {formatMoney(debtProgress.paid)} من {formatMoney(debtProgress.start)} ({debtProgress.pct}%)
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-1.5">
          {LEDGER_ACTIONS.filter(
            // شخص من غير ديون مش محتاج يشوف أزرار السداد وقفل الدين، دي بتشوّش عليه
            (action) => profile.debts > 0 || (action !== "debt-payment" && action !== "debt-payoff"),
          ).map((action) => {
            const active = ledgerAction === action;
            const disabled = action === "debt-payoff" && profile.debts <= 0;
            return (
              <button
                key={action}
                type="button"
                disabled={disabled}
                onClick={() => openLedgerForm(action)}
                className="h-8 px-2.5 rounded-[10px] text-[11px] font-black cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={
                  active
                    ? { backgroundColor: C.purple, color: "#FFFFFF" }
                    : { backgroundColor: C.purpleSoft, color: C.purpleDark }
                }
              >
                {ledgerActionLabel(action)}
              </button>
            );
          })}
        </div>

        {ledgerAction ? (
          <form
            onSubmit={submitLedgerForm}
            className="rounded-[15px] p-3 flex flex-col gap-2"
            style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
          >
            <div className="text-xs font-black" style={{ color: C.purpleDark }}>
              {ledgerActionLabel(ledgerAction)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                inputMode="decimal"
                value={ledgerAmount}
                onChange={(e) => setLedgerAmount(e.target.value)}
                placeholder={
                  ledgerAction === "income-change"
                    ? "الدخل الشهري الجديد (ج.م)"
                    : "المبلغ (ج.م)"
                }
                aria-label="المبلغ"
                className="h-10 rounded-[11px] px-3 text-xs font-black text-right tabular-nums outline-none"
                style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
              />
              {ledgerAction === "new-debt" ? (
                <input
                  type="text"
                  inputMode="decimal"
                  value={ledgerInstallment}
                  onChange={(e) => setLedgerInstallment(e.target.value)}
                  placeholder="القسط الشهري للدين الجديد (اختياري)"
                  className="h-10 rounded-[11px] px-3 text-xs font-black text-right tabular-nums outline-none"
                  style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
                />
              ) : (
                <input
                  type="text"
                  value={ledgerNote}
                  onChange={(e) => setLedgerNote(e.target.value)}
                  placeholder="ملاحظة سريعة (اختياري)"
                  className="h-10 rounded-[11px] px-3 text-xs font-bold text-right outline-none"
                  style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
                />
              )}
            </div>
            {ledgerAction === "new-debt" ? (
              <input
                type="text"
                value={ledgerNote}
                onChange={(e) => setLedgerNote(e.target.value)}
                placeholder="ملاحظة (اختياري)"
                className="h-9 rounded-[11px] px-3 text-xs font-bold text-right outline-none"
                style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
              />
            ) : null}
            {ledgerError ? (
              <p className="text-[11px] font-bold" style={{ color: C.red }}>
                {ledgerError}
              </p>
            ) : null}
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 h-9 rounded-[10px] text-xs font-black text-white cursor-pointer hover:opacity-90"
                style={{ backgroundColor: C.aquaBtn }}
              >
                تأكيد وتحديث الخطة
              </button>
              <button
                type="button"
                onClick={() => setLedgerAction(null)}
                className="h-9 px-3 rounded-[10px] text-xs font-black cursor-pointer"
                style={{ backgroundColor: C.surface, color: C.muted, border: `1px solid ${C.line}` }}
              >
                إلغاء
              </button>
            </div>
          </form>
        ) : null}

        {progressLedger.length > 0 ? (
          <div className="flex flex-col gap-1.5 pt-2" style={{ borderTop: `1px solid ${C.divider}` }}>
            <div className="text-[11px] font-black" style={{ color: C.muted }}>
              آخر حركات دفتر التقدّم
            </div>
            {progressLedger.slice(0, 4).map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold truncate" style={{ color: C.text }}>
                  {ledgerActionLabel(entry.type)}
                  {entry.note ? ` · ${entry.note}` : ""}
                </span>
                <span className="font-black tabular-nums shrink-0" style={{ color: C.purpleDark }}>
                  {formatMoney(entry.amount)} · {formatShortArabicDate(entry.date)}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {plan?.mathBreakdown ? (
        <div
          className="rounded-[20px] p-4 flex flex-col gap-2 text-right"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 shrink-0" style={{ color: C.purple }} />
            <span className="text-xs font-black" style={{ color: C.purpleDark }}>
              الحسبة بالأرقام
            </span>
          </div>
          <p className="text-xs leading-[21px]" style={{ color: C.text }}>
            {plan.mathBreakdown}
          </p>
        </div>
      ) : null}

      {plan?.actions && plan.actions.length > 0 ? (
        <div
          className="rounded-[20px] p-4 flex flex-col gap-2.5 text-right"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          <div className="text-xs font-black" style={{ color: C.aquaDark }}>
            خطواتك العملية
          </div>
          {plan.actions.map((action, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: C.aquaDark }} />
              <span className="text-xs leading-[20px] font-bold" style={{ color: C.text }}>
                {action}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {SHOW_SMART_TIPS && personalizedTips.length > 0 ? (
        <div
          className="rounded-[20px] p-4 flex flex-col gap-3 text-right"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0"
                style={{ backgroundColor: C.purpleSoft }}
              >
                <Sparkles className="w-4 h-4" style={{ color: C.purple }} />
              </div>
              <div>
                <h3 className="text-[14px] font-black leading-tight" style={{ color: C.text }}>
                  تلميحات مالية ذكية لعادات صرفك
                </h3>
                <p className="text-[11px]" style={{ color: C.muted }}>
                  مبنية على مصروفاتك وميزانياتك الفعلية هذا الشهر
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onGoTracker}
              className="h-8 px-2.5 rounded-[10px] text-[11px] font-black cursor-pointer shrink-0 hover:opacity-90"
              style={{ backgroundColor: C.aquaSoft, color: C.aquaDark }}
            >
              مصروفاتي
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {personalizedTips.map((tip) => {
              const palette =
                tip.tone === "warning"
                  ? { bg: C.coralSoft, border: C.coralBorder, badgeBg: C.redBtn, badgeText: "#FFFFFF" }
                  : tip.tone === "praise"
                    ? { bg: C.aquaSoft, border: C.aquaBorder, badgeBg: C.aquaBtn, badgeText: "#FFFFFF" }
                    : { bg: C.purpleSoft, border: C.purpleBorder, badgeBg: C.purple, badgeText: "#FFFFFF" };

              return (
                <div
                  key={tip.id}
                  className="rounded-[15px] p-3 flex flex-col gap-1.5"
                  style={{ backgroundColor: palette.bg, border: `1px solid ${palette.border}` }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black" style={{ color: C.text }}>
                      {tip.title}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-[8px] text-[10px] font-black shrink-0"
                      style={{ backgroundColor: palette.badgeBg, color: palette.badgeText }}
                    >
                      {tip.tag}
                    </span>
                  </div>
                  <p className="text-xs leading-[19px]" style={{ color: C.text }}>
                    {tip.message}
                  </p>
                  {tip.impact ? (
                    <div
                      className="text-[11px] font-black mt-0.5 pt-1.5"
                      style={{
                        borderTop: `1px dashed ${palette.border}`,
                        color: tip.tone === "warning" ? C.red : C.aquaDark,
                      }}
                    >
                      {tip.impact}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {SHOW_INVESTMENT_PROMOS ? (
        <InvestmentReadinessCard
          profile={profile}
          monthlySpend={effectiveMonthlySpend}
          growUnlocked={growUnlocked}
          onOpenGrow={onOpenGrow}
        />
      ) : null}

      <DailySavingsCalculator profile={profile} plan={plan} freeCash={freeCash} />

      <div
        className="rounded-[20px] p-4 flex flex-col gap-2.5"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-black" style={{ color: C.text }}>
            مهمة الأسبوع
          </span>
          <span className="text-xs font-black tabular-nums" style={{ color: C.aquaDark }}>
            {weeklyPlan.filter((i) => verifiedIds.includes(i.id)).length}/{weeklyPlan.length}
          </span>
        </div>
        {weeklySpendingInfo.weeklyTarget > 0 ? (
          <div className="rounded-[12px] p-2.5 flex flex-col gap-1.5" style={{ backgroundColor: C.background }}>
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span style={{ color: C.muted }}>صرف الأسبوع المتغير مقابل السقف</span>
              <span
                className="font-black tabular-nums"
                style={{ color: weeklySpendingInfo.withinLimit ? C.aquaDark : C.red }}
              >
                {formatMoney(weeklySpendingInfo.weeklySpend)} / {formatMoney(weeklySpendingInfo.weeklyTarget)}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.surface }}>
              <div
                className="h-1.5 rounded-full"
                style={{
                  width: `${Math.min(100, Math.round((weeklySpendingInfo.weeklySpend / weeklySpendingInfo.weeklyTarget) * 100))}%`,
                  backgroundColor: weeklySpendingInfo.withinLimit ? C.aquaBtn : C.redBtn,
                }}
              />
            </div>
          </div>
        ) : null}
        {weeklyPlan.map((item) => {
          const isDone = verifiedIds.includes(item.id);
          return (
            <div key={item.id} className="flex items-center gap-2.5">
              <div
                className="w-5 h-5 rounded-[7px] flex items-center justify-center shrink-0"
                style={
                  isDone
                    ? { backgroundColor: C.aqua, border: `2px solid ${C.aqua}` }
                    : { border: `2px solid ${C.line}` }
                }
              >
                {isDone ? <Check className="w-3 h-3 text-white" /> : null}
              </div>
              <span
                className={`text-xs font-bold ${isDone ? "line-through" : ""}`}
                style={{ color: isDone ? C.aquaDark : C.text }}
              >
                {item.title}
              </span>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onNewPlan}
        className="min-h-[46px] rounded-[14px] flex items-center justify-center gap-2 text-xs font-black cursor-pointer hover:opacity-90"
        style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
      >
        <MessageSquare className="w-4 h-4" />
        <span>تحديث أرقامي أو عمل خطة جديدة</span>
      </button>
    </div>
  );
}

function parsePositiveInputNumber(raw: string): number {
  const normalized = raw
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/,/g, "")
    .trim();
  const value = Number(normalized);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

const SAVINGS_CALC_KEY = "@masrofy/savings-calc-inputs/v1";

interface SavedSavingsInputs {
  remainingInput?: string;
  durationInput?: string;
  unit?: "months" | "days";
}

function loadSavedSavingsCalc(): SavedSavingsInputs | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SAVINGS_CALC_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedSavingsInputs;
  } catch {
    return null;
  }
}

function DailySavingsCalculator({
  profile,
  plan,
  freeCash,
}: {
  profile?: FinancialProfile | null;
  plan?: FinancialPlan | null;
  freeCash?: number;
}) {
  const baseTarget =
    plan?.goalTarget && plan.goalTarget > 0
      ? plan.goalTarget
      : plan?.emergencyTarget && plan.emergencyTarget > 0
        ? plan.emergencyTarget
        : 10000;
  const initialRemaining =
    profile && profile.savings > 0 && baseTarget > profile.savings
      ? Math.round(baseTarget - profile.savings)
      : Math.round(baseTarget);
  const initialMonths =
    plan?.goalDurationMonths && plan.goalDurationMonths > 0
      ? Math.round(plan.goalDurationMonths)
      : 6;

  const saved = useMemo(() => loadSavedSavingsCalc(), []);

  const [remainingInput, setRemainingInput] = useState(() => {
    if (saved && typeof saved.remainingInput === "string" && saved.remainingInput.trim() !== "") {
      return saved.remainingInput;
    }
    return String(initialRemaining);
  });
  const [durationInput, setDurationInput] = useState(() => {
    if (saved && typeof saved.durationInput === "string" && saved.durationInput.trim() !== "") {
      return saved.durationInput;
    }
    return String(initialMonths);
  });
  const [unit, setUnit] = useState<"months" | "days">(() => {
    if (saved && (saved.unit === "months" || saved.unit === "days")) {
      return saved.unit;
    }
    return "months";
  });

  // Save changes to localStorage so user returns to find their values intact
  useEffect(() => {
    try {
      window.localStorage.setItem(
        SAVINGS_CALC_KEY,
        JSON.stringify({ remainingInput, durationInput, unit }),
      );
    } catch {
      // Ignore storage error
    }
  }, [remainingInput, durationInput, unit]);

  const handleResetToDefault = () => {
    setRemainingInput(String(initialRemaining));
    setDurationInput(String(initialMonths));
    setUnit("months");
    try {
      window.localStorage.removeItem(SAVINGS_CALC_KEY);
    } catch {}
  };

  const isCustomized =
    remainingInput !== String(initialRemaining) ||
    durationInput !== String(initialMonths) ||
    unit !== "months";

  const remainingAmount = parsePositiveInputNumber(remainingInput);
  const durationValue = parsePositiveInputNumber(durationInput);
  const totalDays =
    durationValue > 0 ? Math.max(1, Math.round(unit === "days" ? durationValue : durationValue * 30)) : 0;

  const isValid = remainingAmount > 0 && totalDays > 0;
  const exactDaily = isValid ? remainingAmount / totalDays : 0;
  const dailySaving = isValid ? roundMoney(exactDaily) : 0;
  const weeklySaving = isValid ? roundMoney(Math.min(remainingAmount, exactDaily * 7)) : 0;
  const monthlySaving = isValid
    ? roundMoney(totalDays <= 30 ? remainingAmount : exactDaily * 30)
    : 0;

  const presets: { label: string; value: string; unit: "months" | "days" }[] = [
    { label: "30 يوم", value: "30", unit: "days" },
    { label: "3 شهور", value: "3", unit: "months" },
    { label: "6 شهور", value: "6", unit: "months" },
    { label: "سنة", value: "12", unit: "months" },
  ];

  const withinFreeCash =
    typeof freeCash === "number" && freeCash > 0 && monthlySaving > 0 && monthlySaving <= freeCash;

  return (
    <div
      className="rounded-[20px] p-4 flex flex-col gap-3 text-right"
      style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: C.aquaSoft }}
          >
            <Calculator className="w-4 h-4" style={{ color: C.aquaDark }} />
          </div>
          <div>
            <h3 className="text-[14px] font-black leading-tight" style={{ color: C.text }}>
              حاسبة التوفير اليومي للهدف
            </h3>
            <p className="text-[11px]" style={{ color: C.muted }}>
              اعرف تحوّش كام كل يوم عشان توصل في الميعاد
            </p>
          </div>
        </div>
        {isCustomized ? (
          <button
            type="button"
            onClick={handleResetToDefault}
            title="استعادة الأرقام الافتراضية للخطة"
            className="text-[11px] font-bold px-2.5 py-1 rounded-[8px] cursor-pointer transition-opacity hover:opacity-80 shrink-0"
            style={{ color: C.purpleDark, backgroundColor: C.purpleSoft }}
          >
            استعادة الأصل
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold" style={{ color: C.muted }}>
            المبلغ المتبقي للهدف (ج.م)
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={remainingInput}
            onChange={(e) => setRemainingInput(e.target.value)}
            placeholder="مثال: 10000"
            className="h-11 rounded-[12px] px-3 text-sm font-black text-right tabular-nums outline-none focus:ring-2"
            style={{
              backgroundColor: C.background,
              border: `1px solid ${C.line}`,
              color: C.text,
            }}
          />
        </label>

        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-bold" style={{ color: C.muted }}>
            الفترة الزمنية
          </span>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              inputMode="numeric"
              aria-label="المدة الزمنية"
              value={durationInput}
              onChange={(e) => setDurationInput(e.target.value)}
              placeholder="6"
              className="flex-1 min-w-0 h-11 rounded-[12px] px-3 text-sm font-black text-right tabular-nums outline-none focus:ring-2"
              style={{
                backgroundColor: C.background,
                border: `1px solid ${C.line}`,
                color: C.text,
              }}
            />
            <div
              className="h-11 p-1 rounded-[12px] flex items-center gap-1 shrink-0"
              style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
            >
              <button
                type="button"
                onClick={() => setUnit("months")}
                className="h-full px-2.5 rounded-[9px] text-[11px] font-black cursor-pointer transition-colors"
                style={
                  unit === "months"
                    ? { backgroundColor: C.purple, color: "#FFFFFF" }
                    : { color: C.muted }
                }
              >
                شهر
              </button>
              <button
                type="button"
                onClick={() => setUnit("days")}
                className="h-full px-2.5 rounded-[9px] text-[11px] font-black cursor-pointer transition-colors"
                style={
                  unit === "days"
                    ? { backgroundColor: C.purple, color: "#FFFFFF" }
                    : { color: C.muted }
                }
              >
                يوم
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const active = durationInput.trim() === preset.value && unit === preset.unit;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setDurationInput(preset.value);
                setUnit(preset.unit);
              }}
              className="h-8 px-2.5 rounded-[10px] text-[11px] font-extrabold cursor-pointer transition-colors"
              style={
                active
                  ? { backgroundColor: C.aquaBtn, color: "#FFFFFF" }
                  : { backgroundColor: C.background, color: C.muted, border: `1px solid ${C.line}` }
              }
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {isValid ? (
        <div
          className="rounded-[16px] p-3.5 flex flex-col gap-2"
          style={{ backgroundColor: C.aquaSoft, border: `1px solid ${C.aquaBorder}` }}
        >
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <span className="text-xs font-black" style={{ color: C.aquaDark }}>
              محتاج توفّر يوميًا
            </span>
            <span className="text-[20px] font-black tabular-nums" style={{ color: C.text }}>
              {formatMoney(dailySaving)}
              <span className="text-xs font-bold mr-1" style={{ color: C.aquaDark }}>
                / يوم
              </span>
            </span>
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold pt-1.5"
            style={{ color: C.muted, borderTop: `1px solid ${C.aquaBorder}` }}
          >
            <span className="tabular-nums">أسبوعيًا: {formatMoney(weeklySaving)}</span>
            <span className="tabular-nums">شهريًا: {formatMoney(monthlySaving)}</span>
            <span className="tabular-nums">على مدار {totalDays.toLocaleString("en-US")} يوم</span>
          </div>

          {typeof freeCash === "number" ? (
            <p
              className="text-[11px] leading-[18px] font-bold"
              style={{ color: withinFreeCash ? C.aquaDark : C.amberText }}
            >
              {withinFreeCash
                ? `ممتاز — فائضك الشهري التقريبي (${formatMoney(freeCash)}) يغطي التوفير ده.`
                : `المطلوب شهريًا (${formatMoney(monthlySaving)}) أكبر من فائضك الحالي؛ جرّب تزوّد المدة أو تقلل من المصاريف اليومية.`}
            </p>
          ) : null}
        </div>
      ) : (
        <div
          className="rounded-[14px] px-3 py-2.5 text-xs font-semibold text-center"
          style={{ backgroundColor: C.background, color: C.muted }}
        >
          اكتب المبلغ المتبقي والفترة الزمنية عشان نحسب لك المطلوب توفيره يوميًا.
        </div>
      )}
    </div>
  );
}

function MonthComparisonCard({
  expenses,
  chartRef,
}: {
  expenses: Expense[];
  chartRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const nonEmptyMonths = useMemo(() => {
    const totals = new Map<string, number>();
    for (const exp of expenses) {
      const m = exp.date.slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(m)) {
        totals.set(m, roundMoney((totals.get(m) ?? 0) + exp.amount));
      }
    }
    return Array.from(totals.entries())
      .filter(([, total]) => total > 0)
      .map(([m]) => m)
      .sort()
      .reverse();
  }, [expenses]);

  const availableMonths = useMemo(() => {
    const monthSet = new Set<string>(nonEmptyMonths);
    const now = parseDateKey(todayKey());
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthSet.add(m);
    }
    return Array.from(monthSet).sort().reverse();
  }, [nonEmptyMonths]);

  const currentMonth = todayKey().slice(0, 7);
  const prevMonth = useMemo(() => {
    const now = parseDateKey(todayKey());
    const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }, []);

  const defaultMonthA = nonEmptyMonths[0] ?? availableMonths[0] ?? currentMonth;
  const defaultMonthB =
    nonEmptyMonths[1] ?? availableMonths.find((m) => m !== defaultMonthA) ?? prevMonth;

  const [monthA, setMonthA] = useState<string>(defaultMonthA);
  const [monthB, setMonthB] = useState<string>(defaultMonthB);
  const [viewMode, setViewMode] = useState<"chart" | "table">("chart");

  const formatMonthName = useCallback((mKey: string) => {
    const parts = mKey.split("-");
    if (parts.length < 2) return mKey;
    const y = parts[0];
    const m = Number(parts[1]) - 1;
    return `${ARABIC_MONTHS[m] ?? mKey} ${y}`;
  }, []);

  const comparison = useMemo(() => {
    const catMapA = new Map<string, number>();
    const catMapB = new Map<string, number>();
    let totalA = 0;
    let totalB = 0;

    for (const exp of expenses) {
      if (exp.date.startsWith(monthA)) {
        catMapA.set(exp.category, roundMoney((catMapA.get(exp.category) ?? 0) + exp.amount));
        totalA = roundMoney(totalA + exp.amount);
      }
      if (exp.date.startsWith(monthB)) {
        catMapB.set(exp.category, roundMoney((catMapB.get(exp.category) ?? 0) + exp.amount));
        totalB = roundMoney(totalB + exp.amount);
      }
    }

    const allCats = Array.from(new Set([...catMapA.keys(), ...catMapB.keys()]));
    const hasMissingMonth = totalA === 0 || totalB === 0;
    const diffTotal = hasMissingMonth ? 0 : roundMoney(totalA - totalB);
    const pctTotal =
      !hasMissingMonth && totalB > 0 ? Math.round(((totalA - totalB) / totalB) * 100) : null;

    const rows = allCats
      .map((category) => {
        const a = catMapA.get(category) ?? 0;
        const b = catMapB.get(category) ?? 0;
        const diff = roundMoney(a - b);
        const pct = b > 0 ? Math.round(((a - b) / b) * 100) : null;
        return { category, totalA: a, totalB: b, diff, pct };
      })
      .sort((x, y) => Math.max(y.totalA, y.totalB) - Math.max(x.totalA, x.totalB));

    return { totalA, totalB, diffTotal, pctTotal, rows, hasMissingMonth };
  }, [expenses, monthA, monthB]);

  const labelA = formatMonthName(monthA);
  const labelB = formatMonthName(monthB);

  return (
    <div
      className="rounded-[22px] p-4 flex flex-col gap-3.5 text-right"
      style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: C.purpleSoft }}
          >
            <ArrowLeftRight className="w-4 h-4" style={{ color: C.purple }} />
          </div>
          <div>
            <h3 className="text-[16px] font-black" style={{ color: C.text }}>
              مقارنة بين شهرين
            </h3>
            <p className="text-[11px]" style={{ color: C.muted }}>
              قارن مصروفاتك وتفاصيل الأبواب بين أي شهرين تختارهم
            </p>
          </div>
        </div>

        <div
          className="flex items-center gap-1 p-0.5 rounded-[10px]"
          style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
        >
          <button
            type="button"
            onClick={() => setViewMode("chart")}
            className="h-7 px-2.5 rounded-[8px] text-[11px] font-black cursor-pointer transition-colors"
            style={
              viewMode === "chart"
                ? { backgroundColor: C.purple, color: "#FFFFFF" }
                : { color: C.muted }
            }
          >
            مخطط بياني
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className="h-7 px-2.5 rounded-[8px] text-[11px] font-black cursor-pointer transition-colors"
            style={
              viewMode === "table"
                ? { backgroundColor: C.purple, color: "#FFFFFF" }
                : { color: C.muted }
            }
          >
            جدول الفروقات
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold flex items-center gap-1.5" style={{ color: C.purple }}>
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: C.purple }} />
            الشهر الأول (الأساس)
          </span>
          <select
            value={monthA}
            onChange={(e) => setMonthA(e.target.value)}
            className="h-10 rounded-[12px] px-3 text-xs font-black text-right outline-none cursor-pointer"
            style={{ backgroundColor: C.background, border: `1px solid ${C.line}`, color: C.text }}
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthName(m)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold flex items-center gap-1.5" style={{ color: C.aquaDark }}>
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: C.aqua }} />
            الشهر الثاني (المقارن به)
          </span>
          <select
            value={monthB}
            onChange={(e) => setMonthB(e.target.value)}
            className="h-10 rounded-[12px] px-3 text-xs font-black text-right outline-none cursor-pointer"
            style={{ backgroundColor: C.background, border: `1px solid ${C.line}`, color: C.text }}
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthName(m)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-[14px] p-2.5 text-center" style={{ backgroundColor: C.purpleSoft }}>
          <div className="text-[10px] font-bold truncate" style={{ color: C.purpleDark }}>
            {labelA}
          </div>
          <div className="text-xs font-black mt-1 tabular-nums" style={{ color: C.text }}>
            {formatMoney(comparison.totalA)}
          </div>
        </div>

        <div className="rounded-[14px] p-2.5 text-center" style={{ backgroundColor: C.aquaSoft }}>
          <div className="text-[10px] font-bold truncate" style={{ color: C.aquaDark }}>
            {labelB}
          </div>
          <div className="text-xs font-black mt-1 tabular-nums" style={{ color: C.text }}>
            {formatMoney(comparison.totalB)}
          </div>
        </div>

        <div className="rounded-[14px] p-2.5 text-center" style={{ backgroundColor: C.background }}>
          <div className="text-[10px] font-bold" style={{ color: C.muted }}>
            صافي الفرق
          </div>
          <div
            className="text-xs font-black mt-1 tabular-nums"
            style={{
              color: comparison.hasMissingMonth
                ? C.muted
                : comparison.diffTotal > 0
                  ? C.coral
                  : comparison.diffTotal < 0
                    ? C.aquaDark
                    : C.muted,
            }}
          >
            {comparison.hasMissingMonth
              ? "—"
              : comparison.diffTotal > 0
                ? `+${formatMoney(comparison.diffTotal)}`
                : comparison.diffTotal < 0
                  ? `-${formatMoney(Math.abs(comparison.diffTotal))}`
                  : "متطابق"}
          </div>
        </div>
      </div>

      <div
        className="rounded-[14px] px-3.5 py-2.5 text-xs font-black flex items-center justify-between gap-2"
        style={{
          backgroundColor: comparison.hasMissingMonth
            ? C.background
            : comparison.diffTotal > 0
              ? C.coralSoft
              : comparison.diffTotal < 0
                ? C.aquaSoft
                : C.background,
          color: comparison.hasMissingMonth
            ? C.muted
            : comparison.diffTotal > 0
              ? C.red
              : comparison.diffTotal < 0
                ? C.aquaDark
                : C.text,
        }}
      >
        <span>
          {comparison.totalA === 0 && comparison.totalB === 0
            ? "لا توجد مصروفات مسجلة في الشهرين المحددين حتى الآن."
            : comparison.totalB === 0
              ? `لسه مفيش مصروفات مسجلة في ${labelB} عشان نقارن بيها.`
              : comparison.totalA === 0
                ? `لسه مفيش مصروفات مسجلة في ${labelA} للمقارنة مع ${labelB}.`
                : comparison.diffTotal > 0
                  ? `صرفك في ${labelA} زاد بمقدار ${formatMoney(comparison.diffTotal)} عن ${labelB}${
                      comparison.pctTotal !== null ? ` (+${comparison.pctTotal}%)` : ""
                    }`
                  : comparison.diffTotal < 0
                    ? `عاش! وفرت في ${labelA} بمقدار ${formatMoney(Math.abs(comparison.diffTotal))} مقارنة بـ ${labelB}${
                        comparison.pctTotal !== null ? ` (-${Math.abs(comparison.pctTotal)}%)` : ""
                      }`
                    : `إجمالي الصرف متطابق تمامًا بين ${labelA} و ${labelB}`}
        </span>
      </div>

      {comparison.rows.length === 0 ? (
        <div className="py-6 text-center text-xs" style={{ color: C.muted }}>
          لا توجد مصروفات مسجلة في الشهرين المحددين حتى الآن.
        </div>
      ) : viewMode === "chart" ? (
        <div className="flex flex-col gap-2">
          <div ref={chartRef} className="h-[250px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparison.rows}
                margin={{ top: 12, right: 10, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.gridLine} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 10, fill: C.muted, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                />
                <YAxis
                  width={44}
                  tick={{ fontSize: 10, fill: C.muted }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val: number) =>
                    val >= 1000 ? `${Math.round(val / 1000)}k` : String(val)
                  }
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0]?.payload as
                      | { category: string; totalA: number; totalB: number; diff: number; pct: number | null }
                      | undefined;
                    if (!item) return null;
                    return (
                      <div
                        dir="rtl"
                        className="rounded-[12px] p-2.5 text-right shadow-md"
                        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
                      >
                        <div className="text-xs font-black" style={{ color: C.text }}>
                          {item.category}
                        </div>
                        <div className="text-[11px] font-bold mt-1" style={{ color: C.purple }}>
                          {labelA}: {formatMoney(item.totalA)}
                        </div>
                        <div className="text-[11px] font-bold" style={{ color: C.aquaDark }}>
                          {labelB}: {formatMoney(item.totalB)}
                        </div>
                        <div
                          className="text-[10px] font-black mt-1 pt-1"
                          style={{
                            borderTop: `1px solid ${C.divider}`,
                            color: item.diff > 0 ? C.coral : C.aquaDark,
                          }}
                        >
                          الفرق: {item.diff > 0 ? `+${formatMoney(item.diff)}` : item.diff < 0 ? `-${formatMoney(Math.abs(item.diff))}` : "متطابق"}
                          {item.pct !== null ? ` (${item.pct > 0 ? "+" : ""}${item.pct}%)` : ""}
                        </div>
                      </div>
                    );
                  }}
                />
                <Legend
                  verticalAlign="top"
                  align="right"
                  wrapperStyle={{ paddingBottom: 8, fontSize: 11, fontWeight: 700 }}
                  formatter={(val: string) => (val === "totalA" ? labelA : labelB)}
                />
                <Bar dataKey="totalA" name="totalA" fill={C.purple} radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="totalB" name="totalB" fill={C.aqua} radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="rounded-[14px] overflow-hidden" style={{ border: `1px solid ${C.line}` }}>
          <div
            className="grid grid-cols-4 p-2.5 text-[11px] font-black"
            style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
          >
            <div>الباب</div>
            <div className="text-center truncate">{labelA}</div>
            <div className="text-center truncate">{labelB}</div>
            <div className="text-left">الفرق والتغير</div>
          </div>
          <div>
            {comparison.rows.map((row, idx) => (
              <div
                key={row.category}
                className="grid grid-cols-4 p-2.5 text-xs items-center"
                style={{
                  backgroundColor: C.surface,
                  borderTop: idx > 0 ? `1px solid ${C.divider}` : undefined,
                }}
              >
                <div className="font-black truncate" style={{ color: C.text }}>
                  {row.category}
                </div>
                <div className="text-center tabular-nums font-bold" style={{ color: C.purple }}>
                  {formatMoney(row.totalA)}
                </div>
                <div className="text-center tabular-nums font-bold" style={{ color: C.aquaDark }}>
                  {formatMoney(row.totalB)}
                </div>
                <div
                  className="text-left tabular-nums text-[11px] font-black"
                  style={{
                    color: row.diff > 0 ? C.coral : row.diff < 0 ? C.aquaDark : C.muted,
                  }}
                >
                  {row.diff > 0
                    ? `+${formatMoney(row.diff)}`
                    : row.diff < 0
                      ? `-${formatMoney(Math.abs(row.diff))}`
                      : "متطابق"}
                  {row.pct !== null ? (
                    <span className="block text-[9px] font-bold opacity-80">
                      {row.pct > 0 ? `+${row.pct}%` : `${row.pct}%`}
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryView({
  expenses,
  monthTotal,
  effectiveMonthlySpend,
  runRateInfo,
  yearTotal,
  todayTotal,
  profile,
  plan,
  stage,
  categoryBudgets,
  categoryBudgetStatuses,
  progressLedger,
  onGoTracker,
  onGoPlan,
}: {
  expenses: Expense[];
  monthTotal: number;
  effectiveMonthlySpend: number;
  runRateInfo: MonthlyRunRateAnalysis;
  yearTotal: number;
  todayTotal: number;
  profile: FinancialProfile | null;
  plan: FinancialPlan | null;
  stage: ReturnType<typeof getStage>;
  categoryBudgets: CategoryBudgets;
  categoryBudgetStatuses: CategoryBudgetStatus[];
  progressLedger: ProgressLedgerEntry[];
  onGoTracker: () => void;
  onGoPlan: () => void;
}) {
  const savingsTimeline = useMemo(
    () => buildSavingsTimelineFromLedger(progressLedger, profile?.savings ?? 0),
    [progressLedger, profile?.savings],
  );
  const savingsTargetAmount = plan?.goalTarget ?? plan?.emergencyTarget ?? 0;
  const maxSavingsBalance = useMemo(
    () => savingsTimeline.points.reduce((max, p) => Math.max(max, p.balance), 0),
    [savingsTimeline.points],
  );
  const showSavingsTargetLine =
    savingsTargetAmount > 0 && savingsTargetAmount <= Math.max(maxSavingsBalance * 2, 1000);
  const currentMonth = todayKey().slice(0, 7);
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of expenses) {
      if (!item.date.startsWith(currentMonth)) continue;
      map.set(item.category, roundMoney((map.get(item.category) ?? 0) + item.amount));
    }
    return Array.from(map.entries())
      .map(([category, total]) => ({
        category,
        total,
        pct: monthTotal > 0 ? Math.round((total / monthTotal) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total)
      .map((row, index) => ({
        ...row,
        fill: CHART_COLORS[index % CHART_COLORS.length],
      }));
  }, [expenses, currentMonth, monthTotal]);

  const [trendRange, setTrendRange] = useState<6 | 12>(6);

  const monthlyTrend = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of expenses) {
      const month = item.date.slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(month)) continue;
      map.set(month, roundMoney((map.get(month) ?? 0) + item.amount));
    }

    const nowDate = parseDateKey(todayKey());
    const baseYear = nowDate.getFullYear();
    const baseMonth = nowDate.getMonth();
    const rows: { key: string; monthLabel: string; fullLabel: string; total: number }[] = [];

    for (let i = trendRange - 1; i >= 0; i--) {
      const d = new Date(baseYear, baseMonth - i, 1, 12, 0, 0);
      const y = d.getFullYear();
      const m = d.getMonth();
      const key = `${y}-${String(m + 1).padStart(2, "0")}`;
      const monthName = ARABIC_MONTHS[m] ?? key;
      rows.push({
        key,
        monthLabel: monthName,
        fullLabel: `${monthName} ${y}`,
        total: map.get(key) ?? 0,
      });
    }

    const activeMonths = rows.filter((r) => r.total > 0);
    const avg =
      activeMonths.length > 0
        ? roundMoney(activeMonths.reduce((acc, r) => acc + r.total, 0) / activeMonths.length)
        : 0;
    const peak = activeMonths.reduce<(typeof rows)[number] | null>(
      (best, cur) => (!best || cur.total > best.total ? cur : best),
      null,
    );
    const currentRow = rows[rows.length - 1];
    const prevRow = rows.length >= 2 ? rows[rows.length - 2] : null;
    const deltaPct =
      prevRow && prevRow.total > 0
        ? Math.round(((currentRow.total - prevRow.total) / prevRow.total) * 100)
        : null;

    return { rows, avg, peak, deltaPct };
  }, [expenses, trendRange]);

  const [summaryMode, setSummaryMode] = useState<"overview" | "annualTable" | "budgetHistory">(
    "overview",
  );
  const [annualSortDesc, setAnnualSortDesc] = useState(true);
  const [expandedAnnualMonth, setExpandedAnnualMonth] = useState<string | null>(null);
  const [budgetCompareRange, setBudgetCompareRange] = useState<3 | 6 | 12>(6);
  const [expandedBudgetCat, setExpandedBudgetCat] = useState<string | null>(null);

  const annualSummary = useMemo(() => {
    const monthAgg = new Map<
      string,
      { total: number; count: number; categories: Map<string, number> }
    >();

    for (const item of expenses) {
      const mKey = item.date.slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(mKey)) continue;
      let entry = monthAgg.get(mKey);
      if (!entry) {
        entry = { total: 0, count: 0, categories: new Map<string, number>() };
        monthAgg.set(mKey, entry);
      }
      entry.total = roundMoney(entry.total + item.amount);
      entry.count += 1;
      entry.categories.set(
        item.category,
        roundMoney((entry.categories.get(item.category) ?? 0) + item.amount),
      );
    }

    const nowDate = parseDateKey(todayKey());
    const baseYear = nowDate.getFullYear();
    const baseMonth = nowDate.getMonth();

    // Month 13 prior is computed solely as baseline for month #12 MoM comparison
    const prior13Date = new Date(baseYear, baseMonth - 12, 1, 12, 0, 0);
    const prior13Key = `${prior13Date.getFullYear()}-${String(prior13Date.getMonth() + 1).padStart(2, "0")}`;
    let prevMonthTotal = monthAgg.get(prior13Key)?.total ?? 0;

    const rawRows: {
      key: string;
      monthLabel: string;
      fullLabel: string;
      isCurrentMonth: boolean;
      total: number;
      count: number;
      categories: { category: string; total: number; pct: number }[];
      topCategory: { category: string; total: number; pct: number } | null;
      deltaAmount: number;
      deltaPct: number | null;
      incomeDiff: number | null;
    }[] = [];

    let annualTotal = 0;
    let totalCount = 0;

    for (let i = 11; i >= 0; i--) {
      const d = new Date(baseYear, baseMonth - i, 1, 12, 0, 0);
      const y = d.getFullYear();
      const m = d.getMonth();
      const key = `${y}-${String(m + 1).padStart(2, "0")}`;
      const monthName = ARABIC_MONTHS[m] ?? key;
      const agg = monthAgg.get(key);
      const total = agg?.total ?? 0;
      const count = agg?.count ?? 0;

      const cats = agg
        ? Array.from(agg.categories.entries())
            .map(([category, catTotal]) => ({
              category,
              total: catTotal,
              pct: total > 0 ? Math.round((catTotal / total) * 100) : 0,
            }))
            .sort((a, b) => b.total - a.total)
        : [];

      const deltaAmount = roundMoney(total - prevMonthTotal);
      const deltaPct =
        prevMonthTotal > 0 ? Math.round(((total - prevMonthTotal) / prevMonthTotal) * 100) : null;
      const incomeDiff =
        profile && profile.income > 0 ? roundMoney(profile.income - total) : null;

      rawRows.push({
        key,
        monthLabel: monthName,
        fullLabel: `${monthName} ${y}`,
        isCurrentMonth: key === currentMonth,
        total,
        count,
        categories: cats,
        topCategory: cats[0] ?? null,
        deltaAmount,
        deltaPct,
        incomeDiff,
      });

      annualTotal = roundMoney(annualTotal + total);
      totalCount += count;
      prevMonthTotal = total;
    }

    const rows = rawRows.map((row) => ({
      ...row,
      sharePct: annualTotal > 0 ? Math.round((row.total / annualTotal) * 100) : 0,
    }));

    const activeMonths = rows.filter((r) => r.total > 0);
    const activeAvg =
      activeMonths.length > 0 ? roundMoney(annualTotal / activeMonths.length) : 0;
    const twelveMonthAvg = roundMoney(annualTotal / 12);
    const maxMonthTotal = rows.reduce((max, r) => (r.total > max ? r.total : max), 0);
    const highestMonth = activeMonths.reduce<(typeof rows)[number] | null>(
      (best, cur) => (!best || cur.total > best.total ? cur : best),
      null,
    );
    const lowestMonth =
      activeMonths.length >= 2
        ? activeMonths.reduce<(typeof rows)[number] | null>(
            (best, cur) => (!best || cur.total < best.total ? cur : best),
            null,
          )
        : null;

    return {
      rows,
      annualTotal,
      totalCount,
      activeMonthsCount: activeMonths.length,
      activeAvg,
      twelveMonthAvg,
      maxMonthTotal,
      highestMonth,
      lowestMonth,
      periodStartLabel: rows[0]?.fullLabel ?? "",
      periodEndLabel: rows[rows.length - 1]?.fullLabel ?? "",
    };
  }, [expenses, profile, currentMonth]);

  const budgetHistory = useMemo(() => {
    const budgetedEntries = Object.entries(categoryBudgets)
      .filter(([, budget]) => typeof budget === "number" && Number.isFinite(budget) && budget > 0)
      .sort((a, b) => b[1] - a[1]);

    const nowDate = parseDateKey(todayKey());
    const baseYear = nowDate.getFullYear();
    const baseMonth = nowDate.getMonth();

    const months: {
      key: string;
      shortLabel: string;
      fullLabel: string;
      isCurrentMonth: boolean;
      hasActivity: boolean;
    }[] = [];

    const monthTotalAllCategories = new Map<string, number>();
    const monthCategorySpent = new Map<string, Map<string, number>>();

    for (const item of expenses) {
      const mKey = item.date.slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(mKey)) continue;
      monthTotalAllCategories.set(
        mKey,
        roundMoney((monthTotalAllCategories.get(mKey) ?? 0) + item.amount),
      );
      let catMap = monthCategorySpent.get(mKey);
      if (!catMap) {
        catMap = new Map<string, number>();
        monthCategorySpent.set(mKey, catMap);
      }
      catMap.set(item.category, roundMoney((catMap.get(item.category) ?? 0) + item.amount));
    }

    // Order newest first so the current month is immediately visible next to the sticky category column
    for (let i = 0; i < budgetCompareRange; i++) {
      const d = new Date(baseYear, baseMonth - i, 1, 12, 0, 0);
      const y = d.getFullYear();
      const m = d.getMonth();
      const key = `${y}-${String(m + 1).padStart(2, "0")}`;
      const monthName = ARABIC_MONTHS[m] ?? key;
      const totalAny = monthTotalAllCategories.get(key) ?? 0;
      months.push({
        key,
        shortLabel: monthName,
        fullLabel: `${monthName} ${y}`,
        isCurrentMonth: key === currentMonth,
        hasActivity: totalAny > 0,
      });
    }

    const evaluatedMonths = months.filter((m) => m.hasActivity);
    const totalCombinedBudget = roundMoney(
      budgetedEntries.reduce((acc, [, b]) => acc + b, 0),
    );

    const rows = budgetedEntries.map(([category, budget]) => {
      let compliantCount = 0;
      let exceededCount = 0;
      let sumEvaluatedSpent = 0;

      const cells = months.map((m) => {
        const spent = monthCategorySpent.get(m.key)?.get(category) ?? 0;
        const active = m.hasActivity || spent > 0;
        const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
        const diff = roundMoney(budget - spent);
        const status: "noData" | "ok" | "approaching" | "exceeded" = !active
          ? "noData"
          : spent > budget
            ? "exceeded"
            : spent >= budget * 0.8
              ? "approaching"
              : "ok";

        if (active) {
          sumEvaluatedSpent = roundMoney(sumEvaluatedSpent + spent);
          if (spent > budget) {
            exceededCount += 1;
          } else {
            compliantCount += 1;
          }
        }

        return {
          monthKey: m.key,
          monthLabel: m.fullLabel,
          isCurrentMonth: m.isCurrentMonth,
          spent,
          pct,
          diff,
          status,
        };
      });

      const evaluatedCount = compliantCount + exceededCount;
      const compliancePct =
        evaluatedCount > 0 ? Math.round((compliantCount / evaluatedCount) * 100) : null;
      const avgSpent =
        evaluatedCount > 0 ? roundMoney(sumEvaluatedSpent / evaluatedCount) : 0;

      return {
        category,
        budget,
        cells,
        compliantCount,
        exceededCount,
        evaluatedCount,
        compliancePct,
        avgSpent,
      };
    });

    const monthlyTotals = months.map((m) => {
      let spentSum = 0;
      for (const [cat] of budgetedEntries) {
        spentSum = roundMoney(spentSum + (monthCategorySpent.get(m.key)?.get(cat) ?? 0));
      }
      const active = m.hasActivity || spentSum > 0;
      const pct =
        totalCombinedBudget > 0 ? Math.round((spentSum / totalCombinedBudget) * 100) : 0;
      return {
        monthKey: m.key,
        spentSum,
        active,
        pct,
        exceeded: active && spentSum > totalCombinedBudget,
      };
    });

    let totalCompliantCells = 0;
    let totalEvaluatedCells = 0;
    for (const r of rows) {
      totalCompliantCells += r.compliantCount;
      totalEvaluatedCells += r.evaluatedCount;
    }

    const overallCompliancePct =
      totalEvaluatedCells > 0
        ? Math.round((totalCompliantCells / totalEvaluatedCells) * 100)
        : null;

    const evaluatedRows = rows.filter((r) => r.compliancePct !== null);
    const bestCategory = evaluatedRows.reduce<(typeof rows)[number] | null>((best, cur) => {
      if (!best) return cur;
      if ((cur.compliancePct ?? 0) !== (best.compliancePct ?? 0)) {
        return (cur.compliancePct ?? 0) > (best.compliancePct ?? 0) ? cur : best;
      }
      return cur.avgSpent / cur.budget < best.avgSpent / best.budget ? cur : best;
    }, null);

    const mostExceededCategory =
      evaluatedRows
        .filter((r) => r.exceededCount > 0)
        .sort((a, b) => b.exceededCount - a.exceededCount || b.avgSpent / b.budget - a.avgSpent / a.budget)[0] ??
      null;

    return {
      months,
      evaluatedMonthsCount: evaluatedMonths.length,
      rows,
      monthlyTotals,
      totalCombinedBudget,
      totalCompliantCells,
      totalEvaluatedCells,
      overallCompliancePct,
      bestCategory,
      mostExceededCategory,
    };
  }, [expenses, categoryBudgets, budgetCompareRange, currentMonth]);

  const freeCash = profile
    ? roundMoney(
        profile.income -
          Math.max(profile.monthlyEssentials, effectiveMonthlySpend) -
          profile.debtPayment,
      )
    : null;

  const donutChartRef = useRef<HTMLDivElement | null>(null);
  const trendChartRef = useRef<HTMLDivElement | null>(null);
  const comparisonChartRef = useRef<HTMLDivElement | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [pdfExported, setPdfExported] = useState(false);

  useEffect(() => {
    if (!pdfExported) return;
    const timer = window.setTimeout(() => setPdfExported(false), 3000);
    return () => window.clearTimeout(timer);
  }, [pdfExported]);

  const currentMonthLabel = useMemo(() => {
    const parts = currentMonth.split("-");
    if (parts.length < 2) return currentMonth;
    const mIdx = Number(parts[1]) - 1;
    return `${ARABIC_MONTHS[mIdx] ?? currentMonth} ${parts[0]}`;
  }, [currentMonth]);

  const handleExportPdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const { captureRechartsSvgAsPng, exportMonthlySummaryPdf } = await import("./lib/pdfReport");
      const [donutChart, trendChart, comparisonChart] = await Promise.all([
        captureRechartsSvgAsPng(donutChartRef.current),
        captureRechartsSvgAsPng(trendChartRef.current),
        captureRechartsSvgAsPng(comparisonChartRef.current),
      ]);

      const monthExpenses = expenses.filter((item) => item.date.startsWith(currentMonth));
      const deltaLabel =
        monthlyTrend.deltaPct === null
          ? "—"
          : monthlyTrend.deltaPct === 0
            ? "نفس الصرف"
            : `${monthlyTrend.deltaPct > 0 ? "+" : ""}${monthlyTrend.deltaPct}%`;

      const ok = await exportMonthlySummaryPdf({
        monthKey: currentMonth,
        monthLabel: currentMonthLabel,
        generatedDateLabel: formatShortArabicDate(todayKey()),
        todayTotal,
        monthTotal,
        yearTotal,
        profile,
        plan,
        stage,
        freeCash,
        categoryBreakdown,
        categoryBudgetStatuses,
        monthlyTrendStats: {
          rangeMonths: trendRange,
          avg: monthlyTrend.avg,
          peakLabel: monthlyTrend.peak ? monthlyTrend.peak.monthLabel : "—",
          deltaLabel,
        },
        monthExpenses,
        donutChart,
        trendChart,
        comparisonChart,
      });
      if (ok) {
        setPdfExported(true);
      }
    } catch (err) {
      console.error("PDF export error:", err);
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      <div
        role="tablist"
        aria-label="وضع عرض الملخص المالي"
        className="grid grid-cols-3 gap-1 p-1 rounded-[16px]"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={summaryMode === "overview"}
          onClick={() => setSummaryMode("overview")}
          className="min-h-[40px] px-1.5 rounded-[12px] text-[11px] sm:text-xs font-black cursor-pointer transition-colors"
          style={
            summaryMode === "overview"
              ? { backgroundColor: C.purple, color: "#FFFFFF" }
              : { color: C.muted }
          }
        >
          نظرة عامة
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={summaryMode === "annualTable"}
          onClick={() => setSummaryMode("annualTable")}
          className="min-h-[40px] px-1.5 rounded-[12px] text-[11px] sm:text-xs font-black cursor-pointer transition-colors"
          style={
            summaryMode === "annualTable"
              ? { backgroundColor: C.purple, color: "#FFFFFF" }
              : { color: C.muted }
          }
        >
          جدول 12 شهر
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={summaryMode === "budgetHistory"}
          onClick={() => setSummaryMode("budgetHistory")}
          className="min-h-[40px] px-1.5 rounded-[12px] text-[11px] sm:text-xs font-black cursor-pointer transition-colors"
          style={
            summaryMode === "budgetHistory"
              ? { backgroundColor: C.purple, color: "#FFFFFF" }
              : { color: C.muted }
          }
        >
          التزام الميزانيات
        </button>
      </div>

      {summaryMode === "budgetHistory" ? (
        <>
          <div
            className="rounded-[22px] p-4 flex flex-col gap-3"
            style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
          >
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <div className="text-[11px] font-black" style={{ color: C.purpleDark }}>
                  متابعة الانضباط المالي
                </div>
                <h2 className="text-[18px] font-black" style={{ color: C.text }}>
                  الالتزام بميزانيات التصنيفات عبر الزمن
                </h2>
                <div className="text-[11px] font-bold mt-0.5" style={{ color: C.muted }}>
                  مقارنة الصرف الفعلي مقابل الحد الشهري لكل تصنيف
                </div>
              </div>

              <div
                className="flex items-center gap-1 p-0.5 rounded-[10px]"
                style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
              >
                {([3, 6, 12] as const).map((mCount) => {
                  const active = budgetCompareRange === mCount;
                  return (
                    <button
                      key={mCount}
                      type="button"
                      onClick={() => setBudgetCompareRange(mCount)}
                      className="h-8 px-2.5 rounded-[8px] text-[11px] font-black cursor-pointer transition-colors"
                      style={
                        active
                          ? { backgroundColor: C.purple, color: "#FFFFFF" }
                          : { color: C.muted }
                      }
                    >
                      {mCount === 12 ? "سنة" : `${mCount} شهور`}
                    </button>
                  );
                })}
              </div>
            </div>

            {budgetHistory.rows.length === 0 ? (
              <div className="py-5 flex flex-col items-center text-center gap-2.5">
                <p className="text-xs leading-[20px] max-w-[320px]" style={{ color: C.muted }}>
                  لسه مفيش ميزانيات شهرية محددة للتصنيفات. حدد ميزانية لأي تصنيف من «مصروفاتي»
                  عشان تتابع التزامك هنا عبر الشهور.
                </p>
                <button
                  type="button"
                  onClick={onGoTracker}
                  className="h-10 px-4 rounded-[12px] text-xs font-black text-white cursor-pointer"
                  style={{ backgroundColor: C.purple }}
                >
                  ضبط ميزانيات التصنيفات
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-[14px] p-2.5 text-right" style={{ backgroundColor: C.background }}>
                  <div className="text-[10px] font-bold" style={{ color: C.muted }}>
                    معدل الالتزام العام
                  </div>
                  <div
                    className="text-sm font-black mt-1 tabular-nums"
                    style={{
                      color:
                        budgetHistory.overallCompliancePct === null
                          ? C.muted
                          : budgetHistory.overallCompliancePct >= 80
                            ? C.aquaDark
                            : budgetHistory.overallCompliancePct >= 50
                              ? C.amberText
                              : C.red,
                    }}
                  >
                    {budgetHistory.overallCompliancePct === null
                      ? "—"
                      : `${budgetHistory.overallCompliancePct}%`}
                  </div>
                  <div className="text-[10px] font-bold mt-0.5 tabular-nums" style={{ color: C.muted }}>
                    {budgetHistory.totalEvaluatedCells > 0
                      ? `${budgetHistory.totalCompliantCells} من ${budgetHistory.totalEvaluatedCells}`
                      : "لا توجد شهور نشطة"}
                  </div>
                </div>

                <div className="rounded-[14px] p-2.5 text-right" style={{ backgroundColor: C.background }}>
                  <div className="text-[10px] font-bold" style={{ color: C.muted }}>
                    الأكثر التزاماً
                  </div>
                  <div className="text-xs font-black mt-1 truncate" style={{ color: C.aquaDark }}>
                    {budgetHistory.bestCategory ? budgetHistory.bestCategory.category : "—"}
                  </div>
                  <div className="text-[10px] font-bold mt-0.5 tabular-nums" style={{ color: C.muted }}>
                    {budgetHistory.bestCategory
                      ? `التزام ${budgetHistory.bestCategory.compliancePct}%`
                      : "—"}
                  </div>
                </div>

                <div className="rounded-[14px] p-2.5 text-right" style={{ backgroundColor: C.background }}>
                  <div className="text-[10px] font-bold" style={{ color: C.muted }}>
                    الأكثر تجاوزاً
                  </div>
                  <div
                    className="text-xs font-black mt-1 truncate"
                    style={{ color: budgetHistory.mostExceededCategory ? C.red : C.aquaDark }}
                  >
                    {budgetHistory.mostExceededCategory
                      ? budgetHistory.mostExceededCategory.category
                      : "لا يوجد تجاوز"}
                  </div>
                  <div className="text-[10px] font-bold mt-0.5 tabular-nums" style={{ color: C.muted }}>
                    {budgetHistory.mostExceededCategory
                      ? `تجاوز ${budgetHistory.mostExceededCategory.exceededCount} شهر`
                      : "أداء ممتاز"}
                  </div>
                </div>
              </div>
            )}
          </div>

          {budgetHistory.rows.length > 0 ? (
            <div
              className="rounded-[22px] overflow-hidden"
              style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
            >
              <div
                className="px-4 py-3 flex items-center justify-between gap-2 flex-wrap"
                style={{ borderBottom: `1px solid ${C.line}` }}
              >
                <div>
                  <h3 className="text-[15px] font-black" style={{ color: C.text }}>
                    جدول مقارنة الميزانيات ({budgetCompareRange === 12 ? "آخر سنة" : `آخر ${budgetCompareRange} شهور`})
                  </h3>
                  <p className="text-[10px] font-bold mt-0.5" style={{ color: C.muted }}>
                    اضغط على أي تصنيف لعرض تفاصيل الفرق لكل شهر · يُحتسب الالتزام للشهور المسجل فيها مصروفات
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onGoTracker}
                  className="h-8 px-2.5 rounded-[10px] text-[11px] font-black cursor-pointer hover:opacity-90 shrink-0"
                  style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
                >
                  تعديل الحدود
                </button>
              </div>

              <div className="w-full overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr
                      className="text-[11px] font-black"
                      style={{
                        backgroundColor: C.background,
                        color: C.muted,
                        borderBottom: `1px solid ${C.line}`,
                      }}
                    >
                      <th
                        className="sticky right-0 z-10 py-2.5 pr-4 pl-3 font-black min-w-[132px]"
                        style={{ backgroundColor: C.background, borderLeft: `1px solid ${C.divider}` }}
                      >
                        التصنيف والحد
                      </th>
                      {budgetHistory.months.map((m) => (
                        <th
                          key={m.key}
                          className="py-2.5 px-2.5 font-black text-center min-w-[82px]"
                          style={{
                            color: m.isCurrentMonth ? C.purpleDark : C.muted,
                          }}
                        >
                          <div>{m.shortLabel}</div>
                          <div className="text-[9px] font-bold opacity-80">
                            {m.isCurrentMonth ? "الحالي" : m.key.slice(0, 4)}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {budgetHistory.rows.map((row) => {
                      const isExpanded = expandedBudgetCat === row.category;
                      return (
                        <React.Fragment key={row.category}>
                          <tr
                            onClick={() =>
                              setExpandedBudgetCat((prev) =>
                                prev === row.category ? null : row.category,
                              )
                            }
                            style={{
                              borderTop: `1px solid ${C.divider}`,
                              backgroundColor: isExpanded ? C.background : "transparent",
                              cursor: "pointer",
                            }}
                          >
                            <td
                              className="sticky right-0 z-10 py-3 pr-4 pl-3 align-top"
                              style={{
                                backgroundColor: isExpanded ? C.background : C.surface,
                                borderLeft: `1px solid ${C.divider}`,
                              }}
                            >
                              <div className="flex items-center gap-1">
                                <ChevronDown
                                  className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                  style={{ color: C.purpleDark }}
                                />
                                <span className="text-xs font-black truncate max-w-[100px]" style={{ color: C.text }}>
                                  {row.category}
                                </span>
                              </div>
                              <div className="text-[10px] font-bold tabular-nums mt-0.5" style={{ color: C.muted }}>
                                الحد: {formatMoney(row.budget)}
                              </div>
                              {row.compliancePct !== null ? (
                                <div
                                  className="text-[10px] font-black tabular-nums mt-0.5"
                                  style={{
                                    color:
                                      row.compliancePct >= 80
                                        ? C.aquaDark
                                        : row.compliancePct >= 50
                                          ? C.amberText
                                          : C.red,
                                  }}
                                >
                                  التزام {row.compliantCount}/{row.evaluatedCount} ({row.compliancePct}%)
                                </div>
                              ) : null}
                            </td>

                            {row.cells.map((cell) => {
                              const statusColor =
                                cell.status === "noData"
                                  ? C.muted
                                  : cell.status === "exceeded"
                                    ? C.red
                                    : cell.status === "approaching"
                                      ? C.amberText
                                      : C.aquaDark;
                              const cellBg =
                                cell.status === "exceeded"
                                  ? C.coralSoft
                                  : cell.isCurrentMonth
                                    ? C.purpleSoft
                                    : "transparent";

                              return (
                                <td
                                  key={cell.monthKey}
                                  className="py-2.5 px-2 text-center align-middle"
                                  style={{ backgroundColor: cellBg }}
                                >
                                  {cell.status === "noData" ? (
                                    <span className="text-xs font-bold" style={{ color: C.muted }}>
                                      —
                                    </span>
                                  ) : (
                                    <div className="flex flex-col items-center gap-0.5">
                                      <span
                                        className="text-[11px] font-black tabular-nums"
                                        style={{ color: C.text }}
                                      >
                                        {new Intl.NumberFormat("ar-EG-u-nu-latn", {
                                          maximumFractionDigits: 2,
                                        }).format(cell.spent)}
                                      </span>
                                      <span
                                        className="text-[10px] font-black tabular-nums"
                                        style={{ color: statusColor }}
                                      >
                                        {cell.pct}% {cell.status === "exceeded" ? "×" : "✓"}
                                      </span>
                                      <div
                                        className="w-11 h-1 rounded-full overflow-hidden mt-0.5"
                                        style={{ backgroundColor: C.background }}
                                      >
                                        <div
                                          className="h-1 rounded-full"
                                          style={{
                                            width: `${Math.min(100, Math.max(cell.spent > 0 ? 8 : 0, cell.pct))}%`,
                                            backgroundColor: statusColor,
                                          }}
                                        />
                                      </div>
                                    </div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>

                          {isExpanded ? (
                            <tr style={{ backgroundColor: C.background }}>
                              <td colSpan={1 + budgetHistory.months.length} className="px-4 py-3">
                                <div
                                  className="rounded-[14px] p-3 flex flex-col gap-2"
                                  style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
                                >
                                  <div className="flex items-center justify-between gap-2 text-[11px] font-black flex-wrap">
                                    <span style={{ color: C.purpleDark }}>
                                      سجل «{row.category}» (الحد الشهري: {formatMoney(row.budget)})
                                    </span>
                                    <span className="tabular-nums" style={{ color: C.muted }}>
                                      متوسط الصرف: {formatMoney(row.avgSpent)}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                    {row.cells
                                      .filter((c) => c.status !== "noData")
                                      .map((cell) => {
                                        const cColor =
                                          cell.status === "exceeded"
                                            ? C.red
                                            : cell.status === "approaching"
                                              ? C.amberText
                                              : C.aquaDark;
                                        return (
                                          <div
                                            key={cell.monthKey}
                                            className="rounded-[10px] px-2.5 py-2 flex items-center justify-between gap-2 text-[11px]"
                                            style={{ backgroundColor: C.background }}
                                          >
                                            <div>
                                              <div className="font-black" style={{ color: C.text }}>
                                                {cell.monthLabel}
                                              </div>
                                              <div className="text-[10px] font-bold tabular-nums" style={{ color: C.muted }}>
                                                {formatMoney(cell.spent)} ({cell.pct}%)
                                              </div>
                                            </div>
                                            <span className="font-black tabular-nums shrink-0" style={{ color: cColor }}>
                                              {cell.diff < 0
                                                ? `تجاوز ${formatMoney(Math.abs(cell.diff))}`
                                                : `وفر ${formatMoney(cell.diff)}`}
                                            </span>
                                          </div>
                                        );
                                      })}
                                    {row.evaluatedCount === 0 ? (
                                      <div className="text-[11px] font-bold" style={{ color: C.muted }}>
                                        لا توجد شهور نشطة مسجلة في هذه الفترة.
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : null}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr
                      style={{
                        backgroundColor: C.background,
                        borderTop: `1.5px solid ${C.line}`,
                      }}
                    >
                      <td
                        className="sticky right-0 z-10 py-3 pr-4 pl-3 text-xs font-black"
                        style={{ backgroundColor: C.background, borderLeft: `1px solid ${C.divider}`, color: C.text }}
                      >
                        <div>إجمالي الحدود</div>
                        <div className="text-[10px] font-bold tabular-nums" style={{ color: C.purpleDark }}>
                          {formatMoney(budgetHistory.totalCombinedBudget)}
                        </div>
                      </td>
                      {budgetHistory.monthlyTotals.map((mTotal) => (
                        <td key={mTotal.monthKey} className="py-2.5 px-2 text-center align-middle">
                          {!mTotal.active ? (
                            <span className="text-xs font-bold" style={{ color: C.muted }}>
                              —
                            </span>
                          ) : (
                            <div className="flex flex-col items-center">
                              <span
                                className="text-[11px] font-black tabular-nums"
                                style={{ color: mTotal.exceeded ? C.red : C.aquaDark }}
                              >
                                {new Intl.NumberFormat("ar-EG-u-nu-latn", {
                                  maximumFractionDigits: 2,
                                }).format(mTotal.spentSum)}
                              </span>
                              <span
                                className="text-[10px] font-bold tabular-nums"
                                style={{ color: mTotal.exceeded ? C.red : C.muted }}
                              >
                                {mTotal.pct}%
                              </span>
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          ) : null}
        </>
      ) : summaryMode === "annualTable" ? (
        <>
          <div
            className="rounded-[22px] p-4 flex flex-col gap-3"
            style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
          >
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <div className="text-[11px] font-black" style={{ color: C.purpleDark }}>
                  تحليل الأداء السنوي
                </div>
                <h2 className="text-[18px] font-black" style={{ color: C.text }}>
                  مصروفات الـ 12 شهرًا الماضية
                </h2>
                <div className="text-[11px] font-bold mt-0.5" style={{ color: C.muted }}>
                  من {annualSummary.periodStartLabel} إلى {annualSummary.periodEndLabel}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAnnualSortDesc((prev) => !prev)}
                className="min-h-[38px] px-3 rounded-[11px] inline-flex items-center gap-1.5 text-xs font-black cursor-pointer transition-opacity hover:opacity-85 shrink-0"
                style={{
                  backgroundColor: C.background,
                  border: `1px solid ${C.line}`,
                  color: C.text,
                }}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" style={{ color: C.purple }} />
                <span>{annualSortDesc ? "الأحدث أولاً" : "الأقدم أولاً"}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[14px] p-3 text-right" style={{ backgroundColor: C.background }}>
                <div className="text-[10px] font-bold" style={{ color: C.muted }}>
                  إجمالي الـ 12 شهر
                </div>
                <div className="text-sm font-black mt-1 tabular-nums" style={{ color: C.purpleDark }}>
                  {formatMoney(annualSummary.annualTotal)}
                </div>
                <div className="text-[10px] font-bold mt-0.5" style={{ color: C.muted }}>
                  {annualSummary.totalCount} عملية مسجلة
                </div>
              </div>

              <div className="rounded-[14px] p-3 text-right" style={{ backgroundColor: C.background }}>
                <div className="text-[10px] font-bold" style={{ color: C.muted }}>
                  المتوسط الشهري الفعلي
                </div>
                <div className="text-sm font-black mt-1 tabular-nums" style={{ color: C.text }}>
                  {formatMoney(annualSummary.activeAvg)}
                </div>
                <div className="text-[10px] font-bold mt-0.5" style={{ color: C.muted }}>
                  عبر {annualSummary.activeMonthsCount} من 12 شهر
                </div>
              </div>

              <div className="rounded-[14px] p-3 text-right" style={{ backgroundColor: C.background }}>
                <div className="text-[10px] font-bold" style={{ color: C.muted }}>
                  أعلى شهر صرفاً
                </div>
                <div className="text-xs font-black mt-1 truncate" style={{ color: C.coral }}>
                  {annualSummary.highestMonth ? annualSummary.highestMonth.fullLabel : "—"}
                </div>
                <div className="text-[11px] font-black mt-0.5 tabular-nums" style={{ color: C.text }}>
                  {annualSummary.highestMonth ? formatMoney(annualSummary.highestMonth.total) : "لا يوجد"}
                </div>
              </div>

              <div className="rounded-[14px] p-3 text-right" style={{ backgroundColor: C.background }}>
                <div className="text-[10px] font-bold" style={{ color: C.muted }}>
                  أقل شهر صرفاً
                </div>
                <div className="text-xs font-black mt-1 truncate" style={{ color: C.aquaDark }}>
                  {annualSummary.lowestMonth ? annualSummary.lowestMonth.fullLabel : "—"}
                </div>
                <div className="text-[11px] font-black mt-0.5 tabular-nums" style={{ color: C.text }}>
                  {annualSummary.lowestMonth
                    ? formatMoney(annualSummary.lowestMonth.total)
                    : annualSummary.activeMonthsCount === 1
                      ? "شهر نشط واحد"
                      : "لا يوجد"}
                </div>
              </div>
            </div>
          </div>

          <div
            className="rounded-[22px] overflow-hidden"
            style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
          >
            <div
              className="px-4 py-3 flex items-center justify-between gap-2"
              style={{ borderBottom: `1px solid ${C.line}` }}
            >
              <h3 className="text-[15px] font-black" style={{ color: C.text }}>
                الجدول التفصيلي الشهري
              </h3>
              <span className="text-[11px] font-bold" style={{ color: C.muted }}>
                اضغط على أي شهر للتفاصيل
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr
                    className="text-[11px] font-black"
                    style={{
                      backgroundColor: C.background,
                      color: C.muted,
                      borderBottom: `1px solid ${C.line}`,
                    }}
                  >
                    <th className="py-2.5 pr-4 pl-2 font-black">الشهر</th>
                    <th className="py-2.5 px-2 font-black text-center">التغيّر الشهري</th>
                    <th className="py-2.5 pl-4 pr-2 font-black text-left">الإجمالي</th>
                  </tr>
                </thead>
                <tbody>
                  {(annualSortDesc ? [...annualSummary.rows].reverse() : annualSummary.rows).map(
                    (row) => {
                      const isExpanded = expandedAnnualMonth === row.key;
                      const barPct =
                        annualSummary.maxMonthTotal > 0 && row.total > 0
                          ? Math.max(6, Math.round((row.total / annualSummary.maxMonthTotal) * 100))
                          : 0;
                      const avgDiff =
                        annualSummary.activeAvg > 0 && row.total > 0
                          ? roundMoney(row.total - annualSummary.activeAvg)
                          : null;

                      return (
                        <React.Fragment key={row.key}>
                          <tr
                            onClick={() => {
                              if (row.count === 0) return;
                              setExpandedAnnualMonth((prev) => (prev === row.key ? null : row.key));
                            }}
                            style={{
                              borderTop: `1px solid ${C.divider}`,
                              backgroundColor: isExpanded
                                ? C.background
                                : row.isCurrentMonth
                                  ? C.purpleSoft
                                  : "transparent",
                              cursor: row.count > 0 ? "pointer" : "default",
                            }}
                          >
                            <td className="py-3 pr-4 pl-2 align-top">
                              <div className="flex items-center gap-1.5">
                                {row.count > 0 ? (
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                                      isExpanded ? "rotate-180" : ""
                                    }`}
                                    style={{ color: C.purpleDark }}
                                  />
                                ) : null}
                                <span
                                  className="text-xs font-black"
                                  style={{ color: row.count > 0 ? C.text : C.muted }}
                                >
                                  {row.fullLabel}
                                </span>
                                {row.isCurrentMonth ? (
                                  <span className="text-[10px] font-black" style={{ color: C.purpleDark }}>
                                    · الحالي
                                  </span>
                                ) : null}
                              </div>
                              <div className="text-[10px] font-bold mt-0.5" style={{ color: C.muted }}>
                                {row.count > 0 && row.topCategory
                                  ? `${row.count} عملية · الأعلى: ${row.topCategory.category}`
                                  : "بدون مصروفات"}
                              </div>
                            </td>

                            <td className="py-3 px-2 text-center align-top">
                              <div
                                className="text-[11px] font-black tabular-nums"
                                style={{
                                  color:
                                    row.deltaPct === null
                                      ? C.muted
                                      : row.deltaPct > 0
                                        ? C.coral
                                        : row.deltaPct < 0
                                          ? C.aquaDark
                                          : C.muted,
                                }}
                              >
                                {row.deltaPct === null
                                  ? "—"
                                  : row.deltaPct === 0
                                    ? "نفس الصرف"
                                    : `${row.deltaPct > 0 ? "+" : ""}${row.deltaPct}%`}
                              </div>
                              {row.incomeDiff !== null && row.count > 0 ? (
                                <div
                                  className="text-[10px] font-bold tabular-nums mt-0.5"
                                  style={{ color: row.incomeDiff < 0 ? C.red : C.aquaDark }}
                                >
                                  {row.incomeDiff < 0
                                    ? `عجز ${formatMoney(Math.abs(row.incomeDiff))}`
                                    : `توفير ${formatMoney(row.incomeDiff)}`}
                                </div>
                              ) : null}
                            </td>

                            <td className="py-3 pl-4 pr-2 text-left align-top">
                              <div
                                className="text-xs font-black tabular-nums"
                                style={{ color: row.total > 0 ? C.text : C.muted }}
                              >
                                {formatMoney(row.total)}
                              </div>
                              {barPct > 0 ? (
                                <div className="mt-1.5 flex items-center justify-end gap-1.5">
                                  <span className="text-[10px] font-bold tabular-nums" style={{ color: C.muted }}>
                                    {row.sharePct}%
                                  </span>
                                  <div
                                    className="w-16 h-1.5 rounded-full overflow-hidden"
                                    style={{ backgroundColor: C.background }}
                                  >
                                    <div
                                      className="h-1.5 rounded-full"
                                      style={{
                                        width: `${barPct}%`,
                                        backgroundColor: row.isCurrentMonth ? C.coral : C.purple,
                                      }}
                                    />
                                  </div>
                                </div>
                              ) : null}
                            </td>
                          </tr>

                          {isExpanded ? (
                            <tr style={{ backgroundColor: C.background }}>
                              <td colSpan={3} className="px-4 pb-3.5 pt-1">
                                <div
                                  className="rounded-[14px] p-3 flex flex-col gap-2"
                                  style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
                                >
                                  <div className="flex items-center justify-between gap-2 text-[11px] font-black">
                                    <span style={{ color: C.purpleDark }}>
                                      تفاصيل تصنيفات {row.fullLabel}
                                    </span>
                                    {avgDiff !== null ? (
                                      <span
                                        className="tabular-nums"
                                        style={{ color: avgDiff > 0 ? C.coral : C.aquaDark }}
                                      >
                                        {avgDiff === 0
                                          ? "مطابق للمتوسط"
                                          : avgDiff > 0
                                            ? `أعلى من المتوسط بـ ${formatMoney(avgDiff)}`
                                            : `أقل من المتوسط بـ ${formatMoney(Math.abs(avgDiff))}`}
                                      </span>
                                    ) : null}
                                  </div>

                                  <div className="flex flex-col gap-1.5">
                                    {row.categories.map((cat, cIdx) => (
                                      <div key={cat.category} className="flex flex-col gap-1">
                                        <div className="flex items-center justify-between text-[11px] gap-2">
                                          <span className="font-bold truncate" style={{ color: C.text }}>
                                            {cat.category}
                                          </span>
                                          <span
                                            className="font-black tabular-nums shrink-0"
                                            style={{ color: C.muted }}
                                          >
                                            {formatMoney(cat.total)} · {cat.pct}%
                                          </span>
                                        </div>
                                        <div
                                          className="h-1.5 rounded-full overflow-hidden"
                                          style={{ backgroundColor: C.background }}
                                        >
                                          <div
                                            className="h-1.5 rounded-full"
                                            style={{
                                              width: `${Math.max(4, cat.pct)}%`,
                                              backgroundColor: CHART_COLORS[cIdx % CHART_COLORS.length],
                                            }}
                                          />
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : null}
                        </React.Fragment>
                      );
                    },
                  )}
                </tbody>
                <tfoot>
                  <tr
                    style={{
                      backgroundColor: C.background,
                      borderTop: `1.5px solid ${C.line}`,
                    }}
                  >
                    <td className="py-3 pr-4 pl-2 text-xs font-black" style={{ color: C.text }}>
                      الإجمالي (12 شهر)
                    </td>
                    <td
                      className="py-3 px-2 text-center text-[11px] font-bold tabular-nums"
                      style={{ color: C.muted }}
                    >
                      متوسط {formatMoney(annualSummary.twelveMonthAvg)}/شهر
                    </td>
                    <td
                      className="py-3 pl-4 pr-2 text-left text-xs font-black tabular-nums"
                      style={{ color: C.purpleDark }}
                    >
                      {formatMoney(annualSummary.annualTotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {annualSummary.totalCount === 0 ? (
              <div
                className="p-4 flex flex-col items-center text-center gap-2"
                style={{ borderTop: `1px solid ${C.line}` }}
              >
                <p className="text-xs" style={{ color: C.muted }}>
                  ابدأ بتسجيل مصروفاتك لتظهر المقارنة الشهرية هنا.
                </p>
                <button
                  type="button"
                  onClick={onGoTracker}
                  className="h-10 px-4 rounded-[12px] text-xs font-black text-white cursor-pointer"
                  style={{ backgroundColor: C.aquaBtn }}
                >
                  سجّل أول مصروف
                </button>
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <div
            className="rounded-[22px] p-4 flex flex-col gap-3"
            style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="text-[11px] font-black" style={{ color: C.purpleDark }}>
                  ملخصك المالي
                </div>
                <h2 className="text-[19px] font-black" style={{ color: C.text }}>
                  {profile ? stageLabel(stage) : "صرفك بالأرقام"}
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                {!profile ? (
                  <button
                    type="button"
                    onClick={onGoPlan}
                    className="h-9 px-3 rounded-[11px] text-xs font-black cursor-pointer"
                    style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
                  >
                    اعمل خطة
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handleExportPdf()}
                  disabled={exportingPdf || (expenses.length === 0 && !profile)}
                  aria-label="تصدير التقرير المالي الشهري بصيغة PDF"
                  title="حفظ أو مشاركة التقرير المالي الشهري بصيغة PDF"
                  className="h-9 px-3 rounded-[11px] flex items-center gap-1.5 text-xs font-black text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-opacity hover:opacity-90 shrink-0"
                  style={{ backgroundColor: pdfExported ? C.aquaBtn : C.purple }}
                >
                  {exportingPdf ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : pdfExported ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {exportingPdf ? "جاري التجهيز..." : pdfExported ? "تم تحميل PDF" : "تصدير PDF"}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-[14px] p-2.5 text-center" style={{ backgroundColor: C.background }}>
                <div className="text-[10px]" style={{ color: C.muted }}>
                  اليوم
                </div>
            <div className="text-xs font-black mt-1 tabular-nums" style={{ color: C.text }}>
              {formatMoney(todayTotal)}
            </div>
          </div>
          <div className="rounded-[14px] p-2.5 text-center" style={{ backgroundColor: C.background }}>
            <div className="text-[10px]" style={{ color: C.muted }}>
              الشهر
            </div>
            <div className="text-xs font-black mt-1 tabular-nums" style={{ color: C.coral }}>
              {formatMoney(monthTotal)}
            </div>
          </div>
          <div className="rounded-[14px] p-2.5 text-center" style={{ backgroundColor: C.background }}>
            <div className="text-[10px]" style={{ color: C.muted }}>
              السنة
            </div>
            <div className="text-xs font-black mt-1 tabular-nums" style={{ color: C.purpleDark }}>
              {formatMoney(yearTotal)}
            </div>
          </div>
        </div>

        {profile && freeCash !== null ? (
          <div className="pt-1 flex flex-col">
            <ReportRow label="الدخل الشهري" value={formatMoney(profile.income)} />
            {runRateInfo.isRunRateProjected && runRateInfo.projectedMonthlyTotal > monthTotal ? (
              <ReportRow
                label="معدل الصرف المتوقع للشهر"
                value={formatMoney(runRateInfo.projectedMonthlyTotal)}
              />
            ) : null}
            <ReportRow
              label={freeCash < 0 ? "العجز الشهري" : "المتاح التقريبي"}
              value={freeCash < 0 ? `عجز ${formatMoney(Math.abs(freeCash))}` : formatMoney(freeCash)}
            />
            {plan?.goalTarget ? (
              <ReportRow
                label="خطة الهدف"
                value={
                  plan.goalDurationMonths && plan.goalDurationMonths > 0
                    ? `${formatMoney(plan.goalTarget)} خلال ${formatArabicDuration(plan.goalDurationMonths)}`
                    : `${formatMoney(plan.goalTarget)} (محتاج فائض شهري أولاً)`
                }
              />
            ) : null}
          </div>
        ) : null}
      </div>

      <div
        className="rounded-[22px] p-4 flex flex-col gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-black" style={{ color: C.text }}>
            توزيع مصروفات الشهر
          </h3>
          <span className="text-xs font-black tabular-nums" style={{ color: C.aquaDark }}>
            {formatMoney(monthTotal)}
          </span>
        </div>

        {categoryBreakdown.length === 0 ? (
          <div className="py-4 flex flex-col items-center text-center gap-2">
            <p className="text-xs" style={{ color: C.muted }}>
              لسه مفيش مصروفات متسجلة الشهر ده.
            </p>
            <button
              type="button"
              onClick={onGoTracker}
              className="h-10 px-4 rounded-[12px] text-xs font-black text-white cursor-pointer"
              style={{ backgroundColor: C.aquaBtn }}
            >
              سجّل أول مصروف
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div ref={donutChartRef} className="relative h-[220px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={categoryBreakdown.length > 1 ? 3 : 0}
                    cornerRadius={6}
                    stroke="none"
                    isAnimationActive={false}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0]?.payload as
                        | { category: string; total: number; pct: number; fill: string }
                        | undefined;
                      if (!item) return null;
                      return (
                        <div
                          dir="rtl"
                          className="rounded-[12px] px-3 py-2 text-right shadow-md"
                          style={{
                            backgroundColor: C.surface,
                            border: `1px solid ${C.line}`,
                          }}
                        >
                          <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: C.text }}>
                            <span
                              className="w-2.5 h-2.5 rounded-[3px] shrink-0"
                              style={{ backgroundColor: item.fill }}
                            />
                            <span>{item.category}</span>
                          </div>
                          <div className="text-[11px] font-bold mt-0.5 tabular-nums" style={{ color: C.muted }}>
                            {formatMoney(item.total)} ({item.pct}%)
                          </div>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div
                dir="rtl"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
              >
                <span className="text-[10px] font-bold" style={{ color: C.muted }}>
                  إجمالي الشهر
                </span>
                <span className="text-[14px] font-black tabular-nums mt-0.5" style={{ color: C.text }}>
                  {formatMoney(monthTotal)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              {categoryBreakdown.map((row) => (
                <div key={row.category} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-[4px] shrink-0"
                        style={{ backgroundColor: row.fill }}
                      />
                      <span className="font-black truncate" style={{ color: C.text }}>
                        {row.category}
                      </span>
                    </div>
                    <span className="font-bold tabular-nums shrink-0" style={{ color: C.muted }}>
                      {formatMoney(row.total)} · {row.pct}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.background }}>
                    <div
                      className="h-2 rounded-full"
                      style={{ width: `${Math.max(4, row.pct)}%`, backgroundColor: row.fill }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {categoryBudgetStatuses.length > 0 ? (
        <div
          className="rounded-[22px] p-4 flex flex-col gap-3"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-[16px] font-black" style={{ color: C.text }}>
              ميزانيات التصنيفات هذا الشهر
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSummaryMode("budgetHistory")}
                className="h-8 px-2.5 rounded-[10px] text-[11px] font-black cursor-pointer hover:opacity-90"
                style={{ backgroundColor: C.aquaSoft, color: C.aquaDark }}
              >
                مقارنة الشهور
              </button>
              <button
                type="button"
                onClick={onGoTracker}
                className="h-8 px-2.5 rounded-[10px] text-[11px] font-black cursor-pointer hover:opacity-90"
                style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
              >
                تعديل الحدود
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-2.5">
            {categoryBudgetStatuses.map((item) => {
              const barColor =
                item.status === "exceeded"
                  ? C.red
                  : item.status === "approaching"
                    ? C.amberText
                    : C.aquaDark;
              return (
                <div
                  key={item.category}
                  className="rounded-[14px] p-3 flex flex-col gap-1.5"
                  style={{ backgroundColor: C.background }}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-black" style={{ color: C.text }}>
                      {item.category}
                    </span>
                    <span className="font-black tabular-nums" style={{ color: barColor }}>
                      {item.pct}% ({formatMoney(item.spent)} / {formatMoney(item.budget)})
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.surface }}>
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(4, item.pct))}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                  <div className="text-[11px] font-bold" style={{ color: item.status === "ok" ? C.muted : barColor }}>
                    {item.status === "exceeded"
                      ? `تجاوزت الحد بـ ${formatMoney(Math.abs(item.remaining))}`
                      : item.status === "approaching"
                        ? `قربت على الحد — متبقي ${formatMoney(item.remaining)}`
                        : `متبقي لك ${formatMoney(item.remaining)}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div
        className="rounded-[22px] p-4 flex flex-col gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" style={{ color: C.purple }} />
            <h3 className="text-[16px] font-black" style={{ color: C.text }}>
              تطور المصروفات الشهرية
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSummaryMode("annualTable")}
              className="h-8 px-2.5 rounded-[10px] text-[11px] font-black cursor-pointer hover:opacity-90"
              style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
            >
              جدول 12 شهر
            </button>
            <div
              className="flex items-center gap-1 p-0.5 rounded-[10px]"
              style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
            >
              {([6, 12] as const).map((months) => {
                const active = trendRange === months;
                return (
                  <button
                    key={months}
                    type="button"
                    onClick={() => setTrendRange(months)}
                    className="h-7 px-2.5 rounded-[8px] text-[11px] font-black cursor-pointer transition-colors"
                    style={
                      active
                        ? { backgroundColor: C.purple, color: "#FFFFFF" }
                        : { color: C.muted }
                    }
                  >
                    {months === 6 ? "6 شهور" : "سنة"}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {expenses.length === 0 ? (
          <div className="py-4 flex flex-col items-center text-center gap-2">
            <p className="text-xs" style={{ color: C.muted }}>
              سجّل مصروفاتك عشان تشوف تطور صرفك شهر بشهر هنا.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-[12px] p-2.5 text-center" style={{ backgroundColor: C.background }}>
                <div className="text-[10px]" style={{ color: C.muted }}>
                  المتوسط الشهري
                </div>
                <div className="text-xs font-black mt-0.5 tabular-nums" style={{ color: C.text }}>
                  {formatMoney(monthlyTrend.avg)}
                </div>
              </div>
              <div className="rounded-[12px] p-2.5 text-center" style={{ backgroundColor: C.background }}>
                <div className="text-[10px]" style={{ color: C.muted }}>
                  أعلى شهر
                </div>
                <div className="text-xs font-black mt-0.5 tabular-nums" style={{ color: C.purpleDark }}>
                  {monthlyTrend.peak ? monthlyTrend.peak.monthLabel : "—"}
                </div>
              </div>
              <div className="rounded-[12px] p-2.5 text-center" style={{ backgroundColor: C.background }}>
                <div className="text-[10px]" style={{ color: C.muted }}>
                  عن الشهر اللي فات
                </div>
                <div
                  className="text-xs font-black mt-0.5 tabular-nums"
                  style={{
                    color:
                      monthlyTrend.deltaPct === null
                        ? C.muted
                        : monthlyTrend.deltaPct > 0
                          ? C.coral
                          : C.aquaDark,
                  }}
                >
                  {monthlyTrend.deltaPct === null
                    ? "—"
                    : monthlyTrend.deltaPct === 0
                      ? "نفس الصرف"
                      : `${monthlyTrend.deltaPct > 0 ? "+" : ""}${monthlyTrend.deltaPct}%`}
                </div>
              </div>
            </div>

            <div ref={trendChartRef} className="h-[220px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={monthlyTrend.rows}
                  margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.gridLine} />
                  <XAxis
                    dataKey="monthLabel"
                    tick={{ fontSize: 11, fill: C.muted, fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                    interval={trendRange === 12 ? 1 : 0}
                  />
                  <YAxis
                    width={46}
                    tick={{ fontSize: 10, fill: C.muted }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value: number) =>
                      value >= 1000 ? `${Math.round((value / 1000) * 10) / 10}k` : String(value)
                    }
                  />
                  {profile && profile.income > 0 ? (
                    <ReferenceLine
                      y={profile.income}
                      stroke={C.coral}
                      strokeDasharray="4 4"
                      strokeOpacity={0.75}
                    />
                  ) : null}
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0]?.payload as
                        | { fullLabel: string; total: number }
                        | undefined;
                      if (!item) return null;
                      return (
                        <div
                          dir="rtl"
                          className="rounded-[12px] px-3 py-2 text-right shadow-md"
                          style={{
                            backgroundColor: C.surface,
                            border: `1px solid ${C.line}`,
                          }}
                        >
                          <div className="text-xs font-black" style={{ color: C.text }}>
                            {item.fullLabel}
                          </div>
                          <div className="text-[11px] font-bold mt-0.5 tabular-nums" style={{ color: C.purpleDark }}>
                            {formatMoney(item.total)}
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke={C.purple}
                    strokeWidth={3}
                    dot={{ r: 4, fill: C.purple, stroke: C.surface, strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: C.coral, stroke: C.surface, strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {profile && profile.income > 0 ? (
              <div className="flex items-center justify-end gap-4 text-[11px] font-bold" style={{ color: C.muted }}>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: C.purple }} />
                  إجمالي المصروفات
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-3 border-t-2 border-dashed"
                    style={{ borderColor: C.coral }}
                  />
                  حد الدخل ({formatMoney(profile.income)})
                </span>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div
        className="rounded-[22px] p-4 flex flex-col gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" style={{ color: C.aquaDark }} />
            <div>
              <h3 className="text-[16px] font-black" style={{ color: C.text }}>
                تطور مدخراتك بمرور الوقت
              </h3>
              <div className="text-[11px] font-bold" style={{ color: C.muted }}>
                من واقع دفتر التقدّم (الإيداعات والسحوبات)
              </div>
            </div>
          </div>
          <span className="text-xs font-black tabular-nums" style={{ color: C.aquaDark }}>
            {formatMoney(savingsTimeline.currentBalance)}
          </span>
        </div>

        {savingsTimeline.points.length === 0 ? (
          <div className="py-4 flex flex-col items-center text-center gap-2.5">
            <p className="text-xs leading-[20px] max-w-[320px]" style={{ color: C.muted }}>
              لسه مفيش عمليات إيداع أو سحب توفير متسجلة في دفتر التقدّم.
              {profile && profile.savings > 0
                ? ` رصيدك الحالي المسجّل: ${formatMoney(profile.savings)}.`
                : " سجّل أول إيداع توفير عشان تشوف نمو مدخراتك هنا."}
            </p>
            <button
              type="button"
              onClick={onGoPlan}
              className="h-10 px-4 rounded-[12px] text-xs font-black text-white cursor-pointer"
              style={{ backgroundColor: C.aquaBtn }}
            >
              سجّل إيداع في خطتي
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-[12px] p-2.5 text-center" style={{ backgroundColor: C.background }}>
                <div className="text-[10px]" style={{ color: C.muted }}>
                  إجمالي الإيداعات
                </div>
                <div className="text-xs font-black mt-0.5 tabular-nums" style={{ color: C.aquaDark }}>
                  +{formatMoney(savingsTimeline.totalDeposited)}
                </div>
              </div>
              <div className="rounded-[12px] p-2.5 text-center" style={{ backgroundColor: C.background }}>
                <div className="text-[10px]" style={{ color: C.muted }}>
                  إجمالي السحوبات
                </div>
                <div
                  className="text-xs font-black mt-0.5 tabular-nums"
                  style={{ color: savingsTimeline.totalWithdrawn > 0 ? C.coral : C.muted }}
                >
                  {savingsTimeline.totalWithdrawn > 0
                    ? `-${formatMoney(savingsTimeline.totalWithdrawn)}`
                    : formatMoney(0)}
                </div>
              </div>
              <div className="rounded-[12px] p-2.5 text-center" style={{ backgroundColor: C.background }}>
                <div className="text-[10px]" style={{ color: C.muted }}>
                  صافي التغيّر
                </div>
                <div
                  className="text-xs font-black mt-0.5 tabular-nums"
                  style={{
                    color:
                      savingsTimeline.netChange > 0
                        ? C.aquaDark
                        : savingsTimeline.netChange < 0
                          ? C.coral
                          : C.text,
                  }}
                >
                  {savingsTimeline.netChange > 0
                    ? `+${formatMoney(savingsTimeline.netChange)}`
                    : formatMoney(savingsTimeline.netChange)}
                </div>
              </div>
            </div>

            <div className="h-[220px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={savingsTimeline.points}
                  margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="savingsAreaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.aquaBtn} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={C.aquaBtn} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.gridLine} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: C.muted, fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    width={46}
                    tick={{ fontSize: 10, fill: C.muted }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value: number) =>
                      value >= 1000 ? `${Math.round((value / 1000) * 10) / 10}k` : String(value)
                    }
                  />
                  {showSavingsTargetLine ? (
                    <ReferenceLine
                      y={savingsTargetAmount}
                      stroke={C.purple}
                      strokeDasharray="4 4"
                      strokeOpacity={0.75}
                    />
                  ) : null}
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0]?.payload as SavingsTimelinePoint | undefined;
                      if (!item) return null;
                      return (
                        <div
                          dir="rtl"
                          className="rounded-[12px] px-3 py-2 text-right shadow-md"
                          style={{
                            backgroundColor: C.surface,
                            border: `1px solid ${C.line}`,
                          }}
                        >
                          <div className="text-xs font-black" style={{ color: C.text }}>
                            {item.fullLabel}
                          </div>
                          <div className="text-[11px] font-black mt-0.5 tabular-nums" style={{ color: C.aquaDark }}>
                            الرصيد: {formatMoney(item.balance)}
                          </div>
                          {item.deposited > 0 ? (
                            <div className="text-[10px] font-bold mt-0.5 tabular-nums" style={{ color: C.aquaDark }}>
                              + إيداع: {formatMoney(item.deposited)}
                            </div>
                          ) : null}
                          {item.withdrawn > 0 ? (
                            <div className="text-[10px] font-bold mt-0.5 tabular-nums" style={{ color: C.coral }}>
                              - سحب: {formatMoney(item.withdrawn)}
                            </div>
                          ) : null}
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    stroke={C.aquaDark}
                    strokeWidth={3}
                    fill="url(#savingsAreaGradient)"
                    dot={{ r: 4, fill: C.aquaDark, stroke: C.surface, strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: C.purple, stroke: C.surface, strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-end gap-4 flex-wrap text-[11px] font-bold" style={{ color: C.muted }}>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: C.aquaDark }} />
                رصيد المدخرات ({savingsTimeline.operationsCount} {savingsTimeline.operationsCount === 1 ? "عملية" : "عمليات"})
              </span>
              {savingsTargetAmount > 0 ? (
                <span className="inline-flex items-center gap-1.5">
                  {showSavingsTargetLine ? (
                    <span className="w-3 border-t-2 border-dashed" style={{ borderColor: C.purple }} />
                  ) : null}
                  {plan?.goalTarget ? "الهدف المالي" : "هدف الطوارئ"} ({formatMoney(savingsTargetAmount)})
                </span>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <MonthComparisonCard expenses={expenses} chartRef={comparisonChartRef} />
        </>
      )}
    </div>
  );
}

const READER_SCALE_CLASSES = [
  {
    title: "text-[23px] leading-[34px]",
    summary: "text-[16px] leading-[28px]",
    body: "text-[18px] leading-[34px]",
    label: "متوسط",
  },
  {
    title: "text-[26px] leading-[38px]",
    summary: "text-[18px] leading-[31px]",
    body: "text-[20px] leading-[38px]",
    label: "كبير",
  },
  {
    title: "text-[29px] leading-[42px]",
    summary: "text-[20px] leading-[34px]",
    body: "text-[23px] leading-[43px]",
    label: "أكبر",
  },
] as const;

function LessonReaderView({
  lesson,
  dailySchedule,
  growUnlocked,
  fontScale,
  onChangeFontScale,
  isDone,
  onMarkCompleted,
  onGoNextLesson,
  onGoTracker,
  onExit,
}: {
  lesson: Lesson;
  dailySchedule: DailyLessonSchedule;
  growUnlocked: boolean;
  fontScale: 0 | 1 | 2;
  onChangeFontScale: (next: 0 | 1 | 2) => void;
  isDone: boolean;
  onMarkCompleted: (id: string) => void;
  onGoNextLesson: () => void;
  onGoTracker: () => void;
  onExit: () => void;
}) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useEffect(() => {
    setSelectedOption(null);
  }, [lesson.id]);

  const availableLessons = growUnlocked ? LESSONS : CORE_LESSONS;
  const currentIndex = Math.max(
    0,
    availableLessons.findIndex((item) => item.id === lesson.id),
  );
  const nextLesson =
    dailySchedule.nextTodayLesson && dailySchedule.nextTodayLesson.id !== lesson.id
      ? dailySchedule.nextTodayLesson
      : currentIndex < availableLessons.length - 1
        ? availableLessons[currentIndex + 1]
        : null;
  const typography = READER_SCALE_CLASSES[fontScale];

  const quizCorrectNow = selectedOption === lesson.quiz.correctIndex;
  const quizUnlocked = isDone || quizCorrectNow;

  const handleSelectOption = (idx: number) => {
    setSelectedOption(idx);
    if (idx === lesson.quiz.correctIndex) {
      onMarkCompleted(lesson.id);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-3.5 rounded-[12px] inline-flex items-center gap-1.5 text-xs font-black cursor-pointer transition-opacity hover:opacity-90"
          style={{ backgroundColor: C.surface, color: C.text, border: `1px solid ${C.line}` }}
        >
          <ArrowRight className="w-4 h-4" />
          <span>رجوع</span>
        </button>

        <div
          className="flex items-center gap-1 rounded-[12px] p-1"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          <button
            type="button"
            onClick={() => onChangeFontScale(Math.max(0, fontScale - 1) as 0 | 1 | 2)}
            disabled={fontScale === 0}
            aria-label="تصغير الخط"
            className="w-9 h-9 rounded-[9px] text-xs font-black cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
            style={{ backgroundColor: C.background, color: C.text }}
          >
            أ-
          </button>
          <span className="px-2 text-[11px] font-black select-none" style={{ color: C.muted }}>
            {typography.label}
          </span>
          <button
            type="button"
            onClick={() => onChangeFontScale(Math.min(2, fontScale + 1) as 0 | 1 | 2)}
            disabled={fontScale === 2}
            aria-label="تكبير الخط"
            className="w-9 h-9 rounded-[9px] text-sm font-black cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
            style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
          >
            أ+
          </button>
        </div>
      </div>

      <article
        className="rounded-[24px] p-5 sm:p-7 flex flex-col gap-5"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <h1 className={`${typography.title} font-black`} style={{ color: C.text }}>
          {lesson.title}
        </h1>

        <div
          className="rounded-[16px] px-4 py-3.5"
          style={{
            backgroundColor: C.purpleSoft,
            border: `1px solid ${C.purpleBorder}`,
          }}
        >
          <p className={`${typography.summary} font-bold`} style={{ color: C.purpleDark }}>
            {lesson.summary}
          </p>
        </div>

        <section className="flex flex-col gap-1.5">
          <div className="text-[11px] font-black" style={{ color: C.muted }}>
            الشرح البسيط
          </div>
          <p className={`${typography.body} font-medium`} style={{ color: C.text }}>
            {lesson.body}
          </p>
        </section>

        <section
          className="rounded-[16px] p-4 flex flex-col gap-2"
          style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
        >
          <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: C.purpleDark }}>
            <Calculator className="w-4 h-4 shrink-0" />
            <span>مثال بالأرقام بالجنيه: {lesson.example.title}</span>
          </div>
          <div className="flex flex-col gap-1.5 mt-0.5">
            {lesson.example.lines.map((line, i) => (
              <p key={i} className="text-xs leading-[20px]" style={{ color: C.text }}>
                • {line}
              </p>
            ))}
          </div>
          <div
            className="rounded-[11px] px-3 py-2 text-xs font-black mt-1"
            style={{ backgroundColor: C.aquaSoft, color: C.aquaDark }}
          >
            النتيجة: {lesson.example.result}
          </div>
        </section>

        <section
          className="rounded-[18px] p-4 flex flex-col gap-2.5"
          style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black" style={{ color: C.purpleDark }}>
              سؤال سريع عشان تثبت الفكرة
            </span>
            {quizUnlocked ? (
              <span className="text-[11px] font-black inline-flex items-center gap-1" style={{ color: C.aquaDark }}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                فهمت الدرس
              </span>
            ) : null}
          </div>

          <p className="text-sm font-black leading-snug" style={{ color: C.text }}>
            {lesson.quiz.question}
          </p>

          <div className="flex flex-col gap-2">
            {lesson.quiz.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = idx === lesson.quiz.correctIndex;
              const showAsCorrect = isSelected && isCorrectOption;
              const showAsWrong = isSelected && !isCorrectOption;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className="min-h-[44px] rounded-[12px] px-3.5 py-2.5 text-right text-xs font-bold cursor-pointer transition-colors"
                  style={{
                    backgroundColor: showAsCorrect
                      ? C.aquaSoft
                      : showAsWrong
                        ? C.coralSoft
                        : C.surface,
                    border: `1px solid ${
                      showAsCorrect
                        ? C.aquaBorder
                        : showAsWrong
                          ? C.coralBorder
                          : C.line
                    }`,
                    color: showAsCorrect
                      ? C.aquaDark
                      : showAsWrong
                        ? C.red
                        : C.text,
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedOption !== null ? (
            <div
              className="rounded-[12px] px-3 py-2.5 text-xs font-bold leading-[19px]"
              style={{
                backgroundColor: quizCorrectNow ? C.aquaSoft : C.coralSoft,
                color: quizCorrectNow ? C.aquaDark : C.red,
              }}
            >
              {quizCorrectNow
                ? lesson.quiz.explanation
                : "فكّر فيها تاني — جرّب إجابة تانية عشان تثبت الفكرة."}
            </div>
          ) : null}
        </section>

        <div className="pt-3 flex flex-col gap-2.5" style={{ borderTop: `1px solid ${C.line}` }}>
          {quizUnlocked && dailySchedule.reachedDailyCap ? (
            <div
              className="rounded-[18px] p-4 flex flex-col gap-2.5 text-right"
              style={{ backgroundColor: C.aquaSoft, border: `1px solid ${C.aquaBorder}` }}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: C.aquaDark }} />
                <div className="text-sm font-black" style={{ color: C.text }}>
                  برافو! خلّصت درسين النهارده 🎉
                </div>
              </div>
              <p className="text-xs leading-[20px]" style={{ color: C.text }}>
                المعلومة من غير تطبيق بتتنسي — دلوقتي وقت التطبيق في مصروفاتك، وبكرة يتفتحلك الدرس الجاي.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button
                  type="button"
                  onClick={onGoTracker}
                  className="flex-1 min-h-[46px] px-4 rounded-[13px] flex items-center justify-center gap-2 text-xs font-black text-white cursor-pointer hover:opacity-95"
                  style={{ backgroundColor: C.aquaBtn }}
                >
                  <span>انتقل للتطبيق اليومي دلوقتي</span>
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="min-h-[46px] px-4 rounded-[13px] flex items-center justify-center text-xs font-black cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: C.surface, color: C.text, border: `1px solid ${C.line}` }}
                >
                  رجوع
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={!quizUnlocked}
              onClick={nextLesson ? onGoNextLesson : onGoTracker}
              className="w-full min-h-[50px] rounded-[14px] flex items-center justify-center gap-2 text-sm font-black text-white cursor-pointer hover:opacity-95 disabled:opacity-45 disabled:cursor-not-allowed"
              style={{ backgroundColor: quizUnlocked ? C.coral : C.purple }}
            >
              <span>
                {nextLesson
                  ? quizUnlocked
                    ? `الدرس الجاي: ${nextLesson.title}`
                    : "جاوب السؤال السريع لفتح الدرس الجاي"
                  : quizUnlocked
                    ? "أتممت الدروس — انتقل للتطبيق اليومي"
                    : "جاوب السؤال السريع لإتمام الدرس"}
              </span>
              <ChevronLeft className="w-4 h-4 shrink-0" />
            </button>
          )}
        </div>
      </article>
    </div>
  );
}

function formatKeyFromParts(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function DateCalendarPicker({
  value,
  onChange,
  onClose,
}: {
  value: string;
  onChange: (nextDate: string) => void;
  onClose: () => void;
}) {
  const initial = parseDateKey(value || todayKey());
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  useEffect(() => {
    const parsed = parseDateKey(value || todayKey());
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  }, [value]);

  const currentYear = new Date().getFullYear();
  const minYear = Math.min(2015, viewYear - 2);
  const maxYear = Math.max(currentYear + 5, viewYear + 2);
  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = maxYear; y >= minYear; y--) list.push(y);
    return list;
  }, [minYear, maxYear]);

  // Saturday-first offset: JS getDay() returns 0=Sun..6=Sat -> map Sat(6)->0, Sun(0)->1 .. Fri(5)->6
  const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 1) % 7;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const todayStr = todayKey();

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div
      className="rounded-[18px] p-3 flex flex-col gap-2.5"
      style={{ backgroundColor: C.inputBg, border: `1px solid ${C.line}` }}
    >
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="الشهر السابق"
            className="w-9 h-9 rounded-[11px] flex items-center justify-center cursor-pointer hover:opacity-80"
            style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <select
            value={viewMonth}
            onChange={(e) => setViewMonth(Number(e.target.value))}
            aria-label="اختر الشهر"
            className="h-9 rounded-[11px] px-2 text-xs font-black outline-none cursor-pointer"
            style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
          >
            {ARABIC_MONTHS.map((name, idx) => (
              <option key={name} value={idx}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={viewYear}
            onChange={(e) => setViewYear(Number(e.target.value))}
            aria-label="اختر السنة"
            className="h-9 rounded-[11px] px-2 text-xs font-black tabular-nums outline-none cursor-pointer"
            style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="الشهر التالي"
            className="w-9 h-9 rounded-[11px] flex items-center justify-center cursor-pointer hover:opacity-80"
            style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onChange(todayStr);
            onClose();
          }}
          className="h-9 px-2.5 rounded-[11px] text-[11px] font-black cursor-pointer hover:opacity-85"
          style={{ backgroundColor: C.aquaSoft, color: C.aquaDark }}
        >
          النهارده
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {ARABIC_WEEKDAY_SHORT.map((dayName) => (
          <div key={dayName} className="text-[10px] font-bold py-1" style={{ color: C.muted }}>
            {dayName}
          </div>
        ))}

        {Array.from({ length: firstDayOffset }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateKey = formatKeyFromParts(viewYear, viewMonth, day);
          const isSelected = dateKey === value;
          const isToday = dateKey === todayStr;
          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => {
                onChange(dateKey);
                onClose();
              }}
              className="h-9 rounded-[10px] text-xs font-extrabold tabular-nums cursor-pointer transition-colors"
              style={
                isSelected
                  ? { backgroundColor: C.purple, color: "#FFFFFF" }
                  : isToday
                    ? {
                        backgroundColor: C.aquaSoft,
                        color: C.aquaDark,
                        border: `1px solid ${C.aqua}`,
                      }
                    : { backgroundColor: C.surface, color: C.text }
              }
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WatchdogStrip({ status, onOpen }: { status: WatchdogStatus; onOpen: () => void }) {
  if (status.level === "idle") return null;
  const t =
    status.level === "alert"
      ? { bg: C.coralSoft, border: C.coralBorder, fg: C.red, Icon: AlertTriangle }
      : status.level === "watch"
        ? { bg: C.yellowSoft, border: C.amberBorder, fg: C.amberText, Icon: AlertTriangle }
        : status.level === "ok"
          ? { bg: C.aquaSoft, border: C.aquaBorder, fg: C.aquaDark, Icon: ShieldCheck }
          : { bg: C.purpleSoft, border: C.purpleBorder, fg: C.purpleDark, Icon: ShieldCheck };
  const Icon = t.Icon;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-live="polite"
      className="w-full rounded-[16px] px-3.5 py-2.5 flex items-center gap-2.5 text-right cursor-pointer hover:opacity-95"
      style={{ backgroundColor: t.bg, border: `1px solid ${t.border}` }}
    >
      <Icon className="w-[18px] h-[18px] shrink-0" style={{ color: t.fg }} />
      <span className="flex-1 min-w-0">
        <span className="block text-[12px] font-black leading-[18px]" style={{ color: t.fg }}>
          {status.headline}
        </span>
        <span className="block text-[11px] leading-[17px]" style={{ color: C.text }}>
          {status.detail}
        </span>
      </span>
      <ChevronLeft className="w-4 h-4 shrink-0" style={{ color: C.muted }} />
    </button>
  );
}

function AdherenceCard({ adherence, dailyTarget }: { adherence: AdherenceSummary; dailyTarget: number }) {
  if (!(dailyTarget > 0)) return null;
  const { yesterday, streak } = adherence;
  if (!yesterday && streak === 0) return null;
  return (
    <div
      className="rounded-[18px] px-3.5 py-3 flex items-center justify-between gap-3 text-right"
      style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
    >
      <div className="min-w-0">
        <div className="text-[11px] font-black" style={{ color: C.text }}>
          {yesterday
            ? yesterday.within
              ? `امبارح التزمت ✓ صرفت ${formatMoney(yesterday.spent)} من ${formatMoney(dailyTarget)}`
              : `امبارح عدّيت بـ ${formatMoney(Math.abs(yesterday.diff))}`
            : "امبارح ما اتسجّلش حاجة"}
        </div>
        <div className="text-[10px] leading-[16px] mt-0.5" style={{ color: C.muted }}>
          {yesterday && !yesterday.within
            ? "النهارده فرصة تظبط يومك، وأنا معاك."
            : "كل يوم ملتزم بيقرّبك من أهدافك."}
        </div>
      </div>
      <div
        className="rounded-[12px] px-3 py-1.5 text-center shrink-0"
        style={{ backgroundColor: streak > 0 ? C.aquaSoft : C.background }}
      >
        <div className="text-[18px] leading-[22px] font-black tabular-nums" style={{ color: streak > 0 ? C.aquaDark : C.muted }}>
          {streak}
        </div>
        <div className="text-[10px] font-bold" style={{ color: C.muted }}>
          يوم ملتزم
        </div>
      </div>
    </div>
  );
}

function SpendingLimitBoxes({
  plan,
  limits,
  hasProfile,
  onAddLimit,
  onStartPlan,
}: {
  plan: SpendingPlanProgress | null;
  limits: DailyCategoryLimit[];
  hasProfile: boolean;
  onAddLimit: () => void;
  onStartPlan: () => void;
}) {
  const totalBoxes = (plan ? 1 : 0) + limits.length;
  const tone = (status: "ok" | "approaching" | "exceeded") =>
    status === "exceeded"
      ? { bg: C.coralSoft, border: C.coralBorder, fg: C.red, bar: C.coral }
      : status === "approaching"
        ? { bg: C.yellowSoft, border: C.amberBorder, fg: C.amberText, bar: C.amberText }
        : { bg: C.aquaSoft, border: C.aquaBorder, fg: C.aquaDark, bar: C.aquaDark };

  const box = (
    key: string,
    label: string,
    allowance: number,
    spent: number,
    remaining: number,
    status: "ok" | "approaching" | "exceeded",
    footer: string,
    note?: string,
  ) => {
    const t = tone(status);
    const pct = allowance > 0 ? Math.min(100, Math.round((spent / allowance) * 100)) : spent > 0 ? 100 : 0;
    return (
      <div
        key={key}
        className={`snap-start shrink-0 ${totalBoxes === 1 ? "w-full" : "w-[158px]"} rounded-[18px] p-3 flex flex-col gap-1.5 text-right`}
        style={{ backgroundColor: t.bg, border: `1px solid ${t.border}` }}
      >
        <div className="text-[11px] font-black truncate" style={{ color: C.text }}>
          {label}
        </div>
        <div>
          <div className="text-[10px] font-bold" style={{ color: C.muted }}>
            يومك النهارده بـ
          </div>
          <div className="text-[19px] leading-[24px] font-black tabular-nums" style={{ color: C.text }}>
            {formatMoney(allowance)}
          </div>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.surface }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: t.bar }} />
        </div>
        <div className="text-[11px] font-black leading-[16px]" style={{ color: t.fg }}>
          {remaining < 0
            ? `عدّيت بـ ${formatMoney(Math.abs(remaining))}`
            : allowance <= 0
              ? note ?? "مفيش مسموح النهارده"
              : `فاضلك ${formatMoney(remaining)}`}
        </div>
        <div className="text-[10px] leading-[15px]" style={{ color: C.muted }}>
          {footer}
        </div>
      </div>
    );
  };

  if (!plan && limits.length === 0) {
    return (
      <div
        className="rounded-[18px] p-3.5 flex items-center justify-between gap-3 text-right"
        style={{ backgroundColor: C.surface, border: `1px dashed ${C.purpleBorder}` }}
      >
        <p className="text-[11px] leading-[18px]" style={{ color: C.text }}>
          حط حد لأي فئة (أكل، مواصلات...) وهيظهرلك هنا يومك بكام عشان ماتعدّيهوش.
        </p>
        <button
          type="button"
          onClick={onAddLimit}
          className="min-h-[38px] px-3 rounded-[11px] text-[11px] font-black text-white shrink-0 cursor-pointer hover:opacity-90"
          style={{ backgroundColor: C.purple }}
        >
          حط ليمت
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[12px] font-black" style={{ color: C.text }}>
          يومك بكام؟
        </span>
        <button
          type="button"
          onClick={onAddLimit}
          className="text-[11px] font-black underline cursor-pointer"
          style={{ color: C.purpleDark }}
        >
          + ليمت جديد
        </button>
      </div>
      <div
        className="flex gap-2.5 overflow-x-auto snap-x pb-1 -mx-[18px] px-[18px]"
        role="list"
        aria-label="الحد اليومي لكل فئة"
      >
        {plan
          ? box(
              "plan",
              "خطتك العامة",
              plan.dailyTarget,
              plan.todaySpent,
              plan.todayRemaining,
              plan.todayStatus,
              `الأسبوع: ${formatMoney(plan.weekSpent)} من ${formatMoney(plan.weeklyTarget)}`,
            )
          : null}
        {limits.map((item) =>
          box(
            item.category,
            item.category,
            item.dailyAllowance,
            item.spentToday,
            item.todayRemaining,
            item.status,
            item.monthExceeded
              ? `ليمت الشهر ${formatMoney(item.monthlyBudget)} خلص`
              : `باقي ${formatMoney(item.monthRemaining)} على ${item.daysLeft} يوم`,
            item.monthExceeded ? "ليمت الشهر خلص" : undefined,
          ),
        )}
      </div>
      {!plan && !hasProfile ? (
        <button
          type="button"
          onClick={onStartPlan}
          className="text-[11px] font-black text-right underline cursor-pointer px-1"
          style={{ color: C.purpleDark }}
        >
          جاوب كام سؤال بسيط وهنعملك خطة صرف يومية وأسبوعية.
        </button>
      ) : null}
    </div>
  );
}

function TrackerStep({
  hasProfile,
  todayTotal,
  categories,
  customCategories,
  onAddCategory,
  onRemoveCategory,
  categoryOrganizedNotice,
  onDismissOrganizedNotice,
  categoryBudgets,
  categoryBudgetStatuses,
  monthlySpentByCategory,
  dailyCategoryLimits,
  spendingPlanProgress,
  onStartPlan,
  isNoSpendToday,
  onMarkNoSpend,
  onUndoNoSpend,
  cycleLabel,
  incomeType,
  baseIncome,
  extraIncome,
  onOpenIncomeEntry,
  adherence,
  simpleMode,
  quickCategories,
  observationProgress,
  onUpdateCategoryBudget,
  selectedDate,
  isSelectedToday,
  selectedDayCount,
  dayTotal,
  monthTotal,
  form,
  setForm,
  editingId,
  editingExpense,
  setEditingId,
  error,
  onSave,
  onReset,
  onDelete,
  historyMode,
  setHistoryMode,
  searchQuery,
  setSearchQuery,
  advancedFilter,
  setAdvancedFilter,
  visibleExpenses,
  visibleTotal,
}: {
  hasProfile: boolean;
  todayTotal: number;
  categories: string[];
  customCategories: string[];
  onAddCategory: (name: string) => void;
  onRemoveCategory: (name: string) => void;
  categoryOrganizedNotice: string | null;
  onDismissOrganizedNotice: () => void;
  categoryBudgets: CategoryBudgets;
  categoryBudgetStatuses: CategoryBudgetStatus[];
  monthlySpentByCategory: Record<string, number>;
  dailyCategoryLimits: DailyCategoryLimit[];
  spendingPlanProgress: SpendingPlanProgress | null;
  onStartPlan: () => void;
  isNoSpendToday: boolean;
  onMarkNoSpend: () => void;
  onUndoNoSpend: () => void;
  cycleLabel: string;
  incomeType: IncomeSettings["incomeType"];
  baseIncome: number;
  extraIncome: number;
  onOpenIncomeEntry: () => void;
  adherence: AdherenceSummary;
  simpleMode: boolean;
  quickCategories: string[];
  observationProgress: { daysDone: number; daysNeeded: number } | null;
  onUpdateCategoryBudget: (category: string, amount: number) => void;
  selectedDate: string;
  isSelectedToday: boolean;
  selectedDayCount: number;
  dayTotal: number;
  monthTotal: number;
  form: ExpenseForm;
  setForm: React.Dispatch<React.SetStateAction<ExpenseForm>>;
  editingId: string | null;
  editingExpense: Expense | null;
  setEditingId: (id: string | null) => void;
  error: string;
  onSave: () => void;
  onReset: () => void;
  onDelete: (item: Expense) => void;
  historyMode: boolean;
  setHistoryMode: (value: boolean) => void;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  advancedFilter: ExpenseAdvancedFilter;
  setAdvancedFilter: React.Dispatch<React.SetStateAction<ExpenseAdvancedFilter>>;
  visibleExpenses: Expense[];
  visibleTotal: number;
}) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [extraFieldsOpen, setExtraFieldsOpen] = useState(false);
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [limitCategory, setLimitCategory] = useState("");
  const [limitSavedCat, setLimitSavedCat] = useState<string | null>(null);
  const [budgetDrafts, setBudgetDrafts] = useState<Record<string, string>>({});
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState(false);

  const showExtraFields =
    extraFieldsOpen || Boolean(editingId) || Boolean(form.note.trim()) || !isSelectedToday;

  useEffect(() => {
    if (!limitSavedCat) return;
    const timer = window.setTimeout(() => setLimitSavedCat(null), 2000);
    return () => window.clearTimeout(timer);
  }, [limitSavedCat]);

  const selectedWeekday = formatArabicWeekday(selectedDate);

  const activeAdvancedCount = useMemo(() => {
    let count = 0;
    if (advancedFilter.startDate) count += 1;
    if (advancedFilter.endDate) count += 1;
    if (advancedFilter.minAmount.trim()) count += 1;
    if (advancedFilter.maxAmount.trim()) count += 1;
    if (advancedFilter.category) count += 1;
    return count;
  }, [advancedFilter]);

  useEffect(() => {
    const nextDrafts: Record<string, string> = {};
    for (const cat of categories) {
      const val = categoryBudgets[cat];
      nextDrafts[cat] = val && val > 0 ? String(val) : "";
    }
    setBudgetDrafts(nextDrafts);
  }, [categories, categoryBudgets]);

  const openLimitModal = (preferredCat?: string) => {
    const target =
      preferredCat && categories.includes(preferredCat)
        ? preferredCat
        : form.category && categories.includes(form.category)
          ? form.category
          : categories[0] || "";
    setLimitCategory(target);
    setLimitSavedCat(null);
    setLimitModalOpen(true);
  };

  const confirmNewCategory = () => {
    const normalized = newCategoryName.trim().replace(/\s+/g, " ");
    if (!normalized) return;
    onAddCategory(normalized);
    setForm((value) => ({ ...value, category: normalized }));
    setNewCategoryName("");
    setAddingCategory(false);
    setCategoryPickerOpen(false);
  };

  const selectedCategoryBudget = form.category ? categoryBudgets[form.category] ?? 0 : 0;
  const selectedCategoryStatus = form.category
    ? categoryBudgetStatuses.find((s) => s.category === form.category)
    : undefined;
  const enteredAmount = parsePositiveInputNumber(form.amount);
  const liveNoteCategoryHint = useMemo(
    () => suggestCategoryForNote(form.note, categories),
    [form.note, categories],
  );
  const previewBudgetState = useMemo(() => {
    if (!form.category || selectedCategoryBudget <= 0) return null;
    const currentMonth = monthKey();
    if (!selectedDate.startsWith(currentMonth)) return null;
    const baseSpent = selectedCategoryStatus?.spent ?? 0;
    const subtractOriginal =
      editingId &&
      editingExpense &&
      editingExpense.date.startsWith(currentMonth) &&
      editingExpense.category === form.category
        ? editingExpense.amount
        : 0;
    const projectedSpent = Math.max(0, roundMoney(baseSpent - subtractOriginal + enteredAmount));
    const pct = Math.round((projectedSpent / selectedCategoryBudget) * 100);
    const remaining = roundMoney(selectedCategoryBudget - projectedSpent);
    const status: CategoryBudgetStatus["status"] =
      projectedSpent >= selectedCategoryBudget
        ? "exceeded"
        : projectedSpent >= selectedCategoryBudget * 0.8
          ? "approaching"
          : "ok";
    return { budget: selectedCategoryBudget, projectedSpent, pct, remaining, status };
  }, [
    form.category,
    selectedCategoryBudget,
    selectedDate,
    selectedCategoryStatus,
    editingId,
    editingExpense,
    enteredAmount,
  ]);

  return (
    <div className="flex flex-col gap-3.5">
      <div
        className="rounded-[20px] p-3 grid grid-cols-2 gap-2"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="rounded-[13px] px-3 py-2 text-right" style={{ backgroundColor: C.aquaSoft }}>
          <div className="text-[10px] font-bold" style={{ color: C.aquaDark }}>
            {isSelectedToday ? "صرفت النهارده" : `صرفت ${selectedWeekday}`}
          </div>
          <div className="text-base font-black tabular-nums" style={{ color: C.text }}>
            {formatMoney(isSelectedToday ? todayTotal : dayTotal)}
          </div>
        </div>
        <div className="rounded-[13px] px-3 py-2 text-right" style={{ backgroundColor: C.purpleSoft }}>
          <div className="text-[10px] font-bold" style={{ color: C.purpleDark }}>
            {cycleLabel}
          </div>
          <div className="text-base font-black tabular-nums" style={{ color: C.text }}>
            {formatMoney(monthTotal)}
          </div>
        </div>
      </div>

      {simpleMode ? (
        observationProgress ? (
          <div
            className="rounded-[14px] px-3.5 py-2 flex items-center justify-between gap-3 text-right"
            style={{ backgroundColor: C.purpleSoft }}
          >
            <span className="text-[12px] font-black" style={{ color: C.purpleDark }}>
              بنقيس عاداتك: يوم {observationProgress.daysDone} من {observationProgress.daysNeeded}
            </span>
            <span className="flex gap-1" aria-hidden="true">
              {Array.from({ length: observationProgress.daysNeeded }, (_, i) => (
                <span
                  key={i}
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: i < observationProgress.daysDone ? C.purple : C.surface }}
                />
              ))}
            </span>
          </div>
        ) : null
      ) : (
        <>
          <SpendingLimitBoxes
            plan={spendingPlanProgress}
            limits={dailyCategoryLimits}
            hasProfile={hasProfile}
            onAddLimit={() => openLimitModal()}
            onStartPlan={onStartPlan}
          />

          {incomeType === "irregular" && baseIncome > 0 ? (
            <IrregularIncomeBar baseIncome={baseIncome} extraIncome={extraIncome} onOpen={onOpenIncomeEntry} />
          ) : null}

          <AdherenceCard adherence={adherence} dailyTarget={spendingPlanProgress?.dailyTarget ?? 0} />
        </>
      )}

      <div
        className="rounded-[22px] p-4 flex flex-col gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[17px] font-black" style={{ color: C.text }}>
            {editingId ? "تعديل مصروف" : "سجّل مصروفك"}
          </h3>

          {!isSelectedToday ? (
            <button
              type="button"
              onClick={() => {
                setExtraFieldsOpen(true);
                setCalendarOpen((open) => !open);
              }}
              className="min-h-[36px] px-2.5 rounded-[10px] inline-flex items-center gap-1 text-[11px] font-black cursor-pointer"
              style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{selectedWeekday} · {formatShortArabicDate(selectedDate)}</span>
            </button>
          ) : null}
        </div>

        <div className="relative">
          <input
            type="text"
            inputMode="decimal"
            value={form.amount}
            onChange={(e) => setForm((value) => ({ ...value, amount: e.target.value }))}
            placeholder="0"
            aria-label="المبلغ"
            className="w-full min-h-[54px] rounded-[15px] pr-4 pl-14 text-[22px] font-black tabular-nums text-right outline-none"
            style={{ backgroundColor: C.inputBg, border: `1px solid ${C.line}`, color: C.text }}
          />
          <span
            className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black pointer-events-none"
            style={{ color: C.muted }}
          >
            ج.م
          </span>
        </div>

        {true ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="صرفت في إيه؟">
            {quickCategories.map((name) => {
              const active = form.category === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setForm((value) => ({ ...value, category: active ? "" : name }))}
                  aria-pressed={active}
                  className="min-h-[40px] px-3.5 rounded-full text-[13px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: active ? C.purple : C.inputBg,
                    color: active ? "#FFFFFF" : C.text,
                    border: `1px solid ${active ? C.purple : C.line}`,
                  }}
                >
                  {name}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setAddingCategory(false);
                setCategoryPickerOpen(true);
              }}
              className="min-h-[40px] px-3.5 rounded-full text-[13px] font-bold cursor-pointer"
              style={{ color: C.muted, border: `1px dashed ${C.line}` }}
            >
              غير كده
            </button>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => {
            setAddingCategory(false);
            setCategoryPickerOpen(true);
          }}
          aria-expanded={categoryPickerOpen}
          className={`${true ? "hidden " : ""}w-full min-h-[48px] px-3.5 rounded-[14px] flex items-center justify-between gap-2 text-right cursor-pointer transition-colors hover:opacity-95`}
          style={{
            backgroundColor: form.category ? C.purpleSoft : C.inputBg,
            border: `1px solid ${form.category ? C.purpleBorder : C.line}`,
            color: C.text,
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: form.category ? C.purple : C.surface,
                color: form.category ? "#FFFFFF" : C.purple,
              }}
            >
              <Tag className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div
                className="text-xs font-black truncate"
                style={{ color: form.category ? C.purpleDark : C.text }}
              >
                {form.category ? form.category : "اختار التصنيف (أكل، مواصلات...)"}
              </div>
              {selectedCategoryStatus ? (
                <div className="text-[10px] font-bold" style={{ color: C.muted }}>
                  استخدمت {selectedCategoryStatus.pct}% من ليمت الشهر
                </div>
              ) : null}
            </div>
          </div>
          <ChevronDown className="w-4 h-4 shrink-0" style={{ color: C.muted }} />
        </button>

        <button
          type="button"
          onClick={() => setExtraFieldsOpen((open) => !open)}
          className="self-start inline-flex items-center gap-1.5 text-[11px] font-bold cursor-pointer hover:underline"
          style={{ color: C.muted }}
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${showExtraFields ? "rotate-180" : ""}`}
          />
          <span>
            {showExtraFields
              ? "إخفاء الملاحظة والتاريخ"
              : "إضافة ملاحظة أو تاريخ تاني (اختياري)"}
          </span>
        </button>

        {showExtraFields ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={form.note}
                onChange={(e) => setForm((value) => ({ ...value, note: e.target.value }))}
                placeholder="ملاحظة (اختياري) — مثال: قهوة، أوبر..."
                aria-label="ملاحظة المصروف"
                className="flex-1 min-h-[42px] rounded-[12px] px-3 text-sm text-right outline-none"
                style={{ backgroundColor: C.inputBg, border: `1px solid ${C.line}`, color: C.text }}
              />
              <button
                type="button"
                onClick={() => setCalendarOpen((open) => !open)}
                aria-expanded={calendarOpen}
                aria-label="تغيير يوم المصروف"
                className="min-h-[42px] px-3 rounded-[12px] flex items-center gap-1.5 text-xs font-black cursor-pointer shrink-0 transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: calendarOpen ? C.purple : C.purpleSoft,
                  color: calendarOpen ? "#FFFFFF" : C.purpleDark,
                }}
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>{isSelectedToday ? "النهارده" : selectedWeekday}</span>
              </button>
            </div>

            {calendarOpen ? (
              <DateCalendarPicker
                value={selectedDate}
                onChange={(nextDate) => setForm((value) => ({ ...value, date: nextDate }))}
                onClose={() => setCalendarOpen(false)}
              />
            ) : null}

            {liveNoteCategoryHint && form.category !== liveNoteCategoryHint.category ? (
              <button
                type="button"
                onClick={() => {
                  if (!liveNoteCategoryHint.isExisting) {
                    onAddCategory(liveNoteCategoryHint.category);
                  } else {
                    setForm((prev) => ({ ...prev, category: liveNoteCategoryHint.category }));
                  }
                }}
                className="self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] text-[11px] font-black cursor-pointer hover:opacity-90"
                style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: C.purple }} />
                <span>
                  {liveNoteCategoryHint.isExisting
                    ? `تصنيف مقترح من ملاحظتك: «${liveNoteCategoryHint.category}»`
                    : `إضافة واختيار تصنيف جديد: «${liveNoteCategoryHint.category}»`}
                </span>
              </button>
            ) : null}
          </div>
        ) : null}

        {previewBudgetState ? (
          <div
            className="rounded-[12px] px-3 py-2.5 text-xs font-bold flex flex-col gap-1.5"
            style={{
              backgroundColor:
                previewBudgetState.status === "exceeded"
                  ? C.coralSoft
                  : previewBudgetState.status === "approaching"
                    ? C.yellowSoft
                    : C.aquaSoft,
              color:
                previewBudgetState.status === "exceeded"
                  ? C.red
                  : previewBudgetState.status === "approaching"
                    ? C.amberText
                    : C.aquaDark,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span>
                ليمت «{form.category}»: {formatMoney(previewBudgetState.projectedSpent)} /{" "}
                {formatMoney(previewBudgetState.budget)} ({previewBudgetState.pct}%)
              </span>
              <span className="tabular-nums font-black">
                {previewBudgetState.status === "exceeded"
                  ? `عدّيت بـ ${formatMoney(Math.abs(previewBudgetState.remaining))}`
                  : `باقي ${formatMoney(previewBudgetState.remaining)}`}
              </span>
            </div>
            <div
              className="h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: C.surface }}
            >
              <div
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: `${Math.min(100, Math.max(3, previewBudgetState.pct))}%`,
                  backgroundColor:
                    previewBudgetState.status === "exceeded"
                      ? C.red
                      : previewBudgetState.status === "approaching"
                        ? C.amberText
                        : C.aquaDark,
                }}
              />
            </div>
          </div>
        ) : null}

        {error ? (
          <p className="text-xs font-semibold text-right" style={{ color: C.red }}>
            {error}
          </p>
        ) : null}

        <button
          type="button"
          onClick={onSave}
          className="min-h-[50px] rounded-[15px] flex items-center justify-center gap-2 text-[15px] font-black text-white cursor-pointer transition-opacity hover:opacity-95"
          style={{ backgroundColor: C.aquaBtn }}
        >
          {editingId ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          <span>{editingId ? "حفظ التعديل" : "إضافة المصروف"}</span>
        </button>

        {editingId ? (
          <button
            type="button"
            onClick={onReset}
            className="text-center pt-1 text-xs font-black cursor-pointer hover:underline"
            style={{ color: C.purpleDark }}
          >
            إلغاء التعديل
          </button>
        ) : null}
      </div>

      {categoryOrganizedNotice ? (
        <div
          className="rounded-[16px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-right"
          style={{ backgroundColor: C.aquaSoft, border: `1px solid ${C.aquaBorder}` }}
        >
          <div className="flex items-center gap-2 text-xs font-black" style={{ color: C.aquaDark }}>
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{categoryOrganizedNotice}</span>
          </div>
          <button
            type="button"
            onClick={onDismissOrganizedNotice}
            aria-label="إغلاق الإشعار"
            className="w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0 cursor-pointer hover:opacity-80"
            style={{ color: C.aquaDark }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : null}

      <div className="flex justify-between items-center gap-2.5 px-0.5">
        <div>
          <h3 className="text-[16px] font-black" style={{ color: C.text }}>
            {historyMode
              ? "كل السجل"
              : isSelectedToday
                ? "مصروفات النهارده"
                : `مصروفات ${selectedWeekday} · ${formatShortArabicDate(selectedDate)}`}
          </h3>
          <p className="text-[11px]" style={{ color: C.muted }}>
            {historyMode ? `${visibleExpenses.length} نتيجة` : `${selectedDayCount} بنود`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setHistoryMode(!historyMode);
            setSearchQuery("");
            setAdvancedFilter(EMPTY_ADVANCED_FILTER);
            setAdvancedSearchOpen(false);
          }}
          className="min-h-[38px] rounded-[11px] px-3 flex items-center gap-1.5 text-[11px] font-black cursor-pointer transition-opacity hover:opacity-90"
          style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
        >
          {historyMode ? (
            <Calendar className="w-4 h-4" style={{ color: C.purple }} />
          ) : (
            <History className="w-4 h-4" style={{ color: C.purple }} />
          )}
          <span>{historyMode ? selectedWeekday : "كل السجل"}</span>
        </button>
      </div>

      {historyMode ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: C.muted }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالبند أو الملاحظة أو المبلغ..."
                className="w-full min-h-[46px] rounded-[13px] pr-9 pl-3 text-sm text-right outline-none"
                style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
              />
            </div>
            <button
              type="button"
              onClick={() => setAdvancedSearchOpen((prev) => !prev)}
              aria-expanded={advancedSearchOpen}
              className="min-h-[46px] px-3 rounded-[13px] flex items-center gap-1.5 text-xs font-black shrink-0 cursor-pointer transition-colors"
              style={
                advancedSearchOpen || activeAdvancedCount > 0
                  ? { backgroundColor: C.purple, color: "#FFFFFF" }
                  : { backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.purpleDark }
              }
            >
              <Filter className="w-4 h-4" />
              <span>فلترة</span>
              {activeAdvancedCount > 0 ? (
                <span
                  className="px-1.5 py-0.5 rounded-full text-[10px] font-black tabular-nums"
                  style={{ backgroundColor: "rgba(255,255,255,0.22)", color: "#FFFFFF" }}
                >
                  {activeAdvancedCount}
                </span>
              ) : null}
            </button>
          </div>

          {advancedSearchOpen ? (
            <div
              className="rounded-[18px] p-3.5 flex flex-col gap-2.5 text-right"
              style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black" style={{ color: C.text }}>
                  البحث المتقدم
                </span>
                {(activeAdvancedCount > 0 || searchQuery.trim()) ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAdvancedFilter(EMPTY_ADVANCED_FILTER);
                      setSearchQuery("");
                    }}
                    className="text-[11px] font-black cursor-pointer hover:underline"
                    style={{ color: C.coral }}
                  >
                    مسح كل الفلاتر
                  </button>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold" style={{ color: C.muted }}>
                    من تاريخ
                  </span>
                  <input
                    type="date"
                    dir="ltr"
                    value={advancedFilter.startDate}
                    onChange={(e) =>
                      setAdvancedFilter((prev) => ({ ...prev, startDate: e.target.value }))
                    }
                    className="h-9 rounded-[10px] px-2.5 text-xs font-bold outline-none"
                    style={{ backgroundColor: C.background, border: `1px solid ${C.line}`, color: C.text }}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold" style={{ color: C.muted }}>
                    إلى تاريخ
                  </span>
                  <input
                    type="date"
                    dir="ltr"
                    value={advancedFilter.endDate}
                    onChange={(e) =>
                      setAdvancedFilter((prev) => ({ ...prev, endDate: e.target.value }))
                    }
                    className="h-9 rounded-[10px] px-2.5 text-xs font-bold outline-none"
                    style={{ backgroundColor: C.background, border: `1px solid ${C.line}`, color: C.text }}
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold" style={{ color: C.muted }}>
                    أقل مبلغ (ج.م)
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={advancedFilter.minAmount}
                    onChange={(e) =>
                      setAdvancedFilter((prev) => ({ ...prev, minAmount: e.target.value }))
                    }
                    placeholder="مثال: 50"
                    className="h-9 rounded-[10px] px-2.5 text-xs font-bold text-right outline-none tabular-nums"
                    style={{ backgroundColor: C.background, border: `1px solid ${C.line}`, color: C.text }}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold" style={{ color: C.muted }}>
                    أعلى مبلغ (ج.م)
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={advancedFilter.maxAmount}
                    onChange={(e) =>
                      setAdvancedFilter((prev) => ({ ...prev, maxAmount: e.target.value }))
                    }
                    placeholder="مثال: 1000"
                    className="h-9 rounded-[10px] px-2.5 text-xs font-bold text-right outline-none tabular-nums"
                    style={{ backgroundColor: C.background, border: `1px solid ${C.line}`, color: C.text }}
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[10px] font-bold" style={{ color: C.muted }}>
                  التصنيف
                </span>
                <select
                  value={advancedFilter.category}
                  onChange={(e) =>
                    setAdvancedFilter((prev) => ({ ...prev, category: e.target.value }))
                  }
                  className="h-9 rounded-[10px] px-2.5 text-xs font-bold outline-none cursor-pointer"
                  style={{ backgroundColor: C.background, border: `1px solid ${C.line}`, color: C.text }}
                >
                  <option value="">كل التصنيفات</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : null}
        </div>
      ) : null}

      {visibleExpenses.length === 0 ? (
        <div
          className="rounded-[20px] p-5 flex flex-col items-center text-center gap-1"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          <Receipt className="w-6 h-6" style={{ color: C.purple }} />
          <div className="text-sm font-black" style={{ color: C.text }}>
            {historyMode
              ? "مفيش نتيجة"
              : isSelectedToday && isNoSpendToday
                ? "سجّلت إنك ما صرفتش النهارده ✓"
                : "مفيش مصروفات متسجلة النهارده"}
          </div>
          {!historyMode && isSelectedToday ? (
            isNoSpendToday ? (
              <button
                type="button"
                onClick={onUndoNoSpend}
                className="mt-1 text-[11px] font-black underline cursor-pointer"
                style={{ color: C.purpleDark }}
              >
                تراجع
              </button>
            ) : (
              <button
                type="button"
                onClick={onMarkNoSpend}
                className="mt-2 min-h-[42px] px-4 rounded-[12px] text-[12px] font-black cursor-pointer hover:opacity-90"
                style={{ backgroundColor: C.aquaSoft, color: C.aquaDark, border: `1px solid ${C.aquaBorder}` }}
              >
                ما صرفتش النهارده
              </button>
            )
          ) : null}
        </div>
      ) : (
        <div
          className="rounded-[20px] overflow-hidden"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          {visibleExpenses.map((item) => (
            <div
              key={item.id}
              className="min-h-[60px] px-3.5 py-2.5 flex items-center gap-2.5"
              style={{ borderBottom: `1px solid ${C.divider}` }}
            >
              <div className="flex-1 text-right">
                <div className="text-sm font-black" style={{ color: C.text }}>
                  {item.category}
                </div>
                {historyMode || item.note ? (
                  <div className="text-[11px] mt-0.5" style={{ color: C.muted }}>
                    {historyMode
                      ? item.note
                        ? `${formatArabicDate(item.date)} · ${item.note}`
                        : formatArabicDate(item.date)
                      : item.note}
                  </div>
                ) : null}
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm font-black tabular-nums" style={{ color: C.purpleDark }}>
                  {formatMoney(item.amount)}
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="تعديل"
                    onClick={() => {
                      setEditingId(item.id);
                      setForm({
                        date: item.date,
                        category: item.category,
                        amount: String(item.amount),
                        note: item.note,
                      });
                    }}
                    className="w-9 h-9 rounded-[10px] flex items-center justify-center cursor-pointer hover:opacity-75"
                  >
                    <Pencil className="w-4 h-4" style={{ color: C.purple }} />
                  </button>
                  <button
                    type="button"
                    aria-label="حذف"
                    onClick={() => onDelete(item)}
                    className="w-9 h-9 rounded-[10px] flex items-center justify-center cursor-pointer hover:opacity-75"
                  >
                    <Trash2 className="w-4 h-4" style={{ color: C.red }} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          <div
            className="p-3.5 flex justify-between items-center"
            style={{ backgroundColor: C.purpleSoft }}
          >
            <span className="text-[13px] font-black" style={{ color: C.text }}>
              {historyMode ? "إجمالي النتائج" : isSelectedToday ? "إجمالي اليوم" : `إجمالي ${selectedWeekday}`}
            </span>
            <span className="text-[15px] font-black tabular-nums" style={{ color: C.purpleDark }}>
              {formatMoney(historyMode ? visibleTotal : dayTotal)}
            </span>
          </div>
        </div>
      )}

      {categoryPickerOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          style={{ backgroundColor: "rgba(10,14,26,0.52)" }}
          onClick={() => setCategoryPickerOpen(false)}
        >
          <div
            className="w-full max-w-[460px] max-h-[85vh] overflow-y-auto rounded-t-[26px] sm:rounded-[26px] p-5 pb-7 flex flex-col gap-3.5 shadow-2xl text-right"
            style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4" style={{ color: C.purple }} />
                <h3 className="text-[16px] font-black" style={{ color: C.text }}>
                  اختار التصنيف
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCategoryPickerOpen(false)}
                aria-label="إغلاق التصنيفات"
                className="w-9 h-9 rounded-[11px] flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map((cat) => {
                const active = form.category === cat;
                const catStatus = categoryBudgetStatuses.find((s) => s.category === cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setForm((value) => ({ ...value, category: cat }));
                      setCategoryPickerOpen(false);
                    }}
                    className="min-h-[46px] px-3 rounded-[13px] text-xs font-black cursor-pointer flex items-center justify-between gap-1.5 transition-colors"
                    style={
                      active
                        ? { backgroundColor: C.purple, color: "#FFFFFF" }
                        : { backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }
                    }
                  >
                    <span className="truncate">{cat}</span>
                    {active ? (
                      <Check className="w-3.5 h-3.5 shrink-0" />
                    ) : catStatus ? (
                      <span
                        className="text-[10px] font-black tabular-nums px-1.5 py-0.5 rounded-[6px] shrink-0"
                        style={{
                          backgroundColor:
                            catStatus.status === "exceeded"
                              ? C.coralSoft
                              : catStatus.status === "approaching"
                                ? C.yellowSoft
                                : C.aquaSoft,
                          color:
                            catStatus.status === "exceeded"
                              ? C.red
                              : catStatus.status === "approaching"
                                ? C.amberText
                                : C.aquaDark,
                        }}
                      >
                        {catStatus.pct}%
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {!addingCategory ? (
              <button
                type="button"
                onClick={() => setAddingCategory(true)}
                className="min-h-[44px] px-3.5 rounded-[13px] flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer"
                style={{
                  backgroundColor: C.aquaSoft,
                  color: C.aquaDark,
                  border: `1px dashed ${C.aquaBorder}`,
                }}
              >
                <Plus className="w-4 h-4" />
                <span>إضافة تصنيف جديد</span>
              </button>
            ) : (
              <div
                className="rounded-[16px] p-3 flex flex-col gap-2.5"
                style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={28}
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        confirmNewCategory();
                      }
                    }}
                    placeholder="اكتب اسم التصنيف الجديد..."
                    aria-label="اسم التصنيف المخصص"
                    autoFocus
                    className="flex-1 min-h-[44px] rounded-[12px] px-3 text-sm text-right outline-none"
                    style={{ backgroundColor: C.inputBg, border: `1px solid ${C.line}`, color: C.text }}
                  />
                  <button
                    type="button"
                    onClick={confirmNewCategory}
                    disabled={!newCategoryName.trim()}
                    className="min-h-[44px] px-4 rounded-[12px] text-xs font-black text-white cursor-pointer disabled:opacity-40"
                    style={{ backgroundColor: C.purple }}
                  >
                    حفظ
                  </button>
                </div>

                {customCategories.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1" style={{ borderTop: `1px solid ${C.divider}` }}>
                    {customCategories.map((customCat) => (
                      <span
                        key={customCat}
                        className="inline-flex items-center gap-1 pr-2.5 pl-1.5 py-1 rounded-[9px] text-[11px] font-black"
                        style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
                      >
                        <span>{customCat}</span>
                        <button
                          type="button"
                          onClick={() => onRemoveCategory(customCat)}
                          aria-label={`حذف تصنيف ${customCat}`}
                          className="w-5 h-5 rounded-full flex items-center justify-center cursor-pointer"
                          style={{ color: C.red }}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {limitModalOpen && categories.length > 0 ? (() => {
        const targetCat =
          limitCategory && categories.includes(limitCategory)
            ? limitCategory
            : categories[0];
        const draftVal = budgetDrafts[targetCat] ?? "";
        const savedVal = categoryBudgets[targetCat] ?? 0;
        const parsedDraft = parsePositiveInputNumber(draftVal);
        const dirty = Math.round(parsedDraft * 100) !== Math.round(savedVal * 100);
        const spentThisMonth = monthlySpentByCategory[targetCat] ?? 0;
        const activeBudget = parsedDraft > 0 ? parsedDraft : savedVal;
        const pct = activeBudget > 0 ? Math.round((spentThisMonth / activeBudget) * 100) : 0;
        const remaining = roundMoney(activeBudget - spentThisMonth);
        const status: CategoryBudgetStatus["status"] =
          activeBudget > 0
            ? spentThisMonth >= activeBudget
              ? "exceeded"
              : spentThisMonth >= activeBudget * 0.8
                ? "approaching"
                : "ok"
            : "ok";
        const barColor =
          status === "exceeded" ? C.red : status === "approaching" ? C.amberText : C.aquaDark;

        const saveLimit = () => {
          onUpdateCategoryBudget(targetCat, parsedDraft);
          if (parsedDraft > 0) {
            setLimitSavedCat(targetCat);
          } else {
            setLimitSavedCat(null);
          }
        };

        return (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
            style={{ backgroundColor: "rgba(10,14,26,0.52)" }}
            onClick={() => setLimitModalOpen(false)}
          >
            <div
              className="w-full max-w-[460px] max-h-[88vh] overflow-y-auto rounded-t-[26px] sm:rounded-[26px] p-5 pb-7 flex flex-col gap-3.5 shadow-2xl text-right"
              style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-[17px] font-black" style={{ color: C.text }}>
                    حط ليمت شهري
                  </h3>
                  <p className="text-[11px] mt-0.5" style={{ color: C.muted }}>
                    اختار الفئة واكتب أقصى مبلغ تصرفه فيها في الشهر
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLimitModalOpen(false)}
                  aria-label="إغلاق الليمت"
                  className="w-9 h-9 rounded-[11px] flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <select
                  value={targetCat}
                  onChange={(e) => {
                    setLimitCategory(e.target.value);
                    setLimitSavedCat(null);
                  }}
                  aria-label="اختر التصنيف للليمت"
                  className="w-full min-h-[46px] rounded-[13px] px-3 text-sm font-black outline-none cursor-pointer"
                  style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={draftVal}
                      onChange={(e) => {
                        setLimitSavedCat(null);
                        setBudgetDrafts((prev) => ({ ...prev, [targetCat]: e.target.value }));
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          saveLimit();
                        }
                      }}
                      placeholder="مثال: 1500"
                      aria-label={`الليمت الشهري لتصنيف ${targetCat}`}
                      className="w-full min-h-[46px] rounded-[13px] pr-3.5 pl-12 text-base font-black tabular-nums text-right outline-none"
                      style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
                    />
                    <span
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-black pointer-events-none"
                      style={{ color: C.muted }}
                    >
                      ج.م
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={saveLimit}
                    disabled={!dirty && parsedDraft === savedVal}
                    className="min-h-[46px] px-4 rounded-[13px] text-xs font-black text-white cursor-pointer disabled:opacity-40 shrink-0"
                    style={{ backgroundColor: C.purple }}
                  >
                    حفظ
                  </button>

                  {savedVal > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setBudgetDrafts((prev) => ({ ...prev, [targetCat]: "" }));
                        onUpdateCategoryBudget(targetCat, 0);
                      }}
                      aria-label={`حذف ليمت ${targetCat}`}
                      className="w-[46px] min-h-[46px] rounded-[13px] flex items-center justify-center cursor-pointer shrink-0"
                      style={{ backgroundColor: C.coralSoft, color: C.red }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>

                {limitSavedCat === targetCat ? (
                  <div
                    className="rounded-[11px] px-3 py-2 flex items-center gap-1.5 text-xs font-black"
                    style={{ backgroundColor: C.aquaSoft, color: C.aquaDark }}
                  >
                    <Check className="w-4 h-4" />
                    <span>تم حفظ ليمت «{targetCat}» بنجاح</span>
                  </div>
                ) : null}

                {activeBudget > 0 ? (
                  <div
                    className="rounded-[13px] p-3 flex flex-col gap-1.5"
                    style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
                  >
                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.background }}>
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, Math.max(spentThisMonth > 0 ? 4 : 0, pct))}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold" style={{ color: barColor }}>
                      <span className="tabular-nums">
                        صرفت {formatMoney(spentThisMonth)} من {formatMoney(activeBudget)} ({pct}%)
                      </span>
                      <span className="tabular-nums font-black">
                        {status === "exceeded"
                          ? `زيادة ${formatMoney(Math.abs(remaining))}`
                          : `باقي ${formatMoney(remaining)}`}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>

              {categoryBudgetStatuses.length > 0 ? (
                <div className="flex flex-col gap-1.5 pt-2" style={{ borderTop: `1px solid ${C.divider}` }}>
                  <div className="text-xs font-black" style={{ color: C.text }}>
                    الليمتات اللي حاططها
                  </div>
                  {categoryBudgetStatuses.map((item) => (
                    <button
                      key={item.category}
                      type="button"
                      onClick={() => setLimitCategory(item.category)}
                      className="rounded-[12px] px-3 py-2 flex items-center justify-between gap-2 text-right cursor-pointer"
                      style={{
                        backgroundColor: targetCat === item.category ? C.purpleSoft : C.surface,
                        border: `1px solid ${targetCat === item.category ? C.purpleBorder : C.line}`,
                      }}
                    >
                      <span className="text-xs font-black" style={{ color: C.text }}>
                        {item.category}
                      </span>
                      <span className="text-xs font-black tabular-nums" style={{ color: C.purpleDark }}>
                        {formatMoney(item.budget)} / شهر
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        );
      })() : null}
    </div>
  );
}

function ReportModal({
  visible,
  profile,
  plan,
  stage,
  monthTotal,
  effectiveMonthlySpend,
  runRateInfo,
  yearTotal,
  todayTotal,
  checked,
  totalActions,
  onClose,
}: {
  visible: boolean;
  profile: FinancialProfile | null;
  plan: FinancialPlan | null;
  stage: ReturnType<typeof getStage>;
  monthTotal: number;
  effectiveMonthlySpend: number;
  runRateInfo: MonthlyRunRateAnalysis;
  yearTotal: number;
  todayTotal: number;
  checked: string[];
  totalActions: number;
  onClose: () => void;
}) {
  if (!visible || !profile) return null;
  const freeCash = roundMoney(
    profile.income - Math.max(profile.monthlyEssentials, effectiveMonthlySpend) - profile.debtPayment,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ backgroundColor: "rgba(23,33,61,0.42)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] max-h-[90vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] p-[19px] pb-7 flex flex-col gap-3.5 shadow-2xl"
        style={{ backgroundColor: C.background }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="self-center w-11 h-[5px] rounded-full mb-0.5 sm:hidden"
          style={{ backgroundColor: C.line }}
        />

        <div className="flex justify-between items-start">
          <div className="text-right">
            <div className="text-xs font-black" style={{ color: C.purpleDark }}>
              نتيجتك لحد دلوقتي
            </div>
            <h3 className="text-[22px] font-black mt-0.5" style={{ color: C.text }}>
              {stageLabel(stage)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-[38px] h-[38px] rounded-[13px] flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: C.surface }}
          >
            <X className="w-5 h-5" style={{ color: C.text }} />
          </button>
        </div>

        <div
          className="rounded-[18px] p-3.5 flex items-start gap-2.5"
          style={{ backgroundColor: C.purpleSoft }}
        >
          <Sparkles className="w-[22px] h-[22px] shrink-0 mt-0.5" style={{ color: C.purple }} />
          <div className="flex-1 text-right">
            <div className="text-[15px] font-black" style={{ color: C.text }}>
              {plan?.title ?? "خطوتك الأولى"}
            </div>
            <p className="text-[11px] leading-[18px] mt-0.5" style={{ color: C.muted }}>
              {plan?.message ?? stageMessage(stage)}
            </p>
          </div>
        </div>

        <div
          className="rounded-[18px] p-[13px] grid grid-cols-3 gap-2"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          <ReportMetric label="الدخل" value={formatMoney(profile.income)} color={C.purple} />
          <ReportMetric label="مصروف الشهر" value={formatMoney(monthTotal)} color={C.coral} />
          <ReportMetric
            label="إنجاز الأسبوع"
            value={`${checked.length}/${totalActions}`}
            color={C.aquaDark}
          />
        </div>

        <div
          className="rounded-[18px] px-3.5"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          {runRateInfo.isRunRateProjected && runRateInfo.projectedMonthlyTotal > monthTotal ? (
            <ReportRow
              label="الصرف المتوقع بنهاية الشهر"
              value={formatMoney(runRateInfo.projectedMonthlyTotal)}
            />
          ) : null}
          <ReportRow
            label={freeCash < 0 ? "العجز الشهري" : "المتاح التقريبي"}
            value={freeCash < 0 ? `عجز ${formatMoney(Math.abs(freeCash))}` : formatMoney(freeCash)}
          />
          <ReportRow label="مصروف اليوم" value={formatMoney(todayTotal)} />
          <ReportRow label="إجمالي السنة" value={formatMoney(yearTotal)} />
          {profile.goal ? <ReportRow label="هدفك الأساسي" value={profile.goal} /> : null}
          {plan?.goalTarget ? (
            <ReportRow
              label="خطة الهدف"
              value={
                plan.goalDurationMonths && plan.goalDurationMonths > 0
                  ? `${formatMoney(plan.goalTarget)} خلال ${formatArabicDuration(plan.goalDurationMonths)}`
                  : `${formatMoney(plan.goalTarget)} (محتاج فائض شهري أولاً)`
              }
            />
          ) : null}
          {profile.debts > 0 ? (
            <>
              <ReportRow label="إجمالي الدين" value={formatMoney(profile.debts)} />
              <ReportRow label="القسط الشهري" value={formatMoney(profile.debtPayment)} />
              <ReportRow
                label="الأقساط المتبقية"
                value={String(profile.debtInstallmentsRemaining || "غير محدد")}
              />
              {plan && plan.currentPayoffMonths > 0 ? (
                <ReportRow
                  label="المدة التقديرية للسداد"
                  value={`${formatArabicDuration(plan.currentPayoffMonths)} (بدون فوائد إضافية)`}
                />
              ) : null}
            </>
          ) : null}
        </div>

        {plan?.mathBreakdown ? (
          <div
            className="rounded-[16px] p-[13px] text-right"
            style={{ backgroundColor: C.yellowSoft }}
          >
            <div className="text-[11px] font-black" style={{ color: C.amberText }}>
              الحسبة جات إزاي؟
            </div>
            <p className="text-xs leading-[19px] mt-1" style={{ color: C.text }}>
              {plan.mathBreakdown}
            </p>
          </div>
        ) : null}

        <div className="rounded-[16px] p-[13px] text-right" style={{ backgroundColor: C.coralSoft }}>
          <div className="text-[11px] font-black" style={{ color: C.coral }}>
            الخطوة التالية
          </div>
          <p className="text-[13px] leading-5 font-extrabold mt-0.5" style={{ color: C.text }}>
            {plan?.actions?.[0] ?? "سجّل مصروفاتك لمدة 7 أيام."}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[52px] rounded-[16px] text-[15px] font-black text-white cursor-pointer transition-opacity hover:opacity-95"
          style={{ backgroundColor: C.coral }}
        >
          تمام، نكمل
        </button>
      </div>
    </div>
  );
}

function ReportMetric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <span className="text-[14px] font-black" style={{ color }}>
        {value}
      </span>
      <span className="text-[10px]" style={{ color: C.muted }}>
        {label}
      </span>
    </div>
  );
}

function ReportRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="min-h-[39px] py-2 flex justify-between items-center gap-3 last:border-b-0"
      style={{ borderBottom: `1px solid ${C.divider}` }}
    >
      <span className="text-xs text-right" style={{ color: C.muted }}>
        {label}
      </span>
      <span className="text-[13px] font-black text-left" style={{ color: C.text }}>
        {value}
      </span>
    </div>
  );
}

function useInstallAction() {
  const { isInstallable, isInstalled, isIOS, isAndroid, inIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  const directUrl =
    typeof window !== "undefined" ? window.location.origin : "";

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const copyDirectUrl = async () => {
    if (!directUrl) return;
    try {
      await navigator.clipboard.writeText(directUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return {
    isInstallable,
    isInstalled,
    isIOS,
    isAndroid,
    inIframe,
    showGuide,
    setShowGuide,
    copied,
    directUrl,
    handleInstallClick,
    copyDirectUrl,
  };
}

function PWAInstallGuideModal({
  visible,
  onClose,
  inIframe,
  isIOS,
  isAndroid,
  directUrl,
  copied,
  onCopy,
}: {
  visible: boolean;
  onClose: () => void;
  inIframe: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  directUrl: string;
  copied: boolean;
  onCopy: () => void;
}) {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5"
      style={{ backgroundColor: "rgba(23,33,61,0.48)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[400px] rounded-[24px] p-[22px] flex flex-col gap-3 text-right shadow-xl"
        style={{ backgroundColor: C.surface }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-[12px] flex items-center justify-center"
              style={{ backgroundColor: C.purpleSoft }}
            >
              <Smartphone className="w-5 h-5" style={{ color: C.purple }} />
            </div>
            <h3 className="text-[17px] font-black" style={{ color: C.text }}>
              تثبيت مصروفي على الموبايل
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-[12px] flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: C.background }}
          >
            <X className="w-4 h-4" style={{ color: C.text }} />
          </button>
        </div>

        {inIframe ? (
          <div
            className="rounded-[16px] p-3.5 text-xs leading-[21px] flex flex-col gap-2"
            style={{ backgroundColor: C.yellowSoft, color: C.amberText }}
          >
            <p className="font-black">
              المعاينة هنا مفتوحة جوه إطار الصفحة، والمتصفح بيمنع التثبيت من جوه الإطار.
            </p>
            <p>
              عشان تثبّت التطبيق على موبايلك أو تبعته لصاحبك، انسخ رابط التطبيق المباشر وافتحه في{" "}
              <strong>Chrome</strong> (أندرويد) أو <strong>Safari</strong> (آيفون):
            </p>
            <div
              className="rounded-[12px] px-2.5 py-2 text-[11px] font-mono break-all select-all text-left"
              dir="ltr"
              style={{ backgroundColor: C.surface, color: C.text, border: `1px solid ${C.line}` }}
            >
              {directUrl}
            </div>
            <button
              type="button"
              onClick={onCopy}
              className="min-h-[40px] rounded-[12px] flex items-center justify-center gap-1.5 text-xs font-black text-white cursor-pointer hover:opacity-90"
              style={{ backgroundColor: copied ? C.aquaBtn : C.purple }}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? "تم نسخ الرابط المباشر" : "نسخ الرابط المباشر"}</span>
            </button>
          </div>
        ) : null}

        <div
          className="rounded-[16px] p-3.5 text-xs leading-[22px] flex flex-col gap-2"
          style={{ backgroundColor: C.purpleSoft, color: C.text }}
        >
          {isIOS ? (
            <>
              <div className="font-black" style={{ color: C.purpleDark }}>
                خطوات التثبيت على آيفون (Safari):
              </div>
              <p className="flex items-center gap-1.5">
                <Share className="w-4 h-4 shrink-0" style={{ color: C.purple }} />
                <span>
                  1. اضغط على زر <strong>المشاركة (Share)</strong> في شريط Safari بالأسفل.
                </span>
              </p>
              <p>
                2. انزل لتحت واختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
              </p>
            </>
          ) : isAndroid ? (
            <>
              <div className="font-black" style={{ color: C.purpleDark }}>
                خطوات التثبيت على أندرويد (Chrome):
              </div>
              <p>
                1. افتح الرابط في متصفح <strong>Chrome</strong> (وليس متصفح واتساب الداخلي).
              </p>
              <p>
                2. اضغط على الثلاث نقط <strong>(⋮)</strong> بالأعلى واختر{" "}
                <strong>تثبيت التطبيق</strong> أو <strong>الإضافة إلى الشاشة الرئيسية</strong>.
              </p>
            </>
          ) : (
            <>
              <div className="font-black" style={{ color: C.purpleDark }}>
                خطوات التثبيت على الموبايل أو الكمبيوتر:
              </div>
              <p>
                • <strong>أندرويد (Chrome):</strong> من قائمة <strong>⋮</strong> اختر{" "}
                <strong>تثبيت التطبيق</strong>.
              </p>
              <p>
                • <strong>آيفون (Safari):</strong> اضغط <strong>مشاركة (Share)</strong> ←{" "}
                <strong>إضافة إلى الشاشة الرئيسية</strong>.
              </p>
              <p>
                • <strong>الكمبيوتر (Chrome / Edge):</strong> اضغط أيقونة التثبيت في شريط العنوان بالأعلى.
              </p>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[46px] rounded-[14px] text-sm font-black text-white cursor-pointer hover:opacity-90"
          style={{ backgroundColor: C.purple }}
        >
          تمام، فهمت
        </button>
      </div>
    </div>
  );
}

function HomeInstallCard() {
  const state = useInstallAction();

  if (state.isInstalled || isNativeApp()) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void state.handleInstallClick()}
        className="w-full rounded-[18px] px-3.5 py-3 flex items-center justify-between gap-2.5 text-right cursor-pointer transition-opacity hover:opacity-90"
        style={{ backgroundColor: C.purpleSoft, border: `1px solid ${C.purpleBorder}` }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: C.purple }}
          >
            <Download className="w-[18px] h-[18px] text-white" />
          </div>
          <div>
            <div className="text-[13px] font-black" style={{ color: C.purpleDark }}>
              {state.isInstallable ? "نزّل التطبيق على موبايلك" : "طريقة تثبيت التطبيق على الموبايل"}
            </div>
            <div className="text-[11px]" style={{ color: C.muted }}>
              {state.isInstallable
                ? "اضغط هنا لتثبيت مصروفي على الشاشة الرئيسية"
                : "يشتغل كتطبيق مستقل حتى بدون نت"}
            </div>
          </div>
        </div>
        <ChevronLeft className="w-5 h-5 shrink-0" style={{ color: C.purpleDark }} />
      </button>

      <PWAInstallGuideModal
        visible={state.showGuide}
        onClose={() => state.setShowGuide(false)}
        inIframe={state.inIframe}
        isIOS={state.isIOS}
        isAndroid={state.isAndroid}
        directUrl={state.directUrl}
        copied={state.copied}
        onCopy={() => void state.copyDirectUrl()}
      />
    </>
  );
}

function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline || isNativeApp()) {
    return null;
  }

  return (
    <div
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-[14px] px-3.5 py-2 text-xs font-black shadow-lg"
      style={{ backgroundColor: C.yellowSoft, color: C.amberText, border: `1px solid ${C.amberBorder}` }}
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>وضع عدم الاتصال — بياناتك المحفوظة شغالة</span>
    </div>
  );
}

function WelcomeModal({ onStart }: { onStart: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center"
      style={{ backgroundColor: "rgba(10,14,26,0.6)" }}
    >
      <div
        role="dialog"
        aria-label="أهلاً بيك في مصروفي"
        className="w-full max-w-[440px] max-h-[92vh] overflow-y-auto rounded-t-[28px] sm:rounded-[26px] p-6 flex flex-col gap-4 shadow-2xl text-right"
        style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
      >
        <div>
          <h2 className="text-[22px] leading-[32px] font-black" style={{ color: C.text }}>
            أهلاً بيك في مصروفي
          </h2>
          <p className="text-[13px] leading-[22px] mt-1" style={{ color: C.muted }}>
            هنتعلّم فلوسنا من الصفر، خطوة خطوة. كل يوم درس صغير وتسجيل مصروفك. من غير ما تعرف حاجة قبل كده.
          </p>
        </div>
        <div className="rounded-[18px] p-4 flex flex-col gap-2" style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}>
          <div className="text-xs font-black" style={{ color: C.purpleDark }}>
            بياناتك وخصوصيتك
          </div>
          <ul className="flex flex-col gap-2">
            {PRIVACY_POINTS.map((point) => (
              <li key={point} className="text-[12px] leading-[20px] flex gap-2" style={{ color: C.text }}>
                <span aria-hidden="true">•</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          onClick={onStart}
          className="w-full min-h-[50px] rounded-[15px] text-[15px] font-black text-white cursor-pointer hover:opacity-95"
          style={{ backgroundColor: C.purple }}
        >
          فهمت، يلا نبدأ
        </button>
      </div>
    </div>
  );
}

function BackupAndReportCard() {
  const [status, setStatus] = useState<string>("");
  const [pendingRestore, setPendingRestore] = useState<BackupFile | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const say = (text: string) => {
    setStatus(text);
    window.setTimeout(() => setStatus(""), 5000);
  };

  const exportBackup = async () => {
    const backup = createBackup(window.localStorage);
    const json = JSON.stringify(backup);
    const name = `masrofy-backup-${todayKey()}.json`;
    try {
      const file = new File([json], name, { type: "application/json" });
      const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
      if (nav.canShare && nav.canShare({ files: [file] }) && nav.share) {
        await nav.share({ files: [file], title: "نسخة مصروفي الاحتياطية" });
        say("تم تجهيز النسخة للمشاركة.");
        return;
      }
    } catch {
      // الشير اتلغى أو مش مدعوم، هنكمّل بالتحميل
    }
    try {
      const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      say("تم تحميل النسخة الاحتياطية.");
    } catch {
      try {
        await navigator.clipboard.writeText(json);
        say("اتنسخت النسخة الاحتياطية. الصقها في ملاحظة واحتفظ بيها.");
      } catch {
        say("تعذر حفظ النسخة على الجهاز ده.");
      }
    }
  };

  const importBackup = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      say("الملف كبير أوي ومش نسخة من مصروفي.");
      return;
    }
    const parsed = parseBackup(await file.text());
    if (!parsed.ok) {
      say(parsed.error);
      return;
    }
    setPendingRestore(parsed.file);
  };

  const confirmRestoreBackup = () => {
    if (!pendingRestore) return;
    restoreBackup(window.localStorage, pendingRestore);
    setPendingRestore(null);
    window.location.reload();
  };

  const shareReport = async () => {
    const read = (key: string): unknown => {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    };
    const completed = read("@masrofy/completed-lessons/v1");
    const expensesRaw = read("@masrofy/expenses/v1");
    const ledger = read("@masrofy/progress-ledger/v1");
    const loggedDays = Array.isArray(expensesRaw)
      ? new Set((expensesRaw as { date?: string }[]).map((item) => item.date)).size
      : 0;
    const text = buildTestReport({
      diag: readDiagnostics(),
      lessonsDone: Array.isArray(completed) ? completed.length : 0,
      lessonsTotal: LESSONS.length,
      loggedDays,
      hasProfile: read("@masrofy/financial-profile/v1") !== null,
      ledgerEntries: Array.isArray(ledger) ? ledger.length : 0,
      remindersOn: window.localStorage.getItem("@masrofy/daily-habit-reminder/v1") === "on",
      userAgent: navigator.userAgent,
      today: todayKey(),
    });
    try {
      if (navigator.share) {
        await navigator.share({ title: "تقرير تجربة مصروفي", text });
        return;
      }
    } catch {
      // اتلغى
    }
    try {
      await navigator.clipboard.writeText(text);
      say("اتنسخ التقرير. ابعته لينا في رسالة.");
    } catch {
      say("تعذر نسخ التقرير.");
    }
  };

  return (
    <div
      className="rounded-[18px] p-3.5 flex flex-col gap-2.5 text-right"
      style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
    >
      <div>
        <div className="text-xs font-black" style={{ color: C.text }}>
          نسخة احتياطية وتقرير التجربة
        </div>
        <div className="text-[11px] leading-[18px]" style={{ color: C.muted }}>
          احفظ نسخة من بياناتك قبل ما تغيّر الموبايل أو تمسح التطبيق. تقرير التجربة فيه أعداد بس، من غير أي أرقام مالية.
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => void exportBackup()}
          className="min-h-[40px] rounded-[11px] text-[11px] font-black text-white cursor-pointer hover:opacity-90"
          style={{ backgroundColor: C.aquaBtn }}
        >
          حفظ نسخة
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="min-h-[40px] rounded-[11px] text-[11px] font-black cursor-pointer hover:opacity-90"
          style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
        >
          استعادة
        </button>
        <button
          type="button"
          onClick={() => void shareReport()}
          className="min-h-[40px] rounded-[11px] text-[11px] font-black cursor-pointer hover:opacity-90"
          style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
        >
          تقرير التجربة
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          void importBackup(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {status ? (
        <div role="status" className="text-[11px] font-black" style={{ color: C.aquaDark }}>
          {status}
        </div>
      ) : null}
      <details>
        <summary className="text-[11px] font-black cursor-pointer" style={{ color: C.purpleDark }}>
          الخصوصية: إيه اللي بيتحفظ؟
        </summary>
        <ul className="mt-2 flex flex-col gap-1.5">
          {PRIVACY_POINTS.map((point) => (
            <li key={point} className="text-[11px] leading-[18px]" style={{ color: C.text }}>
              • {point}
            </li>
          ))}
        </ul>
      </details>

      {pendingRestore ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="restore-backup-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ backgroundColor: "rgba(23,33,61,0.45)" }}
          onClick={() => setPendingRestore(null)}
        >
          <div
            className="w-full max-w-[380px] rounded-[24px] p-[22px] flex flex-col items-center text-center shadow-xl"
            style={{ backgroundColor: C.surface }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="restore-backup-title" className="text-[18px] font-black" style={{ color: C.text }}>
              استعادة النسخة الاحتياطية؟
            </h3>
            <p className="text-sm leading-[22px] mt-2" style={{ color: C.muted }}>
              هتستبدل كل بياناتك الحالية بالنسخة دي. متأكد؟
            </p>
            <div className="w-full flex gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="flex-1 min-h-[46px] rounded-[13px] text-sm font-extrabold cursor-pointer"
                style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={confirmRestoreBackup}
                className="flex-1 min-h-[46px] rounded-[13px] text-sm font-extrabold text-white cursor-pointer"
                style={{ backgroundColor: C.purple }}
              >
                نعم، استعادة
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SettingsView({
  darkMode,
  onToggleDarkMode,
  activeRemindersCount,
  onOpenReminders,
  quickAddAvailable: quickAddSupported,
  quickAddEnabled,
  onToggleQuickAdd,
  incomeSettings,
  onChangeIncomeSettings,
  onOpenIncomeEntry,
  expenseCount,
  onExportCsv,
  canReset,
  onResetRequest,
}: {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  activeRemindersCount: number;
  onOpenReminders: () => void;
  quickAddAvailable: boolean;
  quickAddEnabled: boolean;
  onToggleQuickAdd: () => void;
  incomeSettings: IncomeSettings;
  onChangeIncomeSettings: (next: IncomeSettings) => void;
  onOpenIncomeEntry: () => void;
  expenseCount: number;
  onExportCsv: () => boolean;
  canReset: boolean;
  onResetRequest: () => void;
}) {
  const [csvExported, setCsvExported] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    if (!csvExported) return;
    const timer = window.setTimeout(() => setCsvExported(false), 2600);
    return () => window.clearTimeout(timer);
  }, [csvExported]);

  const handleExport = () => {
    const ok = onExportCsv();
    if (ok) {
      setCsvExported(true);
    }
  };

  return (
    <div className="flex flex-col gap-3.5 text-right">
      <div
        className="rounded-[22px] p-4 flex items-center gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div
          className="w-10 h-10 rounded-[13px] flex items-center justify-center shrink-0"
          style={{ backgroundColor: C.purpleSoft }}
        >
          <Settings className="w-5 h-5" style={{ color: C.purple }} />
        </div>
        <div className="min-w-0">
          <h2 className="text-[17px] font-black leading-tight" style={{ color: C.text }}>
            إعدادات البرنامج
          </h2>
          <p className="text-[11px] mt-0.5" style={{ color: C.muted }}>
            المظهر، التذكيرات، التخزين المحلي، والنسخ الاحتياطي
          </p>
        </div>
      </div>

      <HomeInstallCard />

      <div
        className="rounded-[18px] p-3.5 flex items-center justify-between gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-[13px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: darkMode ? C.purpleSoft : C.yellowSoft }}
          >
            {darkMode ? (
              <Moon className="w-5 h-5" style={{ color: C.purple }} />
            ) : (
              <Sun className="w-5 h-5" style={{ color: C.amberText }} />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black" style={{ color: C.text }}>
              الوضع الليلي (Dark Mode)
            </div>
            <div className="text-[11px] leading-[17px] mt-0.5" style={{ color: C.muted }}>
              {darkMode
                ? "مفعّل — ألوان هادئة ومريحة للعين في الإضاءة المنخفضة"
                : "غيّر الألوان لوضع مريح للعين بالليل"}
            </div>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={darkMode}
          aria-label="تفعيل أو إيقاف الوضع الليلي"
          onClick={onToggleDarkMode}
          className="relative w-[52px] h-[30px] rounded-full p-1 shrink-0 cursor-pointer transition-colors"
          style={{ backgroundColor: darkMode ? C.purple : C.line }}
        >
          <span
            className="block w-[22px] h-[22px] rounded-full shadow-sm transition-transform duration-200"
            style={{
              backgroundColor: "#FFFFFF",
              transform: darkMode ? "translateX(-22px)" : "translateX(0px)",
            }}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenReminders}
        className="rounded-[18px] p-3.5 flex items-center justify-between gap-3 text-right cursor-pointer hover:opacity-90"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-[13px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: C.aquaSoft }}
          >
            <BellRing className="w-5 h-5" style={{ color: C.aquaDark }} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black" style={{ color: C.text }}>
              شاشة التذكيرات الموحدة
            </div>
            <div className="text-[11px] leading-[17px] mt-0.5" style={{ color: C.muted }}>
              {activeRemindersCount > 0
                ? `${activeRemindersCount} تذكيرات مفعّلة حاليًا`
                : "تحكم في التنبيه اليومي والانقطاع ونصيحة اليوم"}
            </div>
          </div>
        </div>
        <ChevronLeft className="w-4 h-4 shrink-0" style={{ color: C.purpleDark }} />
      </button>

      {quickAddSupported ? (
        <div
          className="rounded-[18px] p-3.5 flex items-center justify-between gap-3 text-right"
          style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
        >
          <div className="min-w-0">
            <div className="text-xs font-black" style={{ color: C.text }}>
              إشعار التسجيل السريع
            </div>
            <p className="text-[11px] leading-[17px] mt-0.5" style={{ color: C.muted }}>
              إشعار ثابت في شريط الإشعارات: اكتب فيه المبلغ والوصف (مثال: 50 أكل) وتسجّل من غير ما تفتح التطبيق.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={quickAddEnabled}
            aria-label="إشعار التسجيل السريع"
            onClick={onToggleQuickAdd}
            className="min-h-[44px] px-4 rounded-[12px] text-xs font-black shrink-0 cursor-pointer"
            style={{
              backgroundColor: quickAddEnabled ? C.purple : C.purpleSoft,
              color: quickAddEnabled ? "#FFFFFF" : C.purpleDark,
            }}
          >
            {quickAddEnabled ? "شغّال" : "تفعيل"}
          </button>
        </div>
      ) : null}

      <div
        className="rounded-[18px] p-3.5 flex flex-col gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="text-xs font-black text-right" style={{ color: C.text }}>
          الدخل ويوم القبض
        </div>
        <IncomeSettingsFields value={incomeSettings} onChange={onChangeIncomeSettings} />
        {incomeSettings.incomeType === "irregular" ? (
          <button
            type="button"
            onClick={onOpenIncomeEntry}
            className="min-h-[42px] rounded-[12px] text-xs font-black cursor-pointer hover:opacity-90"
            style={{ backgroundColor: C.purpleSoft, color: C.purpleDark }}
          >
            + سجّل دخل جديد
          </button>
        ) : null}
      </div>

      <div
        className="rounded-[18px] p-3.5 flex items-start gap-3"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div
          className="w-10 h-10 rounded-[13px] flex items-center justify-center shrink-0"
          style={{ backgroundColor: C.aquaSoft }}
        >
          <ShieldCheck className="w-5 h-5" style={{ color: C.aquaDark }} />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-black" style={{ color: C.text }}>
            محلي 100% — بياناتك على جهازك فقط
          </div>
          <p className="text-[11px] leading-[18px] mt-0.5" style={{ color: C.muted }}>
            التطبيق شغّال بالكامل بدون إنترنت وبدون حسابات أو سيرفرات. لو هتغيّر الموبايل، احفظ نسخة احتياطية من تحت واستعدها على الجهاز الجديد.
          </p>
        </div>
      </div>

      <div
        className="rounded-[18px] p-3.5 flex items-center justify-between gap-2.5"
        style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
      >
        <div className="min-w-0">
          <div className="text-xs font-black" style={{ color: C.text }}>
            تصدير سجل المصروفات (CSV)
          </div>
          <div className="text-[11px]" style={{ color: C.muted }}>
            {expenseCount > 0
              ? `${expenseCount} مصروفات جاهزة للحفظ كنسخة احتياطية أو فتحها في Excel`
              : "سجّل مصروف واحد على الأقل لتفعيل التصدير"}
          </div>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={expenseCount === 0}
          className="h-9 px-3 rounded-[11px] flex items-center gap-1.5 text-xs font-black text-white cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity hover:opacity-90"
          style={{ backgroundColor: C.aquaBtn }}
        >
          {csvExported ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
          <span>{csvExported ? "تم التحميل" : "تصدير CSV"}</span>
        </button>
      </div>

      <BackupAndReportCard />

      <div className="flex items-center justify-center gap-4 text-[11px] font-bold" style={{ color: C.muted }}>
        <button
          type="button"
          onClick={() => setPrivacyOpen(true)}
          className="underline cursor-pointer"
        >
          سياسة الخصوصية وحماية البيانات
        </button>
      </div>

      {privacyOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inapp-privacy-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-5"
          style={{ backgroundColor: "rgba(23,33,61,0.48)" }}
          onClick={() => setPrivacyOpen(false)}
        >
          <div
            className="w-full max-w-[420px] rounded-[24px] p-[22px] flex flex-col gap-3 text-right shadow-xl max-h-[85vh] overflow-y-auto"
            style={{ backgroundColor: C.surface }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 id="inapp-privacy-title" className="text-[17px] font-black" style={{ color: C.text }}>
                سياسة الخصوصية — مصروفي
              </h3>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-[12px] flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: C.background }}
              >
                <X className="w-4 h-4" style={{ color: C.text }} />
              </button>
            </div>
            <ul className="flex flex-col gap-2">
              {PRIVACY_POINTS.map((point) => (
                <li key={point} className="text-xs leading-[20px] flex gap-2" style={{ color: C.text }}>
                  <span aria-hidden="true">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="text-[11px] leading-[19px] pt-1" style={{ color: C.muted, borderTop: `1px solid ${C.divider}` }}>
              التطبيق لا يجمع ولا يشارك أي بيانات مع أي جهة خارجية. لحذف بياناتك بالكامل استخدم زر «مسح البيانات والبدء من جديد» أو احذف التطبيق من الجهاز.
            </div>
            <button
              type="button"
              onClick={() => setPrivacyOpen(false)}
              className="min-h-[44px] rounded-[13px] text-sm font-black text-white cursor-pointer"
              style={{ backgroundColor: C.purple }}
            >
              إغلاق
            </button>
          </div>
        </div>
      ) : null}

      {canReset ? (
        <button
          type="button"
          onClick={onResetRequest}
          className="min-h-[44px] rounded-[14px] flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer hover:opacity-90"
          style={{ backgroundColor: C.coralSoft, color: C.red, border: `1px solid ${C.coralBorder}` }}
        >
          <RotateCcw className="w-4 h-4" />
          <span>مسح البيانات والبدء من جديد</span>
        </button>
      ) : null}
    </div>
  );
}

function RemindersModal({
  visible,
  onClose,
  reminderEnabled,
  reminderTime,
  onToggleReminder,
  onChangeReminderTime,
  smartReminderEnabled,
  onToggleSmartReminder,
  inactivityInsight,
  dailyHabitReminderEnabled,
  dailyHabitReminderTime,
  onToggleDailyHabitReminder,
  onChangeDailyHabitReminderTime,
  todayLoggedCount,
  dailyTipReminderEnabled,
  onToggleDailyTipReminder,
}: {
  visible: boolean;
  onClose: () => void;
  reminderEnabled: boolean;
  reminderTime: string;
  onToggleReminder: () => void;
  onChangeReminderTime: (time: string) => void;
  smartReminderEnabled: boolean;
  onToggleSmartReminder: () => void;
  inactivityInsight: SmartInactivityInsight;
  dailyHabitReminderEnabled: boolean;
  dailyHabitReminderTime: string;
  onToggleDailyHabitReminder: () => void;
  onChangeDailyHabitReminderTime: (time: string) => void;
  todayLoggedCount: number;
  dailyTipReminderEnabled: boolean;
  onToggleDailyTipReminder: () => void;
}) {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ backgroundColor: "rgba(10,14,26,0.56)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] max-h-[90vh] overflow-y-auto rounded-t-[28px] sm:rounded-[26px] p-5 pb-7 flex flex-col gap-3.5 shadow-2xl text-right"
        style={{ backgroundColor: C.background, border: `1px solid ${C.line}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{ backgroundColor: C.aquaSoft }}
            >
              <BellRing className="w-[18px] h-[18px]" style={{ color: C.aquaDark }} />
            </div>
            <div>
              <h3 className="text-[17px] font-black leading-tight" style={{ color: C.text }}>
                التذكيرات والتنبيهات
              </h3>
              <p className="text-[11px]" style={{ color: C.muted }}>
                تحكم في كل تذكيراتك ومواعيدها من مكان واحد
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق التذكيرات"
            className="w-9 h-9 rounded-[12px] flex items-center justify-center cursor-pointer hover:opacity-80"
            style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="rounded-[18px] p-3.5 flex flex-col gap-2.5"
          style={{
            backgroundColor: reminderEnabled ? C.aquaSoft : C.surface,
            border: `1px solid ${reminderEnabled ? C.aquaBorder : C.line}`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black" style={{ color: C.text }}>
                تنبيه التسجيل اليومي · {formatReminderTimeArabic(reminderTime)}
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: C.muted }}>
                يفكّرك تسجّل مصروفاتك في الميعاد اللي تختاره
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleReminder}
              className="min-h-[34px] px-3 rounded-[10px] text-xs font-black shrink-0 cursor-pointer"
              style={
                reminderEnabled
                  ? { backgroundColor: C.aquaBtn, color: "#FFFFFF" }
                  : { backgroundColor: C.purpleSoft, color: C.purpleDark }
              }
            >
              {reminderEnabled ? "مفعّل" : "تفعيل"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-2" style={{ borderTop: `1px solid ${C.divider}` }}>
            {[
              { label: "2 ظهرًا", value: "14:00" },
              { label: "6 مساءً", value: "18:00" },
              { label: "8 مساءً", value: "20:00" },
              { label: "10 مساءً", value: "22:00" },
            ].map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => onChangeReminderTime(preset.value)}
                className="h-8 px-2.5 rounded-[10px] text-[11px] font-black cursor-pointer"
                style={
                  reminderTime === preset.value
                    ? { backgroundColor: C.purple, color: "#FFFFFF" }
                    : { backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }
                }
              >
                {preset.label}
              </button>
            ))}
            <input
              type="time"
              dir="ltr"
              aria-label="وقت التنبيه اليومي"
              value={reminderTime}
              onChange={(e) => onChangeReminderTime(e.target.value)}
              className="h-8 px-2 rounded-[10px] text-xs font-black tabular-nums outline-none mr-auto"
              style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
            />
          </div>
        </div>

        <div
          className="rounded-[18px] p-3.5 flex items-center justify-between gap-2.5"
          style={{
            backgroundColor: smartReminderEnabled ? C.purpleSoft : C.surface,
            border: `1px solid ${smartReminderEnabled ? C.purpleBorder : C.line}`,
          }}
        >
          <div className="min-w-0">
            <div className="text-xs font-black" style={{ color: C.text }}>
              تذكير ذكي (عند الانقطاع 3 أيام)
            </div>
            <div className="text-[11px] leading-[17px] mt-0.5" style={{ color: C.muted }}>
              {!inactivityInsight.hasExpenses
                ? "هيبعتلك تشجيع تلقائي لو وقفت تسجيل 3 أيام"
                : inactivityInsight.daysSinceLast === 0
                  ? "ممتاز! سجلت النهارده — التذكير بيتابع نمطك"
                  : inactivityInsight.daysSinceLast < 3
                    ? `آخر تسجيل من ${inactivityInsight.daysSinceLast === 1 ? "يوم" : "يومين"}`
                    : `عدّى ${inactivityInsight.daysSinceLast} أيام بدون تسجيل`}
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleSmartReminder}
            className="min-h-[34px] px-3 rounded-[10px] text-xs font-black shrink-0 cursor-pointer"
            style={
              smartReminderEnabled
                ? { backgroundColor: C.purple, color: "#FFFFFF" }
                : { backgroundColor: C.purpleSoft, color: C.purpleDark }
            }
          >
            {smartReminderEnabled ? "مفعّل" : "تفعيل"}
          </button>
        </div>

        <div
          className="rounded-[18px] p-3.5 flex flex-col gap-2.5"
          style={{
            backgroundColor: dailyHabitReminderEnabled ? C.aquaSoft : C.surface,
            border: `1px solid ${dailyHabitReminderEnabled ? C.aquaBorder : C.line}`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-black" style={{ color: C.text }}>
                تذكير العادة (&lt; 3 مصروفات يوميًا) · {formatReminderTimeArabic(dailyHabitReminderTime)}
              </div>
              <div className="text-[11px] leading-[17px] mt-0.5" style={{ color: C.muted }}>
                {todayLoggedCount >= 3
                  ? `سجلت ${todayLoggedCount} مصروفات النهارده — ممتاز!`
                  : `سجلت ${todayLoggedCount} من 3 النهارده`}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleDailyHabitReminder}
              className="min-h-[34px] px-3 rounded-[10px] text-xs font-black shrink-0 cursor-pointer"
              style={
                dailyHabitReminderEnabled
                  ? { backgroundColor: C.aquaBtn, color: "#FFFFFF" }
                  : { backgroundColor: C.purpleSoft, color: C.purpleDark }
              }
            >
              {dailyHabitReminderEnabled ? "مفعّل" : "تفعيل"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-2" style={{ borderTop: `1px solid ${C.divider}` }}>
            {[
              { label: "6 مساءً", value: "18:00" },
              { label: "8 مساءً", value: "20:00" },
              { label: "9 مساءً", value: "21:00" },
              { label: "10 مساءً", value: "22:00" },
            ].map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => onChangeDailyHabitReminderTime(preset.value)}
                className="h-8 px-2.5 rounded-[10px] text-[11px] font-black cursor-pointer"
                style={
                  dailyHabitReminderTime === preset.value
                    ? { backgroundColor: C.purple, color: "#FFFFFF" }
                    : { backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }
                }
              >
                {preset.label}
              </button>
            ))}
            <input
              type="time"
              dir="ltr"
              aria-label="وقت تذكير العادة اليومية"
              value={dailyHabitReminderTime}
              onChange={(e) => onChangeDailyHabitReminderTime(e.target.value)}
              className="h-8 px-2 rounded-[10px] text-xs font-black tabular-nums outline-none mr-auto"
              style={{ backgroundColor: C.surface, border: `1px solid ${C.line}`, color: C.text }}
            />
          </div>
        </div>

        <div
          className="rounded-[18px] p-3.5 flex items-center justify-between gap-2.5"
          style={{
            backgroundColor: dailyTipReminderEnabled ? C.yellowSoft : C.surface,
            border: `1px solid ${dailyTipReminderEnabled ? C.amberBorder : C.line}`,
          }}
        >
          <div className="min-w-0">
            <div className="text-xs font-black" style={{ color: C.text }}>
              إشعار نصيحة اليوم (اختياري)
            </div>
            <div className="text-[11px] leading-[17px] mt-0.5" style={{ color: C.muted }}>
              يبعتلك نصيحة قصيرة مرتبطة بدرسك الحالي أو مرحلتك المالية مرة واحدة في اليوم
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleDailyTipReminder}
            className="min-h-[34px] px-3 rounded-[10px] text-xs font-black shrink-0 cursor-pointer"
            style={
              dailyTipReminderEnabled
                ? { backgroundColor: C.amberBtn, color: "#FFFFFF" }
                : { backgroundColor: C.purpleSoft, color: C.purpleDark }
            }
          >
            {dailyTipReminderEnabled ? "مفعّل" : "تفعيل"}
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[46px] rounded-[14px] text-sm font-black text-white cursor-pointer hover:opacity-90"
          style={{ backgroundColor: C.purple }}
        >
          حفظ وإغلاق
        </button>
      </div>
    </div>
  );
}


