"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Search,
  Sparkles,
  Flame,
  ArrowRight,
  Clock,
} from "lucide-react";
import { FEATURED_TEMPLATES } from "../../data/templates";
import { applyLiveTemplateSettings } from "../../data/templateCatalog";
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

const CATEGORIES = ["All", "Trends", "Velocity", "Beat Sync", "Cinematic"];

export default function TemplatesGalleryPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [isNavigatingToStudio, setIsNavigatingToStudio] = useState(false);

  const gridColumns = useTemplateGridColumns();
  const { settings } = useTemplateCatalogSettings();

  const visibleTemplates = useMemo(
    () => applyLiveTemplateSettings(FEATURED_TEMPLATES, settings),
    [settings],
  );

  const filteredTemplates = useMemo(() => {
    return visibleTemplates.filter((tpl) => {
      const matchesCategory =
        selectedCategory === "All" || tpl.category === selectedCategory;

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
  }, [visibleTemplates, selectedCategory, searchQuery]);

  return (
    <div className="relative min-h-screen bg-[#FDFDFF] text-slate-800 font-sans selection:bg-purple-500/20 selection:text-purple-950 overflow-hidden pb-20 md:pb-0">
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

      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-200/40 rounded-full blur-[100px] animate-float-1 pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[400px] h-[400px] bg-indigo-200/40 rounded-full blur-[100px] animate-float-2 pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-pink-100/40 rounded-full blur-[120px] animate-float-3 pointer-events-none" />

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
                <span className="hidden sm:inline text-xs font-bold text-purple-600 uppercase tracking-wider">
                  Featured Vault
                </span>
              </Link>
            </div>
            <div className="flex items-center gap-2.5">
              <UserAccountMenu />
              <button
                type="button"
                onClick={() => setShowStudioModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-purple-600 text-white text-xs font-bold py-2.5 px-4 transition-all shadow-sm cursor-pointer"
              >
                <span className="hidden sm:inline">Open Full Studio</span>
                <span className="sm:hidden">Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        <section className="pt-8 pb-6 px-4 sm:px-6 max-w-7xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl mb-8"
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-xs font-bold mb-3 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>
                Beat-Matched Presets ({visibleTemplates.length} Available)
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950 drop-shadow-sm">
              Pick a Template. Drop Your Photos.
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              Every template is mapped down to the millisecond with camera
              curves, beat flashes, and in-browser GPU export.
            </p>
          </motion.div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-6 border-b border-slate-200/60">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar [&::-webkit-scrollbar]:hidden">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer shadow-sm ${
                    selectedCategory === cat
                      ? "bg-slate-900 text-white"
                      : "bg-white/80 backdrop-blur-md text-slate-600 border border-slate-200 hover:bg-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-72 flex-shrink-0">
              <input
                type="text"
                placeholder="Search templates or BPM..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/80 backdrop-blur-md pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:bg-white transition-all"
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
                No matching templates found
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Try a different keyword or reset filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 text-xs font-bold hover:bg-purple-100 transition-colors shadow-sm cursor-pointer"
              >
                Reset Filters
              </button>
            </motion.div>
          ) : (
            <div
              key={selectedCategory}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-5 gap-2.5 sm:gap-4"
            >
              {filteredTemplates.map((tpl, idx) => (
                <RowRevealCard key={tpl.id} index={idx} columns={gridColumns}>
                  <TemplateCard tpl={tpl} variant="featured" />
                </RowRevealCard>
              ))}

              {/* COMING SOON CARD */}
              <RowRevealCard
                index={filteredTemplates.length}
                columns={gridColumns}
                className="group relative flex flex-col rounded-xl sm:rounded-2xl bg-slate-50/50 backdrop-blur-sm border-2 border-dashed border-slate-300 shadow-sm overflow-hidden items-center justify-center min-h-[200px] sm:min-h-[250px] aspect-[9/13.5] cursor-default transition-all hover:bg-slate-50/80 hover:border-purple-300"
              >
                <div className="flex flex-col items-center gap-3 p-4 text-center opacity-70 group-hover:opacity-100 transition-opacity">
                  <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center shadow-inner">
                    <Clock className="w-4 h-4 text-slate-500" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-700 tracking-tight">
                      More Coming Soon
                    </h3>
                  </div>
                </div>
              </RowRevealCard>
            </div>
          )}
        </section>
      </div>

      <MobileBottomNav />
    </div>
  );
}
