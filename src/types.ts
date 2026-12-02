export type AppTab = "home" | "consultant" | "strategy" | "budget" | "academy";

export interface AcademyGuide {
  id: string;
  title: string;
  englishTitle: string;
  subtitle: string;
  author: string;
  pages: number;
  category: string;
  pdfUrl: string;
  downloadFilename: string;
  coverImage: string;
  highlights: string[];
  goldenRules: string[];
  audioBriefScript: string;
  linkedTab: AppTab;
  linkedToolLabel: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  english: string;
  category: "الاستراتيجية" | "المالية والموازنة" | "المبيعات والتسويق" | "التشغيل وسلاسل الإمداد";
  shortDef: string;
  egyptianExplain: string;
  example: string;
  relatedTool: string;
}

export interface ConsultantPreset {
  entityType: string;
  sector: string;
  salesModel: string;
  problem: string;
}

export interface SwotData {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface TowsItem {
  code: string;
  pairing: string;
  title: string;
  decision: string;
}

export interface TowsMatrixData {
  so: TowsItem[];
  wo: TowsItem[];
  st: TowsItem[];
  wt: TowsItem[];
}

export interface SpaceScores {
  fs: number; // +1 to +6
  ca: number; // -1 to -6
  is: number; // +1 to +6
  es: number; // -1 to -6
}
