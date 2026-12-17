import { jsPDF } from "jspdf";
import {
  type CategoryBudgetStatus,
  type Expense,
  formatMoney,
  roundMoney,
} from "./expenses";
import {
  type FinancialPlan,
  type FinancialProfile,
  type FinancialStage,
  formatArabicDuration,
  stageLabel,
} from "./finance";

export type CapturedChart = {
  dataUrl: string;
  width: number;
  height: number;
};

export type MonthlyPdfPayload = {
  monthKey: string;
  monthLabel: string;
  generatedDateLabel: string;
  todayTotal: number;
  monthTotal: number;
  yearTotal: number;
  profile: FinancialProfile | null;
  plan: FinancialPlan | null;
  stage: FinancialStage;
  freeCash: number | null;
  categoryBreakdown: {
    category: string;
    total: number;
    pct: number;
    fill: string;
  }[];
  categoryBudgetStatuses: CategoryBudgetStatus[];
  monthlyTrendStats: {
    rangeMonths: 6 | 12;
    avg: number;
    peakLabel: string;
    deltaLabel: string;
  };
  monthExpenses: Expense[];
  donutChart: CapturedChart | null;
  trendChart: CapturedChart | null;
  comparisonChart: CapturedChart | null;
};

const LIGHT_VAR_MAP: Record<string, string> = {
  "var(--c-background)": "#FFF8F2",
  "var(--c-surface)": "#FFFFFF",
  "var(--c-input-bg)": "#FFFCFA",
  "var(--c-reader-bg)": "#FFFDF9",
  "var(--c-text)": "#17213D",
  "var(--c-muted)": "#61708A",
  "var(--c-line)": "#E8E5EF",
  "var(--c-divider)": "#F0EEF5",
  "var(--c-grid-line)": "#ECE9F2",
  "var(--c-purple)": "#6747F5",
  "var(--c-purple-dark)": "#4A2ED1",
  "var(--c-purple-soft)": "#EEE9FF",
  "var(--c-purple-border)": "#D8D0FF",
  "var(--c-aqua)": "#27C3B1",
  "var(--c-aqua-dark)": "#147F75",
  "var(--c-aqua-btn)": "#147F75",
  "var(--c-aqua-soft)": "#DDF8F2",
  "var(--c-aqua-border)": "#B8EDE3",
  "var(--c-yellow)": "#FFC94F",
  "var(--c-yellow-soft)": "#FFF1C9",
  "var(--c-amber-text)": "#9A6900",
  "var(--c-coral)": "#FF6B58",
  "var(--c-coral-soft)": "#FFE5DF",
  "var(--c-red)": "#D94C55",
};

function resolveLightCssVars(raw: string): string {
  let out = raw;
  for (const [token, hex] of Object.entries(LIGHT_VAR_MAP)) {
    if (out.includes(token)) {
      out = out.split(token).join(hex);
    }
  }
  return out;
}

export async function captureRechartsSvgAsPng(
  container: HTMLElement | null,
): Promise<CapturedChart | null> {
  if (!container || typeof document === "undefined") return null;
  const svg =
    (container.querySelector("svg.recharts-surface") as SVGSVGElement | null) ??
    (container.querySelector("svg") as SVGSVGElement | null);
  if (!svg) return null;

  const rect = svg.getBoundingClientRect();
  const width = Math.max(320, Math.round(rect.width || Number(svg.getAttribute("width")) || 420));
  const height = Math.max(180, Math.round(rect.height || Number(svg.getAttribute("height")) || 220));

  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  if (!clone.getAttribute("viewBox")) {
    clone.setAttribute("viewBox", `0 0 ${width} ${height}`);
  }

  let serialized = new XMLSerializer().serializeToString(clone);
  serialized = resolveLightCssVars(serialized);

  const svgBlob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("SVG render failed"));
      image.src = svgUrl;
    });

    const scale = 2;
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

    return {
      dataUrl: canvas.toDataURL("image/png"),
      width,
      height,
    };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

function loadImageElement(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = dataUrl;
  });
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRoundedCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawRtlText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    font?: string;
    color?: string;
    align?: "right" | "left" | "center";
    maxWidth?: number;
  } = {},
) {
  ctx.save();
  ctx.direction = "rtl";
  ctx.font = options.font ?? '600 22px system-ui, "Segoe UI", Tahoma, Arial, sans-serif';
  ctx.fillStyle = options.color ?? "#17213D";
  ctx.textAlign = options.align ?? "right";
  ctx.textBaseline = "alphabetic";
  let value = text;
  if (options.maxWidth && ctx.measureText(value).width > options.maxWidth) {
    while (value.length > 3 && ctx.measureText(`${value}…`).width > options.maxWidth) {
      value = value.slice(0, -1);
    }
    value = `${value}…`;
  }
  ctx.fillText(value, x, y);
  ctx.restore();
}

const FONT_FAMILY = 'system-ui, "Segoe UI", Tahoma, Arial, sans-serif';

export async function exportMonthlySummaryPdf(payload: MonthlyPdfPayload): Promise<boolean> {
  if (typeof document === "undefined") return false;

  const PAGE_W = 1240;
  const PAGE_H = 1754;
  const MARGIN = 64;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const BOTTOM_SAFE = PAGE_H - 92;

  const pages: HTMLCanvasElement[] = [];

  const createPage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");
    ctx.fillStyle = "#FFFDF9";
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    pages.push(canvas);
    return ctx;
  };

  let ctx = createPage();
  let y = MARGIN;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > BOTTOM_SAFE) {
      ctx = createPage();
      y = MARGIN;
      drawRtlText(ctx, `تقرير مصروفي المالي — ${payload.monthLabel} (تابع)`, PAGE_W - MARGIN, y + 24, {
        font: `700 20px ${FONT_FAMILY}`,
        color: "#61708A",
        align: "right",
      });
      ctx.strokeStyle = "#E8E5EF";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(MARGIN, y + 40);
      ctx.lineTo(PAGE_W - MARGIN, y + 40);
      ctx.stroke();
      y += 64;
    }
  };

  // --- Brand Header Banner ---
  const bannerH = 148;
  const grad = ctx.createLinearGradient(MARGIN, y, PAGE_W - MARGIN, y + bannerH);
  grad.addColorStop(0, "#6747F5");
  grad.addColorStop(1, "#4A2ED1");
  roundRectPath(ctx, MARGIN, y, CONTENT_W, bannerH, 24);
  ctx.fillStyle = grad;
  ctx.fill();

  drawRtlText(ctx, "مصروفي · التقرير المالي الشهري الشامل", PAGE_W - MARGIN - 32, y + 54, {
    font: `900 34px ${FONT_FAMILY}`,
    color: "#FFFFFF",
    align: "right",
  });
  drawRtlText(
    ctx,
    `تقرير شهر ${payload.monthLabel}${payload.profile ? ` · المرحلة: ${stageLabel(payload.stage)}` : ""}`,
    PAGE_W - MARGIN - 32,
    y + 96,
    {
      font: `700 22px ${FONT_FAMILY}`,
      color: "#EAE5FF",
      align: "right",
    },
  );
  drawRtlText(ctx, `تاريخ الإصدار: ${payload.generatedDateLabel}`, MARGIN + 32, y + 124, {
    font: `600 18px ${FONT_FAMILY}`,
    color: "#D8D0FF",
    align: "left",
  });
  y += bannerH + 28;

  // --- Section 1: Summary Metrics ---
  const kpiCardH = 112;
  const gap = 18;
  const kpiW = (CONTENT_W - gap * 2) / 3;
  const kpis = [
    { label: "مصروفات اليوم", value: formatMoney(payload.todayTotal), bg: "#FFFFFF", border: "#E8E5EF", color: "#17213D" },
    { label: `مصروفات ${payload.monthLabel}`, value: formatMoney(payload.monthTotal), bg: "#FFE5DF", border: "#F7B4AC", color: "#D94C55" },
    { label: "مصروفات السنة", value: formatMoney(payload.yearTotal), bg: "#EEE9FF", border: "#D8D0FF", color: "#4A2ED1" },
  ];

  // Draw right-to-left order
  for (let i = 0; i < kpis.length; i++) {
    const kpi = kpis[i];
    const cardX = PAGE_W - MARGIN - kpiW * (i + 1) - gap * i;
    fillRoundedCard(ctx, cardX, y, kpiW, kpiCardH, 18, kpi.bg, kpi.border);
    drawRtlText(ctx, kpi.label, cardX + kpiW / 2, y + 40, {
      font: `700 18px ${FONT_FAMILY}`,
      color: "#61708A",
      align: "center",
    });
    drawRtlText(ctx, kpi.value, cardX + kpiW / 2, y + 84, {
      font: `900 26px ${FONT_FAMILY}`,
      color: kpi.color,
      align: "center",
    });
  }
  y += kpiCardH + 20;

  if (payload.profile && payload.freeCash !== null) {
    const rowCount = payload.plan?.goalTarget ? 3 : 2;
    const profileCardH = 54 + rowCount * 46;
    fillRoundedCard(ctx, MARGIN, y, CONTENT_W, profileCardH, 20, "#FFFFFF", "#E8E5EF");
    drawRtlText(ctx, "ملخص الخطة والوضع المالي", PAGE_W - MARGIN - 26, y + 38, {
      font: `900 22px ${FONT_FAMILY}`,
      color: "#4A2ED1",
      align: "right",
    });

    const summaryRows: { label: string; value: string; color?: string }[] = [
      { label: "الدخل الشهري المسجّل", value: formatMoney(payload.profile.income) },
      {
        label: payload.freeCash < 0 ? "العجز الشهري التقريبي" : "المتاح التقريبي بعد الالتزامات",
        value:
          payload.freeCash < 0
            ? `عجز ${formatMoney(Math.abs(payload.freeCash))}`
            : formatMoney(payload.freeCash),
        color: payload.freeCash < 0 ? "#D94C55" : "#147F75",
      },
    ];
    if (payload.plan?.goalTarget) {
      summaryRows.push({
        label: "خطة الهدف المالي",
        value:
          payload.plan.goalDurationMonths && payload.plan.goalDurationMonths > 0
            ? `${formatMoney(payload.plan.goalTarget)} خلال ${formatArabicDuration(payload.plan.goalDurationMonths)}`
            : `${formatMoney(payload.plan.goalTarget)} (محتاج فائض شهري أولاً)`,
        color: "#4A2ED1",
      });
    }

    summaryRows.forEach((row, idx) => {
      const ry = y + 54 + idx * 46;
      ctx.strokeStyle = "#F0EEF5";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(MARGIN + 24, ry);
      ctx.lineTo(PAGE_W - MARGIN - 24, ry);
      ctx.stroke();

      drawRtlText(ctx, row.label, PAGE_W - MARGIN - 26, ry + 32, {
        font: `700 19px ${FONT_FAMILY}`,
        color: "#61708A",
        align: "right",
      });
      drawRtlText(ctx, row.value, MARGIN + 26, ry + 32, {
        font: `900 20px ${FONT_FAMILY}`,
        color: row.color ?? "#17213D",
        align: "left",
      });
    });

    y += profileCardH + 24;
  }

  // --- Section 2: Category Distribution + Donut Chart ---
  if (payload.categoryBreakdown.length > 0) {
    const rowsToRender = payload.categoryBreakdown.slice(0, 8);
    const chartBoxH = payload.donutChart ? 320 : 0;
    const rowsBoxH = rowsToRender.length * 46 + 24;
    const sectionH = 68 + chartBoxH + rowsBoxH;
    ensureSpace(sectionH);

    fillRoundedCard(ctx, MARGIN, y, CONTENT_W, sectionH, 22, "#FFFFFF", "#E8E5EF");
    drawRtlText(ctx, "توزيع مصروفات الشهر حسب التصنيف", PAGE_W - MARGIN - 28, y + 42, {
      font: `900 24px ${FONT_FAMILY}`,
      color: "#17213D",
      align: "right",
    });
    drawRtlText(ctx, `الإجمالي: ${formatMoney(payload.monthTotal)}`, MARGIN + 28, y + 42, {
      font: `900 20px ${FONT_FAMILY}`,
      color: "#147F75",
      align: "left",
    });

    let innerY = y + 66;
    if (payload.donutChart) {
      const chartImg = await loadImageElement(payload.donutChart.dataUrl);
      const maxDrawW = 540;
      const maxDrawH = 290;
      const ratio = Math.min(maxDrawW / payload.donutChart.width, maxDrawH / payload.donutChart.height);
      const drawW = Math.round(payload.donutChart.width * ratio);
      const drawH = Math.round(payload.donutChart.height * ratio);
      const drawX = MARGIN + (CONTENT_W - drawW) / 2;
      ctx.drawImage(chartImg, drawX, innerY + (300 - drawH) / 2, drawW, drawH);

      // Donut center label
      drawRtlText(ctx, "إجمالي الشهر", PAGE_W / 2, innerY + 142, {
        font: `700 16px ${FONT_FAMILY}`,
        color: "#61708A",
        align: "center",
        maxWidth: 135,
      });
      drawRtlText(ctx, formatMoney(payload.monthTotal), PAGE_W / 2, innerY + 172, {
        font: `900 20px ${FONT_FAMILY}`,
        color: "#17213D",
        align: "center",
        maxWidth: 135,
      });

      innerY += chartBoxH;
    }

    rowsToRender.forEach((row) => {
      // Color dot + category name on right
      ctx.fillStyle = row.fill;
      roundRectPath(ctx, PAGE_W - MARGIN - 44, innerY + 10, 14, 14, 4);
      ctx.fill();

      drawRtlText(ctx, row.category, PAGE_W - MARGIN - 58, innerY + 23, {
        font: `800 19px ${FONT_FAMILY}`,
        color: "#17213D",
        align: "right",
        maxWidth: 380,
      });

      drawRtlText(ctx, `${formatMoney(row.total)}  ·  ${row.pct}%`, MARGIN + 28, innerY + 23, {
        font: `800 18px ${FONT_FAMILY}`,
        color: "#61708A",
        align: "left",
      });

      // Progress track
      const trackX = MARGIN + 28;
      const trackW = CONTENT_W - 56;
      const trackY = innerY + 32;
      fillRoundedCard(ctx, trackX, trackY, trackW, 9, 5, "#F0EEF5");
      const fillW = Math.max(12, Math.round((Math.min(100, row.pct) / 100) * trackW));
      fillRoundedCard(ctx, trackX + trackW - fillW, trackY, fillW, 9, 5, row.fill);

      innerY += 46;
    });

    y += sectionH + 24;
  }

  // --- Section 3: Monthly Trend Chart ---
  if (payload.trendChart) {
    const trendSectionH = 445;
    ensureSpace(trendSectionH);

    fillRoundedCard(ctx, MARGIN, y, CONTENT_W, trendSectionH, 22, "#FFFFFF", "#E8E5EF");
    drawRtlText(
      ctx,
      `تطور المصروفات الشهرية (آخر ${payload.monthlyTrendStats.rangeMonths === 12 ? "سنة" : "6 شهور"})`,
      PAGE_W - MARGIN - 28,
      y + 42,
      {
        font: `900 24px ${FONT_FAMILY}`,
        color: "#17213D",
        align: "right",
      },
    );

    // 3 mini stat pills
    const miniW = (CONTENT_W - 56 - 24) / 3;
    const miniStats = [
      { label: "المتوسط الشهري", value: formatMoney(payload.monthlyTrendStats.avg), color: "#17213D" },
      { label: "أعلى شهر", value: payload.monthlyTrendStats.peakLabel, color: "#4A2ED1" },
      { label: "عن الشهر السابق", value: payload.monthlyTrendStats.deltaLabel, color: "#147F75" },
    ];
    for (let i = 0; i < miniStats.length; i++) {
      const stat = miniStats[i];
      const sx = PAGE_W - MARGIN - 28 - miniW * (i + 1) - 12 * i;
      fillRoundedCard(ctx, sx, y + 60, miniW, 74, 14, "#FFF8F2", "#ECE9F2");
      drawRtlText(ctx, stat.label, sx + miniW / 2, y + 86, {
        font: `700 16px ${FONT_FAMILY}`,
        color: "#61708A",
        align: "center",
      });
      drawRtlText(ctx, stat.value, sx + miniW / 2, y + 118, {
        font: `900 19px ${FONT_FAMILY}`,
        color: stat.color,
        align: "center",
      });
    }

    const trendImg = await loadImageElement(payload.trendChart.dataUrl);
    const maxW = CONTENT_W - 56;
    const maxH = 275;
    const ratio = Math.min(maxW / payload.trendChart.width, maxH / payload.trendChart.height);
    const drawW = Math.round(payload.trendChart.width * ratio);
    const drawH = Math.round(payload.trendChart.height * ratio);
    const drawX = MARGIN + (CONTENT_W - drawW) / 2;
    ctx.drawImage(trendImg, drawX, y + 150, drawW, drawH);

    y += trendSectionH + 24;
  }

  // --- Section 4: Month Comparison Chart (if currently visible) ---
  if (payload.comparisonChart) {
    const compH = 380;
    ensureSpace(compH);
    fillRoundedCard(ctx, MARGIN, y, CONTENT_W, compH, 22, "#FFFFFF", "#E8E5EF");
    drawRtlText(ctx, "مقارنة المصروفات بين الشهرين المحددين", PAGE_W - MARGIN - 28, y + 42, {
      font: `900 24px ${FONT_FAMILY}`,
      color: "#17213D",
      align: "right",
    });

    const compImg = await loadImageElement(payload.comparisonChart.dataUrl);
    const maxW = CONTENT_W - 56;
    const maxH = 295;
    const ratio = Math.min(maxW / payload.comparisonChart.width, maxH / payload.comparisonChart.height);
    const drawW = Math.round(payload.comparisonChart.width * ratio);
    const drawH = Math.round(payload.comparisonChart.height * ratio);
    const drawX = MARGIN + (CONTENT_W - drawW) / 2;
    ctx.drawImage(compImg, drawX, y + 66, drawW, drawH);

    y += compH + 24;
  }

  // --- Section 5: Category Budgets ---
  if (payload.categoryBudgetStatuses.length > 0) {
    ensureSpace(136);
    drawRtlText(ctx, "حالة ميزانيات التصنيفات لهذا الشهر", PAGE_W - MARGIN, y + 28, {
      font: `900 24px ${FONT_FAMILY}`,
      color: "#17213D",
      align: "right",
    });
    y += 46;

    for (const b of payload.categoryBudgetStatuses) {
      if (y + 66 > BOTTOM_SAFE) {
        ctx = createPage();
        y = MARGIN;
        drawRtlText(ctx, "حالة ميزانيات التصنيفات (تابع)", PAGE_W - MARGIN, y + 24, {
          font: `700 20px ${FONT_FAMILY}`,
          color: "#61708A",
          align: "right",
        });
        y += 44;
      }

      const color = b.status === "exceeded" ? "#D94C55" : b.status === "approaching" ? "#9A6900" : "#147F75";
      const bg = b.status === "exceeded" ? "#FFE5DF" : b.status === "approaching" ? "#FFF1C9" : "#DDF8F2";
      const statusLabel = b.status === "exceeded" ? "تخطى الحد" : b.status === "approaching" ? "قرب من الحد" : "آمن";

      fillRoundedCard(ctx, MARGIN, y, CONTENT_W, 58, 14, "#FFFFFF", "#E8E5EF");
      drawRtlText(ctx, b.category, PAGE_W - MARGIN - 22, y + 27, {
        font: `900 18px ${FONT_FAMILY}`,
        color: "#17213D",
        align: "right",
        maxWidth: 340,
      });

      // Status badge beside category
      fillRoundedCard(ctx, MARGIN + 22, y + 8, 112, 24, 8, bg);
      drawRtlText(ctx, statusLabel, MARGIN + 78, y + 25, {
        font: `900 14px ${FONT_FAMILY}`,
        color,
        align: "center",
      });

      drawRtlText(
        ctx,
        `${b.pct}%  (${formatMoney(b.spent)} / ${formatMoney(b.budget)})`,
        MARGIN + 150,
        y + 27,
        {
          font: `900 17px ${FONT_FAMILY}`,
          color,
          align: "left",
        },
      );

      const barW = CONTENT_W - 44;
      fillRoundedCard(ctx, MARGIN + 22, y + 39, barW, 8, 4, "#E8E5EF");
      const fillBarW = Math.max(10, Math.round((Math.min(100, b.pct) / 100) * barW));
      fillRoundedCard(ctx, MARGIN + 22 + barW - fillBarW, y + 39, fillBarW, 8, 4, color);

      y += 66;
    }
    y += 18;
  }

  // --- Section 6: Detailed Expenses Table for Selected Month ---
  if (payload.monthExpenses.length > 0) {
    const sortedMonthExpenses = [...payload.monthExpenses].sort(
      (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
    );
    const maxRows = 35;
    const rows = sortedMonthExpenses.slice(0, maxRows);
    const rowH = 44;

    ensureSpace(140);
    drawRtlText(
      ctx,
      `تفاصيل مصروفات ${payload.monthLabel} (${sortedMonthExpenses.length} عملية)`,
      PAGE_W - MARGIN,
      y + 28,
      {
        font: `900 24px ${FONT_FAMILY}`,
        color: "#17213D",
        align: "right",
      },
    );
    y += 44;

    const drawTableHeader = () => {
      fillRoundedCard(ctx, MARGIN, y, CONTENT_W, 46, 12, "#EEE9FF", "#D8D0FF");
      drawRtlText(ctx, "التاريخ", PAGE_W - MARGIN - 24, y + 30, {
        font: `900 18px ${FONT_FAMILY}`,
        color: "#4A2ED1",
        align: "right",
      });
      drawRtlText(ctx, "التصنيف", PAGE_W - MARGIN - 220, y + 30, {
        font: `900 18px ${FONT_FAMILY}`,
        color: "#4A2ED1",
        align: "right",
      });
      drawRtlText(ctx, "الملاحظة", PAGE_W - MARGIN - 490, y + 30, {
        font: `900 18px ${FONT_FAMILY}`,
        color: "#4A2ED1",
        align: "right",
      });
      drawRtlText(ctx, "المبلغ", MARGIN + 24, y + 30, {
        font: `900 18px ${FONT_FAMILY}`,
        color: "#4A2ED1",
        align: "left",
      });
      y += 50;
    };

    drawTableHeader();

    for (let i = 0; i < rows.length; i++) {
      if (y + rowH > BOTTOM_SAFE) {
        ctx = createPage();
        y = MARGIN;
        drawRtlText(ctx, `تفاصيل مصروفات ${payload.monthLabel} (تابع)`, PAGE_W - MARGIN, y + 24, {
          font: `700 20px ${FONT_FAMILY}`,
          color: "#61708A",
          align: "right",
        });
        y += 42;
        drawTableHeader();
      }

      const item = rows[i];
      fillRoundedCard(ctx, MARGIN, y, CONTENT_W, rowH, 8, i % 2 === 0 ? "#FFFFFF" : "#FFF8F2");
      drawRtlText(ctx, item.date, PAGE_W - MARGIN - 24, y + 28, {
        font: `700 17px ${FONT_FAMILY}`,
        color: "#61708A",
        align: "right",
      });
      drawRtlText(ctx, item.category, PAGE_W - MARGIN - 220, y + 28, {
        font: `800 18px ${FONT_FAMILY}`,
        color: "#17213D",
        align: "right",
        maxWidth: 240,
      });
      drawRtlText(ctx, item.note || "—", PAGE_W - MARGIN - 490, y + 28, {
        font: `600 17px ${FONT_FAMILY}`,
        color: "#61708A",
        align: "right",
        maxWidth: 420,
      });
      drawRtlText(ctx, formatMoney(roundMoney(item.amount)), MARGIN + 24, y + 28, {
        font: `900 18px ${FONT_FAMILY}`,
        color: "#4A2ED1",
        align: "left",
      });
      y += rowH + 4;
    }

    if (sortedMonthExpenses.length > maxRows) {
      ensureSpace(44);
      drawRtlText(
        ctx,
        `تم عرض أحدث ${maxRows} مصروفات من أصل ${sortedMonthExpenses.length} — استخدم تصدير CSV للسجل الكامل.`,
        PAGE_W / 2,
        y + 28,
        {
          font: `700 16px ${FONT_FAMILY}`,
          color: "#61708A",
          align: "center",
        },
      );
    }
  }

  // Add page footers
  const totalPages = pages.length;
  pages.forEach((canvas, idx) => {
    const pCtx = canvas.getContext("2d");
    if (!pCtx) return;
    pCtx.strokeStyle = "#E8E5EF";
    pCtx.lineWidth = 1.5;
    pCtx.beginPath();
    pCtx.moveTo(MARGIN, PAGE_H - 64);
    pCtx.lineTo(PAGE_W - MARGIN, PAGE_H - 64);
    pCtx.stroke();

    drawRtlText(pCtx, "تم الإنشاء بواسطة تطبيق مصروفي", PAGE_W - MARGIN, PAGE_H - 34, {
      font: `700 16px ${FONT_FAMILY}`,
      color: "#61708A",
      align: "right",
    });
    drawRtlText(pCtx, `صفحة ${idx + 1} من ${totalPages}`, MARGIN, PAGE_H - 34, {
      font: `700 16px ${FONT_FAMILY}`,
      color: "#61708A",
      align: "left",
    });
  });

  // Compile canvases into multi-page A4 PDF
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();

  pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = canvas.toDataURL("image/png");
    pdf.addImage(imgData, "PNG", 0, 0, pdfW, pdfH, undefined, "FAST");
  });

  const fileName = `masrofy-report-${payload.monthKey}.pdf`;
  const pdfBlob = pdf.output("blob");
  const blobUrl = URL.createObjectURL(pdfBlob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fileName;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);

  return true;
}
