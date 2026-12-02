import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { AppTab } from "../types";
import { downloadCsv, downloadExecutiveHtmlReport } from "../utils/exportUtils";

interface BudgetEngineViewProps {
  onNavigate: (tab: AppTab) => void;
}

interface BudgetAiAdvice {
  verdict: string;
  dominoRiskLevel: string;
  threeCorrectiveDecisions: {
    title: string;
    action: string;
    expectedImpact: string;
  }[];
  liquidityLifeline: string[];
  salesGapBridge: string[];
}

function fmt(num: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(num));
}

export function BudgetEngineView({ onNavigate }: BudgetEngineViewProps) {
  const [currency, setCurrency] = useState("ريال");
  const [businessContext, setBusinessContext] = useState("شركة توزيع وتوريدات تجارية");

  // 1. Reverse Target & Market Share
  const [capital, setCapital] = useState(2500000);
  const [targetRoiPct, setTargetRoiPct] = useState(20);
  const [expectedAnnualOpexForReverse, setExpectedAnnualOpexForReverse] = useState(1900000);
  const [avgGrossMarginPct, setAvgGrossMarginPct] = useState(15);
  const [marketSize, setMarketSize] = useState(270000000);
  const [approvedSalesTarget, setApprovedSalesTarget] = useState(19000000);
  const [realityFilterPct, setRealityFilterPct] = useState(80);

  // 2. Sales Capacity
  const [salesReps, setSalesReps] = useState(5);
  const [monthlyVisitsPerRep, setMonthlyVisitsPerRep] = useState(292); // ~15/wk * 4.33 or field calibrated to 3.5M/rep
  const [conversionRatePct, setConversionRatePct] = useState(20);
  const [avgOrderValue, setAvgOrderValue] = useState(5000);

  // 3. Marketing CAC vs LTV
  const [newSalesTarget, setNewSalesTarget] = useState(5000000);
  const [avgNewCustomerOrder, setAvgNewCustomerOrder] = useState(10000);
  const [cac, setCac] = useState(1000);
  const [ltvNetProfit, setLtvNetProfit] = useState(2500);

  // 4. P&L, Capex & Cash Flow Trap
  const [cogsPct, setCogsPct] = useState(75);
  const [opsWarehouseBudget, setOpsWarehouseBudget] = useState(3120000); // includes shipping
  const [adminHrBudget, setAdminHrBudget] = useState(1502920);
  const [capexTotal, setCapexTotal] = useState(341000);
  const [capexYears, setCapexYears] = useState(5);
  const [supplierPayDays, setSupplierPayDays] = useState(30);
  const [customerCollectDays, setCustomerCollectDays] = useState(90);

  const [aiAdvice, setAiAdvice] = useState<BudgetAiAdvice | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const calc = useMemo(() => {
    // Reverse Target
    const requiredNetProfit = capital * (targetRoiPct / 100);
    const requiredGrossProfit = requiredNetProfit + expectedAnnualOpexForReverse;
    const safeMargin = Math.max(1, avgGrossMarginPct) / 100;
    const reverseRequiredSales = requiredGrossProfit / safeMargin;
    const breakEvenSales = expectedAnnualOpexForReverse / safeMargin;
    const targetMarketSharePct = marketSize > 0 ? (approvedSalesTarget / marketSize) * 100 : 0;

    // Sales Capacity
    const dealsPerRepPerYear = monthlyVisitsPerRep * (conversionRatePct / 100) * 12;
    const annualCapacityPerRep = dealsPerRepPerYear * avgOrderValue;
    const maxTeamCapacity = annualCapacityPerRep * salesReps;
    const realisticTeamCapacity = maxTeamCapacity * (realityFilterPct / 100);
    const salesGap = approvedSalesTarget - maxTeamCapacity;
    const realisticGap = approvedSalesTarget - realisticTeamCapacity;

    // Marketing CAC vs LTV
    const requiredNewCustomers = avgNewCustomerOrder > 0 ? newSalesTarget / avgNewCustomerOrder : 0;
    const approvedMarketingBudget = requiredNewCustomers * cac;
    const ltvToCacRatio = cac > 0 ? ltvNetProfit / cac : 0;

    // P&L & Cash Flow Trap
    const grossProfitPnl = approvedSalesTarget * ((100 - cogsPct) / 100);
    const cogsValue = approvedSalesTarget - grossProfitPnl;
    const annualDepreciation = capexYears > 0 ? capexTotal / capexYears : 0;
    const totalOperatingExpenses = opsWarehouseBudget + adminHrBudget + approvedMarketingBudget;
    const initialOperatingResult = grossProfitPnl - totalOperatingExpenses;
    const netResultAfterDep = initialOperatingResult - annualDepreciation;

    // Cash Flow Trap
    const cashCycleGapDays = customerCollectDays - supplierPayDays;
    const dailyCashOutflow = (cogsValue + opsWarehouseBudget + adminHrBudget + approvedMarketingBudget) / 365;
    const estimatedLiquidityGap =
      cashCycleGapDays > 0 ? dailyCashOutflow * cashCycleGapDays * 0.45 : 0;

    return {
      requiredNetProfit,
      requiredGrossProfit,
      reverseRequiredSales,
      breakEvenSales,
      targetMarketSharePct,
      annualCapacityPerRep,
      maxTeamCapacity,
      realisticTeamCapacity,
      salesGap,
      realisticGap,
      requiredNewCustomers,
      approvedMarketingBudget,
      ltvToCacRatio,
      cogsValue,
      grossProfitPnl,
      annualDepreciation,
      totalOperatingExpenses,
      initialOperatingResult,
      netResultAfterDep,
      cashCycleGapDays,
      estimatedLiquidityGap,
    };
  }, [
    capital,
    targetRoiPct,
    expectedAnnualOpexForReverse,
    avgGrossMarginPct,
    marketSize,
    approvedSalesTarget,
    realityFilterPct,
    salesReps,
    monthlyVisitsPerRep,
    conversionRatePct,
    avgOrderValue,
    newSalesTarget,
    avgNewCustomerOrder,
    cac,
    ltvNetProfit,
    cogsPct,
    opsWarehouseBudget,
    adminHrBudget,
    capexTotal,
    capexYears,
    supplierPayDays,
    customerCollectDays,
  ]);

  const loadGuideCase = () => {
    setCurrency("ريال");
    setBusinessContext("شركة توزيع وتوريدات تجارية — مثال الدليل الشامل");
    setCapital(2500000);
    setTargetRoiPct(20);
    setExpectedAnnualOpexForReverse(1900000);
    setAvgGrossMarginPct(15);
    setMarketSize(270000000);
    setApprovedSalesTarget(19000000);
    setRealityFilterPct(80);
    setSalesReps(5);
    setMonthlyVisitsPerRep(292);
    setConversionRatePct(20);
    setAvgOrderValue(5000);
    setNewSalesTarget(5000000);
    setAvgNewCustomerOrder(10000);
    setCac(1000);
    setLtvNetProfit(2500);
    setCogsPct(75);
    setOpsWarehouseBudget(3120000);
    setAdminHrBudget(1502920);
    setCapexTotal(341000);
    setCapexYears(5);
    setSupplierPayDays(30);
    setCustomerCollectDays(90);
    setAiAdvice(null);
    setErrorMsg("");
  };

  const runAiBudgetDiagnosis = async () => {
    setLoadingAi(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/ai/budget-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currency,
          businessContext,
          metrics: {
            capital,
            targetRoiPct,
            reverseRequiredSales: Math.round(calc.reverseRequiredSales),
            approvedSalesTarget,
            maxTeamCapacity: Math.round(calc.maxTeamCapacity),
            realisticTeamCapacity: Math.round(calc.realisticTeamCapacity),
            salesGap: Math.round(calc.salesGap),
            approvedMarketingBudget: Math.round(calc.approvedMarketingBudget),
            cac,
            ltvNetProfit,
            ltvToCacRatio: Number(calc.ltvToCacRatio.toFixed(2)),
            cogsPct,
            grossProfitPnl: Math.round(calc.grossProfitPnl),
            opsWarehouseBudget,
            adminHrBudget,
            initialOperatingResult: Math.round(calc.initialOperatingResult),
            capexTotal,
            annualDepreciation: Math.round(calc.annualDepreciation),
            supplierPayDays,
            customerCollectDays,
            cashCycleGapDays: calc.cashCycleGapDays,
            estimatedLiquidityGap: Math.round(calc.estimatedLiquidityGap),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تحليل الموازنة.");
      setAiAdvice(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setLoadingAi(false);
    }
  };

  const exportBudgetCsv = () => {
    downloadCsv(
      "Business_Trick_Corporate_Budget.csv",
      ["البند المالي / التشغيلي", `القيمة (${currency})`, "ملاحظة منهجية"],
      [
        ["رأس المال المستثمر", fmt(capital), `العائد المطلوب ROI: ${targetRoiPct}%`],
        ["صافي الربح المطلوب", fmt(calc.requiredNetProfit), "رأس المال × العائد المستهدف"],
        ["المبيعات الصريحة المطلوبة (الحسبة العكسية)", fmt(calc.reverseRequiredSales), `هامش ربح ${avgGrossMarginPct}%`],
        ["نقطة التعادل السنوية (Break-Even)", fmt(calc.breakEvenSales), "الحد الأدنى لتغطية المصاريف دون ربح"],
        ["تارجت المبيعات المعتمد", fmt(approvedSalesTarget), `حصة سوقية ${calc.targetMarketSharePct.toFixed(2)}%`],
        ["طاقة فريق المبيعات القصوى", fmt(calc.maxTeamCapacity), `${salesReps} مناديب`],
        ["طاقة الفريق بعد فلتر الواقعية", fmt(calc.realisticTeamCapacity), `معامل الواقعية ${realityFilterPct}%`],
        ["الفجوة البيعية (تارجت - طاقة قصوى)", fmt(calc.salesGap), calc.salesGap > 0 ? "تحتاج كوبري مشاريع مباشرة" : "طاقة كافية"],
        ["ميزانية التسويق المعتمدة", fmt(calc.approvedMarketingBudget), `${Math.round(calc.requiredNewCustomers)} عميل × ${cac} CAC`],
        ["نسبة LTV إلى CAC", `${calc.ltvToCacRatio.toFixed(2)}x`, `LTV = ${ltvNetProfit}`],
        ["تكلفة البضاعة المباعة (COGS)", fmt(calc.cogsValue), `${cogsPct}% من المبيعات`],
        ["مجمل الربح (Gross Profit)", fmt(calc.grossProfitPnl), "المبيعات - COGS"],
        ["موازنة التشغيل والمستودعات واللوجستيات", fmt(opsWarehouseBudget), "OPEX الميداني"],
        ["الإداري والموارد البشرية", fmt(adminHrBudget), "تكلفة الوجود الشهرية"],
        ["صافي النتيجة التشغيلية المبدئية (P&L)", fmt(calc.initialOperatingResult), calc.initialOperatingResult < 0 ? "عجز يحتاج قرارات تصحيحية" : "فائض تشغيلي"],
        ["الاستثمارات الرأسمالية (Capex كاش خارج)", fmt(capexTotal), `إهلاك سنوي: ${fmt(calc.annualDepreciation)}`],
        ["فجوة السيولة التقديرية (Cash Flow Trap)", fmt(calc.estimatedLiquidityGap), `تحصيل ${customerCollectDays} يوم مقابل موردين ${supplierPayDays} يوم`],
      ]
    );
  };

  const exportBudgetHtml = () => {
    const html = `
      <div class="card">
        <h2>ملخص لوحة الموازنة التخطيطية (${businessContext})</h2>
        <table>
          <thead><tr><th>المؤشر</th><th>القيمة</th></tr></thead>
          <tbody>
            <tr><td>المبيعات المطلوبة (الحسبة العكسية)</td><td>${fmt(calc.reverseRequiredSales)} ${currency}</td></tr>
            <tr><td>تارجت المبيعات المعتمد</td><td>${fmt(approvedSalesTarget)} ${currency}</td></tr>
            <tr><td>طاقة فريق المبيعات القصوى</td><td>${fmt(calc.maxTeamCapacity)} ${currency}</td></tr>
            <tr><td>ميزانية التسويق المعتمدة (CAC vs LTV)</td><td>${fmt(calc.approvedMarketingBudget)} ${currency} (نسبة ${calc.ltvToCacRatio.toFixed(2)}x)</td></tr>
            <tr><td>صافي النتيجة التشغيلية المبدئية (P&L)</td><td>${fmt(calc.initialOperatingResult)} ${currency}</td></tr>
            <tr><td>فجوة السيولة التقديرية (Cash Flow Trap)</td><td>${fmt(calc.estimatedLiquidityGap)} ${currency} (${calc.cashCycleGapDays} يوم فجوة)</td></tr>
          </tbody>
        </table>
      </div>
      ${
        aiAdvice
          ? `<div class="card">
              <h2>التشخيص والقرارات التصحيحية (Business Trick AI)</h2>
              <p>${aiAdvice.verdict}</p>
              <ul>${aiAdvice.threeCorrectiveDecisions
                .map((d) => `<li><strong>${d.title}:</strong> ${d.action} (${d.expectedImpact})</li>`)
                .join("")}</ul>
              <p><strong>هندسة السيولة:</strong></p>
              <ul>${aiAdvice.liquidityLifeline.map((l) => `<li>${l}</li>`).join("")}</ul>
            </div>`
          : ""
      }
    `;
    downloadExecutiveHtmlReport(
      "Business_Trick_Budget_Report.html",
      "تقرير الموازنة التخطيطية وكاشف السيولة",
      `إعداد عبر محرك Business Trick المالي — ${businessContext}`,
      html
    );
  };

  const hasDeficit = calc.initialOperatingResult < 0;
  const hasCashTrap = calc.cashCycleGapDays > 15;
  const hasSalesGap = calc.salesGap > 0;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#E5C158]">
            محرك الموازنة والأرقام · Mastering Corporate Budgeting Strategies
          </p>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            محرك الأرقام المالية وكاشف فخ السيولة
          </h1>
          <p className="max-w-2xl text-sm text-slate-300">
            البادجيت قرار إداري قبل أن تكون شيت إكسيل. اختبر أرقام شركتك أو مشروعك لحظياً وتأكد أن أرباح الورق تتحول فعلاً إلى كاش في البنك.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            aria-label="العملة"
            className="rounded-lg border border-white/15 bg-[#0E172A] px-3 py-2 text-xs font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
          >
            <option value="ريال">العملة: ريال سعودي</option>
            <option value="جنيه">العملة: جنيه مصري</option>
            <option value="درهم">العملة: درهم إماراتي</option>
            <option value="دولار">العملة: دولار أمريكي</option>
          </select>
          <button
            type="button"
            onClick={loadGuideCase}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-2 text-xs font-semibold text-[#E5C158] hover:bg-[#D4AF37]/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>استعادة مثال الدليل (19M)</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("academy")}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-[#D4AF37]/50 hover:text-[#E5C158]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>تحميل دليل البادجيت (PDF)</span>
          </button>
        </div>
      </div>

      {/* Live Executive KPI Summary Strip */}
      <div className="grid grid-cols-1 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#0E172A] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-x-reverse">
        <div className="p-5">
          <p className="text-xs text-slate-400">المبيعات المطلوبة (الحسبة العكسية)</p>
          <p className="mt-1 font-mono text-xl font-bold text-[#E5C158] tabular-nums">
            {fmt(calc.reverseRequiredSales)} {currency}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            نقطة التعادل: {fmt(calc.breakEvenSales)} {currency}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs text-slate-400">طاقة فريق المبيعات مقابل التارجت</p>
          <p
            className={`mt-1 font-mono text-xl font-bold tabular-nums ${
              hasSalesGap ? "text-amber-300" : "text-emerald-400"
            }`}
          >
            {fmt(calc.maxTeamCapacity)} {currency}
          </p>
          <p className="mt-1 text-xs text-slate-300">
            {hasSalesGap
              ? `فجوة بيعية: ${fmt(calc.salesGap)} ${currency}`
              : "طاقة الفريق تغطي التارجت المعتمد"}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs text-slate-400">كشف الحساب المبدئي (P&L)</p>
          <p
            className={`mt-1 font-mono text-xl font-bold tabular-nums ${
              hasDeficit ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {calc.initialOperatingResult >= 0 ? "+" : ""}
            {fmt(calc.initialOperatingResult)} {currency}
          </p>
          <p className="mt-1 text-xs text-slate-300">
            {hasDeficit ? "عجز تشغيلي مبدئي — يحتاج تصحيح" : "فائض تشغيلي مبدئي"}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs text-slate-400">كاشف فخ السيولة (Cash Flow Trap)</p>
          <p
            className={`mt-1 font-mono text-xl font-bold tabular-nums ${
              hasCashTrap ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {hasCashTrap ? `-${fmt(calc.estimatedLiquidityGap)} ${currency}` : "آمن نقدياً"}
          </p>
          <p className="mt-1 text-xs text-slate-300">
            فجوة الدورة النقدية: {calc.cashCycleGapDays} يوماً
          </p>
        </div>
      </div>

      {/* Interactive 4-Engine Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Panel 1: Reverse Target & Reality Filter */}
        <section className="rounded-xl border border-white/10 bg-[#0E172A] p-6 space-y-5">
          <div className="border-b border-white/10 pb-3">
            <p className="text-xs font-mono text-[#E5C158]">01. REVERSE TARGET & MARKET SHARE</p>
            <h2 className="mt-1 font-display text-lg font-bold text-white">
              الحسبة العكسية لتارجت المبيعات وحجم الكعكة
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">رأس المال المستثمر ({currency})</label>
              <input
                type="number"
                value={capital}
                onChange={(e) => setCapital(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">العائد المستهدف للمستثمر (ROI %)</label>
              <input
                type="number"
                value={targetRoiPct}
                onChange={(e) => setTargetRoiPct(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">مصاريف التشغيل المقدرة للحسبة العكسية</label>
              <input
                type="number"
                value={expectedAnnualOpexForReverse}
                onChange={(e) => setExpectedAnnualOpexForReverse(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">متوسط هامش الربح المستهدف (%)</label>
              <input
                type="number"
                value={avgGrossMarginPct}
                onChange={(e) => setAvgGrossMarginPct(Number(e.target.value) || 1)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">إجمالي حجم السوق (Market Size)</label>
              <input
                type="number"
                value={marketSize}
                onChange={(e) => setMarketSize(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">التارجت المعتمد النهائي ({currency})</label>
              <input
                type="number"
                value={approvedSalesTarget}
                onChange={(e) => setApprovedSalesTarget(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-[#D4AF37]/40 bg-[#070D1B] px-3 py-2 font-mono text-sm font-semibold text-[#E5C158] tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-white/10 bg-[#070D1B] p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">صافي الربح المطلوب (رأس المال × ROI):</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {fmt(calc.requiredNetProfit)} {currency}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">مجمل الربح المطلوب (الربح + المصاريف):</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {fmt(calc.requiredGrossProfit)} {currency}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">الحصة السوقية المستهدفة من حجم السوق:</span>
              <span className="font-mono font-semibold text-[#E5C158] tabular-nums">
                {calc.targetMarketSharePct.toFixed(2)}%
              </span>
            </div>
          </div>
        </section>

        {/* Panel 2: Sales Capacity & Reality Filter */}
        <section className="rounded-xl border border-white/10 bg-[#0E172A] p-6 space-y-5">
          <div className="border-b border-white/10 pb-3">
            <p className="text-xs font-mono text-[#E5C158]">02. SALES CAPACITY & REALITY FILTER</p>
            <h2 className="mt-1 font-display text-lg font-bold text-white">
              قدرة فريق المبيعات وفلتر الواقعية (70%–80%)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">عدد مناديب المبيعات</label>
              <input
                type="number"
                value={salesReps}
                onChange={(e) => setSalesReps(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">زيارات / فرص شهرية لكل مندوب</label>
              <input
                type="number"
                value={monthlyVisitsPerRep}
                onChange={(e) => setMonthlyVisitsPerRep(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">نسبة تحويل الصفقات (Conversion %)</label>
              <input
                type="number"
                value={conversionRatePct}
                onChange={(e) => setConversionRatePct(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">متوسط قيمة الطلبية ({currency})</label>
              <input
                type="number"
                value={avgOrderValue}
                onChange={(e) => setAvgOrderValue(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">فلتر الواقعية (السيناريو المتحفظ)</span>
              <span className="font-mono font-bold text-[#E5C158] tabular-nums">{realityFilterPct}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={100}
              step={5}
              value={realityFilterPct}
              onChange={(e) => setRealityFilterPct(Number(e.target.value))}
              className="bt-slider w-full"
            />
          </div>

          <div className="space-y-2 rounded-lg border border-white/10 bg-[#070D1B] p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">القدرة البيعية السنوية للمندوب الواحد:</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {fmt(calc.annualCapacityPerRep)} {currency}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">الطاقة الواقعية بعد الفلتر ({realityFilterPct}%):</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {fmt(calc.realisticTeamCapacity)} {currency}
              </span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2">
              <span className="text-slate-300 font-medium">حالة الفجوة البيعية أمام التارجت:</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  hasSalesGap ? "text-amber-300" : "text-emerald-400"
                }`}
              >
                {hasSalesGap
                  ? `عجز ${fmt(calc.salesGap)} ${currency} (يحتاج كوبري مشاريع)`
                  : `فائض طاقة +${fmt(Math.abs(calc.salesGap))} ${currency}`}
              </span>
            </div>
          </div>
        </section>

        {/* Panel 3: Marketing Investment Engine (CAC vs LTV) */}
        <section className="rounded-xl border border-white/10 bg-[#0E172A] p-6 space-y-5">
          <div className="border-b border-white/10 pb-3">
            <p className="text-xs font-mono text-[#E5C158]">03. MARKETING ENGINE (CAC vs LTV)</p>
            <h2 className="mt-1 font-display text-lg font-bold text-white">
              محرك التسويق الاستثماري وتكلفة العميل
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">مبيعات جديدة مستهدفة ({currency})</label>
              <input
                type="number"
                value={newSalesTarget}
                onChange={(e) => setNewSalesTarget(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">متوسط سحب العميل الجديد ({currency})</label>
              <input
                type="number"
                value={avgNewCustomerOrder}
                onChange={(e) => setAvgNewCustomerOrder(Number(e.target.value) || 1)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">تكلفة الاستحواذ على عميل (CAC)</label>
              <input
                type="number"
                value={cac}
                onChange={(e) => setCac(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">القيمة الدائمة صافي ربح (LTV)</label>
              <input
                type="number"
                value={ltvNetProfit}
                onChange={(e) => setLtvNetProfit(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-white/10 bg-[#070D1B] p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">عدد العملاء الجدد المطلوبين:</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {fmt(calc.requiredNewCustomers)} عميل جديد
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">ميزانية التسويق المعتمدة علمياً:</span>
              <span className="font-mono font-bold text-[#E5C158] tabular-nums">
                {fmt(calc.approvedMarketingBudget)} {currency}
              </span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2">
              <span className="text-slate-300">كفاءة العائد التسويقي (LTV ÷ CAC):</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  calc.ltvToCacRatio >= 2
                    ? "text-emerald-400"
                    : calc.ltvToCacRatio >= 1.2
                      ? "text-amber-300"
                      : "text-rose-400"
                }`}
              >
                {calc.ltvToCacRatio.toFixed(2)}x{" "}
                {calc.ltvToCacRatio >= 2
                  ? "— استثمار مربح"
                  : calc.ltvToCacRatio >= 1.2
                    ? "— هامش ضيق"
                    : "— نزيف تسويقي"}
              </span>
            </div>
          </div>
        </section>

        {/* Panel 4: P&L, Capex & Cash Flow Trap */}
        <section className="rounded-xl border border-white/10 bg-[#0E172A] p-6 space-y-5">
          <div className="border-b border-white/10 pb-3">
            <p className="text-xs font-mono text-[#E5C158]">04. P&L WATERFALL & CASH FLOW TRAP</p>
            <h2 className="mt-1 font-display text-lg font-bold text-white">
              كشف الحساب (P&L) وكاشف فخ السيولة
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">نسبة تكلفة البضاعة (COGS %)</label>
              <input
                type="number"
                value={cogsPct}
                onChange={(e) => setCogsPct(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">موازنة التشغيل والمستودعات والشحن (OPEX)</label>
              <input
                type="number"
                value={opsWarehouseBudget}
                onChange={(e) => setOpsWarehouseBudget(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">الإداري والرواتب والأنظمة (Admin & HR)</label>
              <input
                type="number"
                value={adminHrBudget}
                onChange={(e) => setAdminHrBudget(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs text-slate-300">أصول Capex</label>
                <input
                  type="number"
                  value={capexTotal}
                  onChange={(e) => setCapexTotal(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-2.5 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">سنوات الإهلاك</label>
                <input
                  type="number"
                  min={1}
                  value={capexYears}
                  onChange={(e) => setCapexYears(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-2.5 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">سداد الموردين (بالأيام)</label>
              <input
                type="number"
                value={supplierPayDays}
                onChange={(e) => setSupplierPayDays(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">تحصيل العملاء (DSO بالأيام)</label>
              <input
                type="number"
                value={customerCollectDays}
                onChange={(e) => setCustomerCollectDays(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-white/10 bg-[#070D1B] p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">مجمل الربح المتبقي بعد الموردين (Gross Profit):</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {fmt(calc.grossProfitPnl)} {currency}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">الإهلاك السنوي المحمل على قائمة الدخل:</span>
              <span className="font-mono text-slate-200 tabular-nums">
                {fmt(calc.annualDepreciation)} {currency} (من أصل كاش {fmt(capexTotal)})
              </span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2">
              <span className="font-medium text-slate-200">النتيجة التشغيلية المبدئية (قبل التصحيح):</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  hasDeficit ? "text-rose-400" : "text-emerald-400"
                }`}
              >
                {calc.initialOperatingResult >= 0 ? "+" : ""}
                {fmt(calc.initialOperatingResult)} {currency}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Action Bar: AI Advisor + Export */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#D4AF37]/30 bg-[#0E172A] p-6 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <h3 className="font-display text-base font-bold text-white">
            استخرج القرارات التصحيحية الثلاثة وخطة هندسة السيولة
          </h3>
          <p className="text-xs text-slate-300">
            يحلل المستشار المالي أرقامك أعلاه ويقترح قرارات دقيقة لقلب العجز لربحية وسد فجوة السيولة والفجوة البيعية.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={runAiBudgetDiagnosis}
            disabled={loadingAi}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-bold text-[#070D1B] hover:bg-[#E5C158] disabled:opacity-60"
          >
            {loadingAi ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>جارٍ التحليل المالي...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>تحليل الأرقام بالذكاء الاصطناعي</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={exportBudgetCsv}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:border-[#D4AF37]/50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#E5C158]" />
            <span>شيت Excel (CSV)</span>
          </button>

          <button
            type="button"
            onClick={exportBudgetHtml}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:border-white/30"
          >
            <Download className="h-3.5 w-3.5" />
            <span>تقرير HTML/PDF</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* AI Financial Diagnosis Output */}
      {aiAdvice && (
        <div className="space-y-6 rounded-xl border border-white/10 bg-[#0E172A] p-6">
          <div className="flex flex-col justify-between gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
            <h2 className="font-display text-xl font-bold text-[#E5C158]">
              التشخيص المالي والقرارات التصحيحية
            </h2>
            <span className="text-xs font-semibold text-amber-300">
              مستوى خطر أثر الدومينو: {aiAdvice.dominoRiskLevel}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-200">{aiAdvice.verdict}</p>

          <div>
            <h3 className="mb-3 font-display text-base font-bold text-white">
              القرارات التصحيحية الثلاثة (الجراحة العاجلة للربحية)
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {aiAdvice.threeCorrectiveDecisions.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-white/10 bg-[#070D1B] p-4 space-y-2"
                >
                  <p className="font-mono text-xs text-[#E5C158]">0{idx + 1}.</p>
                  <h4 className="font-display text-sm font-bold text-white">{item.title}</h4>
                  <p className="text-xs leading-relaxed text-slate-300">{item.action}</p>
                  <p className="pt-1 text-xs font-semibold text-emerald-400">{item.expectedImpact}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-[#070D1B] p-4">
              <h4 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                <CheckCircle2 className="h-4 w-4 text-[#E5C158]" />
                <span>طوق النجاة المالي وهندسة السيولة</span>
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-300">
                {aiAdvice.liquidityLifeline.map((step, i) => (
                  <li key={i}>• {step}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#070D1B] p-4">
              <h4 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                <CheckCircle2 className="h-4 w-4 text-[#E5C158]" />
                <span>كوبري سد الفجوة البيعية دون حرق الفريق</span>
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-300">
                {aiAdvice.salesGapBridge.map((step, i) => (
                  <li key={i}>• {step}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
