import { useState } from "react";
import { Menu, X } from "lucide-react";
import type { AppTab } from "../types";
import { BRAND_ASSETS } from "../data/knowledgeBase";

interface NavbarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: "home", label: "الرئيسية" },
  { id: "consultant", label: "المستشار الذكي" },
  { id: "strategy", label: "المحرك الاستراتيجي" },
  { id: "budget", label: "محرك الموازنة" },
  { id: "academy", label: "الأكاديمية والقاموس" },
];

export function Navbar({ activeTab, onSelectTab }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleNav = (tab: AppTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#070D1B]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Clean single-line Brand Mark */}
        <button
          type="button"
          onClick={() => handleNav("home")}
          className="flex shrink-0 items-center gap-3 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg"
        >
          {!logoError ? (
            <img
              src={BRAND_ASSETS.logo}
              alt="شعار Business Trick"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-9 w-9 shrink-0 rounded-lg border border-[#D4AF37]/30 object-cover"
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#0E172A] font-display text-sm font-bold text-[#E5C158]">
              BT
            </span>
          )}
          <span className="whitespace-nowrap font-display text-lg font-bold tracking-tight text-[#F8FAFC]">
            Business Trick
          </span>
        </button>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="التنقل الرئيسي">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded ${
                  isActive ? "text-[#E5C158]" : "text-slate-300 hover:text-white"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#D4AF37]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + mobile menu trigger */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => handleNav("consultant")}
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[#D4AF37] px-4 py-2 text-sm font-semibold text-[#070D1B] transition-colors duration-150 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070D1B] sm:inline-flex"
          >
            ابدأ التشخيص
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-200 hover:border-white/25 hover:text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B1324] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-right text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#D4AF37]/15 text-[#E5C158]"
                      : "text-slate-200 hover:bg-white/5"
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav("consultant")}
              className="mt-2 min-h-[44px] w-full rounded-lg bg-[#D4AF37] px-4 text-sm font-semibold text-[#070D1B] hover:bg-[#E5C158]"
            >
              ابدأ تشخيص حالتك الآن
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
