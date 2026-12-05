"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Camera,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  Loader2,
  TrendingUp,
  Menu,
  Crown,
  FolderOpen,
  Compass,
  Zap,
  Layers,
  Clock,
  LayoutGrid,
  MessageCircle,
} from "lucide-react";
import { BrandLogo } from "../components/BrandLogo";
import { StudioComingSoonModal } from "../components/StudioComingSoonModal";
import { HomeProUpgradeDetector } from "../components/ProWelcomeCelebrationModal";
import { IntelEraProductsModal } from "../components/IntelEraProductsModal";
import {
  ALL_TEMPLATES,
  FEATURED_TEMPLATES,
  TRENDING_TEMPLATES,
  TemplateItem,
} from "../data/templates";
import { applyLiveTemplateSettings } from "../data/templateCatalog";
import { TemplateCard } from "../components/TemplateCard";
import { UserAccountMenu } from "../components/UserAccountMenu";
import {
  HeroThemeSpotlight,
  resolveSpotlightTemplates,
} from "../components/HeroThemeSpotlight";
import { HomeCategoryGrid } from "../components/HomeCategoryGrid";
import { HowItWorksVideo } from "../components/HowItWorksVideo";
import {
  MobileNavDrawer,
  MobileBottomNav,
} from "../components/MobileNavigation";
import { useTemplateCatalogSettings } from "../lib/backend/templateVisibility";
import { useHomeConfig } from "../lib/backend/homeConfig";
import { useAuth } from "../context/AuthContext";

const HERO_FEATURES = [
  { icon: Zap, line1: "AI-Powered", line2: "Editing" },
  { icon: Layers, line1: "Trending", line2: "Templates" },
  { icon: Clock, line1: "Instant", line2: "Reels (9:16)" },
];

export default function HomePage() {
  const router = useRouter();
  const { profile } = useAuth();
  const [isNavigatingToStudio, setIsNavigatingToStudio] = useState(false);
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProductsModal, setShowProductsModal] = useState(false);

  const { settings: templateSettings } = useTemplateCatalogSettings();
  const {
    spotlight,
    categories: homeCategories,
    loading: homeConfigLoading,
  } = useHomeConfig();

  const isAdmin = profile?.role === "admin";
  const isProUser = Boolean(
    isAdmin || (profile?.plan_tier && profile.plan_tier !== "basic"),
  );
  const cleanCredits = Math.max(0, Number(profile?.clean_credits ?? 0));

  const handleGoToStudio = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setShowStudioModal(true);
  };

  const handleConfirmGoToStudio = () => {
    setIsNavigatingToStudio(true);
    router.push("/studio");
  };

  // Live synced template lists
  const visibleTrendingTemplates = useMemo(
    () => applyLiveTemplateSettings(TRENDING_TEMPLATES, templateSettings),
    [templateSettings],
  );
  const visibleFeaturedTemplates = useMemo(
    () => applyLiveTemplateSettings(FEATURED_TEMPLATES, templateSettings),
    [templateSettings],
  );
  const visibleAllTemplates = useMemo(
    () => applyLiveTemplateSettings(ALL_TEMPLATES, templateSettings),
    [templateSettings],
  );

  // Strictly 6 cards per row + direct-redirect '>' arrow button
  const trendingTemplates: TemplateItem[] = visibleTrendingTemplates.slice(
    0,
    6,
  );
  const featuredTemplates: TemplateItem[] = visibleFeaturedTemplates.slice(
    0,
    6,
  );

  // Resolve active Hero Spotlight templates
  const spotlightTemplates = useMemo(
    () => resolveSpotlightTemplates(spotlight, visibleAllTemplates),
    [spotlight, visibleAllTemplates],
  );

  const hasActiveSpotlight = Boolean(
    spotlight?.enabled && spotlightTemplates.length > 0,
  );
  const heroPrimary = spotlight?.primary_color || "#7c3aed";
  const heroSecondary = spotlight?.secondary_color || "#6366f1";

  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-800 font-sans selection:bg-purple-500/20 selection:text-purple-950 pb-20 md:pb-0 overflow-x-hidden">
      <StudioComingSoonModal
        isOpen={showStudioModal}
        onClose={() => setShowStudioModal(false)}
        onContinueToStudio={handleConfirmGoToStudio}
        isNavigating={isNavigatingToStudio}
      />

      <HomeProUpgradeDetector />

      <IntelEraProductsModal
        isOpen={showProductsModal}
        onClose={() => setShowProductsModal(false)}
      />

      <MobileNavDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onOpenStudio={() => setShowStudioModal(true)}
        onOpenProducts={() => setShowProductsModal(true)}
      />

      {/* 1. PRO-AWARE TOP ANNOUNCEMENT BAR */}
      {isProUser ? (
        <div className="w-full bg-gradient-to-r from-[#0B0F1A] via-[#171926] to-[#0B0F1A] border-b border-amber-400/25 text-amber-100 text-xs py-2 px-4 text-center font-medium shadow-sm flex items-center justify-center gap-2.5 flex-wrap">
          <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black px-2 py-0.5 rounded-full text-[10px] tracking-wide uppercase">
            <Crown className="w-2.5 h-2.5 fill-slate-950" />
            {isAdmin ? "Admin Workspace" : "Pro Workspace Active"}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-200">
            {isAdmin
              ? "Unlimited watermark-free exports & all Pro templates unlocked."
              : `${cleanCredits} watermark-free ${cleanCredits === 1 ? "export" : "exports"} ready · Pro templates & cloud drafts unlocked.`}
          </span>
          <Link
            href="/drafts"
            className="font-bold text-amber-300 underline underline-offset-2 hover:text-amber-200 transition-colors cursor-pointer text-[11px] sm:text-xs"
          >
            Open My Drafts &rarr;
          </Link>
        </div>
      ) : (
        <div className="w-full bg-gradient-to-r from-purple-700 via-indigo-700 to-violet-700 text-white text-xs py-2 px-4 text-center font-medium shadow-sm flex items-center justify-center gap-2 flex-wrap">
          <span className="hidden sm:inline-flex bg-white/20 text-white font-bold px-2 py-0.5 rounded-full text-[10px] tracking-wide uppercase">
            GPU In-Browser Engine
          </span>
          <span className="text-[11px] sm:text-xs">
            Instant 9:16 Reels with beat-synced cuts &amp; zero cloud wait time.
          </span>
          <Link
            href="/trends"
            className="font-bold underline underline-offset-2 hover:text-purple-200 transition-colors ml-1 cursor-pointer text-[11px] sm:text-xs"
          >
            Try Free &rarr;
          </Link>
        </div>
      )}

      {/* 2. MAIN NAVBAR (Pro-Aware + Mobile Menu Trigger) */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors ${
          isProUser
            ? "bg-white/95 border-amber-200/70"
            : "bg-white/90 border-slate-200/80"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <Link href="/" className="flex items-center gap-2 cursor-pointer">
              <BrandLogo size="md" />
              {isProUser && !isAdmin && (
                <span className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 text-[9px] font-black tracking-wider uppercase shadow-sm border border-amber-200">
                  <Crown className="w-2.5 h-2.5 fill-slate-950" />
                  PRO
                </span>
              )}
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <Link
              href="/trends"
              className="hover:text-purple-600 transition-colors cursor-pointer"
            >
              Templates
            </Link>
            <button
              type="button"
              onClick={handleGoToStudio}
              className="hover:text-purple-600 transition-colors cursor-pointer font-semibold"
            >
              Custom Studio
            </button>
            <Link
              href="#categories"
              className="hover:text-purple-600 transition-colors cursor-pointer"
            >
              Categories
            </Link>
            <Link
              href="#how-it-works"
              className="hover:text-purple-600 transition-colors cursor-pointer"
            >
              How it Works
            </Link>
            <Link
              href="/pricing"
              className="hover:text-amber-600 transition-colors cursor-pointer"
            >
              {isProUser ? "Top Up" : "Pricing"}
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {isProUser && (
              <Link
                href="/drafts"
                className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100/80 text-amber-900 text-xs font-bold py-2 px-3 transition-colors cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-amber-600" />
                My Drafts
              </Link>
            )}
            <UserAccountMenu />
            {!isProUser && (
              <Link
                href="/trends"
                className="hidden md:inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-purple-600 text-white text-xs font-bold py-2.5 px-4 transition-all duration-200 shadow-sm cursor-pointer"
              >
                Get Started
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* 3. DYNAMIC SPLIT / CENTERED HERO SECTION */}
      <section className="relative pt-8 pb-6 sm:pt-10 sm:pb-10 px-4 sm:px-6 overflow-hidden">
        {/* Subtle Theme-Tinted Ambient Hero Wash */}
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{
            background: hasActiveSpotlight
              ? `radial-gradient(ellipse 55% 75% at 75% 45%, ${heroPrimary}14, transparent 70%), radial-gradient(ellipse 50% 65% at 20% 35%, ${heroSecondary}0c, transparent 70%)`
              : "radial-gradient(ellipse 70% 60% at 50% 20%, rgba(124,58,237,0.08), transparent 70%)",
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto">
          {homeConfigLoading ? (
            /* Zero-Jump Minimal Loading Skeleton */
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 py-4">
              <div className="lg:col-span-5 space-y-4">
                <div className="h-6 w-36 rounded-full bg-slate-100 animate-pulse mx-auto lg:mx-0" />
                <div className="h-14 w-4/5 rounded-2xl bg-slate-100 animate-pulse mx-auto lg:mx-0" />
                <div className="h-12 w-full max-w-md rounded-xl bg-slate-100 animate-pulse mx-auto lg:mx-0" />
                <div className="h-12 w-56 rounded-full bg-slate-100 animate-pulse mx-auto lg:mx-0" />
              </div>
              <div className="lg:col-span-7 h-[340px] sm:h-[380px] rounded-3xl bg-slate-100/80 animate-pulse" />
            </div>
          ) : hasActiveSpotlight && spotlight ? (
            /* SPLIT HERO: Text Copy Left + 3D Rotating Carousel & Theme Info Bar Right */
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-6">
              {/* LEFT: Brand Copy, Feature Chips & Primary CTA */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="lg:col-span-5 text-center lg:text-left"
              >
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200/80 text-purple-700 text-xs font-bold mb-4 shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>New Arrivals</span>
                </div>

                <h1 className="text-4xl sm:text-5xl xl:text-[3.4rem] font-black tracking-tight text-slate-950 leading-[1.08]">
                  Create{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-indigo-600 to-fuchsia-600">
                    Viral Reels
                  </span>{" "}
                  <br className="hidden sm:inline" />
                  in Seconds
                </h1>

                <p className="mt-4 text-sm sm:text-[15px] text-slate-500 max-w-md mx-auto lg:mx-0 leading-relaxed">
                  Discover our latest templates and turn your clips into
                  scroll-stopping reels with AI-powered edits, trending effects,
                  and cinematic styles.
                </p>

                {/* 3 Compact Feature Chips */}
                <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-5">
                  {HERO_FEATURES.map((feat) => {
                    const Icon = feat.icon;
                    return (
                      <div
                        key={feat.line1}
                        className="flex items-center gap-2 text-left"
                      >
                        <div className="h-8 w-8 rounded-full bg-purple-50 border border-purple-200/80 text-purple-600 flex items-center justify-center flex-shrink-0 shadow-xs">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="text-[11px] font-bold text-slate-700 leading-tight">
                          <div>{feat.line1}</div>
                          <div className="text-slate-500 font-semibold">
                            {feat.line2}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Primary CTA */}
                <div className="mt-6 flex items-center justify-center lg:justify-start">
                  <Link
                    href="/trends"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-bold py-3.5 px-7 shadow-[0_12px_28px_-8px_rgba(124,58,237,0.55)] transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                  >
                    Explore New Arrivals
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>

              {/* RIGHT: 3D Rotating Carousel + Floating White Theme Info Bar */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                className="lg:col-span-7"
              >
                <HeroThemeSpotlight
                  spotlight={spotlight}
                  templates={spotlightTemplates}
                />
              </motion.div>
            </div>
          ) : (
            /* CENTERED FALLBACK HERO (Automatically activates when Admin turns Spotlight OFF) */
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="pt-4 pb-2 text-center max-w-4xl mx-auto"
            >
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200/80 text-purple-700 text-xs font-bold mb-4 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>New Arrivals</span>
              </div>

              <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-950 leading-[1.12]">
                Create{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-indigo-600 to-fuchsia-600">
                  Viral Reels
                </span>{" "}
                in Seconds
              </h1>

              <p className="mt-4 text-sm md:text-base text-slate-500 max-w-2xl mx-auto font-normal px-2 leading-relaxed">
                Discover our latest templates and turn your clips into
                scroll-stopping reels with AI-powered edits, trending effects,
                and cinematic styles.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-5 sm:gap-7">
                {HERO_FEATURES.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.line1}
                      className="flex items-center gap-2 text-left"
                    >
                      <div className="h-8 w-8 rounded-full bg-purple-50 border border-purple-200/80 text-purple-600 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="text-[11px] font-bold text-slate-700 leading-tight">
                        <div>{feat.line1}</div>
                        <div className="text-slate-500 font-semibold">
                          {feat.line2}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-center relative z-20 w-full sm:w-auto px-4 sm:px-0">
                <Link
                  href="/trends"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-bold py-3.5 px-7 shadow-[0_12px_28px_-8px_rgba(124,58,237,0.55)] transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  Explore New Arrivals
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* 4. TRENDING TEMPLATES ROW (Compact 3-Col Mobile Grid | 6-Col Desktop Row) */}
      <section
        id="trending-templates"
        className="pt-5 pb-6 sm:pt-8 sm:pb-8 px-3.5 sm:px-6 max-w-7xl mx-auto"
      >
        <div className="flex items-end justify-between gap-2 sm:gap-3 mb-3.5 sm:mb-5">
          <div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-950 tracking-tight flex items-center gap-1.5 sm:gap-2">
              Trending Templates{" "}
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500" />
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              <span className="sm:hidden">
                Hold any card to preview &bull; Tap to customize
              </span>
              <span className="hidden sm:inline">
                Hover any card to preview the beat cut &bull; Tap to customize
              </span>
            </p>
          </div>

          <Link
            href="/trends"
            className="inline-flex items-center gap-0.5 sm:gap-1 text-[11px] sm:text-xs font-bold text-rose-600 hover:text-rose-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            View all {visibleTrendingTemplates.length}
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Link>
        </div>

        <div className="relative">
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3.5">
            {trendingTemplates.map((tpl: TemplateItem, idx) => (
              <motion.div
                key={tpl.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
              >
                <TemplateCard tpl={tpl} variant="trending" compactMobile />
              </motion.div>
            ))}
          </div>

          {/* Floating Direct-Redirect '>' Arrow Button -> /trends */}
          <Link
            href="/trends"
            aria-label="Explore all trending templates"
            title="View all trending templates"
            className="hidden sm:flex group absolute -right-3 xl:-right-5 top-1/2 -translate-y-1/2 z-30 h-11 w-11 rounded-full bg-white text-slate-900 border border-slate-200/90 shadow-xl shadow-slate-900/10 items-center justify-center hover:bg-rose-600 hover:text-white hover:border-rose-600 hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.5] transition-transform group-hover:translate-x-0.5" />
          </Link>

          {/* Mobile Quick Redirect Button */}
          <div className="mt-3 sm:hidden">
            <Link
              href="/trends"
              className="w-full py-2.5 px-4 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              Explore All {visibleTrendingTemplates.length} Trending Templates
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. FEATURED TEMPLATES ROW (Compact 3-Col Mobile Grid | 6-Col Desktop Row) */}
      <section
        id="templates"
        className="pt-3 pb-7 sm:pt-6 sm:pb-10 px-3.5 sm:px-6 max-w-7xl mx-auto"
      >
        <div className="flex items-end justify-between gap-2 sm:gap-3 mb-3.5 sm:mb-5">
          <div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-950 tracking-tight flex items-center gap-1.5 sm:gap-2">
              Featured Templates{" "}
              <Compass className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              <span className="sm:hidden">
                Hold any card to preview &bull; Tap to customize
              </span>
              <span className="hidden sm:inline">
                Hover to preview video transitions &bull; Tap to customize
                photos instantly
              </span>
            </p>
          </div>

          <Link
            href="/templates"
            className="inline-flex items-center gap-0.5 sm:gap-1 text-[11px] sm:text-xs font-bold text-purple-600 hover:text-purple-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            View all {visibleFeaturedTemplates.length}
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Link>
        </div>

        <div className="relative">
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3.5">
            {featuredTemplates.map((tpl: TemplateItem, idx) => (
              <motion.div
                key={tpl.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
              >
                <TemplateCard tpl={tpl} variant="featured" compactMobile />
              </motion.div>
            ))}
          </div>

          {/* Floating Direct-Redirect '>' Arrow Button -> /templates */}
          <Link
            href="/templates"
            aria-label="Explore all featured templates"
            title="View all featured templates"
            className="hidden sm:flex group absolute -right-3 xl:-right-5 top-1/2 -translate-y-1/2 z-30 h-11 w-11 rounded-full bg-white text-slate-900 border border-slate-200/90 shadow-xl shadow-slate-900/10 items-center justify-center hover:bg-purple-600 hover:text-white hover:border-purple-600 hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.5] transition-transform group-hover:translate-x-0.5" />
          </Link>

          {/* Mobile Quick Redirect Button */}
          <div className="mt-3 sm:hidden">
            <Link
              href="/templates"
              className="w-full py-2.5 px-4 rounded-xl bg-purple-50 border border-purple-200/80 text-purple-700 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              Explore All {visibleFeaturedTemplates.length} Featured Templates
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* DIVIDER LINE */}
      <div className="max-w-7xl mx-auto px-6">
        <hr className="border-t border-slate-200/80" />
      </div>

      {/* 6. EXPLORE TEMPLATES BY CATEGORY (Admin-Controlled 2-Row 16:9 Grid) */}
      <HomeCategoryGrid
        categories={homeCategories}
        allActiveTemplates={visibleAllTemplates}
        loading={homeConfigLoading}
      />

      {/* DIVIDER LINE */}
      <div className="max-w-7xl mx-auto px-6">
        <hr className="border-t border-slate-200/80" />
      </div>

      {/* 7. HOW CLIPS TO REEL WORKS (Responsive 16:9 Kinetic Video Player) */}
      <HowItWorksVideo />

      {/* DIVIDER LINE */}
      <div className="max-w-7xl mx-auto px-6 py-2">
        <hr className="border-t border-slate-200/80" />
      </div>

      {/* 8. CLIPS TO REEL PRO WORKSPACE CALLOUT */}
      <section className="py-8 px-4 sm:px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl bg-slate-950 text-white p-6 sm:p-7 md:p-12 relative overflow-hidden shadow-2xl"
        >
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-purple-600/30 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />

          <div className="relative z-10 max-w-2xl text-center sm:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-[11px] sm:text-xs font-bold mb-3">
              <Camera className="w-3.5 h-3.5 text-purple-400" />
              Full Customization Studio
            </div>

            <h2 className="text-2xl md:text-4xl font-black tracking-tight leading-tight">
              Prefer building custom reels from scratch?
            </h2>

            <p className="mt-3 text-slate-400 text-xs md:text-sm leading-relaxed max-w-lg mx-auto sm:mx-0">
              Open the full <strong>Clips to Reel Editor</strong> to build 9:16
              reels with 10 custom 3D camera drift moves, 12 spatial
              transitions, Instagram safe-zone overlays, and free music catalog
              streaming.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-4 items-center relative z-20">
              <button
                type="button"
                onClick={handleGoToStudio}
                disabled={isNavigatingToStudio}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-bold py-3.5 sm:py-3 px-6 shadow-lg shadow-purple-600/30 transition-all active:scale-95 cursor-pointer disabled:opacity-75"
              >
                {isNavigatingToStudio ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading Editor...
                  </>
                ) : (
                  <>
                    Launch Clips to Reel Editor
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <span className="text-[10px] sm:text-[11px] text-slate-400">
                100% Free &bull; Instant Downloads &bull; In-Browser GPU Export
              </span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 9. FOOTER (Dedicated Compact Mobile Footer + Untouched Desktop Footer) */}
      <footer className="relative border-t border-slate-200/90 bg-gradient-to-b from-white via-[#FDFDFF] to-slate-50/90 mt-8 md:mt-12">
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />

        {/* MOBILE-ONLY COMPACT FOOTER (< md) */}
        <div className="md:hidden px-4 pt-7 pb-8 space-y-5">
          {/* Brand + Full-Width Products Launcher */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-3">
              <a
                href="https://inteleraai.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center"
                title="Visit IntelEra AI"
              >
                <img
                  src="/intelera-logo.png"
                  alt="IntelEra AI"
                  className="h-9 w-auto object-contain"
                />
              </a>
              <span className="px-2.5 py-1 rounded-full bg-purple-50 border border-purple-200/70 text-[10px] font-bold text-purple-700">
                Hyderabad, India
              </span>
            </div>

            <p className="text-[11.5px] text-slate-500 leading-relaxed">
              Turn your photos and clips into viral, beat-matched vertical
              videos in seconds.
            </p>

            <button
              type="button"
              onClick={() => setShowProductsModal(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-purple-50 active:bg-purple-100 border border-purple-200/90 text-purple-800 text-xs font-bold transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-purple-600" />
              Explore IntelEra AI Products
              <ArrowRight className="w-3.5 h-3.5 text-purple-500" />
            </button>
          </div>

          {/* Explore Links — Clean 2-Column Grid */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">
              Explore
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700">
              <Link
                href="/trends"
                className="px-3 py-2.5 rounded-xl bg-white border border-slate-200/80 active:bg-slate-50 flex items-center justify-between"
              >
                <span>Trending</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="/templates"
                className="px-3 py-2.5 rounded-xl bg-white border border-slate-200/80 active:bg-slate-50 flex items-center justify-between"
              >
                <span>Featured</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="#categories"
                className="px-3 py-2.5 rounded-xl bg-white border border-slate-200/80 active:bg-slate-50 flex items-center justify-between"
              >
                <span>Categories</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="/pricing"
                className="px-3 py-2.5 rounded-xl bg-white border border-slate-200/80 active:bg-slate-50 flex items-center justify-between"
              >
                <span>Pricing &amp; Pro</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="/drafts"
                className="col-span-2 px-3 py-2.5 rounded-xl bg-white border border-slate-200/80 active:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5 text-purple-600" />
                  My Cloud Drafts
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Support Quick-Action Strip */}
          <div className="space-y-2.5">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">
              Support
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <a
                href="https://wa.me/919014068181?text=Hi%20Clips%20to%20Reel%20team%2C%20I%20need%20help%20with%20Clips%20to%20Reel."
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-2 rounded-xl bg-emerald-50 active:bg-emerald-100 border border-emerald-200/90 text-emerald-800 text-[11px] font-bold flex flex-col items-center justify-center gap-1"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                WhatsApp
              </a>
              <a
                href="tel:+919014068181"
                className="py-2.5 px-2 rounded-xl bg-white active:bg-slate-50 border border-slate-200/90 text-slate-800 text-[11px] font-bold flex flex-col items-center justify-center gap-1"
              >
                <Phone className="w-4 h-4 text-purple-600" />
                Call Us
              </a>
              <a
                href="mailto:info@inteleraai.com"
                className="py-2.5 px-2 rounded-xl bg-white active:bg-slate-50 border border-slate-200/90 text-slate-800 text-[11px] font-bold flex flex-col items-center justify-center gap-1"
              >
                <Mail className="w-4 h-4 text-purple-600" />
                Email
              </a>
            </div>

            <p className="text-[10.5px] text-slate-400 leading-relaxed flex items-start gap-1.5 px-1 pt-0.5">
              <MapPin className="w-3 h-3 text-purple-500 flex-shrink-0 mt-0.5" />
              <span>
                4th Floor, Door Nos. 1-4A 1-4B, Serilingampally, Nallagandla Rd,
                Gopanpalle, Hyderabad, TG 500046
              </span>
            </p>
          </div>

          {/* Compact Legal & Copyright Bar */}
          <div className="pt-4 border-t border-slate-200/80 text-center space-y-2">
            <div className="flex items-center justify-center gap-4 text-[11px] font-semibold text-slate-600">
              <Link href="/privacy" className="hover:text-purple-600">
                Privacy
              </Link>
              <span className="text-slate-300">&bull;</span>
              <Link href="/terms" className="hover:text-purple-600">
                Terms
              </Link>
              <span className="text-slate-300">&bull;</span>
              <Link href="/refund-policy" className="hover:text-purple-600">
                Refund Policy
              </Link>
            </div>
            <p className="text-[10.5px] text-slate-400">
              &copy; {new Date().getFullYear()}{" "}
              <strong className="text-slate-600 font-bold">
                Clips to Reel
              </strong>{" "}
              by IntelEra AI. All rights reserved.
            </p>
          </div>
        </div>

        {/* DESKTOP FOOTER (md+ — Untouched) */}
        <div className="hidden md:block max-w-7xl mx-auto px-6 py-12 sm:py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Column 1: Larger IntelEra AI Brand + Products Popup */}
            <div className="md:col-span-5 space-y-4">
              <a
                href="https://inteleraai.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center"
                title="Visit IntelEra AI"
              >
                <img
                  src="/intelera-logo.png"
                  alt="IntelEra AI"
                  className="h-12 sm:h-14 w-auto object-contain"
                />
              </a>

              <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed max-w-sm">
                Turn your photos and clips into viral, beat-matched vertical
                videos in seconds. Built for creators, brands, and modern
                marketing teams.
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowProductsModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200/90 text-purple-800 text-xs font-bold shadow-xs transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-purple-600" />
                  Explore IntelEra AI Products
                  <ArrowRight className="w-3.5 h-3.5 text-purple-500" />
                </button>
              </div>
            </div>

            {/* Column 2: Clean Product Navigation */}
            <div className="md:col-span-3 space-y-3.5">
              <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-900">
                Explore
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-slate-600 font-medium">
                <li>
                  <Link
                    href="/trends"
                    className="hover:text-purple-600 transition-colors"
                  >
                    Trending Templates
                  </Link>
                </li>
                <li>
                  <Link
                    href="/templates"
                    className="hover:text-purple-600 transition-colors"
                  >
                    Featured Vault
                  </Link>
                </li>
                <li>
                  <Link
                    href="#categories"
                    className="hover:text-purple-600 transition-colors"
                  >
                    Browse Categories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pricing"
                    className="hover:text-purple-600 transition-colors"
                  >
                    Pricing &amp; Pro Pack
                  </Link>
                </li>
                <li>
                  <Link
                    href="/drafts"
                    className="hover:text-purple-600 transition-colors"
                  >
                    My Cloud Drafts
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact & Support */}
            <div className="md:col-span-4 space-y-3.5">
              <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-900">
                Contact &amp; Support
              </h4>

              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs space-y-3">
                <ul className="space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-center gap-2.5">
                    <Mail className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                    <a
                      href="mailto:info@inteleraai.com"
                      className="hover:text-purple-600 transition-colors font-semibold truncate"
                    >
                      info@inteleraai.com
                    </a>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Phone className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                    <a
                      href="tel:+919014068181"
                      className="hover:text-purple-600 transition-colors font-semibold"
                    >
                      +91 9014068181
                    </a>
                  </li>
                  <li className="flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-purple-600 flex-shrink-0 mt-0.5" />
                    <span>
                      4th Floor, Door Nos. 1-4A 1-4B, Serilingampally,
                      Nallagandla Rd, Gopanpalle, Hyderabad, Telangana 500046
                    </span>
                  </li>
                </ul>

                <a
                  href="https://wa.me/919014068181?text=Hi%20Clips%20to%20Reel%20team%2C%20I%20need%20help%20with%20Clips%20to%20Reel."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/90 text-emerald-800 text-xs font-bold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                  Chat on WhatsApp Support
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Legal & Copyright Bar */}
          <div className="mt-10 pt-6 border-t border-slate-200/70 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3 text-center sm:text-left">
            <p>
              &copy; {new Date().getFullYear()}{" "}
              <strong className="text-slate-700 font-bold">
                Clips to Reel
              </strong>
              . Powered by IntelEra AI. All rights reserved.
            </p>
            <div className="flex items-center gap-5 flex-wrap justify-center font-medium">
              <Link
                href="/privacy"
                className="hover:text-purple-600 transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="hover:text-purple-600 transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                href="/refund-policy"
                className="hover:text-purple-600 transition-colors"
              >
                Refund Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <MobileBottomNav />
    </div>
  );
}
