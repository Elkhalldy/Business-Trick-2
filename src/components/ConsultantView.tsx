import { useEffect, useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  Paperclip,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { AppTab, ConsultantPreset } from "../types";
import { downloadCsv, downloadExecutiveHtmlReport } from "../utils/exportUtils";

interface ConsultantViewProps {
  initialPreset: ConsultantPreset | null;
  onClearPreset: () => void;
  onNavigate: (tab: AppTab) => void;
}

interface RecommendedTool {
  order: number;
  toolName: string;
  englishName: string;
  whyNow: string;
  academyGuideId: string;
}

interface DiagnosticQuestion {
  id: string;
  question: string;
  hint: string;
}

interface DiagnosticStep1Response {
  initialInsight: string;
  recommendedTools: RecommendedTool[];
  questions: DiagnosticQuestion[];
}

interface BlueprintResponse {
  title: string;
  executiveSummary: string;
  strategicDirection: string;
  appliedFrameworks: {
    step: number;
    toolName: string;
    keyFindings: string[];
    actionableOutput: string;
    academyGuideId: string;
  }[];
  salesAndMarketingChannel: {
    targetAudience: string;
    channels: string[];
    valueProposition: string;
    quickWin30Days: string;
  };
  plan90Days: {
    phase: string;
    initiative: string;
    actions: string;
    owner: string;
    deliverable: string;
  }[];
  kpis: {
    department: string;
    metric: string;
    target: string;
    cadence: string;
  }[];
  financialWarnings: string[];
  learningRecommendations: {
    title: string;
    type: string;
    reason: string;
  }[];
}

const PREFERRED_TOOLS = [
  "تحديد تلقائي ذكي حسب المشكلة (موصى به)",
  "SWOT → TOWS → SPACE Matrix (تحليل استراتيجي متكامل)",
  "إعداد الموازنة والسيولة (Budget & Cash Flow)",
  "دراسة جدوى وخطة إطلاق مشروع جديد (Feasibility & GTM)",
  "إعادة هيكلة شركة متعثرة (Corporate Restructuring)",
  "خطة المبيعات والتسويق وقنوات البيع (Sales & Marketing Plan)",
  "القوى الخمس لبورتر و PESTEL (تحليل السوق والمنافسين)",
  "بناء مؤشرات الأداء والأهداف (OKRs & KPIs)",
  "هندسة العمليات والموارد البشرية (BPMN & HR)",
];

export function ConsultantView({ initialPreset, onClearPreset, onNavigate }: ConsultantViewProps) {
  const [entityType, setEntityType] = useState("شركة قائمة");
  const [sector, setSector] = useState("");
  const [country, setCountry] = useState("السعودية / مصر / الخليج");
  const [salesModel, setSalesModel] = useState("B2B");
  const [preferredTool, setPreferredTool] = useState(PREFERRED_TOOLS[0]);
  const [problem, setProblem] = useState("");
  const [extraContext, setExtraContext] = useState("");
  const [attachedFileName, setAttachedFileName] = useState("");

  const [step1Data, setStep1Data] = useState<DiagnosticStep1Response | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [blueprint, setBlueprint] = useState<BlueprintResponse | null>(null);

  const [loadingStage, setLoadingStage] = useState<"" | "questions" | "blueprint">("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (initialPreset) {
      setEntityType(initialPreset.entityType);
      setSector(initialPreset.sector);
      setSalesModel(initialPreset.salesModel);
      setProblem(initialPreset.problem);
      setStep1Data(null);
      setBlueprint(null);
      setAnswers({});
      onClearPreset();
    }
  }, [initialPreset, onClearPreset]);

  const handleFileAttach = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result.slice(0, 6000) : "";
      setExtraContext((prev) =>
        prev ? `${prev}\n\n[مقتطف من ملف ${file.name}]:\n${content}` : `[مقتطف من ملف ${file.name}]:\n${content}`
      );
    };
    reader.readAsText(file);
  };

  const runInitialDiagnosis = async () => {
    if (!problem.trim()) {
      setErrorMsg("يرجى كتابة المشكلة أو الفكرة أو الهدف الذي تريد حله أولاً.");
      return;
    }
    setLoadingStage("questions");
    setErrorMsg("");
    setBlueprint(null);
    try {
      const res = await fetch("/api/ai/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "questions",
          entityType,
          sector,
          country,
          salesModel,
          preferredTool: preferredTool === PREFERRED_TOOLS[0] ? "" : preferredTool,
          problem,
          extraContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تحليل الحالة.");
      setStep1Data(data);
      const emptyAnswers: Record<string, string> = {};
      (data.questions || []).forEach((q: DiagnosticQuestion) => {
        emptyAnswers[q.id] = "";
      });
      setAnswers(emptyAnswers);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setLoadingStage("");
    }
  };

  const runBlueprintGeneration = async () => {
    setLoadingStage("blueprint");
    setErrorMsg("");
    try {
      const qaPairs = (step1Data?.questions || []).map((q) => ({
        question: q.question,
        answer: answers[q.id] || "",
      }));
      const res = await fetch("/api/ai/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "blueprint",
          entityType,
          sector,
          country,
          salesModel,
          preferredTool: preferredTool === PREFERRED_TOOLS[0] ? "" : preferredTool,
          problem,
          extraContext,
          qaPairs,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر بناء الخطة التنفيذية.");
      setBlueprint(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ أثناء بناء الخطة.");
    } finally {
      setLoadingStage("");
    }
  };

  const exportBlueprintCsv = () => {
    if (!blueprint) return;
    downloadCsv(
      "Business_Trick_Executive_Blueprint.csv",
      ["القسم", "المرحلة / الإدارة", "البند / المؤشر", "التفاصيل / المستهدف", "المسؤول / الدورية"],
      [
        ...blueprint.plan90Days.map((p) => [
          "خطة 90 يوم",
          p.phase,
          p.initiative,
          `${p.actions} — المخرج: ${p.deliverable}`,
          p.owner,
        ]),
        ...blueprint.kpis.map((k) => ["مؤشر KPI", k.department, k.metric, k.target, k.cadence]),
      ]
    );
  };

  const exportBlueprintHtml = () => {
    if (!blueprint) return;
    const html = `
      <div class="card">
        <h2>الملخص التنفيذي والاتجاه الاستراتيجي</h2>
        <p>${blueprint.executiveSummary}</p>
        <p><strong>التوجيه المباشر:</strong> ${blueprint.strategicDirection}</p>
      </div>
      <h2>الأدوات والمنهجيات المطبقة على حالتك</h2>
      ${blueprint.appliedFrameworks
        .map(
          (f) => `<div class="card">
            <p><strong>${f.step}. ${f.toolName}</strong></p>
            <ul>${f.keyFindings.map((k) => `<li>${k}</li>`).join("")}</ul>
            <p><strong>المخرج العملي:</strong> ${f.actionableOutput}</p>
          </div>`
        )
        .join("")}
      <h2>استراتيجية المبيعات والقنوات (${salesModel})</h2>
      <div class="card">
        <p><strong>الجمهور المستهدف:</strong> ${blueprint.salesAndMarketingChannel.targetAudience}</p>
        <p><strong>القيمة المضافة:</strong> ${blueprint.salesAndMarketingChannel.valueProposition}</p>
        <p><strong>القنوات المقترحة:</strong> ${blueprint.salesAndMarketingChannel.channels.join(" · ")}</p>
        <p><strong>مكسب سريع خلال 30 يوماً:</strong> ${blueprint.salesAndMarketingChannel.quickWin30Days}</p>
      </div>
      <h2>خطة العمل لـ 90 يوماً</h2>
      <table>
        <thead><tr><th>المرحلة</th><th>المبادرة</th><th>الإجراءات</th><th>المسؤول</th><th>المخرج</th></tr></thead>
        <tbody>
          ${blueprint.plan90Days
            .map(
              (p) =>
                `<tr><td>${p.phase}</td><td>${p.initiative}</td><td>${p.actions}</td><td>${p.owner}</td><td>${p.deliverable}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
      <h2>لوحة مؤشرات الأداء (KPIs)</h2>
      <table>
        <thead><tr><th>الإدارة</th><th>المؤشر</th><th>المستهدف</th><th>الدورية</th></tr></thead>
        <tbody>
          ${blueprint.kpis
            .map((k) => `<tr><td>${k.department}</td><td>${k.metric}</td><td>${k.target}</td><td>${k.cadence}</td></tr>`)
            .join("")}
        </tbody>
      </table>
    `;
    downloadExecutiveHtmlReport(
      "Business_Trick_Consultation_Report.html",
      blueprint.title,
      `${entityType} · ${sector || "تحليل شامل"} · نموذج ${salesModel}`,
      html
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#E5C158]">
            المستشار الذكي متعدد الأدوات · Business Trick AI Consultant
          </p>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            اكتب مشكلتك أو فكرة مشروعك — ودع النظام يرسم المسار الكامل
          </h1>
          <p className="max-w-2xl text-sm text-slate-300">
            سواء كنت لا تعرف أي أداة إدارية تبدأ بها، أو تريد بناء دراسة جدوى أو إعادة هيكلة أو خطة مبيعات (B2B/B2C/B2G/B2R)؛ النظام يسألك الأسئلة الصحيحة ويرشح تسلسل الأدوات ويخرج لك بخطة 90 يوم ومؤشرات KPIs.
          </p>
        </div>

        {(step1Data || blueprint) && (
          <button
            type="button"
            onClick={() => {
              setStep1Data(null);
              setBlueprint(null);
              setErrorMsg("");
            }}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-white/30 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>استشارة جديدة</span>
          </button>
        )}
      </div>

      {/* Input Intake Form */}
      <section className="rounded-xl border border-white/10 bg-[#0E172A] p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">طبيعة الكيان</label>
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            >
              <option value="شركة قائمة">شركة قائمة</option>
              <option value="شركة قائمة / إعادة هيكلة">شركة متعثرة / إعادة هيكلة</option>
              <option value="شركة ناشئة / مشروع جديد">شركة ناشئة / مشروع جديد</option>
              <option value="إدارة أو فرع (معرض / مستودع)">إدارة أو فرع (معرض / مستودع)</option>
              <option value="نشاط تجاري صغير / محل">نشاط تجاري صغير / محل</option>
              <option value="مسار شخصي ومهني">مسار شخصي ومهني (فرد)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">القطاع / النشاط</label>
            <input
              type="text"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              placeholder="مثال: مواد بناء، مطاعم، تعليم، عيادات..."
              className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">الدولة / السوق</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="مثال: السعودية، مصر، الإمارات..."
              className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">نموذج البيع</label>
            <select
              value={salesModel}
              onChange={(e) => setSalesModel(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            >
              <option value="B2B">B2B (بيع للشركات والمقاولين)</option>
              <option value="B2C">B2C (بيع مباشر للأفراد)</option>
              <option value="B2G">B2G (مناقصات وجهات حكومية)</option>
              <option value="B2R">B2R (موزعين وتجار تجزئة)</option>
              <option value="متعدد القنوات">متعدد القنوات (B2B + B2C)</option>
              <option value="عام">عام / مسار شخصي</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            حرية اختيار الأداة (اتركه تلقائياً ليختار النظام التسلسل الأمثل، أو حدد أداتك بنفسك)
          </label>
          <select
            value={preferredTool}
            onChange={(e) => setPreferredTool(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
          >
            {PREFERRED_TOOLS.map((tool) => (
              <option key={tool} value={tool}>
                {tool}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            اشرح المشكلة أو الفكرة أو الهدف الذي تريد الوصول إليه
          </label>
          <textarea
            rows={4}
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="مثال: لدي شركة توزيع تحقق مبيعات جيدة لكن الأرباح تتآكل والسيولة مضغوطة بسبب تأخر تحصيل العملاء وحرق أسعار المنافسين، وأريد خطة عملية للـ 90 يوم القادمة..."
            className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-4 py-3 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-8">
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              بيانات إضافية أو روابط منافسين أو أرقام حالية (اختياري)
            </label>
            <input
              type="text"
              value={extraContext}
              onChange={(e) => setExtraContext(e.target.value)}
              placeholder="أضف روابط منافسين، متوسط المبيعات، عدد الفريق، أو أي تفاصيل تساعد في دقة التحليل..."
              className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-end md:col-span-4">
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 bg-[#070D1B] px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#D4AF37]/60 hover:text-[#E5C158]">
              <Paperclip className="h-4 w-4" />
              <span className="truncate">
                {attachedFileName ? `مرفق: ${attachedFileName}` : "إرفاق ملف نصي / بيانات (TXT / CSV)"}
              </span>
              <input
                type="file"
                accept=".txt,.csv,.md,.json"
                onChange={handleFileAttach}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/30 p-3.5 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
          <p className="text-xs text-slate-400">
            الخطوة 1: تشخيص الحالة وترشيح الأدوات وطرح 5 أسئلة كاشفة · الخطوة 2: بناء الخطة التنفيذية الكاملة
          </p>
          <button
            type="button"
            onClick={runInitialDiagnosis}
            disabled={loadingStage !== ""}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#D4AF37] px-6 py-2.5 text-sm font-bold text-[#070D1B] hover:bg-[#E5C158] disabled:opacity-60"
          >
            {loadingStage === "questions" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>جارٍ تشخيص الحالة...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>تشخيص الحالة وترشيح الأدوات</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* STEP 1 OUTPUT: Recommended Tool Sequence + Clarifying Questions */}
      {step1Data && (
        <section className="space-y-6 rounded-xl border border-[#D4AF37]/30 bg-[#0E172A] p-6">
          <div className="border-b border-white/10 pb-4">
            <p className="text-xs font-semibold text-[#E5C158]">التشخيص الأولي وخريطة الأدوات المقترحة</p>
            <p className="mt-2 text-sm leading-relaxed text-white">{step1Data.initialInsight}</p>
          </div>

          {/* Recommended Tool Sequence */}
          <div className="space-y-3">
            <h2 className="font-display text-base font-bold text-white">
              التسلسل المقترح للأدوات الإدارية لحالتك:
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {step1Data.recommendedTools.map((tool) => (
                <div
                  key={tool.order}
                  className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#070D1B] p-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[#E5C158]">الخطوة {tool.order}</span>
                      <span className="font-mono text-[11px] text-slate-400">{tool.englishName}</span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-white">{tool.toolName}</h3>
                    <p className="text-xs leading-relaxed text-slate-300">{tool.whyNow}</p>
                  </div>

                  {tool.academyGuideId && (
                    <button
                      type="button"
                      onClick={() => onNavigate("academy")}
                      className="mt-3 inline-flex items-center gap-1.5 border-t border-white/10 pt-2.5 text-xs font-semibold text-[#E5C158] hover:text-[#F8E7A1]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>متوفر شرح ودليل PDF في الأكاديمية</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Clarifying Questions */}
          <div className="space-y-4 border-t border-white/10 pt-5">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                أجب عن هذه الأسئلة الكاشفة لبناء الخطة التنفيذية بالأرقام
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                كلما كانت إجاباتك محددة بالأرقام، خرجت خطة الـ 90 يوم أكثر دقة وواقعية (يمكنك ترك أي سؤال فارغاً وسيبني النظام افتراضاً مهنياً).
              </p>
            </div>

            <div className="space-y-3">
              {step1Data.questions.map((q, idx) => (
                <div key={q.id} className="rounded-lg border border-white/10 bg-[#070D1B] p-4">
                  <label className="block text-sm font-semibold text-white">
                    {idx + 1}. {q.question}
                  </label>
                  <p className="mt-0.5 text-xs text-slate-400">{q.hint}</p>
                  <input
                    type="text"
                    value={answers[q.id] || ""}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="اكتب إجابتك هنا بالأرقام أو الوقائع..."
                    className="mt-2.5 w-full rounded-lg border border-white/15 bg-[#0E172A] px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={runBlueprintGeneration}
                disabled={loadingStage !== ""}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#070D1B] hover:bg-[#E5C158] disabled:opacity-60"
              >
                {loadingStage === "blueprint" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جارٍ بناء الخطة التنفيذية ومؤشرات KPIs...</span>
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4" />
                    <span>بناء الخطة التنفيذية الكاملة (90 يوم + KPIs)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* STEP 2 OUTPUT: Complete Executive Blueprint */}
      {blueprint && (
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#D4AF37]/40 bg-[#0E172A] p-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#E5C158]">التقرير الاستشاري التنفيذي</p>
              <h2 className="font-display text-2xl font-bold text-white">{blueprint.title}</h2>
              <p className="max-w-3xl text-sm leading-relaxed text-slate-200">
                {blueprint.executiveSummary}
              </p>
              <p className="text-xs font-semibold text-emerald-300">
                الاتجاه الحاسم: {blueprint.strategicDirection}
              </p>
            </div>

            <div className="no-print flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={exportBlueprintHtml}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#D4AF37] px-4 py-2.5 text-xs font-bold text-[#070D1B] hover:bg-[#E5C158]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>تقرير عرض (HTML/PDF)</span>
              </button>
              <button
                type="button"
                onClick={exportBlueprintCsv}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:border-[#D4AF37]/50"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#E5C158]" />
                <span>شيت Excel (CSV)</span>
              </button>
            </div>
          </div>

          {/* Applied Frameworks */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {blueprint.appliedFrameworks.map((fw) => (
              <div key={fw.step} className="rounded-xl border border-white/10 bg-[#0E172A] p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <h3 className="font-display text-base font-bold text-white">
                    {fw.step}. {fw.toolName}
                  </h3>
                  {fw.academyGuideId && (
                    <button
                      type="button"
                      onClick={() => onNavigate("academy")}
                      className="text-xs font-semibold text-[#E5C158] hover:underline"
                    >
                      دليل الأكاديمية ←
                    </button>
                  )}
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-slate-300">
                  {fw.keyFindings.map((finding, i) => (
                    <li key={i}>• {finding}</li>
                  ))}
                </ul>
                <div className="rounded-lg border border-white/10 bg-[#070D1B] p-3 text-xs text-slate-200">
                  <strong className="text-[#E5C158]">القرار العملي: </strong>
                  {fw.actionableOutput}
                </div>
              </div>
            ))}
          </div>

          {/* Sales & Marketing Channel Plan + Financial Red Flags */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-white/10 bg-[#0E172A] p-6 space-y-3 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-white">
                خطة المبيعات والتسويق والقنوات ({salesModel})
              </h3>
              <p className="text-xs leading-relaxed text-slate-300">
                <strong className="text-white">العميل المستهدف: </strong>
                {blueprint.salesAndMarketingChannel.targetAudience}
              </p>
              <p className="text-xs leading-relaxed text-slate-300">
                <strong className="text-white">القيمة التنافسية (Value Proposition): </strong>
                {blueprint.salesAndMarketingChannel.valueProposition}
              </p>
              <p className="text-xs leading-relaxed text-slate-300">
                <strong className="text-white">قنوات البيع والتسويق: </strong>
                {blueprint.salesAndMarketingChannel.channels.join(" · ")}
              </p>
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs text-emerald-200">
                <strong>مكسب سريع خلال 30 يوماً: </strong>
                {blueprint.salesAndMarketingChannel.quickWin30Days}
              </div>
            </div>

            <div className="rounded-xl border border-rose-500/30 bg-rose-950/15 p-6 space-y-3 lg:col-span-5">
              <h3 className="font-display text-lg font-bold text-rose-300">
                تحذيرات مالية ومخاطر سيولة يجب ضبطها
              </h3>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-200">
                {blueprint.financialWarnings.map((warn, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    <span>{warn}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onNavigate("budget")}
                className="mt-2 inline-flex text-xs font-semibold text-[#E5C158] hover:underline"
              >
                اختبر هذه الأرقام في محرك الموازنة والسيولة ←
              </button>
            </div>
          </div>

          {/* 90-Day Plan Table */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0E172A]">
            <div className="border-b border-white/10 px-6 py-4">
              <h3 className="font-display text-lg font-bold text-white">خطة التنفيذ لـ 90 يوماً</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0B1324] text-slate-300">
                    <th className="px-4 py-3 font-semibold">المرحلة</th>
                    <th className="px-4 py-3 font-semibold">المبادرة</th>
                    <th className="px-4 py-3 font-semibold">خطوات التنفيذ</th>
                    <th className="px-4 py-3 font-semibold">المسؤول</th>
                    <th className="px-4 py-3 font-semibold">المخرج المستهدف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {blueprint.plan90Days.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 font-medium text-[#E5C158]">{row.phase}</td>
                      <td className="px-4 py-3 font-semibold text-white">{row.initiative}</td>
                      <td className="px-4 py-3 leading-relaxed text-slate-300">{row.actions}</td>
                      <td className="px-4 py-3 text-slate-200">{row.owner}</td>
                      <td className="px-4 py-3 text-emerald-300">{row.deliverable}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* KPIs + Learning Recs */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0E172A] lg:col-span-8">
              <div className="border-b border-white/10 px-6 py-4">
                <h3 className="font-display text-base font-bold text-white">
                  مؤشرات الأداء والمتابعة (KPIs)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0B1324] text-slate-300">
                      <th className="px-4 py-3 font-semibold">الإدارة</th>
                      <th className="px-4 py-3 font-semibold">المؤشر</th>
                      <th className="px-4 py-3 font-semibold">المستهدف</th>
                      <th className="px-4 py-3 font-semibold">المتابعة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {blueprint.kpis.map((k, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 font-semibold text-white">{k.department}</td>
                        <td className="px-4 py-3 text-slate-300">{k.metric}</td>
                        <td className="px-4 py-3 font-mono font-semibold text-[#E5C158] tabular-nums">
                          {k.target}
                        </td>
                        <td className="px-4 py-3 text-slate-300">{k.cadence}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0E172A] p-5 space-y-3 lg:col-span-4">
              <h3 className="font-display text-base font-bold text-white">ترشيحات تعلم ومراجع</h3>
              <div className="space-y-3">
                {blueprint.learningRecommendations.map((rec, i) => (
                  <div key={i} className="rounded-lg border border-white/5 bg-[#070D1B] p-3 space-y-1">
                    <p className="text-[11px] text-[#E5C158]">{rec.type}</p>
                    <p className="font-display text-xs font-bold text-white">{rec.title}</p>
                    <p className="text-xs leading-relaxed text-slate-400">{rec.reason}</p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigate("academy")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5C158] hover:underline"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>تصفح الأكاديمية وتحميل الأدلة</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
