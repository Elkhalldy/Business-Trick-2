import { useState } from "react";
import type { AppTab, ConsultantPreset } from "./types";
import { Navbar } from "./components/Navbar";
import { HomeView } from "./components/HomeView";
import { ConsultantView } from "./components/ConsultantView";
import { StrategyEngineView } from "./components/StrategyEngineView";
import { BudgetEngineView } from "./components/BudgetEngineView";
import { AcademyGlossaryView } from "./components/AcademyGlossaryView";
import { BRAND_ASSETS } from "./data/knowledgeBase";

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [consultantPreset, setConsultantPreset] = useState<ConsultantPreset | null>(null);

  const handleLaunchPreset = (preset: ConsultantPreset) => {
    setConsultantPreset(preset);
    setActiveTab("consultant");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigate = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#070D1B] text-[#F1F5F9]">
      <Navbar activeTab={activeTab} onSelectTab={handleNavigate} />

      <main className="flex-1">
        {activeTab === "home" && (
          <HomeView onNavigate={handleNavigate} onLaunchPreset={handleLaunchPreset} />
        )}
        {activeTab === "consultant" && (
          <ConsultantView
            initialPreset={consultantPreset}
            onClearPreset={() => setConsultantPreset(null)}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === "strategy" && <StrategyEngineView onNavigate={handleNavigate} />}
        {activeTab === "budget" && <BudgetEngineView onNavigate={handleNavigate} />}
        {activeTab === "academy" && <AcademyGlossaryView onNavigate={handleNavigate} />}
      </main>

      <footer className="no-print border-t border-white/10 bg-[#050A14]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_ASSETS.logo}
              alt="Business Trick"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-md border border-[#D4AF37]/30 object-cover"
            />
            <div>
              <p className="font-display text-sm font-bold text-white">Business Trick</p>
              <p className="text-xs text-slate-400">
                Management Business Solution · منهجية أحمد الخالدي
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400">
            <button type="button" onClick={() => handleNavigate("home")} className="hover:text-white">
              الرئيسية
            </button>
            <button type="button" onClick={() => handleNavigate("consultant")} className="hover:text-white">
              المستشار الذكي
            </button>
            <button type="button" onClick={() => handleNavigate("strategy")} className="hover:text-white">
              المحرك الاستراتيجي
            </button>
            <button type="button" onClick={() => handleNavigate("budget")} className="hover:text-white">
              محرك الموازنة
            </button>
            <button type="button" onClick={() => handleNavigate("academy")} className="hover:text-white">
              الأكاديمية والقاموس
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
