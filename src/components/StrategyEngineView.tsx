import { useState } from "react";
import {
  Compass,
  Plus,
  Trash2,
  Sparkles,
  Download,
  FileSpreadsheet,
  Printer,
  HelpCircle,
  BookOpen,
  RotateCcw,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import type { AppTab, SpaceScores, SwotData, TowsMatrixData } from "../types";
import { downloadCsv, downloadExecutiveHtmlReport } from "../utils/exportUtils";

interface StrategyEngineViewProps {
  onNavigate: (tab: AppTab) => void;
}

interface Plan90Item {
  month: string;
  initiative: string;
  fieldActions: string;
  owner: string;
  deliverable: string;
}

interface KpiItem {
  department: string;
  kpi: string;
  target: string;
  cadence: string;
}

interface NextTool {
  tool: string;
  why: string;
}

interface HelperQuestions {
  strengthsQuestions: string[];
  weaknessesQuestions: string[];
  opportunitiesQuestions: string[];
  threatsQuestions: string[];
  suggestedDraft: SwotData;
}

const DEMO_CASE_SWOT: SwotData = {
  strengths: [
    "فريق مبيعات واستشارات فنية معتمد يمتلك ثقة المكاتب الهندسية وكبار المقاولين.",
    "شبكة فروع ومواقع استراتيجية تغطي المناطق التجارية الحيوية.",
    "منظومة مستودعات جاهزة ومحطات توزيع إقليمية تدعم التسليم السريع خلال 24 ساعة.",
    "ملاءة مالية وسيولة مستقرة تتيح الحصول على خصومات شراء وتسهيلات ائتمانية قوية.",
  ],
  weaknesses: [
    "بطء دورة المستندات والتعميد الداخلي لعروض الأسعار الموجهة للمشروعات (تستغرق 4 أيام).",
    "تراكم بضاعة راكدة وبطيئة الدوران تمثل نحو 18% من إجمالي قيمة المخزون وتعطل السيولة.",
    "ضعف الربط الآلي اللحظي بين مبيعات المعارض وحركة أرصدة المستودعات.",
    "تفاوت المهارات التشغيلية لبعض مسؤولي الفروع والمستودعات وغياب التدريب المستمر.",
  ],
  opportunities: [
    "طفرة في المشروعات العمرانية والبنية التحتية الكبرى ترفع معدلات الطلب الإجمالي بالمنطقة.",
    "تزايد اعتماد كبار المقاولين على عقود الشراء والتوريد الموحدة (Framework Agreements).",
    "صدور اشتراطات ومعايير قياسية إلزامية للمنتجات تخرج الموردين غير المعتمدين من المنافسة.",
    "توجه متنامٍ في السوق نحو منصات الطلب والشراء الرقمي لقطاع الأعمال.",
  ],
  threats: [
    "دخول منافسين جدد بسياسات حرق أسعار وهوامش ربح متدنية لاقتناص العمليات الكبيرة.",
    "تذبذب تكاليف الشحن وسلاسل التوريد العالمية وتقلب أسعار المواد الخام.",
    "ضغوط سيولة وبطء دورة تحصيل المستحقات لدى بعض شركات المقاولات.",
    "تشديد الرسوم البلدية والاشتراطات التنظيمية للمستودعات ومخاطر الغرامات الفورية.",
  ],
};

const DEMO_TOWS: TowsMatrixData = {
  so: [
    {
      code: "SO-1",
      pairing: "S1 + S2 مع O1 + O2",
      title: "مناورة المبيعات والمشروعات الكبرى",
      decision:
        "تأسيس وحدة متخصصة لكبار عملاء المشروعات (Key Accounts) للتواصل الاستباقي وتوقيع اتفاقيات توريد إطارية مسبقة قبل المناقصات.",
    },
    {
      code: "SO-2",
      pairing: "S3 + S4 مع O2",
      title: "باقة التوريد المجدول خلال 24 ساعة",
      decision:
        "استغلال الملاءة المالية وجاهزية المستودعات لتقديم عروض توريد شاملة التوصيل المجدول خلال 24 ساعة لرفع متوسط أمر الشراء.",
    },
  ],
  wo: [
    {
      code: "WO-1",
      pairing: "W1 مع O1",
      title: "إعادة هندسة صلاحيات الاعتماد والتسعير",
      decision:
        "تفويض مديري المبيعات بصلاحيات تسعير محددة وتبسيط الإجراءات لتقليص زمن إصدار عروض الأسعار من 4 أيام إلى 6 ساعات.",
    },
    {
      code: "WO-2",
      pairing: "W2 + W3 مع O3 + O4",
      title: "تسييل الراكد واستكمال الربط الرقمي",
      decision:
        "إطلاق حملات تصفية سعرية للبضاعة الراكدة (18%) وتوجيه عوائدها لاستكمال الربط الآلي (ERP/WMS) وإطلاق منصة طلب إلكتروني.",
    },
  ],
  st: [
    {
      code: "ST-1",
      pairing: "S1 مع T1",
      title: "مواجهة حرق الأسعار بالقيمة المضافة",
      decision:
        "تقديم باقات استشارات فنية مجانية بالمواقع مع ضمان الجودة والمواصفات لحماية الهوامش وتفادي حرب أسعار خاسرة.",
    },
    {
      code: "ST-2",
      pairing: "S4 مع T2",
      title: "تثبيت عقود التوريد طويلة الأجل",
      decision:
        "استغلال السيولة لإبرام تعاقدات شراء كميات وتثبيت الأسعار مسبقاً مع المصانع لحماية التكلفة من تقلبات الشحن.",
    },
  ],
  wt: [
    {
      code: "WT-1",
      pairing: "W2 مع T3",
      title: "وقف نزيف المخزون والسيولة",
      decision:
        "إيقاف أوامر الشراء للأصناف الراكدة فوراً وربط الائتمان وأولوية التسليم بانتظام سداد دفعات المشروعات.",
    },
    {
      code: "WT-2",
      pairing: "W4 مع T4",
      title: "حوكمة الفروع والامتثال اليومي",
      decision:
        "تطبيق قوائم فحص تشغيلية يومية ملزمة (Checklists) بالفروع والمستودعات وتدريب الكوادر لتفادي المخالفات والغرامات.",
    },
  ],
};

const DEMO_PLAN_90: Plan90Item[] = [
  {
    month: "الشهر الأول (الأيام 1 – 30) الإعداد والتهيئة",
    initiative: "إعادة هيكلة الاعتمادات (WO-1)",
    fieldActions: "إصدار لائحة صلاحيات تسعير مفوضة لمديري المبيعات واستكمال نماذج التسعير السريع.",
    owner: "مدير العمليات التجارية",
    deliverable: "تقليص زمن إصدار العرض لأقل من 6 ساعات",
  },
  {
    month: "الشهر الأول (الأيام 1 – 30) الإعداد والتهيئة",
    initiative: "حصر وتسييل الراكد (WO-2 / WT-1)",
    fieldActions: "جرد فني شامل للأصناف بطيئة الدوران وإطلاق حزم سعرية مجمعة للعملاء النقديين.",
    owner: "مدير المستودعات + المدير المالي",
    deliverable: "تسييل ما لا يقل عن 40% من البضاعة الراكدة",
  },
  {
    month: "الشهر الثاني (الأيام 31 – 60) الانطلاق الهجومي",
    initiative: "تأسيس وحدة كبار العملاء (SO-1)",
    fieldActions: "فرز قائمة كبار مقاولي المشروعات وتكليف فريق استشاريين مخصص للتواصل المباشر.",
    owner: "مدير مبيعات المشروعات",
    deliverable: "توقيع عقدين إطاريين بقيمة لا تقل عن 5 ملايين ريال",
  },
  {
    month: "الشهر الثاني (الأيام 31 – 60) الانطلاق الهجومي",
    initiative: "باقات الخدمة الشاملة (SO-2 / ST-1)",
    fieldActions: "طرح باقة توريد متكاملة تشمل التسليم المجدول خلال 24 ساعة + دعم فني بالموقع.",
    owner: "مدير سلاسل الإمداد + الاستشاري الفني",
    deliverable: "رفع معدل التسليم الكامل في الموعد OTIF ≥ 95%",
  },
  {
    month: "الشهر الثالث (الأيام 61 – 90) التثبيت والتوسع",
    initiative: "تأمين الشراء وحوكمة الفروع (ST-2 / WT-2)",
    fieldActions: "التفاوض على عقود تثبيت الأسعار وتفعيل قوائم الفحص اليومي والربط التقني التجريبي.",
    owner: "مدير المشتريات + مسؤول IT",
    deliverable: "خفض تكلفة الشراء 4%–6% وصفر مخالفات تنظيمية",
  },
];

const DEMO_KPIS: KpiItem[] = [
  { department: "مبيعات المشروعات", kpi: "قيمة العقود السنوية المغلقة ونسبة تكرار الشراء", target: "15 مليون ريال تعاقدات جديدة", cadence: "شهرياً" },
  { department: "المستودعات واللوجستيات", kpi: "معدل تنفيذ الطلبيات في موعدها (OTIF)", target: "95% كحد أدنى خلال 24 ساعة", cadence: "أسبوعياً" },
  { department: "إدارة المخزون", kpi: "نسبة البضاعة الراكدة من إجمالي المخزون", target: "خفض الراكد من 18% إلى أقل من 5%", cadence: "شهرياً" },
  { department: "العمليات والأنظمة", kpi: "متوسط زمن إصدار واعتماد عروض الأسعار", target: "تقليص الزمن من 4 أيام إلى 6 ساعات", cadence: "أسبوعياً" },
  { department: "المالية والائتمان", kpi: "متوسط فترة التحصيل (DSO)", target: "النزول إلى 45 يوماً بدلاً من 75 يوماً", cadence: "شهرياً" },
];

function getSpaceQuadrant(x: number, y: number) {
  if (x >= 0 && y >= 0) {
    return {
      id: "aggressive",
      name: "المسار الهجومي التوسعي (Aggressive)",
      towsLink: "تفعيل استراتيجيات القوة والفرص (SO) بأولوية قصوى",
      guidance:
        "وضعك المالي وجاذبية السوق يسمحان بالاندفاع المدروس، التوسع، واقتناص الحصص السوقية مع تخصيص 70% من الموارد للمسار الهجومي (SO).",
      toneClass: "text-emerald-400 border-emerald-500/30 bg-emerald-950/25",
    };
  }
  if (x >= 0 && y < 0) {
    return {
      id: "competitive",
      name: "المسار التنافسي (Competitive)",
      towsLink: "تفعيل استراتيجيات التمايز وحماية الهوامش (ST) + دعم السيولة",
      guidance:
        "لديك ميزة تنافسية في قطاع جذاب لكن توجد ضغوط سيولة أو تقلبات بيئية؛ ركّز على التمايز الفني وضبط التحصيل وتفادي حروب الأسعار قبل التوسع.",
      toneClass: "text-amber-300 border-amber-500/30 bg-amber-950/25",
    };
  }
  if (x < 0 && y >= 0) {
    return {
      id: "conservative",
      name: "المسار المحافظ (Conservative)",
      towsLink: "تفعيل استراتيجيات الضعف والفرص (WO) لإصلاح البيت الداخلي",
      guidance:
        "الموقف المالي مستقر لكن الكفاءة الداخلية أو التمايز يحتاجان تطويراً؛ استثمر السيولة في أتمتة الأنظمة وتدريب الكوادر وسد الفجوات (WO).",
      toneClass: "text-sky-300 border-sky-500/30 bg-sky-950/25",
    };
  }
  return {
    id: "defensive",
    name: "المسار الدفاعي ووقف النزيف (Defensive)",
    towsLink: "تفعيل استراتيجيات التحوط وإدارة الأزمات (WT) فوراً",
    guidance:
      "تحديات تشغيلية مع مخاطر سوقية عالية؛ الأولوية القصوى لوقف النزيف، تجميد المصاريف غير الضرورية، وضع حد أدنى للتسعير، وإعادة الهيكلة (WT).",
    toneClass: "text-rose-300 border-rose-500/30 bg-rose-950/25",
  };
}

export function StrategyEngineView({ onNavigate }: StrategyEngineViewProps) {
  const [scope, setScope] = useState("شركة قائمة");
  const [sector, setSector] = useState("تجارة وتوزيع مواد البناء والتشطيبات");
  const [market, setMarket] = useState("السعودية / الخليج");
  const [details, setDetails] = useState(
    "شركة وطنية لتجارة وتوزيع مواد البناء تمتلك شبكة معارض ومستودعات إقليمية تخدم قطاعي المشروعات والتجزئة."
  );
  const [paretoMode, setParetoMode] = useState(true);

  const [swot, setSwot] = useState<SwotData>(DEMO_CASE_SWOT);
  const [newInputs, setNewInputs] = useState({
    strengths: "",
    weaknesses: "",
    opportunities: "",
    threats: "",
  });

  const [space, setSpace] = useState<SpaceScores>({
    fs: 4.5,
    ca: -2.0,
    is: 5.0,
    es: -3.5,
  });

  const [tows, setTows] = useState<TowsMatrixData>(DEMO_TOWS);
  const [executiveDirective, setExecutiveDirective] = useState(
    "تركيز 70% من الموارد وتوجيه ميزانيات التشغيل فوراً نحو تفعيل استراتيجيات الهجوم (SO) لاقتناص عقود المشروعات الإطارية الجديدة، بالتوازي مع تنفيذ مبادرة تقليص زمن عروض الأسعار (WO-1) كركيزة داعمة لحسم الصفقات."
  );
  const [plan90, setPlan90] = useState<Plan90Item[]>(DEMO_PLAN_90);
  const [kpis, setKpis] = useState<KpiItem[]>(DEMO_KPIS);
  const [nextTools, setNextTools] = useState<NextTool[]>([
    {
      tool: "محرك الموازنة والسيولة (Corporate Budgeting)",
      why: "لربط مستهدف الـ 15 مليون ريال عقود جديدة بطاقة فريق المبيعات وفحص فجوة التحصيل (DSO).",
    },
    {
      tool: "تحليل القوى الخمس لبورتر (Porter's 5 Forces)",
      why: "لتعميق خطة التحوط ضد المنافسين الجدد وسياسات حرق الأسعار وتقوية التفاوض مع المصانع.",
    },
  ]);

  const [auditNotes, setAuditNotes] = useState<string[]>([]);
  const [helperQuestions, setHelperQuestions] = useState<HelperQuestions | null>(null);
  const [loadingAction, setLoadingAction] = useState<"" | "questions" | "audit" | "generate">("");
  const [errorMsg, setErrorMsg] = useState("");
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);

  const xCoord = Number((space.is + space.ca).toFixed(2));
  const yCoord = Number((space.fs + space.es).toFixed(2));
  const quadrant = getSpaceQuadrant(xCoord, yCoord);

  // SVG Compass Mapping (-6..+6 -> 20..280, center 150)
  const clampCoord = (v: number) => Math.max(-5.8, Math.min(5.8, v));
  const svgX = 150 + (clampCoord(xCoord) / 6) * 120;
  const svgY = 150 - (clampCoord(yCoord) / 6) * 120;

  const addSwotItem = (key: keyof SwotData) => {
    const val = newInputs[key].trim();
    if (!val) return;
    setSwot((prev) => ({ ...prev, [key]: [...prev[key], val] }));
    setNewInputs((prev) => ({ ...prev, [key]: "" }));
  };

  const removeSwotItem = (key: keyof SwotData, idx: number) => {
    setSwot((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== idx),
    }));
  };

  const resetEmptyCase = () => {
    setSector("");
    setDetails("");
    setSwot({ strengths: [], weaknesses: [], opportunities: [], threats: [] });
    setAuditNotes([]);
    setHelperQuestions(null);
    setErrorMsg("");
    setActiveStep(1);
  };

  const loadDemoCase = () => {
    setScope("شركة قائمة");
    setSector("تجارة وتوزيع مواد البناء والتشطيبات");
    setMarket("السعودية / الخليج");
    setDetails(
      "شركة وطنية لتجارة وتوزيع مواد البناء تمتلك شبكة معارض ومستودعات إقليمية تخدم قطاعي المشروعات والتجزئة."
    );
    setSwot(DEMO_CASE_SWOT);
    setTows(DEMO_TOWS);
    setSpace({ fs: 4.5, ca: -2.0, is: 5.0, es: -3.5 });
    setPlan90(DEMO_PLAN_90);
    setKpis(DEMO_KPIS);
    setAuditNotes([]);
    setErrorMsg("");
  };

  const fetchHelperQuestions = async () => {
    setLoadingAction("questions");
    setErrorMsg("");
    try {
      const res = await fetch("/api/ai/strategy-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "questions",
          context: { scope, sector, market, details },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر جلب الأسئلة الكاشفة.");
      setHelperQuestions(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setLoadingAction("");
    }
  };

  const runAuditAndPareto = async () => {
    const total =
      swot.strengths.length + swot.weaknesses.length + swot.opportunities.length + swot.threats.length;
    if (total === 0) {
      setErrorMsg("أضف عناصر في مصفوفة SWOT أولاً أو استخدم الأسئلة الكاشفة لتعبئة مسودة مبدئية.");
      return;
    }
    setLoadingAction("audit");
    setErrorMsg("");
    try {
      const res = await fetch("/api/ai/strategy-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "audit_and_pareto",
          context: { scope, sector, market, details },
          swot,
          paretoMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تدقيق المدخلات.");
      setAuditNotes(data.auditNotes || []);
      if (data.refinedSwot) setSwot(data.refinedSwot);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ أثناء التدقيق.");
    } finally {
      setLoadingAction("");
    }
  };

  const generateFullStrategy = async () => {
    const total =
      swot.strengths.length + swot.weaknesses.length + swot.opportunities.length + swot.threats.length;
    if (total < 2) {
      setErrorMsg("يرجى إدخال عناصر كافية في SWOT قبل توليد مصفوفة TOWS وخطة العمل.");
      return;
    }
    setLoadingAction("generate");
    setErrorMsg("");
    try {
      const res = await fetch("/api/ai/strategy-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_tows_and_plan",
          context: { scope, sector, market, details },
          swot,
          space,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر توليد المصفوفة وخطة العمل.");
      if (data.tows) setTows(data.tows);
      if (data.suggestedSpace) {
        setSpace({
          fs: Number(Math.max(1, Math.min(6, data.suggestedSpace.fs || 4)).toFixed(1)),
          is: Number(Math.max(1, Math.min(6, data.suggestedSpace.is || 4)).toFixed(1)),
          ca: Number(Math.max(-6, Math.min(-1, data.suggestedSpace.ca || -2.5)).toFixed(1)),
          es: Number(Math.max(-6, Math.min(-1, data.suggestedSpace.es || -3)).toFixed(1)),
        });
      }
      if (data.executiveDirective) setExecutiveDirective(data.executiveDirective);
      if (data.plan90Days) setPlan90(data.plan90Days);
      if (data.kpis) setKpis(data.kpis);
      if (data.nextRecommendedTools) setNextTools(data.nextRecommendedTools);
      setActiveStep(2);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ أثناء التوليد.");
    } finally {
      setLoadingAction("");
    }
  };

  const exportPlanCsv = () => {
    downloadCsv(
      "Business_Trick_90Day_Plan_and_KPIs.csv",
      ["النوع", "المرحلة / الإدارة", "المبادرة / المؤشر", "الإجراءات / المستهدف", "المسؤول / الدورية"],
      [
        ...plan90.map((p) => ["خطة 90 يوم", p.month, p.initiative, `${p.fieldActions} — المخرج: ${p.deliverable}`, p.owner]),
        ...kpis.map((k) => ["مؤشر أداء KPI", k.department, k.kpi, k.target, k.cadence]),
      ]
    );
  };

  const exportExecutiveReport = () => {
    const html = `
      <div class="card">
        <h2>ملخص السياق والتوجيه التنفيذي</h2>
        <p><strong>نطاق التحليل:</strong> ${scope} | <strong>القطاع:</strong> ${sector} | <strong>السوق:</strong> ${market}</p>
        <p><strong>نتيجة بوصلة SPACE Matrix:</strong> X = ${xCoord >= 0 ? "+" : ""}${xCoord} ، Y = ${yCoord >= 0 ? "+" : ""}${yCoord} — <strong>${quadrant.name}</strong></p>
        <p>${executiveDirective}</p>
      </div>
      <h2>1. مصفوفة SWOT</h2>
      <div class="card">
        <p><strong>نقاط القوة (S):</strong></p><ul>${swot.strengths.map((s) => `<li>${s}</li>`).join("")}</ul>
        <p><strong>نقاط الضعف (W):</strong></p><ul>${swot.weaknesses.map((s) => `<li>${s}</li>`).join("")}</ul>
        <p><strong>الفرص (O):</strong></p><ul>${swot.opportunities.map((s) => `<li>${s}</li>`).join("")}</ul>
        <p><strong>التهديدات (T):</strong></p><ul>${swot.threats.map((s) => `<li>${s}</li>`).join("")}</ul>
      </div>
      <h2>2. مصفوفة البدائل الاستراتيجية (TOWS)</h2>
      <table>
        <thead><tr><th>المسار</th><th>الرمز</th><th>المبادرة</th><th>القرار الاستراتيجي</th></tr></thead>
        <tbody>
          ${[
            ...tows.so.map((i) => ({ ...i, cat: "هجومي SO" })),
            ...tows.wo.map((i) => ({ ...i, cat: "علاجي WO" })),
            ...tows.st.map((i) => ({ ...i, cat: "دفاعي ST" })),
            ...tows.wt.map((i) => ({ ...i, cat: "تحوط WT" })),
          ]
            .map((i) => `<tr><td>${i.cat}</td><td>${i.code}</td><td>${i.title}</td><td>${i.decision}</td></tr>`)
            .join("")}
        </tbody>
      </table>
      <h2>3. خطة الـ 90 يوم التنفيذية</h2>
      <table>
        <thead><tr><th>المرحلة</th><th>المبادرة</th><th>الإجراءات الميدانية</th><th>المسؤول</th><th>المخرج المستهدف</th></tr></thead>
        <tbody>
          ${plan90.map((p) => `<tr><td>${p.month}</td><td>${p.initiative}</td><td>${p.fieldActions}</td><td>${p.owner}</td><td>${p.deliverable}</td></tr>`).join("")}
        </tbody>
      </table>
      <h2>4. لوحة مؤشرات الأداء التشغيلية (KPIs)</h2>
      <table>
        <thead><tr><th>الإدارة</th><th>مؤشر الأداء</th><th>المستهدف الرقمي</th><th>دورية المتابعة</th></tr></thead>
        <tbody>
          ${kpis.map((k) => `<tr><td>${k.department}</td><td>${k.kpi}</td><td>${k.target}</td><td>${k.cadence}</td></tr>`).join("")}
        </tbody>
      </table>
    `;
    downloadExecutiveHtmlReport(
      "Business_Trick_Strategic_Report.html",
      `التقرير الاستراتيجي المتكامل — ${sector || scope}`,
      "تشخيص SWOT · توليد البدائل TOWS · بوصلة SPACE Matrix · خطة 90 يوم ومؤشرات KPIs",
      html
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header + Actions */}
      <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#E5C158]">
            المحرك الاستراتيجي · SWOT → TOWS → SPACE Matrix → KPIs
          </p>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            غرفة القيادة الاستراتيجية: من التشخيص إلى قرار الأرقام
          </h1>
          <p className="max-w-2xl text-sm text-slate-300">
            اتبع التسلسل المنهجي الصارم لأحمد الخالدي، أو ابدأ بدراسة الحالة التطبيقية الجاهزة لتجربة البوصلة الرقمية وربطها بخطة الـ 90 يوم.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadDemoCase}
            className="whitespace-nowrap rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-2 text-xs font-semibold text-[#E5C158] hover:bg-[#D4AF37]/20"
          >
            تحميل دراسة الحالة التطبيقية
          </button>
          <button
            type="button"
            onClick={resetEmptyCase}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-white/30 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>بدء حالة جديدة فارغة</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("academy")}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-[#D4AF37]/50 hover:text-[#E5C158]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>اقرأ الدليل في الأكاديمية</span>
          </button>
        </div>
      </div>

      {/* Step Navigation Bar */}
      <div className="no-print grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#0E172A] p-1.5 sm:grid-cols-4">
        {[
          { step: 1 as const, label: "1. التشخيص (SWOT)" },
          { step: 2 as const, label: "2. البدائل (TOWS)" },
          { step: 3 as const, label: "3. بوصلة الأرقام (SPACE)" },
          { step: 4 as const, label: "4. خطة 90 يوم و KPIs" },
        ].map((item) => (
          <button
            key={item.step}
            type="button"
            onClick={() => setActiveStep(item.step)}
            className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
              activeStep === item.step
                ? "bg-[#D4AF37] text-[#070D1B]"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 1: CONTEXT & SWOT */}
      {activeStep === 1 && (
        <div className="space-y-6">
          {/* Context Definition */}
          <div className="rounded-xl border border-white/10 bg-[#0E172A] p-6">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="font-display text-lg font-bold text-white">
                تحديد نطاق التحليل ومنهجية الفلترة
              </h2>
              <div className="flex items-center gap-1 rounded-lg bg-[#070D1B] p-1">
                <button
                  type="button"
                  onClick={() => setParetoMode(true)}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    paretoMode ? "bg-[#D4AF37] text-[#070D1B]" : "text-slate-300 hover:text-white"
                  }`}
                >
                  منهج باريتو (3–5 عناصر مركزة)
                </button>
                <button
                  type="button"
                  onClick={() => setParetoMode(false)}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    !paretoMode ? "bg-[#D4AF37] text-[#070D1B]" : "text-slate-300 hover:text-white"
                  }`}
                >
                  الوضع المرن المفتوح
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  عن ماذا ستتحدث؟ (النطاق)
                </label>
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="شركة قائمة">شركة قائمة</option>
                  <option value="شركة ناشئة / مشروع جديد">شركة ناشئة / مشروع جديد</option>
                  <option value="إدارة أو فرع (معرض / مستودع)">إدارة أو فرع (معرض / مستودع)</option>
                  <option value="قطاع أعمال كامل">قطاع أعمال كامل</option>
                  <option value="مسار شخصي ومهني">نفسي / مساري الشخصي والمهني</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">القطاع / المجال</label>
                <input
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  placeholder="مثال: مقاولات، تجزئة، تعليم، برمجيات..."
                  className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">الدولة / السوق</label>
                <input
                  type="text"
                  value={market}
                  onChange={(e) => setMarket(e.target.value)}
                  placeholder="مثال: مصر، السعودية، الإمارات..."
                  className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                وصف مختصر للواقع والتحدي الحالي
              </label>
              <textarea
                rows={2}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="اشرح وضع الشركة أو الإدارة أو هدفك الشخصي ليخصص النظام التوصيات والأسئلة بدقة..."
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            {/* AI Helper & Audit Toolbar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={fetchHelperQuestions}
                  disabled={loadingAction !== ""}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-[#070D1B] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-[#D4AF37]/50 hover:text-[#E5C158] disabled:opacity-50"
                >
                  {loadingAction === "questions" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <HelpCircle className="h-4 w-4 text-[#E5C158]" />
                  )}
                  <span>مش عارف تكتب إيه؟ اضغط للأسئلة الكاشفة</span>
                </button>

                <button
                  type="button"
                  onClick={runAuditAndPareto}
                  disabled={loadingAction !== ""}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-2 text-xs font-semibold text-[#E5C158] hover:bg-[#D4AF37]/20 disabled:opacity-50"
                >
                  {loadingAction === "audit" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <span>
                    {paretoMode ? "تدقيق المصداقية + فلترة باريتو (80/20)" : "تدقيق المصداقية وتحسين الصياغة"}
                  </span>
                </button>
              </div>

              <p className="text-xs text-slate-400">
                الخط الفاصل: تقدر تغيره بكرة الصبح = داخلي (S/W) · مفروض من السوق = خارجي (O/T)
              </p>
            </div>
          </div>

          {/* Helper Questions Panel */}
          {helperQuestions && (
            <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0E172A] p-6">
              <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-base font-bold text-[#E5C158]">
                    الأسئلة الكاشفة المخصصة لقطاعك
                  </h3>
                  <p className="text-xs text-slate-300">
                    أجب عن هذه الأسئلة بالأرقام والحقائق لتعبئة مصفوفة SWOT بدقة، أو اعتمد المسودة المقترحة وعدّل عليها.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSwot(helperQuestions.suggestedDraft);
                    setHelperQuestions(null);
                  }}
                  className="shrink-0 whitespace-nowrap rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#070D1B] hover:bg-[#E5C158]"
                >
                  تعبئة المسودة المقترحة في الجدول
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  { title: "أسئلة استخراج نقاط القوة (S)", items: helperQuestions.strengthsQuestions },
                  { title: "أسئلة كشف نقاط الضعف (W)", items: helperQuestions.weaknessesQuestions },
                  { title: "أسئلة رصد الفرص (O)", items: helperQuestions.opportunitiesQuestions },
                  { title: "أسئلة رادار التهديدات (T)", items: helperQuestions.threatsQuestions },
                ].map((group) => (
                  <div key={group.title} className="rounded-lg border border-white/10 bg-[#070D1B] p-4">
                    <h4 className="font-display text-sm font-bold text-white">{group.title}</h4>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
                      {group.items.map((q, i) => (
                        <li key={i}>• {q}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audit Notes Panel */}
          {auditNotes.length > 0 && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-5">
              <h3 className="font-display text-sm font-bold text-emerald-300">
                ملاحظات تدقيق المنهجية وفلترة باريتو:
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-200">
                {auditNotes.map((note, idx) => (
                  <li key={idx}>• {note}</li>
                ))}
              </ul>
            </div>
          )}

          {/* 4-Quadrant SWOT Editor */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {(
              [
                {
                  key: "strengths" as const,
                  title: "نقاط القوة (Strengths)",
                  meta: "بيئة داخلية · ميزة تنافسية مثبتة بأرقام",
                  placeholder: "مثال: زمن التسليم 24 ساعة مقابل 72 ساعة للمنافسين...",
                },
                {
                  key: "weaknesses" as const,
                  title: "نقاط الضعف (Weaknesses)",
                  meta: "بيئة داخلية · فجوة تشغيلية أو عنق زجاجة",
                  placeholder: "مثال: بطء اعتماد عروض الأسعار يستغرق 4 أيام...",
                },
                {
                  key: "opportunities" as const,
                  title: "الفرص السوقية (Opportunities)",
                  meta: "بيئة خارجية · تحول إيجابي في السوق",
                  placeholder: "مثال: طفرة مشروعات عمرانية جديدة في النطاق الجغرافي...",
                },
                {
                  key: "threats" as const,
                  title: "التهديدات والمخاطر (Threats)",
                  meta: "بيئة خارجية · ضغط منافسة أو تشريعات",
                  placeholder: "مثال: دخول منافسين بسياسات حرق أسعار...",
                },
              ] as const
            ).map((quad) => (
              <div
                key={quad.key}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0E172A] p-5"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-white">{quad.title}</h3>
                      <p className="mt-0.5 text-xs text-slate-400">{quad.meta}</p>
                    </div>
                    <span className="font-mono text-xs text-[#E5C158] tabular-nums">
                      {swot[quad.key].length} {paretoMode ? "/ 5" : "عنصر"}
                    </span>
                  </div>

                  {swot[quad.key].length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      لا توجد عناصر بعد — أضف أول عنصر حقيقي مدعوم برقم أو واقعة.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {swot[quad.key].map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start justify-between gap-3 rounded-lg border border-white/5 bg-[#070D1B] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200"
                        >
                          <span>
                            <strong className="ml-1.5 font-mono text-[#E5C158]">
                              {quad.key[0].toUpperCase()}
                              {idx + 1}:
                            </strong>
                            {item}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeSwotItem(quad.key, idx)}
                            aria-label="حذف العنصر"
                            className="shrink-0 text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={newInputs[quad.key]}
                    onChange={(e) =>
                      setNewInputs((prev) => ({ ...prev, [quad.key]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSwotItem(quad.key);
                      }
                    }}
                    placeholder={quad.placeholder}
                    className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addSwotItem(quad.key)}
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-white/15 bg-[#131F38] px-3 py-2 text-xs font-semibold text-white hover:border-[#D4AF37]/50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>إضافة</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Primary Action to Move to TOWS + SPACE + 90-Day Plan */}
          <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-[#D4AF37]/30 bg-[#0E172A] p-6 sm:flex-row">
            <div>
              <h3 className="font-display text-base font-bold text-white">
                جاهز للانتقال من التشخيص إلى القرار؟
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                سيقوم المحرك بتعشيق مصفوفة SWOT لتوليد بدائل TOWS الأربعة، واقتراح درجات بوصلة SPACE Matrix، وبناء خطة 90 يوم ومؤشرات KPIs.
              </p>
            </div>
            <button
              type="button"
              onClick={generateFullStrategy}
              disabled={loadingAction !== ""}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#070D1B] hover:bg-[#E5C158] disabled:opacity-60"
            >
              {loadingAction === "generate" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>جارٍ توليد المصفوفات والخطة...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>توليد TOWS و SPACE وخطة 90 يوم</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: TOWS MATRIX */}
      {activeStep === 2 && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                مصفوفة TOWS: محرك توليد البدائل الاستراتيجية
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                كل قرار هنا له مبرر مزدوج: يربط إمكانياتك الداخلية بحركة السوق الخارجية في 4 مسارات حاسمة.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className="shrink-0 whitespace-nowrap rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-bold text-[#070D1B] hover:bg-[#E5C158]"
            >
              الانتقال لحسم الاتجاه في SPACE Matrix ←
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {(
              [
                {
                  key: "so" as const,
                  title: "استراتيجيات الهجوم والتوسع (SO · Maxi-Maxi)",
                  criterion: "المعيار التنفيذي: سرعة الحركة والتركيز على العائد",
                  accent: "text-emerald-400",
                },
                {
                  key: "wo" as const,
                  title: "استراتيجيات العلاج والتطوير الداخلي (WO · Mini-Maxi)",
                  criterion: "المعيار التنفيذي: سرعة المعالجة قبل انتهاء صلاحية الفرصة",
                  accent: "text-sky-300",
                },
                {
                  key: "st" as const,
                  title: "استراتيجيات الدفاع والحماية (ST · Maxi-Mini)",
                  criterion: "المعيار التنفيذي: الصلابة والاستدامة وحماية الحصة",
                  accent: "text-amber-300",
                },
                {
                  key: "wt" as const,
                  title: "استراتيجيات التحوط ووقف النزيف (WT · Mini-Mini)",
                  criterion: "المعيار التنفيذي: حجم الخسائر التي تم تفاديها",
                  accent: "text-rose-300",
                },
              ] as const
            ).map((block) => (
              <div
                key={block.key}
                className="rounded-xl border border-white/10 bg-[#0E172A] p-6"
              >
                <div className="border-b border-white/10 pb-3">
                  <h3 className={`font-display text-base font-bold ${block.accent}`}>{block.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">{block.criterion}</p>
                </div>
                <div className="mt-4 space-y-3">
                  {tows[block.key].map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-white/5 bg-[#070D1B] p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-[#E5C158]">{item.code}</span>
                        <span className="text-slate-400">{item.pairing}</span>
                      </div>
                      <h4 className="font-display text-sm font-bold text-white">{item.title}</h4>
                      <p className="text-xs leading-relaxed text-slate-300">{item.decision}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 3: INTERACTIVE SPACE MATRIX COMPASS */}
      {activeStep === 3 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Sliders Column */}
            <div className="space-y-5 rounded-xl border border-white/10 bg-[#0E172A] p-6 lg:col-span-6">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  تقييم محاور بوصلة SPACE Matrix
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  عدّل أوزان المحاور الأربعة لتشاهد سهم الاتجاه الاستراتيجي يتحرك لحظياً ويحسم أولوية ميزانيتك.
                </p>
              </div>

              <div className="space-y-5 pt-2">
                {/* FS */}
                <div className="space-y-2 border-b border-white/10 pb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-white">القوة المالية (FS · داخلي)</span>
                    <span className="font-mono font-bold text-[#E5C158] tabular-nums">
                      +{space.fs.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    هل سيولتنا النقدية وتسهيلات الموردين تسمح بالتحرك؟ (+1 ضعيف إلى +6 ممتاز)
                  </p>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={0.5}
                    value={space.fs}
                    onChange={(e) => setSpace((s) => ({ ...s, fs: parseFloat(e.target.value) }))}
                    className="bt-slider w-full"
                  />
                </div>

                {/* IS */}
                <div className="space-y-2 border-b border-white/10 pb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-white">جاذبية الصناعة (IS · خارجي)</span>
                    <span className="font-mono font-bold text-[#E5C158] tabular-nums">
                      +{space.is.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    هل القطاع يشهد طفرة ونمواً في الطلب؟ (+1 نمو بطيء إلى +6 طفرة نمو)
                  </p>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={0.5}
                    value={space.is}
                    onChange={(e) => setSpace((s) => ({ ...s, is: parseFloat(e.target.value) }))}
                    className="bt-slider w-full"
                  />
                </div>

                {/* CA */}
                <div className="space-y-2 border-b border-white/10 pb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-white">الميزة التنافسية (CA · داخلي)</span>
                    <span className="font-mono font-bold text-[#E5C158] tabular-nums">
                      {space.ca.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    هل خدماتنا وتميزنا يصعب تقليده؟ (-1 تميز فارق جداً إلى -6 بلا ميزة)
                  </p>
                  <input
                    type="range"
                    min={-6}
                    max={-1}
                    step={0.5}
                    value={space.ca}
                    onChange={(e) => setSpace((s) => ({ ...s, ca: parseFloat(e.target.value) }))}
                    className="bt-slider w-full"
                  />
                </div>

                {/* ES */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-white">استقرار البيئة (ES · خارجي)</span>
                    <span className="font-mono font-bold text-[#E5C158] tabular-nums">
                      {space.es.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    هل بيئة السوق آمنة أم عالية التقلبات وحرق الأسعار؟ (-1 مستقر إلى -6 عالي المخاطر)
                  </p>
                  <input
                    type="range"
                    min={-6}
                    max={-1}
                    step={0.5}
                    value={space.es}
                    onChange={(e) => setSpace((s) => ({ ...s, es: parseFloat(e.target.value) }))}
                    className="bt-slider w-full"
                  />
                </div>
              </div>

              {/* Coordinates Table */}
              <div className="grid grid-cols-2 gap-4 rounded-lg border border-white/10 bg-[#070D1B] p-4">
                <div>
                  <p className="text-xs text-slate-400">المحور الأفقي (X = IS + CA)</p>
                  <p className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                    ({space.is > 0 ? "+" : ""}{space.is.toFixed(1)}) + ({space.ca.toFixed(1)}) ={" "}
                    <span className="text-[#E5C158]">
                      {xCoord >= 0 ? "+" : ""}
                      {xCoord.toFixed(1)}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">المحور الرأسي (Y = FS + ES)</p>
                  <p className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                    ({space.fs > 0 ? "+" : ""}{space.fs.toFixed(1)}) + ({space.es.toFixed(1)}) ={" "}
                    <span className="text-[#E5C158]">
                      {yCoord >= 0 ? "+" : ""}
                      {yCoord.toFixed(1)}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Real-Time SVG Compass Column */}
            <div className="space-y-5 rounded-xl border border-white/10 bg-[#0E172A] p-6 lg:col-span-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Compass className="h-5 w-5 text-[#E5C158]" />
                  <h3 className="font-display text-lg font-bold text-white">
                    بوصلة الاتجاه الرقمية
                  </h3>
                </div>
                <span className="font-mono text-xs text-[#E5C158] tabular-nums">
                  (X: {xCoord >= 0 ? "+" : ""}{xCoord.toFixed(1)}, Y: {yCoord >= 0 ? "+" : ""}{yCoord.toFixed(1)})
                </span>
              </div>

              {/* Precision SVG 4-Quadrant Chart */}
              <div className="mx-auto w-full max-w-[360px]">
                <svg viewBox="0 0 300 300" className="w-full" role="img" aria-label="رسم بياني لبوصلة SPACE Matrix">
                  <defs>
                    <marker
                      id="goldArrow"
                      markerWidth="8"
                      markerHeight="8"
                      refX="6"
                      refY="4"
                      orient="auto"
                    >
                      <polygon points="0 0, 8 4, 0 8" fill="#E5C158" />
                    </marker>
                  </defs>

                  {/* Active Quadrant Highlight */}
                  <rect
                    x={xCoord >= 0 ? 150 : 30}
                    y={yCoord >= 0 ? 30 : 150}
                    width="120"
                    height="120"
                    fill="rgba(212, 175, 55, 0.12)"
                  />

                  {/* Outer Box & Grid */}
                  <rect x="30" y="30" width="240" height="240" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                  <circle cx="150" cy="150" r="60" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                  <circle cx="150" cy="150" r="120" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />

                  {/* Main Axes */}
                  <line x1="30" y1="150" x2="270" y2="150" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
                  <line x1="150" y1="30" x2="150" y2="270" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />

                  {/* Axis Labels */}
                  <text x="150" y="18" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontFamily="Cairo">
                    FS القوة المالية (+)
                  </text>
                  <text x="150" y="292" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="Cairo">
                    ES استقرار البيئة (-)
                  </text>
                  <text x="275" y="144" textAnchor="end" fill="#CBD5E1" fontSize="9.5" fontFamily="Cairo">
                    IS (+)
                  </text>
                  <text x="25" y="144" textAnchor="start" fill="#94A3B8" fontSize="9.5" fontFamily="Cairo">
                    CA (-)
                  </text>

                  {/* Quadrant Names */}
                  <text x="210" y="54" textAnchor="middle" fill={xCoord >= 0 && yCoord >= 0 ? "#E5C158" : "#64748B"} fontSize="11" fontWeight="700" fontFamily="Cairo">
                    هجومي (SO)
                  </text>
                  <text x="90" y="54" textAnchor="middle" fill={xCoord < 0 && yCoord >= 0 ? "#E5C158" : "#64748B"} fontSize="11" fontWeight="700" fontFamily="Cairo">
                    محافظ (WO)
                  </text>
                  <text x="210" y="254" textAnchor="middle" fill={xCoord >= 0 && yCoord < 0 ? "#E5C158" : "#64748B"} fontSize="11" fontWeight="700" fontFamily="Cairo">
                    تنافسي (ST)
                  </text>
                  <text x="90" y="254" textAnchor="middle" fill={xCoord < 0 && yCoord < 0 ? "#E5C158" : "#64748B"} fontSize="11" fontWeight="700" fontFamily="Cairo">
                    دفاعي (WT)
                  </text>

                  {/* Vector Line & Target Point */}
                  <line
                    x1="150"
                    y1="150"
                    x2={svgX}
                    y2={svgY}
                    stroke="#E5C158"
                    strokeWidth="3"
                    markerEnd="url(#goldArrow)"
                  />
                  <circle cx="150" cy="150" r="3.5" fill="#F8FAFC" />
                  <circle cx={svgX} cy={svgY} r="5" fill="#D4AF37" fillOpacity="0.35" />
                </svg>
              </div>

              {/* Active Quadrant Verdict */}
              <div className={`rounded-lg border p-4 space-y-1.5 ${quadrant.toneClass}`}>
                <p className="font-display text-base font-bold">{quadrant.name}</p>
                <p className="text-xs font-semibold text-white">{quadrant.towsLink}</p>
                <p className="text-xs leading-relaxed text-slate-200">{quadrant.guidance}</p>
              </div>

              <button
                type="button"
                onClick={() => setActiveStep(4)}
                className="w-full rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-bold text-[#070D1B] hover:bg-[#E5C158]"
              >
                عرض خطة الـ 90 يوم ومؤشرات الأداء (KPIs) ←
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: 90-DAY ACTION PLAN, KPIs & EXPORTS */}
      {activeStep === 4 && (
        <div className="space-y-6">
          {/* Executive Directive + Export Bar */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#D4AF37]/30 bg-[#0E172A] p-6 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#E5C158]">
                القرار التنفيذي الصادر · {quadrant.name}
              </p>
              <p className="max-w-3xl text-sm leading-relaxed text-slate-100">{executiveDirective}</p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={exportExecutiveReport}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#070D1B] hover:bg-[#E5C158]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>تقرير عرض تنفيذي (HTML/PDF)</span>
              </button>
              <button
                type="button"
                onClick={exportPlanCsv}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-[#D4AF37]/50"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#E5C158]" />
                <span>شيت Excel (CSV)</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-white/30"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>طباعة</span>
              </button>
            </div>
          </div>

          {/* 90-Day Execution Table */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0E172A]">
            <div className="border-b border-white/10 px-6 py-4">
              <h2 className="font-display text-lg font-bold text-white">
                جدول خطة العمل التنفيذية لـ 90 يوماً (The 90-Day Master Plan)
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                أي خطة ليس لها مسؤول محدد وتاريخ تسليم ومخرج قابل للقياس تتحول سريعاً إلى أمنيات على ورق.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0B1324] text-slate-300">
                    <th className="px-4 py-3 font-semibold">المرحلة الزمنية</th>
                    <th className="px-4 py-3 font-semibold">المبادرة التشغيلية</th>
                    <th className="px-4 py-3 font-semibold">الإجراءات التنفيذية الميدانية</th>
                    <th className="px-4 py-3 font-semibold">المسؤول التنفيذي</th>
                    <th className="px-4 py-3 font-semibold">المخرج المستهدف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {plan90.map((row, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5 font-medium text-[#E5C158]">{row.month}</td>
                      <td className="px-4 py-3.5 font-semibold text-white">{row.initiative}</td>
                      <td className="px-4 py-3.5 leading-relaxed text-slate-300">{row.fieldActions}</td>
                      <td className="px-4 py-3.5 text-slate-200">{row.owner}</td>
                      <td className="px-4 py-3.5 font-medium text-emerald-300">{row.deliverable}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Operational KPIs Table */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0E172A]">
            <div className="border-b border-white/10 px-6 py-4">
              <h2 className="font-display text-lg font-bold text-white">
                لوحة مؤشرات الأداء التشغيلية الحاكمة (Operational KPIs)
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                إيقاع الحوكمة: اجتماع تكتيكي أسبوعي (45 دقيقة) · مراجعة شهرية (90 دقيقة) · إعادة ضبط البوصلة كل ربع سنة.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0B1324] text-slate-300">
                    <th className="px-4 py-3 font-semibold">الإدارة المعنية</th>
                    <th className="px-4 py-3 font-semibold">مؤشر قياس الأداء (KPI)</th>
                    <th className="px-4 py-3 font-semibold">المستهدف الرقمي (Target)</th>
                    <th className="px-4 py-3 font-semibold">دورية المتابعة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {kpis.map((row, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5 font-semibold text-white">{row.department}</td>
                      <td className="px-4 py-3.5 text-slate-300">{row.kpi}</td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#E5C158] tabular-nums">
                        {row.target}
                      </td>
                      <td className="px-4 py-3.5 text-slate-300">{row.cadence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Next Suggested Tools */}
          {nextTools.length > 0 && (
            <div className="rounded-xl border border-white/10 bg-[#0B1324] p-6">
              <h3 className="font-display text-base font-bold text-white">
                الأداة التالية المقترحة لاستكمال الصورة
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                {nextTools.map((t, i) => (
                  <div key={i} className="rounded-lg border border-white/10 bg-[#0E172A] p-4">
                    <p className="font-display text-sm font-bold text-[#E5C158]">{t.tool}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{t.why}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
