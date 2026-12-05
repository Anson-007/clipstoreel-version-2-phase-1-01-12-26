"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Search,
  Flame,
  ArrowRight,
  Clock,
  Sparkles,
  X,
  Loader2,
} from "lucide-react";
import { ALL_TEMPLATES, TRENDING_TEMPLATES } from "../../data/templates";
import {
  TRENDS_FILTER_CATEGORIES,
  applyLiveTemplateSettings,
  isValidTemplateCategory,
} from "../../data/templateCatalog";
import { BrandLogo } from "../../components/BrandLogo";
import { StudioComingSoonModal } from "../../components/StudioComingSoonModal";
import { TemplateCard } from "../../components/TemplateCard";
import { UserAccountMenu } from "../../components/UserAccountMenu";
import { MobileBottomNav } from "../../components/MobileNavigation";
import {
  RowRevealCard,
  useTemplateGridColumns,
} from "../../components/RowRevealCard";
import { useTemplateCatalogSettings } from "../../lib/backend/templateVisibility";
import { useHomeConfig } from "../../lib/backend/homeConfig";
import { resolveSpotlightTemplates } from "../../components/HeroThemeSpotlight";

const TRENDING_ID_SET = new Set(TRENDING_TEMPLATES.map((t) => t.id));

function TrendsGalleryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTheme = searchParams.get("theme")?.trim() || "";
  const urlCategory = searchParams.get("category")?.trim() || "";

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [isNavigatingToStudio, setIsNavigatingToStudio] = useState(false);

  const gridColumns = useTemplateGridColumns();
  const { settings } = useTemplateCatalogSettings();
  const { spotlight } = useHomeConfig();

  useEffect(() => {
    if (urlCategory && isValidTemplateCategory(urlCategory)) {
      setSelectedCategory(urlCategory);
    } else if (!urlCategory && !urlTheme) {
      setSelectedCategory("All");
    }
  }, [urlCategory, urlTheme]);

  const visibleTrendingTemplates = useMemo(
    () => applyLiveTemplateSettings(TRENDING_TEMPLATES, settings),
    [settings],
  );

  const visibleAllTemplates = useMemo(
    () => applyLiveTemplateSettings(ALL_TEMPLATES, settings),
    [settings],
  );

  const spotlightTemplates = useMemo(
    () => resolveSpotlightTemplates(spotlight, visibleAllTemplates),
    [spotlight, visibleAllTemplates],
  );

  const isActiveThemeMode = Boolean(
    urlTheme &&
    spotlight &&
    spotlight.slug.toLowerCase() === urlTheme.toLowerCase() &&
    spotlightTemplates.length > 0,
  );

  const baseTemplates = useMemo(() => {
    if (isActiveThemeMode) return spotlightTemplates;
    if (selectedCategory !== "All" && selectedCategory !== "Trends") {
      return visibleAllTemplates;
    }
    return visibleTrendingTemplates;
  }, [
    isActiveThemeMode,
    spotlightTemplates,
    selectedCategory,
    visibleAllTemplates,
    visibleTrendingTemplates,
  ]);

  const filteredTemplates = useMemo(() => {
    return baseTemplates.filter((tpl) => {
      const matchesCategory =
        isActiveThemeMode ||
        selectedCategory === "All" ||
        tpl.category === selectedCategory;

      const terms = searchQuery
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
      if (terms.length === 0) return matchesCategory;

      const searchableText = [
        tpl.title,
        tpl.subtitle,
        tpl.tag,
        tpl.category,
        tpl.bpm,
        tpl.audioName,
        tpl.isPremium ? "pro premium" : "free basic",
        ...(tpl.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();

      const matchesQuery = terms.every((term) => searchableText.includes(term));
      return matchesCategory && matchesQuery;
    });
  }, [baseTemplates, isActiveThemeMode, selectedCategory, searchQuery]);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    if (urlTheme || urlCategory) {
      if (cat === "All") {
        router.replace("/trends", { scroll: false });
      } else {
        router.replace(`/trends?category=${encodeURIComponent(cat)}`, {
          scroll: false,
        });
      }
    }
  };

  const handleClearTheme = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    router.replace("/trends", { scroll: false });
  };

  const themePrimary = spotlight?.primary_color || "#10b981";
  const themeSecondary = spotlight?.secondary_color || "#059669";
  const gridAnimationKey = `${isActiveThemeMode ? `theme-${urlTheme}` : selectedCategory}`;

  return (
    <div className="relative min-h-screen bg-[#FDFDFF] text-slate-800 font-sans selection:bg-rose-500/20 selection:text-rose-950 overflow-hidden pb-20 md:pb-0">
      <StudioComingSoonModal
        isOpen={showStudioModal}
        onClose={() => setShowStudioModal(false)}
        onContinueToStudio={() => {
          setIsNavigatingToStudio(true);
          router.push("/studio");
        }}
        isNavigating={isNavigatingToStudio}
      />

      <style>{`
        @keyframes float-slow { 0%, 100% { transform: translate(0, 0) scale(1); } 33% { transform: translate(30px, -50px) scale(1.05); } 66% { transform: translate(-20px, 20px) scale(0.95); } }
        .animate-float-1 { animation: float-slow 15s ease-in-out infinite; }
        .animate-float-2 { animation: float-slow 18s ease-in-out infinite; animation-delay: -5s; }
        .animate-float-3 { animation: float-slow 20s ease-in-out infinite; animation-delay: -10s; }
      `}</style>

      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-rose-200/40 rounded-full blur-[100px] animate-float-1 pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[400px] h-[400px] bg-orange-200/40 rounded-full blur-[100px] animate-float-2 pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-amber-100/40 rounded-full blur-[120px] animate-float-3 pointer-events-none" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer bg-white/50"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Link href="/" className="flex items-center gap-2.5">
                <BrandLogo size="sm" />
                <span className="hidden sm:inline-block h-5 w-px bg-slate-200" />
                <span className="hidden sm:inline text-xs font-bold text-rose-600 uppercase tracking-wider">
                  Templates
                </span>
              </Link>
            </div>
            <div className="flex items-center gap-2.5">
              <UserAccountMenu />
              <button
                type="button"
                onClick={() => setShowStudioModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-rose-600 text-white text-xs font-bold py-2.5 px-4 transition-all shadow-sm cursor-pointer"
              >
                <span className="hidden sm:inline">Open Full Studio</span>
                <span className="sm:hidden">Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        <section className="pt-7 pb-6 px-4 sm:px-6 max-w-7xl mx-auto w-full">
          {isActiveThemeMode && spotlight ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mb-7 relative rounded-3xl p-[1.5px] shadow-xl overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${themePrimary}, ${themeSecondary})`,
                boxShadow: `0 18px 45px -18px ${themePrimary}88`,
              }}
            >
              <div className="relative rounded-[calc(1.5rem-1.5px)] bg-[#090D16] text-white px-5 py-6 sm:px-7 sm:py-7 overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div
                  className="absolute inset-0 pointer-events-none opacity-35"
                  style={{
                    background: `radial-gradient(circle at 15% 25%, ${themePrimary}, transparent 55%), radial-gradient(circle at 90% 80%, ${themeSecondary}, transparent 55%)`,
                  }}
                />

                <div className="relative z-10 space-y-2 max-w-2xl">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider"
                    style={{
                      backgroundColor: `${themePrimary}28`,
                      color: themePrimary,
                      border: `1px solid ${themePrimary}66`,
                    }}
                  >
                    <Sparkles className="w-3 h-3" />
                    {spotlight.badge_text} &bull; {spotlightTemplates.length}{" "}
                    Curated Presets
                  </span>
                  <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                    {spotlight.title}
                  </h1>
                  {spotlight.subtitle && (
                    <p className="text-xs sm:text-sm text-slate-300">
                      {spotlight.subtitle}
                    </p>
                  )}
                </div>

                <div className="relative z-10 flex-shrink-0">
                  <button
                    type="button"
                    onClick={handleClearTheme}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold backdrop-blur-md transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Show All Trends
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl mb-7"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold mb-3 shadow-sm">
                <Flame className="w-3.5 h-3.5 text-rose-600" />
                <span>
                  Viral Audio Presets ({visibleTrendingTemplates.length}{" "}
                  Available)
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950 drop-shadow-sm">
                {selectedCategory !== "All"
                  ? `${selectedCategory} Templates`
                  : "Trending Audio Templates"}
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-slate-600">
                Hand-synced to viral Instagram Reels &amp; TikTok sounds with
                instant in-browser GPU export.
              </p>
            </motion.div>
          )}

          {/* Filter Pills & Search Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-6 border-b border-slate-200/60">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar [&::-webkit-scrollbar]:hidden">
              {TRENDS_FILTER_CATEGORIES.map((cat) => {
                const isSelected =
                  !isActiveThemeMode && selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer shadow-sm ${
                      isSelected
                        ? "bg-slate-900 text-white"
                        : "bg-white/80 backdrop-blur-md text-slate-600 border border-slate-200 hover:bg-white"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <div className="relative w-full sm:w-72 flex-shrink-0">
              <input
                type="text"
                placeholder="Search products, Christmas, food, BPM..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/80 backdrop-blur-md pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:bg-white transition-all"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>
        </section>

        <section className="flex-1 pb-16 px-4 sm:px-6 max-w-7xl mx-auto w-full">
          {filteredTemplates.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="text-center py-20 bg-white/60 backdrop-blur-md rounded-3xl border border-slate-200 p-8 shadow-sm"
            >
              <Flame className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">
                {selectedCategory !== "All" && !searchQuery.trim()
                  ? `${selectedCategory} templates launching soon`
                  : "No matching trends found"}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {selectedCategory !== "All" && !searchQuery.trim()
                  ? "Fresh templates for this category are on the way. Explore all live templates meanwhile."
                  : "Try a different keyword or reset filters."}
              </p>
              <button
                type="button"
                onClick={handleClearTheme}
                className="mt-4 px-4 py-2 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-colors shadow-sm cursor-pointer"
              >
                Show All Templates
              </button>
            </motion.div>
          ) : (
            <div
              key={gridAnimationKey}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-5 gap-2.5 sm:gap-4"
            >
              {filteredTemplates.map((tpl, idx) => (
                <RowRevealCard key={tpl.id} index={idx} columns={gridColumns}>
                  <TemplateCard
                    tpl={tpl}
                    variant={
                      TRENDING_ID_SET.has(tpl.id) ? "trending" : "featured"
                    }
                  />
                </RowRevealCard>
              ))}

              {/* COMING SOON CARD */}
              {!isActiveThemeMode && (
                <RowRevealCard
                  index={filteredTemplates.length}
                  columns={gridColumns}
                  className="group relative flex flex-col rounded-xl sm:rounded-2xl bg-slate-50/50 backdrop-blur-sm border-2 border-dashed border-rose-200 shadow-sm overflow-hidden items-center justify-center min-h-[200px] sm:min-h-[250px] aspect-[9/13.5] cursor-default transition-all hover:bg-rose-50/40 hover:border-rose-300"
                >
                  <div className="flex flex-col items-center gap-3 p-4 text-center opacity-70 group-hover:opacity-100 transition-opacity">
                    <div className="h-10 w-10 rounded-full bg-rose-100 flex items-center justify-center shadow-inner">
                      <Clock className="w-4 h-4 text-rose-500" />
                    </div>
                    <div>
                      <h3 className="text-xs font-black text-slate-700 tracking-tight">
                        More Trends Coming Soon
                      </h3>
                    </div>
                  </div>
                </RowRevealCard>
              )}
            </div>
          )}
        </section>
      </div>

      <MobileBottomNav />
    </div>
  );
}

export default function TrendsGalleryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDFDFF] flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-rose-500 animate-spin" />
        </div>
      }
    >
      <TrendsGalleryContent />
    </Suspense>
  );
}
