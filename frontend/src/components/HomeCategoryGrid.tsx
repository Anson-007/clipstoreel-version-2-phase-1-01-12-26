"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { LayoutGrid, ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import type { HomeCategoryItem } from "../lib/backend/homeConfig";
import type { TemplateItem } from "../data/templates";

interface HomeCategoryGridProps {
  categories: HomeCategoryItem[];
  allActiveTemplates: TemplateItem[];
  loading?: boolean;
}

export const HomeCategoryGrid: React.FC<HomeCategoryGridProps> = ({
  categories,
  allActiveTemplates,
  loading = false,
}) => {
  const countsByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const tpl of allActiveTemplates) {
      map.set(tpl.category, (map.get(tpl.category) || 0) + 1);
    }
    return map;
  }, [allActiveTemplates]);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.is_active !== false).slice(0, 10),
    [categories],
  );

  if (!loading && activeCategories.length === 0) {
    return null;
  }

  return (
    <section
      id="categories"
      className="py-8 sm:py-10 px-4 sm:px-6 max-w-7xl mx-auto"
    >
      {/* Section Header */}
      <div className="flex items-end justify-between gap-3 mb-5 sm:mb-6">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-2xl bg-purple-50 border border-purple-200/80 text-purple-600 flex items-center justify-center flex-shrink-0 shadow-sm">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-slate-950 tracking-tight">
              Explore Templates by Category
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Jump straight into curated reel presets built for your niche and
              style
            </p>
          </div>
        </div>

        <Link
          href="/trends"
          className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-purple-600 hover:text-purple-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          View All Categories
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Loading Skeletons */}
      {loading && activeCategories.length === 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[16/9] rounded-2xl bg-slate-200/70 animate-pulse"
            />
          ))}
        </div>
      ) : (
        /* 2-Row 16:9 Grid (5 cols × 2 rows on desktop, 2 cols on mobile) */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {activeCategories.map((cat, idx) => {
            const count = countsByCategory.get(cat.target_category) || 0;
            const accent = cat.accent_color || "#7c3aed";

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.32,
                  delay: Math.min(idx * 0.04, 0.35),
                }}
              >
                <Link
                  href={`/trends?category=${encodeURIComponent(cat.target_category)}`}
                  className="group relative block aspect-[16/9] w-full rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${accent}ee 0%, #0f172a 100%)`,
                  }}
                >
                  {/* Custom 16:9 Thumbnail Image */}
                  {cat.thumbnail_url ? (
                    <img
                      src={cat.thumbnail_url}
                      alt={cat.label}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                    />
                  ) : (
                    <div
                      className="absolute inset-0 opacity-60 transition-transform duration-500 group-hover:scale-110"
                      style={{
                        background: `radial-gradient(circle at 25% 25%, ${accent}, transparent 65%), radial-gradient(circle at 85% 85%, rgba(255,255,255,0.22), transparent 55%)`,
                      }}
                    />
                  )}

                  {/* Readability Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 group-hover:via-black/20 transition-colors duration-300" />

                  {/* Hover Subtle Accent Ring */}
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{
                      boxShadow: `inset 0 0 0 1.5px ${accent}`,
                    }}
                  />

                  {/* Bottom Content Row */}
                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-3.5 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-black leading-tight tracking-tight truncate drop-shadow">
                        {cat.label}
                      </h3>
                      <p className="text-[10px] sm:text-[11px] font-medium text-white/80 mt-0.5 flex items-center gap-1 truncate">
                        {count > 0 ? (
                          `${count} ${count === 1 ? "Template" : "Templates"}`
                        ) : (
                          <>
                            <Sparkles className="w-2.5 h-2.5 text-amber-300 flex-shrink-0" />
                            <span>Coming Soon</span>
                          </>
                        )}
                      </p>
                    </div>

                    <span className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-white text-slate-950 flex items-center justify-center flex-shrink-0 shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white">
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
};
