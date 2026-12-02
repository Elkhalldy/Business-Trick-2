import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { BUSINESS_TRICK_DNA } from "./server/dna.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_TEXT = "gemini-4-hydrogen";
const MODEL_TTS = "gemini-3.8-flash-lite-tts";

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY") || raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED")) {
    return {
      status: 500,
      message: "تعذر الاتصال بمحرك الذكاء الاصطناعي. يرجى التأكد من تفعيل مفتاح GEMINI_API_KEY في إعدادات التطبيق.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: "تم تجاوز الحد المسموح حالياً من الطلبات. يرجى المحاولة مجدداً بعد لحظات.",
    };
  }
  return {
    status: 500,
    message: `حدث خطأ أثناء معالجة التحليل: ${raw}`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "4mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "Business Trick API" });
  });

  // 1. Smart Consultant & Multi-Framework Problem Diagnostician
  app.post("/api/ai/diagnose", async (req, res) => {
    try {
      const {
        mode = "questions",
        problem = "",
        entityType = "شركة قائمة",
        sector = "",
        country = "السعودية / مصر / الخليج",
        salesModel = "B2B",
        extraContext = "",
        qaPairs = [],
        preferredTool = "",
      } = req.body ?? {};

      if (!String(problem).trim()) {
        return res.status(400).json({ error: "يرجى كتابة وصف المشكلة أو الفكرة أو الهدف أولاً." });
      }

      const ai = getAiClient();

      if (mode === "questions") {
        const prompt = `
حالة المستخدم الجديدة:
- طبيعة الكيان: ${entityType}
- القطاع / النشاط: ${sector || "غير محدد بعد"}
- الدولة / السوق: ${country}
- نموذج البيع: ${salesModel}
- الأداة المفضلة (إن اختارها العميل): ${preferredTool || "لم يحدد — اترك للنظام اقتراح التسلسل الأمثل"}
- وصف المشكلة أو الفكرة أو الاحتياج: ${problem}
- بيانات أو روابط أو ملاحظات إضافية من العميل: ${extraContext || "لا يوجد"}

المطلوب:
1. قدم تشخيصاً أولياً موجزاً جداً (سطرين) يوضح فهمك العميق للموقف.
2. رشح التسلسل الصحيح لأدوات البيزنس المناسبة لهذه الحالة تحديداً (مثلاً SWOT -> TOWS -> SPACE، أو Budget & Cash Flow، أو Porter's 5 Forces، أو PESTEL، أو Value Chain، أو OKR، أو Ansoff، أو GTM، أو Sales Plan & Forecasting، أو Feasibility Study، أو BPMN، أو Restructuring). ووضح هل للأداة دليل متوفر حالياً في أكاديمية Business Trick أم لا (الدليلان المتوفران هما guideId: "swot-tows-space" و guideId: "corporate-budgeting").
3. اطرح 5 أسئلة تشخيصية ذكية ومحددة جداً ومبنية على القطاع والسوق والمشكلة حتى نستطيع بناء الخطة التنفيذية والأرقام بدقة في الخطوة التالية.
`;

        const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: prompt,
          config: {
            systemInstruction: BUSINESS_TRICK_DNA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                initialInsight: { type: Type.STRING },
                recommendedTools: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      order: { type: Type.INTEGER },
                      toolName: { type: Type.STRING },
                      englishName: { type: Type.STRING },
                      whyNow: { type: Type.STRING },
                      academyGuideId: { type: Type.STRING, description: "Either 'swot-tows-space', 'corporate-budgeting', or ''" },
                    },
                    required: ["order", "toolName", "englishName", "whyNow", "academyGuideId"],
                  },
                },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      question: { type: Type.STRING },
                      hint: { type: Type.STRING },
                    },
                    required: ["id", "question", "hint"],
                  },
                },
              },
              required: ["initialInsight", "recommendedTools", "questions"],
            },
          },
        });

        return res.json(JSON.parse((response.text ?? "{}").trim()));
      }

      // Mode === "blueprint"
      const formattedQA = Array.isArray(qaPairs) && qaPairs.length > 0
        ? qaPairs.map((q: { question: string; answer: string }, idx: number) => `${idx + 1}. س: ${q.question}\n   ج: ${q.answer || "لم يجب"}`).join("\n")
        : "لا توجد إجابات إضافية — اعتمد على الوصف الأساسي مع افتراضات مهنية واضحة.";

      const blueprintPrompt = `
قم ببناء "خطة عمل استراتيجية وتنفيذية كاملة" (Executive Blueprint) بناءً على منهجية Business Trick لأحمد الخالدي:
- طبيعة الكيان: ${entityType}
- القطاع: ${sector || "عام"}
- السوق / الدولة: ${country}
- نموذج البيع: ${salesModel}
- الأداة المفضلة: ${preferredTool || "التسلسل الأمثل حسب الحالة"}
- وصف المشكلة / المشروع: ${problem}
- بيانات وملاحظات إضافية: ${extraContext || "لا يوجد"}
- إجابات العميل على الأسئلة التشخيصية:
${formattedQA}

تأكد أن المخرجات عملية وقابلة للتنفيذ فوراً (ليست كلاماً نظرياً عاماً)، وتشمل:
- ملخص تنفيذي حاسم.
- مصفوفة الأدوات والتسلسل التطبيقي مع مخرجات عملية لكل أداة مطبّقة على حالة العميل.
- استراتيجية المبيعات والقنوات والتسويق المناسبة لنموذج (${salesModel}).
- تحذيرات مالية وسيولة (Cash Flow & Financial Red Flags).
- خطة الـ 90 يوم التنفيذية (الشهر 1، الشهر 2، الشهر 3) بمسؤول تنفيذي ومخرج ملموس.
- لوحة مؤشرات الأداء (KPIs) بمستهدف رقمي ودورية متابعة (أسبوعي/شهري).
- ترشيحات تعلم إضافية (الأدلة المتاحة في أكاديمية Business Trick + كتب أو مواضيع خارجية).
`;

      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: blueprintPrompt,
        config: {
          systemInstruction: BUSINESS_TRICK_DNA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              executiveSummary: { type: Type.STRING },
              strategicDirection: { type: Type.STRING },
              appliedFrameworks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    step: { type: Type.INTEGER },
                    toolName: { type: Type.STRING },
                    keyFindings: { type: Type.ARRAY, items: { type: Type.STRING } },
                    actionableOutput: { type: Type.STRING },
                    academyGuideId: { type: Type.STRING },
                  },
                  required: ["step", "toolName", "keyFindings", "actionableOutput", "academyGuideId"],
                },
              },
              salesAndMarketingChannel: {
                type: Type.OBJECT,
                properties: {
                  targetAudience: { type: Type.STRING },
                  channels: { type: Type.ARRAY, items: { type: Type.STRING } },
                  valueProposition: { type: Type.STRING },
                  quickWin30Days: { type: Type.STRING },
                },
                required: ["targetAudience", "channels", "valueProposition", "quickWin30Days"],
              },
              plan90Days: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phase: { type: Type.STRING },
                    initiative: { type: Type.STRING },
                    actions: { type: Type.STRING },
                    owner: { type: Type.STRING },
                    deliverable: { type: Type.STRING },
                  },
                  required: ["phase", "initiative", "actions", "owner", "deliverable"],
                },
              },
              kpis: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    department: { type: Type.STRING },
                    metric: { type: Type.STRING },
                    target: { type: Type.STRING },
                    cadence: { type: Type.STRING },
                  },
                  required: ["department", "metric", "target", "cadence"],
                },
              },
              financialWarnings: { type: Type.ARRAY, items: { type: Type.STRING } },
              learningRecommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    type: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ["title", "type", "reason"],
                },
              },
            },
            required: [
              "title",
              "executiveSummary",
              "strategicDirection",
              "appliedFrameworks",
              "salesAndMarketingChannel",
              "plan90Days",
              "kpis",
              "financialWarnings",
              "learningRecommendations",
            ],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? "{}").trim()));
    } catch (err) {
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. Strategic Engine AI Assist (SWOT Helper, Pareto Filter, TOWS + SPACE + 90-Day Plan)
  app.post("/api/ai/strategy-assist", async (req, res) => {
    try {
      const { action, context = {}, swot = {}, paretoMode = true, space = {} } = req.body ?? {};
      const ai = getAiClient();

      if (action === "questions") {
        const prompt = `
المستخدم يريد بناء مصفوفة SWOT لكنه يحتاج أسئلة كاشفة تساعده على استخراج العناصر الحقيقية بأرقام وحقائق دون كلام إنشائي.
بيانات المستخدم:
- نطاق التحليل: ${context.scope || "شركة"}
- القطاع: ${context.sector || "عام"}
- البلد / السوق: ${context.market || "الشرق الأوسط"}
- تفاصيل الحالة: ${context.details || "لم تذكر تفاصيل إضافية"}

قدم 3 أسئلة كاشفة حادة ومحددة لكل ركن من أركان SWOT (القوة S، الضعف W، الفرص O، التهديدات T) مع مثال عملي قصير ومقنع لكل ركن يناسب قطاعه.
`;
        const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: prompt,
          config: {
            systemInstruction: BUSINESS_TRICK_DNA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                strengthsQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknessesQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                opportunitiesQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                threatsQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                suggestedDraft: {
                  type: Type.OBJECT,
                  properties: {
                    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                    opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                    threats: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ["strengths", "weaknesses", "opportunities", "threats"],
                },
              },
              required: [
                "strengthsQuestions",
                "weaknessesQuestions",
                "opportunitiesQuestions",
                "threatsQuestions",
                "suggestedDraft",
              ],
            },
          },
        });
        return res.json(JSON.parse((response.text ?? "{}").trim()));
      }

      if (action === "audit_and_pareto") {
        const prompt = `
قم بمراجعة وتدقيق عناصر SWOT التي أدخلها المستخدم وفق منهجية Business Trick:
- نطاق التحليل: ${context.scope || "شركة"} | القطاع: ${context.sector || "عام"} | التفاصيل: ${context.details || ""}
- نظام الفلترة المختار: ${paretoMode ? "منهج باريتو 80/20 الصارم (اختيار أثقل 3 إلى 5 عناصر جوهرية فقط في كل ركن)" : "الوضع المرن المفتوح (تحسين صياغة كل العناصر مع ترتيبها حسب الأثر دون حذف)"}

المدخلات الحالية:
- نقاط القوة (S): ${JSON.stringify(swot.strengths || [])}
- نقاط الضعف (W): ${JSON.stringify(swot.weaknesses || [])}
- الفرص (O): ${JSON.stringify(swot.opportunities || [])}
- التهديدات (T): ${JSON.stringify(swot.threats || [])}

المطلوب:
1. اكشف أي خطأ في "الخط الفاصل" (مثلاً وضع عنصر خارجي داخل القوة/الضعف أو العكس)، أو أي "واجب أساسي" (Cost of Entry) غير تنافسي، أو كلام إنشائي بدون أرقام.
2. أعد صياغة العناصر بشكل مهني رقمي محدد وفق النظام المختار (${paretoMode ? "باريتو 3-5 عناصر" : "مرن شامل"}).
`;
        const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: prompt,
          config: {
            systemInstruction: BUSINESS_TRICK_DNA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                auditNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                refinedSwot: {
                  type: Type.OBJECT,
                  properties: {
                    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                    opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                    threats: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ["strengths", "weaknesses", "opportunities", "threats"],
                },
              },
              required: ["auditNotes", "refinedSwot"],
            },
          },
        });
        return res.json(JSON.parse((response.text ?? "{}").trim()));
      }

      if (action === "generate_tows_and_plan") {
        const prompt = `
بناءً على بيانات SWOT والتحكيم الرقمي SPACE Matrix التالية:
- السياق: ${context.scope || "شركة"} | القطاع: ${context.sector || "عام"} | السوق: ${context.market || ""} | التفاصيل: ${context.details || ""}
- نقاط القوة (S): ${JSON.stringify(swot.strengths || [])}
- نقاط الضعف (W): ${JSON.stringify(swot.weaknesses || [])}
- الفرص (O): ${JSON.stringify(swot.opportunities || [])}
- التهديدات (T): ${JSON.stringify(swot.threats || [])}
- تقييم SPACE الحالي (إن عدله المستخدم): FS=${space.fs}, CA=${space.ca}, IS=${space.is}, ES=${space.es}

المطلوب:
1. ولّد مصفوفة TOWS الكاملة بتقاطع واضح وصريح بين العناصر:
   - SO (مناورات هجومية وتوسعية - 2 إلى 3 مبادرات)
   - WO (مناورات علاجية وتطويرية - 2 إلى 3 مبادرات)
   - ST (مناورات دفاعية وحماية - 2 إلى 3 مبادرات)
   - WT (مناورات تحوط ووقف نزيف - 2 إلى 3 مبادرات)
2. اقترح التقييم الرقمي الأنسب لمحاور SPACE Matrix بناءً على المدخلات (FS من 1 إلى 6، IS من 1 إلى 6، CA من -1 إلى -6، ES من -1 إلى -6) مع تفسير موجز.
3. ابنِ القرار التنفيذي المباشر وربط ربع SPACE بمسار TOWS ذو الأولوية القصوى (مثلاً تخصيص 70% من الموارد لمسار معين).
4. فكّك القرار إلى خطة تنفيذية لـ 90 يوم (الشهر 1، الشهر 2، الشهر 3) + جدول مؤشرات أداء تشغيلية (KPIs) رقمية محددة.
5. اقترح أدوات بيزنس إضافية قد يحتاجها هذا العميل في المرحلة التالية (مثل Budget، Porter، OKR، GTM) مع السبب.
`;
        const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: prompt,
          config: {
            systemInstruction: BUSINESS_TRICK_DNA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                tows: {
                  type: Type.OBJECT,
                  properties: {
                    so: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          code: { type: Type.STRING },
                          pairing: { type: Type.STRING },
                          title: { type: Type.STRING },
                          decision: { type: Type.STRING },
                        },
                        required: ["code", "pairing", "title", "decision"],
                      },
                    },
                    wo: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          code: { type: Type.STRING },
                          pairing: { type: Type.STRING },
                          title: { type: Type.STRING },
                          decision: { type: Type.STRING },
                        },
                        required: ["code", "pairing", "title", "decision"],
                      },
                    },
                    st: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          code: { type: Type.STRING },
                          pairing: { type: Type.STRING },
                          title: { type: Type.STRING },
                          decision: { type: Type.STRING },
                        },
                        required: ["code", "pairing", "title", "decision"],
                      },
                    },
                    wt: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          code: { type: Type.STRING },
                          pairing: { type: Type.STRING },
                          title: { type: Type.STRING },
                          decision: { type: Type.STRING },
                        },
                        required: ["code", "pairing", "title", "decision"],
                      },
                    },
                  },
                  required: ["so", "wo", "st", "wt"],
                },
                suggestedSpace: {
                  type: Type.OBJECT,
                  properties: {
                    fs: { type: Type.NUMBER },
                    ca: { type: Type.NUMBER },
                    is: { type: Type.NUMBER },
                    es: { type: Type.NUMBER },
                    rationale: { type: Type.STRING },
                  },
                  required: ["fs", "ca", "is", "es", "rationale"],
                },
                executiveDirective: { type: Type.STRING },
                plan90Days: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      month: { type: Type.STRING },
                      initiative: { type: Type.STRING },
                      fieldActions: { type: Type.STRING },
                      owner: { type: Type.STRING },
                      deliverable: { type: Type.STRING },
                    },
                    required: ["month", "initiative", "fieldActions", "owner", "deliverable"],
                  },
                },
                kpis: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      department: { type: Type.STRING },
                      kpi: { type: Type.STRING },
                      target: { type: Type.STRING },
                      cadence: { type: Type.STRING },
                    },
                    required: ["department", "kpi", "target", "cadence"],
                  },
                },
                nextRecommendedTools: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      tool: { type: Type.STRING },
                      why: { type: Type.STRING },
                    },
                    required: ["tool", "why"],
                  },
                },
              },
              required: [
                "tows",
                "suggestedSpace",
                "executiveDirective",
                "plan90Days",
                "kpis",
                "nextRecommendedTools",
              ],
            },
          },
        });
        return res.json(JSON.parse((response.text ?? "{}").trim()));
      }

      return res.status(400).json({ error: "إجراء غير مدعوم في المحرك الاستراتيجي." });
    } catch (err) {
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. Budget & Financial Reality AI Advisor
  app.post("/api/ai/budget-advisor", async (req, res) => {
    try {
      const { metrics = {}, currency = "ريال", businessContext = "" } = req.body ?? {};
      const ai = getAiClient();

      const prompt = `
راجع أرقام الموازنة التخطيطية التالية بمنهجية "Mastering Corporate Budgeting Strategies" لأحمد الخالدي:
- العملة: ${currency}
- طبيعة النشاط: ${businessContext || "شركة تجارية / خدمية"}
- الأرقام المحسوبة في المحرك:
${JSON.stringify(metrics, null, 2)}

قدم تشخيصاً مالياً حاسماً يشمل:
1. حكم سريع وواضح على صحة الموازنة وخطر "أثر الدومينو".
2. القرارات التصحيحية الثلاثة (تخفيض COGS، ترشيد OPEX، عقود إضافية عالية الهامش) بأرقام مقترحة.
3. خطة هندسة السيولة وسد فجوة الكاش (Cash Flow Trap) إذا كانت أيام التحصيل أكبر من أيام السداد للموردين.
4. خطة سد الفجوة البيعية (Sales Capacity Gap) إذا كان التارجت أعلى من قدرة فريق المبيعات.
`;
      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: prompt,
        config: {
          systemInstruction: BUSINESS_TRICK_DNA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: { type: Type.STRING },
              dominoRiskLevel: { type: Type.STRING },
              threeCorrectiveDecisions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    action: { type: Type.STRING },
                    expectedImpact: { type: Type.STRING },
                  },
                  required: ["title", "action", "expectedImpact"],
                },
              },
              liquidityLifeline: { type: Type.ARRAY, items: { type: Type.STRING } },
              salesGapBridge: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              "verdict",
              "dominoRiskLevel",
              "threeCorrectiveDecisions",
              "liquidityLifeline",
              "salesGapBridge",
            ],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? "{}").trim()));
    } catch (err) {
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 4. Business Glossary & AI Term Explainer
  app.post("/api/ai/glossary", async (req, res) => {
    try {
      const { query = "", tone = "egyptian" } = req.body ?? {};
      if (!String(query).trim()) {
        return res.status(400).json({ error: "يرجى كتابة المصطلح أو السؤال الإداري أولاً." });
      }

      const toneDirective =
        tone === "egyptian"
          ? "اشرح بالعامية المصرية المحترفة الراقية غير المبتذلة (نفس أسلوب أحمد الخالدي في أدلة Business Trick: مباشر، عملي، ومبني على أمثلة سوق حقيقية)."
          : tone === "english"
            ? "Explain in crisp, practical Executive English with concrete field business examples."
            : "اشرح باللغة العربية الفصيحة الحديثة السلسة والمبسطة مع أمثلة واقعية من سوق العمل.";

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: `المصطلح أو السؤال من المستخدم: "${query}"\nالأسلوب المطلوب: ${toneDirective}`,
        config: {
          systemInstruction: BUSINESS_TRICK_DNA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              term: { type: Type.STRING },
              englishEquivalent: { type: Type.STRING },
              category: { type: Type.STRING },
              simpleExplanation: { type: Type.STRING },
              realWorldExample: { type: Type.STRING },
              howToApply: { type: Type.STRING },
              commonMistake: { type: Type.STRING },
              relatedTools: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              "term",
              "englishEquivalent",
              "category",
              "simpleExplanation",
              "realWorldExample",
              "howToApply",
              "commonMistake",
              "relatedTools",
            ],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? "{}").trim()));
    } catch (err) {
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 5. Academy AI Audio Commentary (Egyptian Arabic Professional Voice via Gemini 3.8 TTS)
  app.post("/api/ai/tts", async (req, res) => {
    try {
      const { text = "" } = req.body ?? {};
      const cleanText = String(text).trim().slice(0, 1400);
      if (!cleanText) {
        return res.status(400).json({ error: "لا يوجد نص للتعليق الصوتي." });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_TTS,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: "Confident, warm, articulate Egyptian executive business mentor speaking clearly",
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Charon" },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        return res.status(500).json({ error: "تعذر توليد الملف الصوتي حالياً." });
      }

      return res.json({ audioBase64: base64Audio, mimeType: "audio/wav" });
    } catch (err) {
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Vite middleware in development; static dist serving in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Business Trick server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
