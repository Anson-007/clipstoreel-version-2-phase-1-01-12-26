"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Crown,
  FolderOpen,
  ImageIcon,
  Loader2,
  Plus,
  Trash2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { BrandLogo } from "../../components/BrandLogo";
import { UserAccountMenu } from "../../components/UserAccountMenu";
import { UpgradeProModal } from "../../components/UpgradeProModal";
import { MobileBottomNav } from "../../components/MobileNavigation";
import { getTemplateConfig } from "../../data/templates";
import {
  deleteDraft,
  listDrafts,
  type DraftListResponse,
} from "../../lib/backend/drafts";

function formatUpdatedAt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function DraftsLoadingSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div className="space-y-2.5">
          <div className="h-6 w-32 rounded-full bg-slate-200/80" />
          <div className="h-8 w-56 rounded-xl bg-slate-200/80" />
          <div className="h-4 w-72 sm:w-96 rounded-lg bg-slate-100" />
        </div>
        <div className="h-10 w-40 rounded-2xl bg-slate-200/70" />
      </div>

      {/* 2-Column Draft Card Skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className="rounded-3xl bg-white border border-slate-200/80 overflow-hidden flex flex-col sm:flex-row shadow-xs"
          >
            <div className="w-full sm:w-40 aspect-[16/10] sm:aspect-[9/14] bg-slate-200/80 flex-shrink-0" />
            <div className="flex-1 p-5 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="h-5 w-2/3 rounded-lg bg-slate-200/80" />
                <div className="h-3.5 w-4/5 rounded-md bg-slate-100" />
                <div className="h-3.5 w-1/2 rounded-md bg-slate-100" />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <div className="h-10 flex-1 rounded-xl bg-slate-200/80" />
                <div className="h-10 w-10 rounded-xl bg-slate-100" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DraftsPage() {
  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const [data, setData] = useState<DraftListResponse | null>(null);
  const [fetching, setFetching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const loadDrafts = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    setErrorMsg(null);
    try {
      const res = await listDrafts();
      setData(res);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to load saved drafts.",
      );
    } finally {
      setFetching(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      void loadDrafts();
    } else {
      setData(null);
    }
  }, [user, loadDrafts]);

  const handleDelete = async (draftId: string, draftTitle: string) => {
    if (deletingId) return;
    const confirmed = window.confirm(
      `Delete "${draftTitle}"? All saved media in this draft slot will be permanently removed.`,
    );
    if (!confirmed) return;

    setDeletingId(draftId);
    setErrorMsg(null);
    try {
      await deleteDraft(draftId);
      setData((prev) =>
        prev
          ? {
              ...prev,
              usedSlots: Math.max(0, prev.usedSlots - 1),
              drafts: prev.drafts.filter((d) => d.id !== draftId),
            }
          : prev,
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to delete draft.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const emptySlotsCount = data?.canUseDrafts
    ? Math.max(0, data.maxSlots - data.drafts.length)
    : 0;

  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-800 font-sans selection:bg-purple-500/20 selection:text-purple-950 pb-20 md:pb-0">
      <UpgradeProModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        reason="pro_drafts"
        onSuccess={() => {
          setShowUpgradeModal(false);
          void loadDrafts();
        }}
      />

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link href="/" className="flex items-center gap-2.5">
              <BrandLogo size="sm" />
              <span className="hidden sm:inline-block h-5 w-px bg-slate-200" />
              <span className="hidden sm:inline text-xs font-bold text-indigo-600 uppercase tracking-wider">
                My Drafts
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <UserAccountMenu />
            <Link
              href="/trends"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-purple-600 text-white text-xs font-bold py-2 px-4 transition-colors"
            >
              Browse Templates
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {authLoading || (user && fetching && !data) ? (
          <DraftsLoadingSkeleton />
        ) : !user ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto rounded-3xl bg-white border border-slate-200 shadow-lg p-8 text-center space-y-5"
          >
            <div className="mx-auto h-14 w-14 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
              <FolderOpen className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-black text-slate-950 tracking-tight">
                Sign In to View Your Drafts
              </h1>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your saved Pro cloud drafts are stored privately under your
                account so you can resume editing from any device.
              </p>
            </div>
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-md cursor-pointer"
            >
              Continue with Google
            </button>
          </motion.div>
        ) : data && !data.canUseDrafts ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto rounded-3xl bg-slate-950 text-white border-2 border-amber-400/70 p-8 shadow-2xl text-center space-y-5 relative overflow-hidden"
          >
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/20 rounded-full blur-[90px] pointer-events-none" />
            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-black uppercase">
                <Crown className="w-3.5 h-3.5 fill-amber-300" />
                Pro Feature
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Save Up to 2 Cloud Drafts
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
                Upgrade to the one-time <strong>₹500 Pro Pack</strong> to unlock
                2 private cloud draft slots—plus 10 watermark-free exports, 3
                bonus watermarked exports, and all Pro templates.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(true)}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:from-amber-300 hover:to-rose-500 text-white text-xs font-black shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  Upgrade to Pro — ₹500
                </button>
                <Link
                  href="/trends"
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold"
                >
                  Browse Templates
                </Link>
              </div>
            </div>
          </motion.div>
        ) : (
          <>
            <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  Pro Cloud Drafts
                </div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  My Saved Drafts
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Resume any saved reel template with all uploaded media, outro
                  branding, and custom text intact.
                </p>
              </div>

              {data && (
                <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-sm text-xs self-start sm:self-auto">
                  <FolderOpen className="w-4 h-4 text-indigo-600" />
                  <span className="font-semibold text-slate-500">
                    Draft Slots:
                  </span>
                  <span
                    className={`font-black ${
                      data.usedSlots >= data.maxSlots
                        ? "text-amber-600"
                        : "text-slate-950"
                    }`}
                  >
                    {data.usedSlots} / {data.maxSlots} Used
                  </span>
                </div>
              )}
            </section>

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

            <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(data?.drafts || []).map((draft, idx) => {
                const tpl = getTemplateConfig(draft.template_id);
                const fallbackThumb = tpl?.thumbnail || "/a1.png";
                const previewImg = draft.thumbnail_url || fallbackThumb;
                const isDel = deletingId === draft.id;

                return (
                  <motion.div
                    key={draft.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: idx * 0.06 }}
                    className="group rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:border-indigo-300 transition-all overflow-hidden flex flex-col sm:flex-row"
                  >
                    <div className="relative w-full sm:w-40 aspect-[16/10] sm:aspect-[9/14] bg-slate-900 flex-shrink-0 overflow-hidden">
                      <img
                        src={previewImg}
                        alt={draft.title}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            fallbackThumb;
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/70 text-white text-[9px] font-bold backdrop-blur">
                        {tpl?.title || draft.template_id}
                      </span>
                    </div>

                    <div className="flex-1 p-5 flex flex-col justify-between gap-4 min-w-0">
                      <div className="space-y-1.5">
                        <h2 className="text-base font-black text-slate-950 truncate">
                          {draft.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
                            {draft.media_count}{" "}
                            {draft.media_count === 1
                              ? "saved file"
                              : "saved files"}
                          </span>
                          <span>&bull;</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {formatUpdatedAt(draft.updated_at)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <Link
                          href={`/preset/${encodeURIComponent(draft.template_id)}?draft=${encodeURIComponent(draft.id)}`}
                          className="flex-1 py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold text-center shadow-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          Resume Editing
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          disabled={Boolean(deletingId)}
                          onClick={() => handleDelete(draft.id, draft.title)}
                          title="Delete draft"
                          className="p-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isDel ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Empty Slot Placeholders */}
              {Array.from({ length: emptySlotsCount }).map((_, idx) => (
                <Link
                  key={`empty-${idx}`}
                  href="/trends"
                  className="rounded-3xl border-2 border-dashed border-slate-300 hover:border-indigo-400 bg-slate-50/60 hover:bg-indigo-50/40 p-8 flex flex-col items-center justify-center text-center gap-3 min-h-[200px] transition-all group"
                >
                  <div className="h-12 w-12 rounded-2xl bg-white border border-slate-200 group-hover:border-indigo-300 text-slate-400 group-hover:text-indigo-600 flex items-center justify-center shadow-sm transition-colors">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-800">
                      Available Draft Slot
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 max-w-xs">
                      Open any template, upload your photos or clips, and click{" "}
                      <strong>Save Draft</strong> to store it here.
                    </p>
                  </div>
                </Link>
              ))}
            </section>
          </>
        )}
      </main>

      <MobileBottomNav />
    </div>
  );
}
