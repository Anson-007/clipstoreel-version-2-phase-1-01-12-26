"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  Save,
  Loader2,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Search,
  AlertCircle,
  Palette,
} from "lucide-react";
import { ALL_TEMPLATES, TemplateItem } from "../../data/templates";
import { ALL_TEMPLATE_CATEGORIES } from "../../data/templateCatalog";
import {
  fetchAdminHomeConfig,
  saveHeroSpotlight,
  type AmbientIntensity,
  type HeroSpotlightConfig,
  type SpotlightRedirectMode,
} from "../../lib/backend/homeConfig";
import { HeroThemeSpotlight } from "../HeroThemeSpotlight";

interface AdminHeroSpotlightTabProps {
  onToast: (msg: string) => void;
  onError: (msg: string) => void;
}

const THEME_PRESETS = [
  {
    name: "Doomsday Green",
    primary: "#10b981",
    secondary: "#059669",
    badge: "DOOMSDAY DROP",
  },
  {
    name: "Violet Pop",
    primary: "#7c3aed",
    secondary: "#ec4899",
    badge: "NEW DROP",
  },
  {
    name: "Christmas Crimson",
    primary: "#ef4444",
    secondary: "#f59e0b",
    badge: "HOLIDAY SPECIAL",
  },
  {
    name: "Diwali Amber",
    primary: "#f59e0b",
    secondary: "#ea580c",
    badge: "FESTIVE DROP",
  },
  {
    name: "Ocean Cyan",
    primary: "#06b6d4",
    secondary: "#3b82f6",
    badge: "FRESH REELS",
  },
];

const TEMPLATE_MAP = new Map<string, TemplateItem>(
  ALL_TEMPLATES.map((t) => [t.id, t]),
);

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export const AdminHeroSpotlightTab: React.FC<AdminHeroSpotlightTabProps> = ({
  onToast,
  onError,
}) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [enabled, setEnabled] = useState(true);
  const [title, setTitle] = useState("Avengers: Doomsday");
  const [slug, setSlug] = useState("avengers-doomsday");
  const [badgeText, setBadgeText] = useState("DOOMSDAY DROP");
  const [subtitle, setSubtitle] = useState(
    "Beat-synced green-aura edits & viral cuts ready in seconds.",
  );
  const [primaryColor, setPrimaryColor] = useState("#10b981");
  const [secondaryColor, setSecondaryColor] = useState("#059669");
  const [ambientIntensity, setAmbientIntensity] =
    useState<AmbientIntensity>("medium");
  const [cycleSeconds, setCycleSeconds] = useState(3.5);
  const [redirectMode, setRedirectMode] =
    useState<SpotlightRedirectMode>("theme");
  const [redirectCategory, setRedirectCategory] =
    useState<string>("Avengers Doomsday");
  const [templateIds, setTemplateIds] = useState<string[]>([]);

  const [tplSearch, setTplSearch] = useState("");

  useEffect(() => {
    let active = true;
    fetchAdminHomeConfig()
      .then((res) => {
        if (!active) return;
        const s = res.spotlight;
        setEnabled(Boolean(s.enabled));
        setTitle(s.title || "Featured Theme");
        setSlug(s.slug || "featured-theme");
        setBadgeText(s.badge_text || "FEATURED DROP");
        setSubtitle(s.subtitle || "");
        setPrimaryColor(s.primary_color || "#10b981");
        setSecondaryColor(s.secondary_color || "#059669");
        setAmbientIntensity(s.ambient_intensity || "medium");
        setCycleSeconds(Number(s.cycle_seconds || 3.5));
        setRedirectMode(s.redirect_mode || "theme");
        setRedirectCategory(s.redirect_category || "Avengers Doomsday");
        setTemplateIds(Array.isArray(s.template_ids) ? s.template_ids : []);
      })
      .catch((err) => {
        if (active) {
          onError(
            err instanceof Error
              ? err.message
              : "Failed to load hero spotlight settings.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [onError]);

  const selectedTemplates = useMemo(
    () =>
      templateIds
        .map((id) => TEMPLATE_MAP.get(id))
        .filter((t): t is TemplateItem => Boolean(t)),
    [templateIds],
  );

  const livePreviewConfig: HeroSpotlightConfig = useMemo(
    () => ({
      id: 1,
      enabled,
      slug: slug || "featured-theme",
      badge_text: badgeText || "FEATURED DROP",
      title: title || "Featured Theme",
      subtitle,
      primary_color: primaryColor,
      secondary_color: secondaryColor,
      ambient_intensity: ambientIntensity,
      template_ids: templateIds,
      cycle_seconds: cycleSeconds,
      redirect_mode: redirectMode,
      redirect_category: redirectMode === "category" ? redirectCategory : null,
      updated_at: "",
    }),
    [
      enabled,
      slug,
      badgeText,
      title,
      subtitle,
      primaryColor,
      secondaryColor,
      ambientIntensity,
      templateIds,
      cycleSeconds,
      redirectMode,
      redirectCategory,
    ],
  );

  const availableTemplates = useMemo(() => {
    const picked = new Set(templateIds);
    const q = tplSearch.trim().toLowerCase();
    return ALL_TEMPLATES.filter((t) => {
      if (picked.has(t.id)) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    }).slice(0, 12);
  }, [templateIds, tplSearch]);

  const addTemplate = (id: string) => {
    if (templateIds.length >= 5) return;
    setTemplateIds((prev) => [...prev, id]);
  };

  const removeTemplate = (id: string) => {
    setTemplateIds((prev) => prev.filter((item) => item !== id));
  };

  const moveTemplate = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= templateIds.length) return;
    setTemplateIds((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(nextIdx, 0, moved);
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await saveHeroSpotlight({
        enabled,
        slug: slugify(slug || title) || "featured-theme",
        badgeText: badgeText.trim() || "FEATURED DROP",
        title: title.trim() || "Featured Theme",
        subtitle: subtitle.trim(),
        primaryColor,
        secondaryColor,
        ambientIntensity,
        templateIds,
        cycleSeconds,
        redirectMode,
        redirectCategory: redirectMode === "category" ? redirectCategory : null,
      });
      setSlug(saved.slug);
      onToast("Hero Spotlight saved & live on homepage");
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to save Hero Spotlight.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500">
        <Loader2 className="w-5 h-5 text-purple-600 animate-spin" />
        Loading Hero Spotlight controls...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: CONTROLS */}
      <div className="lg:col-span-6 space-y-5">
        {/* Enable Toggle Card */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="text-sm font-black text-slate-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              Hero 3D Spotlight Carousel
            </h2>
            <p className="text-xs text-slate-500">
              When turned <strong>OFF</strong> (or 0 templates selected), the
              homepage Hero centers automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEnabled((prev) => !prev)}
            className={`relative inline-flex h-7 w-12 flex-shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              enabled ? "bg-emerald-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                enabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {enabled && templateIds.length === 0 && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <span>
              Pick at least <strong>1 template</strong> below (best with 5) so
              the 3D rotating fan renders on the homepage.
            </span>
          </div>
        )}

        {/* Theme Identity & Colors */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-purple-600" />
              Theme Identity &amp; Ambient Waves
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setPrimaryColor(preset.primary);
                    setSecondaryColor(preset.secondary);
                    setBadgeText(preset.badge);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[10px] font-bold text-slate-700 cursor-pointer"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: preset.primary }}
                  />
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                Theme Title (Shown in White Info Bar)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  const next = e.target.value;
                  setTitle(next);
                  if (!slug || slug === slugify(title)) {
                    setSlug(slugify(next));
                  }
                }}
                placeholder="Avengers: Doomsday"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                Floating Center Card Badge
              </label>
              <input
                type="text"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="DOOMSDAY DROP"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                Theme Tagline (Shown in White Info Bar Below Carousel)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Beat-synced green-aura edits & viral cuts ready in seconds."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                Primary Theme Color
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="flex-1 bg-transparent font-mono text-xs font-bold text-slate-700 outline-none uppercase"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                Secondary Wave Color
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="flex-1 bg-transparent font-mono text-xs font-bold text-slate-700 outline-none uppercase"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                Ambient Wave Intensity
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100">
                {(["subtle", "medium", "vivid"] as AmbientIntensity[]).map(
                  (lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setAmbientIntensity(lvl)}
                      className={`py-1.5 rounded-lg text-[11px] font-bold capitalize cursor-pointer transition-all ${
                        ambientIntensity === lvl
                          ? "bg-white text-slate-950 shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {lvl}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-600">
                  Carousel Auto-Rotate Speed
                </label>
                <span className="text-[11px] font-mono font-bold text-purple-700">
                  {cycleSeconds.toFixed(1)}s
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={8}
                step={0.5}
                value={cycleSeconds}
                onChange={(e) => setCycleSeconds(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer mt-2"
              />
            </div>
          </div>
        </div>

        {/* Click Redirect Settings */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
            Click Redirect Destination
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                Redirect Mode
              </label>
              <select
                value={redirectMode}
                onChange={(e) =>
                  setRedirectMode(e.target.value as SpotlightRedirectMode)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
              >
                <option value="theme">
                  Custom Theme View (/trends?theme=...)
                </option>
                <option value="category">
                  Category Filter (/trends?category=...)
                </option>
              </select>
            </div>

            {redirectMode === "theme" ? (
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">
                  Theme URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  placeholder="avengers-doomsday"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-xs font-mono font-bold text-slate-800 outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>
            ) : (
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">
                  Target Category
                </label>
                <select
                  value={redirectCategory}
                  onChange={(e) => setRedirectCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
                >
                  {ALL_TEMPLATE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <p className="text-[11px] text-slate-500">
            Clicking the center card or theme info bar will open:{" "}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-purple-700 font-mono">
              {redirectMode === "theme"
                ? `/trends?theme=${slug || "featured-theme"}`
                : `/trends?category=${encodeURIComponent(redirectCategory)}`}
            </code>
          </p>
        </div>

        {/* Template Picker (Max 5) */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              Spotlight Templates ({templateIds.length} / 5)
            </h3>
            {templateIds.length > 0 && (
              <button
                type="button"
                onClick={() => setTemplateIds([])}
                className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {selectedTemplates.length > 0 && (
            <div className="space-y-2">
              {selectedTemplates.map((tpl, idx) => (
                <div
                  key={tpl.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[10px] font-black text-slate-400 w-4">
                      #{idx + 1}
                    </span>
                    <img
                      src={tpl.thumbnail}
                      alt={tpl.title}
                      className="w-8 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {tpl.title}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {tpl.category} &bull; {tpl.bpm}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveTemplate(idx, -1)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === selectedTemplates.length - 1}
                      onClick={() => moveTemplate(idx, 1)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTemplate(tpl.id)}
                      className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {templateIds.length < 5 && (
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="relative">
                <input
                  type="text"
                  value={tplSearch}
                  onChange={(e) => setTplSearch(e.target.value)}
                  placeholder="Search templates to add to spotlight..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white pl-8 pr-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-purple-500/20"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {availableTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => addTemplate(tpl.id)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white hover:border-purple-300 hover:bg-purple-50/40 p-2 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={tpl.thumbnail}
                        alt={tpl.title}
                        className="w-7 h-9 rounded-md object-cover border border-slate-200 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-slate-900 truncate">
                          {tpl.title}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {tpl.category}
                        </p>
                      </div>
                    </div>
                    <Plus className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Save Button */}
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="w-full py-3.5 px-5 rounded-2xl bg-slate-950 hover:bg-purple-700 text-white text-xs font-black shadow-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving Hero Spotlight...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Hero Spotlight Changes
            </>
          )}
        </button>
      </div>

      {/* RIGHT: LIVE 1-TO-1 3D CAROUSEL PREVIEW */}
      <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-slate-500">
            Live Homepage Spotlight Preview
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
              enabled && selectedTemplates.length > 0
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {enabled && selectedTemplates.length > 0
              ? "Active on Home"
              : "Hidden (Hero Centered)"}
          </span>
        </div>

        <div className="relative rounded-3xl bg-[#FDFDFF] border border-slate-200/90 p-5 sm:p-6 shadow-sm overflow-hidden">
          {selectedTemplates.length > 0 ? (
            <HeroThemeSpotlight
              spotlight={livePreviewConfig}
              templates={selectedTemplates}
              isPreview
              compact
            />
          ) : (
            <div className="min-h-[300px] flex flex-col items-center justify-center text-center px-6 text-slate-400">
              <Sparkles className="w-7 h-7 mb-2 text-purple-400" />
              <p className="text-xs font-bold text-slate-700">
                No Spotlight Templates Selected
              </p>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
                Pick 3–5 templates on the left to preview the 3D rotating
                carousel &amp; theme info bar here.
              </p>
            </div>
          )}
        </div>

        <p className="text-[11px] text-slate-400 text-center">
          Hover the center card to test the muted video preview &bull; Click any
          side card to rotate it forward.
        </p>
      </div>
    </div>
  );
};
