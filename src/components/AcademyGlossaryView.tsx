import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Download,
  Eye,
  Loader2,
  Pause,
  Search,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import type { AcademyGuide, AppTab } from "../types";
import { ACADEMY_GUIDES, GLOSSARY_TERMS } from "../data/knowledgeBase";

interface AcademyGlossaryViewProps {
  onNavigate: (tab: AppTab) => void;
}

interface AiTermExplanation {
  term: string;
  englishEquivalent: string;
  category: string;
  simpleExplanation: string;
  realWorldExample: string;
  howToApply: string;
  commonMistake: string;
  relatedTools: string[];
}

const CATEGORIES = [
  "الكل",
  "الاستراتيجية",
  "المالية والموازنة",
  "المبيعات والتسويق",
  "التشغيل وسلاسل الإمداد",
] as const;

export function AcademyGlossaryView({ onNavigate }: AcademyGlossaryViewProps) {
  const [subView, setSubView] = useState<"academy" | "glossary">("academy");
  const [previewGuide, setPreviewGuide] = useState<AcademyGuide | null>(null);

  // Audio Commentary (Gemini 3.8 TTS)
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const [playingGuideId, setPlayingGuideId] = useState<string | null>(null);
  const [audioCache, setAudioCache] = useState<Record<string, string>>({});
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Glossary Search & AI Explainer
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>("الكل");
  const [aiQuery, setAiQuery] = useState("");
  const [aiTone, setAiTone] = useState<"egyptian" | "arabic" | "english">("egyptian");
  const [aiResult, setAiResult] = useState<AiTermExplanation | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const playVoiceCommentary = async (guide: AcademyGuide) => {
    setAudioError("");

    if (playingGuideId === guide.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingGuideId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const playSrc = (src: string) => {
      const audio = new Audio(src);
      audioRef.current = audio;
      audio.onended = () => setPlayingGuideId(null);
      audio.onerror = () => {
        setPlayingGuideId(null);
        setAudioError("تعذر تشغيل الصوت في المتصفح.");
      };
      audio.play().catch(() => {
        setPlayingGuideId(null);
        setAudioError("اضغط مجدداً لتشغيل التعليق الصوتي.");
      });
      setPlayingGuideId(guide.id);
    };

    if (audioCache[guide.id]) {
      playSrc(audioCache[guide.id]);
      return;
    }

    setAudioLoadingId(guide.id);
    try {
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: guide.audioBriefScript }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر توليد التعليق الصوتي.");
      const dataUri = `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`;
      setAudioCache((prev) => ({ ...prev, [guide.id]: dataUri }));
      playSrc(dataUri);
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : "حدث خطأ أثناء تشغيل التعليق الصوتي.");
    } finally {
      setAudioLoadingId(null);
    }
  };

  const askAiGlossary = async () => {
    if (!aiQuery.trim()) {
      setAiError("اكتب أي مصطلح بيزنس أو سؤال إداري تريد شرحه.");
      return;
    }
    setAiLoading(true);
    setAiError("");
    try {
      const res = await fetch("/api/ai/glossary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: aiQuery, tone: aiTone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر شرح المصطلح.");
      setAiResult(data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "حدث خطأ أثناء الشرح.");
    } finally {
      setAiLoading(false);
    }
  };

  const filteredTerms = GLOSSARY_TERMS.filter((t) => {
    const matchCategory = selectedCategory === "الكل" || t.category === selectedCategory;
    const q = searchText.trim().toLowerCase();
    const matchQuery =
      !q ||
      t.term.toLowerCase().includes(q) ||
      t.english.toLowerCase().includes(q) ||
      t.shortDef.toLowerCase().includes(q) ||
      t.egyptianExplain.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header + Sub-Section Switch */}
      <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#E5C158]">
            التعلم المرجعي ومصطلحات السوق · Business Trick Academy
          </p>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            الأكاديمية المرجعية والقاموس التفاعلي
          </h1>
          <p className="max-w-2xl text-sm text-slate-300">
            حمّل الأدلة التطبيقية الشاملة بصيغة PDF لتبقى معك دائماً، استمع للتعليق الصوتي بالعامية المصرية المحترفة، وابحث عن أي مصطلح إداري أو مالي متداول في سوق العمل.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-[#0E172A] p-1">
          <button
            type="button"
            onClick={() => setSubView("academy")}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              subView === "academy"
                ? "bg-[#D4AF37] text-[#070D1B]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            الأدلة التعليمية (PDF)
          </button>
          <button
            type="button"
            onClick={() => setSubView("glossary")}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              subView === "glossary"
                ? "bg-[#D4AF37] text-[#070D1B]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            قاموس البيزنس الذكي
          </button>
        </div>
      </div>

      {/* SECTION A: ACADEMY & DOWNLOADABLE PDF GUIDES */}
      {subView === "academy" && (
        <div className="space-y-8">
          {audioError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{audioError}</span>
            </div>
          )}

          <div className="space-y-8">
            {ACADEMY_GUIDES.map((guide, index) => {
              const isPlaying = playingGuideId === guide.id;
              const isLoadingAudio = audioLoadingId === guide.id;

              return (
                <article
                  key={guide.id}
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#0E172A]"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Artwork Cover */}
                    <div className="relative lg:col-span-4">
                      <img
                        src={guide.coverImage}
                        alt={guide.title}
                        referrerPolicy="no-referrer"
                        className="h-64 w-full object-cover lg:h-full"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070D1B]/95 via-[#070D1B]/55 to-transparent p-5">
                        <p className="font-mono text-xs text-[#E5C158]">
                          0{index + 1}. {guide.englishTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-300">
                          {guide.author} · {guide.pages} شريحة · PDF
                        </p>
                      </div>
                    </div>

                    {/* Details + Highlights + Download + Audio */}
                    <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
                      <div className="space-y-5">
                        <div>
                          <p className="text-xs text-slate-400">
                            {guide.category} · متاح للتحميل المجاني والاحتفاظ
                          </p>
                          <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                            {guide.title}
                          </h2>
                          <p className="mt-2 text-sm leading-relaxed text-slate-300">
                            {guide.subtitle}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 border-t border-white/10 pt-4 md:grid-cols-2">
                          <div>
                            <h3 className="font-display text-xs font-bold text-[#E5C158]">
                              ماذا ستتعلم داخل هذا الدليل؟
                            </h3>
                            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
                              {guide.highlights.map((h, i) => (
                                <li key={i}>• {h}</li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h3 className="font-display text-xs font-bold text-[#E5C158]">
                              القواعد الذهبية المستخلصة:
                            </h3>
                            <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-200">
                              {guide.goldenRules.map((rule, i) => (
                                <li
                                  key={i}
                                  className="rounded-lg border border-white/10 bg-[#070D1B] p-2.5"
                                >
                                  {rule}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      {/* Primary Action Strip: Download PDF + Read Online + Egyptian Audio Commentary + Open Engine */}
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <a
                            href={guide.pdfUrl}
                            download={guide.downloadFilename}
                            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#D4AF37] px-4 py-2.5 text-xs font-bold text-[#070D1B] transition-colors hover:bg-[#E5C158]"
                          >
                            <Download className="h-4 w-4" />
                            <span>تحميل الملف الكامل (PDF)</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => setPreviewGuide(guide)}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#070D1B] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-white/30 hover:text-white"
                          >
                            <Eye className="h-4 w-4 text-[#E5C158]" />
                            <span>تصفح الدليل هنا</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => playVoiceCommentary(guide)}
                            disabled={isLoadingAudio}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-2.5 text-xs font-semibold text-[#E5C158] hover:bg-[#D4AF37]/20 disabled:opacity-60"
                          >
                            {isLoadingAudio ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>جارٍ تجهيز الصوت...</span>
                              </>
                            ) : isPlaying ? (
                              <>
                                <Pause className="h-4 w-4" />
                                <span>إيقاف الشرح الصوتي</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-4 w-4" />
                                <span>شرح صوتي بالعامية المصرية</span>
                              </>
                            )}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onNavigate(guide.linkedTab)}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#E5C158] hover:text-[#F8E7A1]"
                        >
                          <span>{guide.linkedToolLabel}</span>
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Upcoming Guides Notice */}
          <div className="rounded-xl border border-white/10 bg-[#0B1324] p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  الأدلة القادمة في مكتبة Business Trick
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  جاري إعداد الأدلة الشاملة القادمة: القوى الخمس لبورتر (Porter&apos;s 5 Forces) · تحليل PESTEL · سلسلة القيمة (Value Chain) · استراتيجيات التوسع في الأسواق · الدليل الشامل لمؤشرات الأداء (KPIs). وحتى صدور ملفاتها، يمكنك تطبيقها الآن مباشرة عبر المستشار الذكي.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("consultant")}
                className="shrink-0 whitespace-nowrap rounded-lg border border-[#D4AF37]/40 px-4 py-2 text-xs font-semibold text-[#E5C158] hover:bg-[#D4AF37]/10"
              >
                طبّقها الآن في المستشار الذكي
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION B: INTERACTIVE BUSINESS GLOSSARY & AI EXPLAINER */}
      {subView === "glossary" && (
        <div className="space-y-8">
          {/* AI Ask Any Business Term */}
          <section className="rounded-xl border border-[#D4AF37]/30 bg-[#0E172A] p-6 space-y-4">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  اسأل عن أي مصطلح بيزنس أو عبارة في وصف وظيفي
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  اكتب أي مصطلح سمعته في السوق أو في اجتماع أو مقابلة عمل، واختر لغة وأسلوب الشرح المناسب لك.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1 rounded-lg bg-[#070D1B] p-1">
                {(
                  [
                    { id: "egyptian" as const, label: "عامية مصرية محترفة" },
                    { id: "arabic" as const, label: "عربي فصيح مبسط" },
                    { id: "english" as const, label: "English" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAiTone(t.id)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      aiTone === t.id
                        ? "bg-[#D4AF37] text-[#070D1B]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    askAiGlossary();
                  }
                }}
                placeholder="مثال: يعني إيه EBITDA؟ أو إيه الفرق بين GTM و Marketing Plan؟ أو مصطلح Burn Rate..."
                className="w-full rounded-lg border border-white/15 bg-[#070D1B] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
              />
              <button
                type="button"
                onClick={askAiGlossary}
                disabled={aiLoading}
                className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#070D1B] hover:bg-[#E5C158] disabled:opacity-60"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جارٍ الشرح...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>اشرح المصطلح</span>
                  </>
                )}
              </button>
            </div>

            {aiError && <p className="text-xs text-rose-400">{aiError}</p>}

            {aiResult && (
              <div className="mt-4 space-y-4 rounded-xl border border-white/10 bg-[#070D1B] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#E5C158]">{aiResult.term}</h3>
                    <p className="font-mono text-xs text-slate-400">
                      {aiResult.englishEquivalent} · {aiResult.category}
                    </p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-100">{aiResult.simpleExplanation}</p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-lg border border-white/10 bg-[#0E172A] p-3.5">
                    <p className="text-xs font-bold text-[#E5C158]">مثال من أرض الواقع</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {aiResult.realWorldExample}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#0E172A] p-3.5">
                    <p className="text-xs font-bold text-emerald-400">كيف تستخدمه في شغلك؟</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {aiResult.howToApply}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#0E172A] p-3.5">
                    <p className="text-xs font-bold text-rose-300">خطأ شائع احذره</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {aiResult.commonMistake}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Curated Searchable Glossary */}
          <section className="space-y-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="relative w-full lg:max-w-sm">
                <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="ابحث داخل القاموس المرجعي..."
                  className="w-full rounded-lg border border-white/15 bg-[#0E172A] py-2.5 pr-10 pl-4 text-xs text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#0E172A] p-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedCategory === cat
                        ? "bg-[#D4AF37] font-semibold text-[#070D1B]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredTerms.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#0E172A] p-8 text-center">
                <BookOpen className="mx-auto h-8 w-8 text-slate-500" />
                <p className="mt-3 text-sm text-slate-300">
                  لم نجد هذا المصطلح في القائمة الأساسية — اكتبه في صندوق «اسأل عن أي مصطلح» بالأعلى ليشرحه لك المستشار الذكي فوراً.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {filteredTerms.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0E172A] p-5 space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2 text-xs text-slate-400">
                        <span>{item.category}</span>
                        <span className="font-mono text-[#E5C158]">{item.english}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-white">{item.term}</h3>
                      <p className="text-xs leading-relaxed text-slate-300">{item.shortDef}</p>
                      <div className="rounded-lg border border-white/5 bg-[#070D1B] p-3 text-xs leading-relaxed text-slate-200">
                        <strong className="text-[#E5C158]">ببساطة في السوق: </strong>
                        {item.egyptianExplain}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400">
                      <span>مثال: {item.example}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Embedded PDF Reader Modal */}
      {previewGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={previewGuide.title}
        >
          <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#070D1B]">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#0E172A] px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate font-display text-sm font-bold text-white sm:text-base">
                  {previewGuide.title}
                </h3>
                <p className="text-xs text-slate-400">
                  {previewGuide.author} · {previewGuide.pages} شريحة
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <a
                  href={previewGuide.pdfUrl}
                  download={previewGuide.downloadFilename}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#D4AF37] px-3.5 py-2 text-xs font-bold text-[#070D1B] hover:bg-[#E5C158]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>تحميل PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewGuide(null)}
                  aria-label="إغلاق المعاينة"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:border-white/30 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              src={previewGuide.pdfUrl}
              title={previewGuide.title}
              className="h-full w-full flex-1 bg-[#0B1324]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
