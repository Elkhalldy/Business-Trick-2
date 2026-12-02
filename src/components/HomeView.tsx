import { useState, type FormEvent } from "react";
import { ArrowLeft, Compass, CheckCircle2, Download, ExternalLink } from "lucide-react";
import type { AppTab, ConsultantPreset } from "../types";
import { ACADEMY_GUIDES, BRAND_ASSETS, TOOL_UNIVERSE } from "../data/knowledgeBase";

interface HomeViewProps {
  onNavigate: (tab: AppTab) => void;
  onLaunchPreset: (preset: ConsultantPreset) => void;
}

const METHODOLOGY_STEPS: {
  num: string;
  title: string;
  summary: string;
  outcome: string;
  tab: AppTab;
  actionLabel: string;
}[] = [
  {
    num: "01",
    title: "اكتب مشكلتك ودع النظام يرسم المسار",
    summary:
      "مش لازم تكون عارف اسم الأداة الإدارية؛ اكتب التحدي أو فكرة المشروع، وسيتولى المستشار الذكي طرح الأسئلة الكاشفة وترشيح التسلسل الصحيح من كل أدوات البيزنس.",
    outcome: "تشخيص مخصص + تسلسل أدوات + خطة 90 يوم",
    tab: "consultant",
    actionLabel: "افتح المستشار الذكي",
  },
  {
    num: "02",
    title: "المحرك الاستراتيجي: SWOT ثم TOWS ثم SPACE",
    summary:
      "طبّق المنهجية الصارمة: افصل بيتك الداخلي عن السوق، فلتر نقاط القوة بقاعدة باريتو 80/20، ولّد بدائل TOWS، واحسم الاتجاه على بوصلة الأرقام SPACE Matrix.",
    outcome: "بوصلة رقمية (X, Y) + لوحة مؤشرات KPIs",
    tab: "strategy",
    actionLabel: "ابدأ المحرك الاستراتيجي",
  },
  {
    num: "03",
    title: "محرك الموازنة والأرقام وكاشف فخ السيولة",
    summary:
      "احسب تارجت المبيعات بطريقة عكسية من العائد المطلوب (ROI)، طبّق فلتر الواقعية (70%–80%)، قِس طاقة فريق المبيعات، واكشف فجوة السيولة قبل وقوعها.",
    outcome: "تارجت واقعي + معادلة CAC/LTV + إنقاذ الكاش",
    tab: "budget",
    actionLabel: "افتح محرك الموازنة",
  },
  {
    num: "04",
    title: "الأكاديمية المرجعية والقاموس التفاعلي",
    summary:
      "حمّل الأدلة التطبيقية الشاملة بصيغة PDF لتبقى معك كمرجع دائم، استمع للتعليق الصوتي بالعامية المصرية المحترفة، وابحث عن أي مصطلح بيزنس فوراً.",
    outcome: "ملفات PDF للتحميل + شرح صوتي + قاموس فوري",
    tab: "academy",
    actionLabel: "تصفح الأكاديمية والقاموس",
  },
];

const AUDIENCE_PRESETS: {
  role: string;
  pain: string;
  preset: ConsultantPreset;
}[] = [
  {
    role: "صاحب شركة أو إدارة عليا",
    pain: "نمو المبيعات متوقف، أو الأرباح الدفترية جيدة لكن السيولة في البنك مضغوطة وتحتاج إعادة هيكلة وموازنة.",
    preset: {
      entityType: "شركة قائمة / إعادة هيكلة",
      sector: "تجارة وتوزيع أو خدمات شركات",
      salesModel: "B2B",
      problem:
        "الشركة تحقق مبيعات جيدة لكن نواجه بطء تحصيل المستحقات وتكدس جزء من المخزون وتضارب بين وعود المبيعات وطاقة التشغيل، ونريد خطة إعادة هيكلة وموازنة واقعية.",
    },
  },
  {
    role: "مدير معرض أو مسؤول مستودع",
    pain: "ضيق مساحة التخزين أو بطء التحميل ومنافسة حرق أسعار في نفس المنطقة وتريد خطة ميدانية فورية.",
    preset: {
      entityType: "إدارة أو فرع (معرض / مستودع)",
      sector: "التجزئة والمعارض وسلاسل الإمداد",
      salesModel: "B2C",
      problem:
        "أدير فرعاً ومعرضاً ولدينا منافس قريب يحرق الأسعار، مع نقص متكرر في الأصناف سريعة الدوران وتأخر التوريد من المستودع الرئيسي، وأريد خطة عملية لرفع المبيعات وضبط المخزون.",
    },
  },
  {
    role: "رائد أعمال يطلق مشروعاً جديداً",
    pain: "لديك فكرة مشروع وتريد دراسة جدوى عملية، خطة سوق ومبيعات (GTM)، وتحديد نقطة التعادل ورأس المال.",
    preset: {
      entityType: "شركة ناشئة / مشروع جديد",
      sector: "تجارة إلكترونية أو خدمات مهنية",
      salesModel: "B2C",
      problem:
        "أخطط لإطلاق مشروع جديد وأحتاج دراسة جدوى مبدئية، تحديد القيمة المضافة للعميل، خطة التسويق والمبيعات، والموازنة اللازمة للوصول لنقطة التعادل في أول سنة.",
    },
  },
  {
    role: "محترف يخطط لمساره المهني",
    pain: "تريد تشخيص مهاراتك بصدق بعيداً عن العاطفة وتحديد الفجوات المطلوبة للترقي أو الانتقال لدور قيادي.",
    preset: {
      entityType: "مسار شخصي ومهني",
      sector: "الإدارة والمبيعات والتشغيل",
      salesModel: "عام",
      problem:
        "أريد عمل تحليل شخصي ومهني شامل لتحديد نقاط قوتي الحقيقية وسد الفجوات المهارية في التحليل المالي والذكاء الاصطناعي للانتقال لمنصب قيادي خلال 12 شهراً.",
    },
  },
];

export function HomeView({ onNavigate, onLaunchPreset }: HomeViewProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [serviceType, setServiceType] = useState<"advisory" | "ai-agents">("advisory");
  const [contactName, setContactName] = useState("");
  const [contactOrg, setContactOrg] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactBrief, setContactBrief] = useState("");
  const [formError, setFormError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!contactName.trim() || !contactEmail.trim() || !contactBrief.trim()) {
      setFormError("يرجى استكمال الاسم والبريد الإلكتروني أو رقم التواصل وتفاصيل الطلب.");
      return;
    }
    const isValidContact =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim()) ||
      /^[+\d\s()-]{8,}$/.test(contactEmail.trim());
    if (!isValidContact) {
      setFormError("يرجى إدخال بريد إلكتروني صحيح أو رقم هاتف/واتساب صالح.");
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Opening Hero — Immediate Orientation ("أنت هنا ليه وهتستفيد إيه؟") */}
      <section className="border-b border-white/10 pt-10 pb-14 lg:pt-14 lg:pb-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Editorial Value Proposition */}
            <div className="flex flex-col justify-between space-y-8 lg:col-span-6">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wide text-[#E5C158]">
                  Management Business Solution · منهجية أحمد الخالدي
                </p>

                <h1 className="font-display text-3xl font-extrabold leading-[1.22] tracking-tight text-white sm:text-4xl lg:text-[3rem]">
                  حوّل قرارات البيزنس من التخمين إلى تشخيص وأرقام وخطة تنفيذ
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  منصة <strong className="font-semibold text-white">Business Trick</strong> تجمع لك أدوات التحليل الاستراتيجي، محرك الموازنة والسيولة، المستشار الذكي، وأدلة التعلم التطبيقية في مسار واحد مرتب — سواء كنت تدير شركة، فرعاً، مستودعاً، تبدأ مشروعك الأول، أو تخطط لمسارك المهني.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate("consultant")}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#070D1B] transition-colors duration-150 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158]"
                  >
                    <span>ابدأ تشخيص مشكلتك الآن</span>
                    <ArrowLeft className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate("academy")}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-slate-200 transition-colors duration-150 hover:border-[#D4AF37]/50 hover:text-white"
                  >
                    <Download className="h-4 w-4 text-[#E5C158]" />
                    <span>تحميل الأدلة التعليمية (PDF)</span>
                  </button>
                </div>

                <p className="text-xs leading-relaxed text-slate-400">
                  الوضوح يصنع السرعة · الأرقام تنهي الجدال · الانضباط في التنفيذ هو الفارق الحقيقي
                </p>
              </div>
            </div>

            {/* Hero Focal Visual */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[290px] overflow-hidden rounded-xl border border-white/10 bg-[#0E172A]">
                {!heroImgError ? (
                  <img
                    src={BRAND_ASSETS.heroCompass}
                    alt="بوصلة القرار الاستراتيجي لمنصة Business Trick"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[290px] flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0E172A] to-[#070D1B] p-8 text-center">
                    <Compass className="h-12 w-12 text-[#D4AF37]" />
                    <p className="font-display text-lg font-bold text-white">بوصلة القرار الاستراتيجي</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070D1B]/95 via-[#070D1B]/60 to-transparent p-6">
                  <p className="font-display text-sm font-semibold text-[#E5C158]">
                    القاعدة الذهبية في Business Trick
                  </p>
                  <p className="mt-1 text-sm text-slate-200">
                    «مش كل اللي بيحط خطة بينجح.. بس مفيش حد نجح واستمر من غير ما يفهم واقعه صح ويحول قراراته لأرقام.»
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Quantitative Proof Strip (Grounded directly in Ahmed's Case Studies) */}
          <div className="mt-12 grid grid-cols-1 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#0E172A]/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-x-reverse">
            <div className="p-5">
              <p className="font-mono text-2xl font-semibold text-[#E5C158] tabular-nums">
                6 ساعات
              </p>
              <p className="mt-1 text-sm font-medium text-white">زمن اعتماد عروض الأسعار</p>
              <p className="mt-0.5 text-xs text-slate-400">تقليص فعلي من 4 أيام عبر تفويض الصلاحيات</p>
            </div>
            <div className="p-5">
              <p className="font-mono text-2xl font-semibold text-[#E5C158] tabular-nums">
                &lt; 5%
              </p>
              <p className="mt-1 text-sm font-medium text-white">نسبة المخزون الراكد</p>
              <p className="mt-0.5 text-xs text-slate-400">خفض من 18% وتسييل 40% في أول 30 يوماً</p>
            </div>
            <div className="p-5">
              <p className="font-mono text-2xl font-semibold text-[#E5C158] tabular-nums">
                45 يوماً
              </p>
              <p className="mt-1 text-sm font-medium text-white">متوسط فترة التحصيل (DSO)</p>
              <p className="mt-0.5 text-xs text-slate-400">بدلاً من 75 يوماً لسد فخ السيولة النقدية</p>
            </div>
            <div className="p-5">
              <p className="font-mono text-2xl font-semibold text-[#E5C158] tabular-nums">
                95%+
              </p>
              <p className="mt-1 text-sm font-medium text-white">التسليم الكامل في الموعد (OTIF)</p>
              <p className="mt-0.5 text-xs text-slate-400">ميزة تنافسية تحمي الهامش ضد حرق الأسعار</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Organized Platform Roadmap (Clear, Sequential, Zero Chaos) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl space-y-3">
          <p className="text-xs font-medium text-[#E5C158]">خريطة العمل داخل المنصة</p>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            أربع محطات مرتبة تأخذك من المشكلة إلى التنفيذ
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            بدلاً من التشتت بين ملفات متفرقة ونظريات أكاديمية معقدة، كل قسم هنا يكمل القسم الذي يليه بتسلسل إداري واضح.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {METHODOLOGY_STEPS.map((step) => (
            <div
              key={step.num}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0E172A] p-6 transition-colors duration-150 hover:border-[#D4AF37]/40"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono text-sm font-semibold text-[#E5C158]">{step.num}.</span>
                  <span>{step.outcome}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-white">{step.title}</h3>
                <p className="text-sm leading-relaxed text-slate-300">{step.summary}</p>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate(step.tab)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#E5C158] transition-colors hover:text-[#F8E7A1]"
                >
                  <span>{step.actionLabel}</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Full Universe of Supported Frameworks */}
        <div className="mt-10 rounded-xl border border-white/10 bg-[#0B1324] p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 md:flex-row md:items-center">
            <div>
              <h3 className="font-display text-base font-bold text-white">
                الأدوات والمنهجيات المدعومة داخل المحرك والمستشار الذكي
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                لا نكتفي بأداة واحدة؛ النظام يرشح ويطبق التسلسل الأنسب لحالتك من علوم الإدارة والتشغيل والمالية.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("consultant")}
              className="shrink-0 whitespace-nowrap text-sm font-semibold text-[#E5C158] hover:text-[#F8E7A1]"
            >
              اختر أداتك مع المستشار ←
            </button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-xs sm:grid-cols-3 lg:grid-cols-4">
            {TOOL_UNIVERSE.map((tool) => (
              <div key={tool.name} className="flex items-baseline justify-between gap-2 border-b border-white/5 pb-2">
                <span className="font-medium text-slate-200">{tool.ar}</span>
                <span className="font-mono text-[11px] text-slate-400">{tool.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Direct Start by Persona ("المنصة دي لمين؟") */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl space-y-2">
          <p className="text-xs font-medium text-[#E5C158]">بداية سريعة حسب موقعك</p>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            اختر حالتك وابدأ فوراً بسيناريو جاهز للتخصيص
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {AUDIENCE_PRESETS.map((item) => (
            <button
              key={item.role}
              type="button"
              onClick={() => onLaunchPreset(item.preset)}
              className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0E172A] p-5 text-right transition-colors duration-150 hover:border-[#D4AF37]/50 hover:bg-[#131F38]"
            >
              <div className="space-y-2.5">
                <p className="text-xs text-slate-400">{item.preset.salesModel} · {item.preset.entityType}</p>
                <h3 className="font-display text-base font-bold text-white group-hover:text-[#E5C158]">
                  {item.role}
                </h3>
                <p className="text-xs leading-relaxed text-slate-300">{item.pain}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5C158]">
                <span>تشخيص هذه الحالة</span>
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Featured Downloadable Academy Guides Preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#E5C158]">أكاديمية Business Trick</p>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              الأدلة التطبيقية الجاهزة للتحميل والاحتفاظ بها
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("academy")}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#E5C158] hover:text-[#F8E7A1]"
          >
            <span>عرض الأكاديمية والشرح الصوتي والقاموس</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {ACADEMY_GUIDES.map((guide) => (
            <div
              key={guide.id}
              className="overflow-hidden rounded-xl border border-white/10 bg-[#0E172A]"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <img
                    src={guide.coverImage}
                    alt={guide.title}
                    referrerPolicy="no-referrer"
                    className="h-48 w-full object-cover sm:h-full"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:col-span-7">
                  <div className="space-y-2.5">
                    <p className="text-xs text-slate-400">
                      {guide.category} · {guide.pages} شريحة · PDF
                    </p>
                    <h3 className="font-display text-lg font-bold leading-snug text-white">
                      {guide.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-300">{guide.subtitle}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                    <a
                      href={guide.pdfUrl}
                      download={guide.downloadFilename}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#070D1B] hover:bg-[#E5C158]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>تحميل الدليل (PDF)</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onNavigate("academy")}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-300 hover:text-white"
                    >
                      <span>التفاصيل والشرح الصوتي</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Enterprise AI Agents Transformation & Direct Advisory Request */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 rounded-xl border border-white/10 bg-[#0E172A] p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <p className="text-xs font-medium text-[#E5C158]">الخدمات المتقدمة للشركات ورواد الأعمال</p>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              حوّل شركتك للعمل بالذكاء الاصطناعي أو احجز استشارة تنفيذية مباشرة
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              بالإضافة إلى الأدوات التفاعلية المجانية، نوفر مسارين مخصصين للشركات التي تريد نقل التنفيذ لمستوى مؤسسي كامل:
            </p>

            <div className="space-y-4 pt-2">
              <div className="border-t border-white/10 pt-4">
                <h3 className="font-display text-base font-bold text-white">
                  01. أتمتة شركتك بفرق موظفي الذكاء الاصطناعي (AI Agents)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  بالتعاون مع شريكنا التقني المتخصص، نصمم ونبني لك وكلاء ذكاء اصطناعي (AI Agents) لكل قسم — المبيعات، التسويق، خدمة العملاء، ومتابعة المهام — بصلاحيات واضحة وربط مباشر مع أنظمة شركتك.
                </p>
              </div>
              <div className="border-t border-white/10 pt-4">
                <h3 className="font-display text-base font-bold text-white">
                  02. استشارة إدارية ومالية مباشرة مع أحمد الخالدي
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  جلسات تشخيص وإعادة هيكلة وبناء موازنات سنوية وخطط توسع ميدانية للشركات والمعارض والمستودعات بمتابعة تنفيذية ونتائج مقاسة.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            {submitted ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-8 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                <h3 className="mt-4 font-display text-xl font-bold text-white">
                  تم استلام طلبك بنجاح
                </h3>
                <p className="mt-2 max-w-md text-sm text-slate-300">
                  شكراً يا {contactName}. تم تسجيل طلب{" "}
                  {serviceType === "ai-agents"
                    ? "تحويل الشركة بموظفي الذكاء الاصطناعي (AI Agents)"
                    : "الاستشارة التنفيذية المباشرة مع أحمد الخالدي"}
                  ، وسيتم التواصل معك عبر {contactEmail} خلال 24 ساعة عمل.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setContactBrief("");
                  }}
                  className="mt-6 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/30"
                >
                  إرسال طلب آخر
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div className="flex gap-1 rounded-lg bg-[#070D1B] p-1">
                  <button
                    type="button"
                    onClick={() => setServiceType("advisory")}
                    className={`flex-1 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                      serviceType === "advisory"
                        ? "bg-[#D4AF37] text-[#070D1B]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    استشارة مباشرة مع أحمد الخالدي
                  </button>
                  <button
                    type="button"
                    onClick={() => setServiceType("ai-agents")}
                    className={`flex-1 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                      serviceType === "ai-agents"
                        ? "bg-[#D4AF37] text-[#070D1B]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    أتمتة الشركة بـ AI Agents
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      الاسم الكامل
                    </label>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="مثال: م. خالد المنصور"
                      className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      الشركة / النشاط (اختياري)
                    </label>
                    <input
                      type="text"
                      value={contactOrg}
                      onChange={(e) => setContactOrg(e.target.value)}
                      placeholder="مثال: شركة الرواد للتوريدات"
                      className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    البريد الإلكتروني أو رقم الواتساب
                  </label>
                  <input
                    type="text"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="name@company.com أو +966 / +20..."
                    className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    وصف مختصر للاحتياج أو الأقسام المطلوب تطويرها
                  </label>
                  <textarea
                    rows={3}
                    value={contactBrief}
                    onChange={(e) => setContactBrief(e.target.value)}
                    placeholder={
                      serviceType === "ai-agents"
                        ? "مثال: نريد أتمتة الرد على عملاء المبيعات ومتابعة عروض الأسعار وربطها مع فريق المعارض..."
                        : "مثال: نحتاج بناء موازنة العام القادم ومعالجة فجوة التحصيل وإعادة هيكلة فريق المبيعات..."
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                {formError && <p className="text-xs text-rose-400">{formError}</p>}

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#D4AF37] px-5 py-3 text-sm font-bold text-[#070D1B] transition-colors hover:bg-[#E5C158]"
                >
                  {serviceType === "ai-agents"
                    ? "طلب عرض تصميم موظفي الذكاء الاصطناعي"
                    : "إرسال طلب الاستشارة التنفيذية"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
