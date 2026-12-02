"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  Save,
  Loader2,
  AlertCircle,
  Trash2,
  ExternalLink,
  FolderOpen,
  CheckCircle2,
} from "lucide-react";
import { getTemplateConfig } from "../data/templates";
import type { DraftLimitItem } from "../lib/backend/drafts";

interface SaveDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  templateTitle: string;
  activeDraftId: string | null;
  initialDraftTitle: string;
  isSaving: boolean;
  saveProgress: string | null;
  errorMsg: string | null;
  savedNotice: string | null;
  limitState: {
    maxSlots: number;
    drafts: DraftLimitItem[];
  } | null;
  onConfirmSave: (title: string) => void;
  onDeleteExistingDraft: (draftId: string) => Promise<void>;
}

function formatUpdated(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const SaveDraftModal: React.FC<SaveDraftModalProps> = ({
  isOpen,
  onClose,
  templateTitle,
  activeDraftId,
  initialDraftTitle,
  isSaving,
  saveProgress,
  errorMsg,
  savedNotice,
  limitState,
  onConfirmSave,
  onDeleteExistingDraft,
}) => {
  const [titleInput, setTitleInput] = useState(initialDraftTitle);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitleInput(initialDraftTitle || `${templateTitle} Draft`);
      setDeletingId(null);
    }
  }, [isOpen, initialDraftTitle, templateTitle]);

  if (!isOpen) return null;

  const isLimitReached = Boolean(limitState && limitState.drafts.length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const finalTitle = titleInput.trim() || `${templateTitle} Draft`;
    onConfirmSave(finalTitle);
  };

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await onDeleteExistingDraft(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div
              className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                isLimitReached
                  ? "bg-amber-100 text-amber-700"
                  : "bg-purple-100 text-purple-700"
              }`}
            >
              {isLimitReached ? (
                <FolderOpen className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-950 tracking-tight">
                {isLimitReached
                  ? `Draft Limit Reached (${limitState!.drafts.length}/${limitState!.maxSlots})`
                  : activeDraftId
                    ? "Update Cloud Draft"
                    : "Save Cloud Draft"}
              </h2>
              <p className="text-[11px] text-slate-500">
                {isLimitReached
                  ? "Delete 1 existing draft to free a slot"
                  : "Saves uploaded media, order, outro & text edits"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close save draft modal"
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {savedNotice ? (
            <div className="text-center py-3 space-y-3">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-950">
                  Draft Saved to Cloud!
                </h3>
                <p className="text-xs text-slate-500">{savedNotice}</p>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                >
                  Keep Editing
                </button>
                <Link
                  href="/drafts"
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold text-center"
                >
                  View My Drafts
                </Link>
              </div>
            </div>
          ) : isLimitReached ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-3.5 py-3 text-xs text-amber-900 leading-relaxed">
                Your Pro plan includes up to{" "}
                <strong>{limitState!.maxSlots} cloud drafts</strong>. Delete one
                draft below to save this project without losing your current
                uploads.
              </div>

              <div className="space-y-2">
                {limitState!.drafts.map((item) => {
                  const tpl = getTemplateConfig(item.template_id);
                  const isDel = deletingId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {tpl?.title || item.template_id} &bull;{" "}
                          {formatUpdated(item.updated_at)}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(deletingId)}
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50 flex-shrink-0"
                      >
                        {isDel ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                        Delete
                      </button>
                    </div>
                  );
                })}
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <Link
                  href="/drafts"
                  target="_blank"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 hover:underline"
                >
                  Open /drafts in new tab
                  <ExternalLink className="w-3 h-3" />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Draft Name
                </label>
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  maxLength={100}
                  disabled={isSaving}
                  placeholder={`${templateTitle} Draft`}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                />
              </div>

              {isSaving && saveProgress && (
                <div className="flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2.5 text-xs font-semibold text-purple-800">
                  <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
                  <span>{saveProgress}</span>
                </div>
              )}

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[11px] font-semibold text-red-700">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      {activeDraftId ? "Update Draft" : "Save Draft"}
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
