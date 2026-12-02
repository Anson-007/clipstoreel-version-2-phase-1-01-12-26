"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Shield,
  Users,
  Download,
  TrendingUp,
  Eye,
  EyeOff,
  RefreshCw,
  Search,
  Crown,
  Sparkles,
  ExternalLink,
  Loader2,
  Lock,
  CheckCircle2,
  Clock,
  Layers,
  AlertCircle,
  CreditCard,
  Plus,
  Minus,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { UserAccountMenu } from "../../components/UserAccountMenu";
import {
  ALL_TEMPLATES,
  FEATURED_TEMPLATES,
  TRENDING_TEMPLATES,
  TemplateCategory,
} from "../../data/templates";
import {
  ALL_TEMPLATE_CATEGORIES,
  isValidTemplateCategory,
} from "../../data/templateCatalog";
import {
  AdminDashboardData,
  AdminTimeframe,
  fetchAdminDashboardData,
  getSinceIso,
  updateGlobalWatermark,
  updateUserPlan,
  updateUserWatermarkFree,
  upsertTemplateSetting,
} from "../../lib/backend/admin";
import type { PlanTier, WatermarkMode } from "../../lib/backend/types";

const TRENDING_ID_SET = new Set(TRENDING_TEMPLATES.map((t) => t.id));
const TEMPLATE_MAP = new Map(ALL_TEMPLATES.map((t) => [t.id, t]));

function formatRelativeDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboardPage() {
  const {
    user,
    profile,
    loading: authLoading,
    signInWithGoogle,
    signOut,
    refreshProfile,
  } = useAuth();

  const [roleWaitDone, setRoleWaitDone] = useState(false);
  const [timeframe, setTimeframe] = useState<AdminTimeframe>("30d");
  const [activeTab, setActiveTab] = useState<
    "templates" | "users" | "exports" | "payments"
  >("templates");

  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [fetching, setFetching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [tplSearch, setTplSearch] = useState("");
  const [tplFilter, setTplFilter] = useState<
    "all" | "trending" | "featured" | "pro" | "hidden"
  >("all");
  const [tplSort, setTplSort] = useState<
    "exports" | "opens" | "conversion" | "title"
  >("exports");
  const [userSearch, setUserSearch] = useState("");
  const [userSegment, setUserSegment] = useState<"all" | "pro" | "vip">("all");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  useEffect(() => {
    if (!user) {
      setRoleWaitDone(true);
      return;
    }
    if (profile) {
      setRoleWaitDone(true);
      return;
    }
    setRoleWaitDone(false);
    refreshProfile().finally(() => setRoleWaitDone(true));
  }, [user, profile, refreshProfile]);

  const isAdmin = profile?.role === "admin";

  const loadDashboard = useCallback(async () => {
    if (!isAdmin) return;
    setFetching(true);
    setErrorMsg(null);
    try {
      const result = await fetchAdminDashboardData(timeframe);
      setData(result);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to load admin data.");
    } finally {
      setFetching(false);
    }
  }, [isAdmin, timeframe]);

  useEffect(() => {
    if (isAdmin) {
      loadDashboard();
    }
  }, [isAdmin, loadDashboard]);

  // Actions
  const handleToggleGlobalWatermark = async () => {
    if (!data || savingKey) return;
    const nextVal = !data.defaultWatermark;
    setSavingKey("global_wm");
    setData((prev) => (prev ? { ...prev, defaultWatermark: nextVal } : prev));
    try {
      await updateGlobalWatermark(nextVal);
      showToast(`Global default watermark turned ${nextVal ? "ON" : "OFF"}`);
    } catch (err: any) {
      setData((prev) =>
        prev ? { ...prev, defaultWatermark: !nextVal } : prev,
      );
      setErrorMsg(err?.message || "Failed to update global setting.");
    } finally {
      setSavingKey(null);
    }
  };

  const handleUpdateTemplate = async (params: {
    templateId: string;
    watermarkMode: WatermarkMode;
    isActive: boolean;
    isPremium: boolean;
    category: TemplateCategory;
  }) => {
    if (!data) return;
    const { templateId, watermarkMode, isActive, isPremium, category } = params;
    const prevSetting = data.templateSettings[templateId];
    const defaultTpl = TEMPLATE_MAP.get(templateId);
    const storedCategory =
      defaultTpl && category === defaultTpl.category ? null : category;

    setSavingKey(`tpl_${templateId}`);

    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        templateSettings: {
          ...prev.templateSettings,
          [templateId]: {
            template_id: templateId,
            watermark_mode: watermarkMode,
            is_active: isActive,
            is_premium: isPremium,
            category: storedCategory,
            display_order: prevSetting?.display_order ?? null,
            updated_at: new Date().toISOString(),
          },
        },
      };
    });

    try {
      const saved = await upsertTemplateSetting({
        templateId,
        watermarkMode,
        isActive,
        isPremium,
        category: storedCategory,
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              templateSettings: {
                ...prev.templateSettings,
                [templateId]: saved,
              },
            }
          : prev,
      );
      showToast(`Updated ${defaultTpl?.title || templateId}`);
    } catch (err: any) {
      setData((prev) => {
        if (!prev) return prev;
        const nextMap = { ...prev.templateSettings };
        if (prevSetting) nextMap[templateId] = prevSetting;
        else delete nextMap[templateId];
        return { ...prev, templateSettings: nextMap };
      });
      setErrorMsg(err?.message || "Failed to update template.");
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleUserVip = async (userId: string, nextVip: boolean) => {
    if (!data) return;
    setSavingKey(`user_${userId}`);
    setData((prev) =>
      prev
        ? {
            ...prev,
            profiles: prev.profiles.map((p) =>
              p.id === userId ? { ...p, watermark_free: nextVip } : p,
            ),
          }
        : prev,
    );
    try {
      await updateUserWatermarkFree(userId, nextVip);
      showToast(
        nextVip
          ? "Granted Watermark-Free (VIP) access"
          : "Removed Watermark-Free access",
      );
    } catch (err: any) {
      setData((prev) =>
        prev
          ? {
              ...prev,
              profiles: prev.profiles.map((p) =>
                p.id === userId ? { ...p, watermark_free: !nextVip } : p,
              ),
            }
          : prev,
      );
      setErrorMsg(err?.message || "Failed to update user.");
    } finally {
      setSavingKey(null);
    }
  };

  const handleUpdateUserPlan = async (
    userId: string,
    updates: {
      planTier?: PlanTier;
      exportCredits?: number;
      draftSlots?: number;
    },
    successMsg: string,
  ) => {
    if (!data) return;
    setSavingKey(`plan_${userId}`);
    try {
      const updated = await updateUserPlan(userId, updates);
      setData((prev) =>
        prev
          ? {
              ...prev,
              profiles: prev.profiles.map((p) =>
                p.id === userId ? updated : p,
              ),
            }
          : prev,
      );
      if (userId === user?.id) {
        void refreshProfile();
      }
      showToast(successMsg);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update user plan.");
    } finally {
      setSavingKey(null);
    }
  };

  // Derived KPIs & lists
  const kpis = useMemo(() => {
    if (!data) {
      return {
        totalUsers: 0,
        newUsersInRange: 0,
        proUsers: 0,
        vipUsers: 0,
        totalOpens: 0,
        totalUploads: 0,
        totalExports: 0,
        watermarkedExports: 0,
        cleanExports: 0,
        conversionRate: 0,
        topTemplateTitle: "—",
        topTemplateExports: 0,
        hiddenCount: 0,
        proCount: 0,
        paidPaymentsCount: 0,
        revenueInr: 0,
      };
    }

    const sinceIso = getSinceIso(timeframe);
    const sinceMs = sinceIso ? new Date(sinceIso).getTime() : 0;

    let newUsersInRange = 0;
    let proUsers = 0;
    let vipUsers = 0;
    for (const p of data.profiles) {
      if (p.plan_tier === "pro") proUsers++;
      if (p.watermark_free) vipUsers++;
      if (!sinceIso || new Date(p.created_at).getTime() >= sinceMs) {
        newUsersInRange++;
      }
    }

    let totalOpens = 0;
    let totalUploads = 0;
    let totalExports = 0;
    let watermarkedExports = 0;
    let cleanExports = 0;
    let topId: string | null = null;
    let topExports = 0;

    for (const st of Object.values(data.templateStats)) {
      totalOpens += st.opens;
      totalUploads += st.uploads;
      totalExports += st.exports;
      watermarkedExports += st.watermarked_exports;
      cleanExports += st.clean_exports;
      if (st.exports > topExports) {
        topExports = st.exports;
        topId = st.template_id;
      }
    }

    const hiddenCount = ALL_TEMPLATES.filter(
      (t) => data.templateSettings[t.id]?.is_active === false,
    ).length;

    const proCount = ALL_TEMPLATES.filter((t) => {
      const setting = data.templateSettings[t.id];
      return typeof setting?.is_premium === "boolean"
        ? setting.is_premium
        : Boolean(t.isPremium);
    }).length;

    let paidPaymentsCount = 0;
    let revenuePaise = 0;
    for (const pay of data.recentPayments || []) {
      if (pay.status === "paid") {
        paidPaymentsCount++;
        revenuePaise += pay.amount_paise;
      }
    }

    const conversionRate =
      totalOpens > 0 ? Math.round((totalExports / totalOpens) * 1000) / 10 : 0;

    return {
      totalUsers: data.profiles.length,
      newUsersInRange,
      proUsers,
      vipUsers,
      totalOpens,
      totalUploads,
      totalExports,
      watermarkedExports,
      cleanExports,
      conversionRate,
      topTemplateTitle: topId ? TEMPLATE_MAP.get(topId)?.title || topId : "—",
      topTemplateExports: topExports,
      hiddenCount,
      proCount,
      paidPaymentsCount,
      revenueInr: Math.round(revenuePaise / 100),
    };
  }, [data, timeframe]);

  const templateRows = useMemo(() => {
    const q = tplSearch.trim().toLowerCase();
    const rows = ALL_TEMPLATES.map((tpl) => {
      const stats = data?.templateStats[tpl.id] || {
        template_id: tpl.id,
        opens: 0,
        uploads: 0,
        exports: 0,
        watermarked_exports: 0,
        clean_exports: 0,
      };
      const setting = data?.templateSettings[tpl.id];
      const watermarkMode: WatermarkMode = setting?.watermark_mode || "default";
      const isActive = setting?.is_active ?? true;
      const isPremium =
        typeof setting?.is_premium === "boolean"
          ? setting.is_premium
          : Boolean(tpl.isPremium);
      const effectiveCategory: TemplateCategory =
        setting?.category && isValidTemplateCategory(setting.category)
          ? setting.category
          : tpl.category;
      const isTrending = TRENDING_ID_SET.has(tpl.id);
      const effectiveWatermark =
        watermarkMode === "on"
          ? true
          : watermarkMode === "off"
            ? false
            : (data?.defaultWatermark ?? true);
      const conversion =
        stats.opens > 0 ? (stats.exports / stats.opens) * 100 : 0;

      return {
        tpl,
        stats,
        watermarkMode,
        isActive,
        isPremium,
        effectiveCategory,
        isTrending,
        effectiveWatermark,
        conversion,
      };
    }).filter((row) => {
      if (tplFilter === "trending" && !row.isTrending) return false;
      if (tplFilter === "featured" && row.isTrending) return false;
      if (tplFilter === "pro" && !row.isPremium) return false;
      if (tplFilter === "hidden" && row.isActive) return false;
      if (!q) return true;
      return (
        row.tpl.title.toLowerCase().includes(q) ||
        row.tpl.id.toLowerCase().includes(q) ||
        row.tpl.tag.toLowerCase().includes(q) ||
        row.effectiveCategory.toLowerCase().includes(q) ||
        (row.isPremium ? "pro premium" : "free basic").includes(q)
      );
    });

    rows.sort((a, b) => {
      if (tplSort === "exports") {
        return (
          b.stats.exports - a.stats.exports || b.stats.opens - a.stats.opens
        );
      }
      if (tplSort === "opens") {
        return b.stats.opens - a.stats.opens;
      }
      if (tplSort === "conversion") {
        return b.conversion - a.conversion;
      }
      return a.tpl.title.localeCompare(b.tpl.title);
    });

    return rows;
  }, [data, tplSearch, tplFilter, tplSort]);

  const filteredUsers = useMemo(() => {
    if (!data) return [];
    const q = userSearch.trim().toLowerCase();
    return data.profiles.filter((p) => {
      if (userSegment === "pro" && p.plan_tier !== "pro") return false;
      if (userSegment === "vip" && !p.watermark_free) return false;
      if (!q) return true;
      return (
        p.email.toLowerCase().includes(q) ||
        (p.full_name || "").toLowerCase().includes(q)
      );
    });
  }, [data, userSearch, userSegment]);

  const profileMap = useMemo(() => {
    const map = new Map<string, (typeof filteredUsers)[number]>();
    for (const p of data?.profiles || []) {
      map.set(p.id, p);
    }
    return map;
  }, [data]);

  // --- GUARD STATES ---
  if (authLoading || (user && !roleWaitDone)) {
    return (
      <div className="min-h-screen bg-[#FDFDFF] flex items-center justify-center p-6 font-sans">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 text-purple-600 animate-spin" />
          <p className="text-xs font-semibold text-slate-500">
            Verifying admin access...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FDFDFF] flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-sm rounded-3xl bg-white border border-slate-200 shadow-xl p-7 text-center space-y-5">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Shield className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-black text-slate-950 tracking-tight">
              Admin Sign In
            </h1>
            <p className="text-xs text-slate-500">
              Sign in with your authorized admin Google account to access Clips
              to Reel controls.
            </p>
          </div>
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="w-full py-3 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
          <Link
            href="/"
            className="inline-block text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            ← Back to Clips to Reel
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FDFDFF] flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-sm rounded-3xl bg-white border border-slate-200 shadow-xl p-7 text-center space-y-5">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-red-50 border border-red-100 text-red-500 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-black text-slate-950 tracking-tight">
              Access Denied
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              Signed in as{" "}
              <strong className="text-slate-700">{user.email}</strong>, which
              does not have admin privileges.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors text-center"
            >
              Back to Home
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const recentPayments = data?.recentPayments || [];

  // --- MAIN ADMIN DASHBOARD ---
  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-800 font-sans">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-950 text-white px-4 py-2.5 text-xs font-bold shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
              title="Back to site"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-purple-500/20 flex-shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-black tracking-tight text-slate-950 truncate">
                  Clips to Reel Admin
                </h1>
                <p className="hidden sm:block text-[10px] text-slate-500 font-medium">
                  Analytics, Pro Tiers, Credits &amp; Payments
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-xl">
              {(
                [
                  { id: "today", label: "Today" },
                  { id: "7d", label: "7D" },
                  { id: "30d", label: "30D" },
                  { id: "all", label: "All" },
                ] as { id: AdminTimeframe; label: string }[]
              ).map((tf) => (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setTimeframe(tf.id)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    timeframe === tf.id
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={loadDashboard}
              disabled={fetching}
              title="Refresh data"
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${fetching ? "animate-spin text-purple-600" : ""}`}
              />
            </button>

            <UserAccountMenu />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Mobile Timeframe Selector */}
        <div className="flex md:hidden items-center bg-slate-100 p-1 rounded-xl">
          {(
            [
              { id: "today", label: "Today" },
              { id: "7d", label: "7 Days" },
              { id: "30d", label: "30 Days" },
              { id: "all", label: "All Time" },
            ] as { id: AdminTimeframe; label: string }[]
          ).map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => setTimeframe(tf.id)}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                timeframe === tf.id
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-[11px] underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* KPI CARDS */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Total Users</span>
              <Users className="w-4 h-4 text-purple-600" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-black text-slate-950">
              {kpis.totalUsers}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              +{kpis.newUsersInRange} in range &bull; {kpis.proUsers} Pro &bull;{" "}
              {kpis.vipUsers} VIP
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Total Exports</span>
              <Download className="w-4 h-4 text-rose-500" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-black text-slate-950">
              {kpis.totalExports}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {kpis.watermarkedExports} watermarked &bull; {kpis.cleanExports}{" "}
              clean
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Top Template</span>
              <TrendingUp className="w-4 h-4 text-amber-500" />
            </div>
            <p className="mt-2 text-lg sm:text-xl font-black text-slate-950 truncate">
              {kpis.topTemplateTitle}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {kpis.topTemplateExports} exports &bull; {kpis.totalOpens} opens
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Pro Revenue</span>
              <Sparkles className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-black text-slate-950">
              ₹{kpis.revenueInr.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {kpis.paidPaymentsCount} paid &bull; {kpis.conversionRate}% export
              conv.
            </p>
          </div>
        </section>

        {/* GLOBAL MASTER WATERMARK BANNER */}
        <section className="rounded-2xl bg-slate-950 text-white p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex h-2 w-2 rounded-full ${
                  data?.defaultWatermark ? "bg-emerald-400" : "bg-slate-500"
                }`}
              />
              <h2 className="text-sm font-black tracking-tight">
                Global Default Watermark:{" "}
                <span
                  className={
                    data?.defaultWatermark
                      ? "text-emerald-400"
                      : "text-amber-300"
                  }
                >
                  {data?.defaultWatermark ? "ON" : "OFF"}
                </span>
              </h2>
            </div>
            <p className="text-[11px] text-slate-400">
              Priority:{" "}
              <strong className="text-slate-200">1. Pro / VIP / Admin</strong>{" "}
              (always clean) &rarr;{" "}
              <strong className="text-slate-200">2. Template Override</strong>{" "}
              (Force ON/OFF) &rarr;{" "}
              <strong className="text-slate-200">3. This Global Switch</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleGlobalWatermark}
            disabled={!data || savingKey === "global_wm"}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-60 flex-shrink-0 ${
              data?.defaultWatermark
                ? "bg-white text-slate-950 hover:bg-slate-100"
                : "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-500 hover:to-indigo-500"
            }`}
          >
            {savingKey === "global_wm" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : null}
            {data?.defaultWatermark
              ? "Turn Global Default OFF"
              : "Turn Global Default ON"}
          </button>
        </section>

        {/* TABS */}
        <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("templates")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === "templates"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Templates &amp; Controls ({ALL_TEMPLATES.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === "users"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Users, Plans &amp; Credits ({data?.profiles.length || 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("payments")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === "payments"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            Payments ({recentPayments.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("exports")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === "exports"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Recent Exports ({data?.recentExports.length || 0})
          </button>
        </div>

        {/* TAB 1: TEMPLATES, TIERS, CATEGORIES & WATERMARKS */}
        {activeTab === "templates" && (
          <section className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                {(
                  [
                    { id: "all", label: `All (${ALL_TEMPLATES.length})` },
                    {
                      id: "trending",
                      label: `Trending (${TRENDING_TEMPLATES.length})`,
                    },
                    {
                      id: "featured",
                      label: `Featured (${FEATURED_TEMPLATES.length})`,
                    },
                    { id: "pro", label: `Pro (${kpis.proCount})` },
                    { id: "hidden", label: `Hidden (${kpis.hiddenCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTplFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      tplFilter === tab.id
                        ? "bg-slate-900 text-white"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 md:w-60">
                  <input
                    type="text"
                    placeholder="Search template or category..."
                    value={tplSearch}
                    onChange={(e) => setTplSearch(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                </div>

                <select
                  value={tplSort}
                  onChange={(e) => setTplSort(e.target.value as any)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer"
                >
                  <option value="exports">Sort: Exports</option>
                  <option value="opens">Sort: Opens</option>
                  <option value="conversion">Sort: Conversion</option>
                  <option value="title">Sort: Name</option>
                </select>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Template</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Plan Tier</th>
                      <th className="py-3 px-3 text-right">Opens</th>
                      <th className="py-3 px-3 text-right">Exports</th>
                      <th className="py-3 px-3 text-right">Conv %</th>
                      <th className="py-3 px-4">Watermark Rule</th>
                      <th className="py-3 px-4 text-right">Visibility</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {templateRows.map(
                      ({
                        tpl,
                        stats,
                        watermarkMode,
                        isActive,
                        isPremium,
                        effectiveCategory,
                        isTrending,
                        effectiveWatermark,
                        conversion,
                      }) => {
                        const isBusy = savingKey === `tpl_${tpl.id}`;
                        return (
                          <tr
                            key={tpl.id}
                            className={`hover:bg-slate-50/70 transition-colors ${
                              !isActive ? "bg-slate-50/60" : ""
                            }`}
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3 min-w-[190px]">
                                <img
                                  src={tpl.thumbnail}
                                  alt={tpl.title}
                                  className={`w-9 h-12 rounded-lg object-cover border border-slate-200 flex-shrink-0 ${
                                    !isActive ? "opacity-50 grayscale" : ""
                                  }`}
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-slate-900 truncate">
                                      {tpl.title}
                                    </span>
                                    <Link
                                      href={tpl.href}
                                      target="_blank"
                                      title="Open template in new tab"
                                      className="text-slate-400 hover:text-purple-600"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                    </Link>
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                        isTrending
                                          ? "bg-rose-50 text-rose-600 border border-rose-200/70"
                                          : "bg-purple-50 text-purple-600 border border-purple-200/70"
                                      }`}
                                    >
                                      {isTrending ? "Trending" : "Featured"}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                      {tpl.id}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-3">
                              <select
                                value={effectiveCategory}
                                disabled={isBusy}
                                onChange={(e) =>
                                  handleUpdateTemplate({
                                    templateId: tpl.id,
                                    watermarkMode,
                                    isActive,
                                    isPremium,
                                    category: e.target
                                      .value as TemplateCategory,
                                  })
                                }
                                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-purple-500/20 cursor-pointer disabled:opacity-50"
                              >
                                {ALL_TEMPLATE_CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="py-3 px-3">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleUpdateTemplate({
                                    templateId: tpl.id,
                                    watermarkMode,
                                    isActive,
                                    isPremium: !isPremium,
                                    category: effectiveCategory,
                                  })
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                                  isPremium
                                    ? "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100"
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                                }`}
                              >
                                <Crown
                                  className={`w-3 h-3 ${
                                    isPremium
                                      ? "text-amber-500 fill-amber-400"
                                      : "text-slate-400"
                                  }`}
                                />
                                {isPremium ? "PRO" : "Free"}
                              </button>
                            </td>

                            <td className="py-3 px-3 text-right font-mono font-semibold text-slate-700">
                              {stats.opens}
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-black text-slate-950">
                              {stats.exports}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-[11px] text-slate-600">
                              {stats.opens > 0
                                ? `${conversion.toFixed(1)}%`
                                : "—"}
                            </td>

                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200/70">
                                  {(
                                    [
                                      { id: "default", label: "Default" },
                                      { id: "on", label: "ON" },
                                      { id: "off", label: "OFF" },
                                    ] as {
                                      id: WatermarkMode;
                                      label: string;
                                    }[]
                                  ).map((opt) => {
                                    const selected = watermarkMode === opt.id;
                                    return (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() =>
                                          handleUpdateTemplate({
                                            templateId: tpl.id,
                                            watermarkMode: opt.id,
                                            isActive,
                                            isPremium,
                                            category: effectiveCategory,
                                          })
                                        }
                                        className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer disabled:opacity-50 ${
                                          selected
                                            ? opt.id === "on"
                                              ? "bg-purple-600 text-white shadow-sm"
                                              : opt.id === "off"
                                                ? "bg-emerald-600 text-white shadow-sm"
                                                : "bg-white text-slate-900 shadow-sm"
                                            : "text-slate-500 hover:text-slate-800"
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                                <span
                                  title="Effective status for Basic users"
                                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap ${
                                    effectiveWatermark
                                      ? "bg-purple-50 text-purple-700"
                                      : "bg-emerald-50 text-emerald-700"
                                  }`}
                                >
                                  {effectiveWatermark ? "WM On" : "Clean"}
                                </span>
                              </div>
                            </td>

                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleUpdateTemplate({
                                    templateId: tpl.id,
                                    watermarkMode,
                                    isActive: !isActive,
                                    isPremium,
                                    category: effectiveCategory,
                                  })
                                }
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                                  isActive
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                    : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                                }`}
                              >
                                {isActive ? (
                                  <>
                                    <Eye className="w-3 h-3" />
                                    Live
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="w-3 h-3" />
                                    Hidden
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      },
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: USERS, PLANS & CREDITS */}
        {activeTab === "users" && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 sm:max-w-xs">
                <input
                  type="text"
                  placeholder="Search user name or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto">
                {(
                  [
                    { id: "all", label: `All (${kpis.totalUsers})` },
                    { id: "pro", label: `Pro (${kpis.proUsers})` },
                    { id: "vip", label: `VIP (${kpis.vipUsers})` },
                  ] as const
                ).map((seg) => (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => setUserSegment(seg.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      userSegment === seg.id
                        ? "bg-slate-900 text-white"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {seg.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-3">Plan</th>
                      <th className="py-3 px-3">Export Credits</th>
                      <th className="py-3 px-3 text-right">Exports</th>
                      <th className="py-3 px-3">Last Active</th>
                      <th className="py-3 px-4 text-right">
                        Free VIP Override
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-10 text-center text-slate-400 font-medium"
                        >
                          No users match your filter.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((p) => {
                        const expCount =
                          data?.userExportCounts[p.id]?.exports || 0;
                        const initial = (
                          p.full_name?.[0] ||
                          p.email?.[0] ||
                          "U"
                        ).toUpperCase();
                        const isVipBusy = savingKey === `user_${p.id}`;
                        const isPlanBusy = savingKey === `plan_${p.id}`;
                        const isPro = p.plan_tier === "pro";
                        const credits = Number(p.export_credits ?? 5);

                        return (
                          <tr
                            key={p.id}
                            className="hover:bg-slate-50/70 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5 min-w-[190px]">
                                {p.avatar_url ? (
                                  <img
                                    src={p.avatar_url}
                                    alt={p.full_name || p.email}
                                    referrerPolicy="no-referrer"
                                    className="w-8 h-8 rounded-full object-cover border border-slate-200 flex-shrink-0"
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center text-xs font-black flex-shrink-0">
                                    {initial}
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <p className="font-bold text-slate-900 truncate">
                                      {p.full_name || "Creator"}
                                    </p>
                                    {p.role === "admin" && (
                                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[9px] font-bold">
                                        <Shield className="w-2.5 h-2.5" />
                                        Admin
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-500 truncate">
                                    {p.email}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-3">
                              <button
                                type="button"
                                disabled={isPlanBusy}
                                onClick={() =>
                                  handleUpdateUserPlan(
                                    p.id,
                                    {
                                      planTier: isPro ? "basic" : "pro",
                                      draftSlots: isPro ? 0 : 2,
                                    },
                                    isPro
                                      ? "Switched user to Basic plan"
                                      : "Upgraded user to PRO plan",
                                  )
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                                  isPro
                                    ? "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100"
                                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                }`}
                              >
                                <Crown
                                  className={`w-3 h-3 ${
                                    isPro
                                      ? "text-amber-500 fill-amber-400"
                                      : "text-slate-400"
                                  }`}
                                />
                                {isPro ? "PRO" : "Basic"}
                              </button>
                            </td>

                            <td className="py-3 px-3">
                              <div className="flex items-center gap-1.5 whitespace-nowrap">
                                <button
                                  type="button"
                                  disabled={isPlanBusy || credits <= 0}
                                  title="Subtract 1 credit"
                                  onClick={() =>
                                    handleUpdateUserPlan(
                                      p.id,
                                      {
                                        exportCredits: Math.max(0, credits - 1),
                                      },
                                      `Set credits to ${Math.max(0, credits - 1)}`,
                                    )
                                  }
                                  className="h-6 w-6 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer disabled:opacity-40"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="min-w-[28px] text-center font-mono font-black text-slate-900">
                                  {credits}
                                </span>
                                <button
                                  type="button"
                                  disabled={isPlanBusy}
                                  title="Add 1 credit"
                                  onClick={() =>
                                    handleUpdateUserPlan(
                                      p.id,
                                      { exportCredits: credits + 1 },
                                      `Set credits to ${credits + 1}`,
                                    )
                                  }
                                  className="h-6 w-6 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer disabled:opacity-40"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isPlanBusy}
                                  title="Grant ₹500 Pro Pack (+13 credits & PRO tier)"
                                  onClick={() =>
                                    handleUpdateUserPlan(
                                      p.id,
                                      {
                                        planTier: "pro",
                                        exportCredits: credits + 13,
                                        draftSlots: 2,
                                      },
                                      `Granted Pro Pack (+13 credits → ${credits + 13})`,
                                    )
                                  }
                                  className="ml-1 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[10px] font-bold cursor-pointer disabled:opacity-40"
                                >
                                  +13 Pro
                                </button>
                              </div>
                            </td>

                            <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                              {expCount}
                            </td>

                            <td className="py-3 px-3 text-[11px] text-slate-600 whitespace-nowrap">
                              {formatRelativeDate(p.last_seen_at)}
                            </td>

                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                disabled={isVipBusy}
                                onClick={() =>
                                  handleToggleUserVip(p.id, !p.watermark_free)
                                }
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                                  p.watermark_free
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                                }`}
                              >
                                <Crown
                                  className={`w-3 h-3 ${
                                    p.watermark_free
                                      ? "text-emerald-600"
                                      : "text-slate-400"
                                  }`}
                                />
                                {p.watermark_free ? "VIP Active" : "Standard"}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: PAYMENTS */}
        {activeTab === "payments" && (
          <section className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Order / Payment ID</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Credits</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {recentPayments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-10 text-center text-slate-400 font-medium"
                      >
                        No Razorpay payments recorded in this timeframe yet.
                      </td>
                    </tr>
                  ) : (
                    recentPayments.map((pay) => {
                      const u = pay.user_id
                        ? profileMap.get(pay.user_id)
                        : null;
                      return (
                        <tr
                          key={pay.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="py-3 px-4 text-[11px] text-slate-500 whitespace-nowrap">
                            {formatDateTime(pay.paid_at || pay.created_at)}
                          </td>
                          <td className="py-3 px-4">
                            {u ? (
                              <div>
                                <p className="font-bold text-slate-900">
                                  {u.full_name || "Creator"}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  {u.email}
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-400 font-mono text-[10px]">
                                {pay.user_id || "—"}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                            <div>{pay.razorpay_order_id}</div>
                            {pay.razorpay_payment_id && (
                              <div className="text-[10px] text-slate-400">
                                {pay.razorpay_payment_id}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 font-bold text-slate-900">
                            ₹{Math.round(pay.amount_paise / 100)}
                          </td>
                          <td className="py-3 px-3 font-bold text-emerald-700">
                            +{pay.credits_added}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                                pay.status === "paid"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                                  : pay.status === "failed"
                                    ? "bg-red-50 text-red-700 border border-red-200/70"
                                    : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {pay.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 4: RECENT EXPORTS */}
        {activeTab === "exports" && (
          <section className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Template</th>
                    <th className="py-3 px-3">Resolution</th>
                    <th className="py-3 px-4 text-right">Watermark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {!data || data.recentExports.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-10 text-center text-slate-400 font-medium"
                      >
                        No exports recorded in this timeframe yet.
                      </td>
                    </tr>
                  ) : (
                    data.recentExports.map((exp) => {
                      const u = exp.user_id
                        ? profileMap.get(exp.user_id)
                        : null;
                      const tpl = TEMPLATE_MAP.get(exp.template_id);
                      return (
                        <tr
                          key={exp.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="py-3 px-4 text-[11px] text-slate-500 whitespace-nowrap">
                            {formatDateTime(exp.created_at)}
                          </td>
                          <td className="py-3 px-4">
                            {u ? (
                              <div>
                                <p className="font-bold text-slate-900">
                                  {u.full_name || "Creator"}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  {u.email}
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">
                                Guest / Unknown
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-800">
                            {tpl?.title || exp.template_id}
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-bold uppercase">
                              {exp.resolution || "1080p"}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                exp.had_watermark
                                  ? "bg-purple-50 text-purple-700 border border-purple-200/70"
                                  : "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                              }`}
                            >
                              {exp.had_watermark ? "Watermarked" : "Clean"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
