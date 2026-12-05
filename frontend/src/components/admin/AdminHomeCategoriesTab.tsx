"use client";

import React, { useEffect, useState } from "react";
import {
  LayoutGrid,
  Plus,
  UploadCloud,
  Loader2,
  Save,
  Trash2,
  Eye,
  EyeOff,
  ImageIcon,
  ArrowRight,
} from "lucide-react";
import { ALL_TEMPLATE_CATEGORIES } from "../../data/templateCatalog";
import {
  createHomeCategory,
  deleteHomeCategory,
  fetchAdminHomeConfig,
  updateHomeCategory,
  uploadHomeCategoryImage,
  type HomeCategoryItem,
} from "../../lib/backend/homeConfig";

interface AdminHomeCategoriesTabProps {
  onToast: (msg: string) => void;
  onError: (msg: string) => void;
}

export const AdminHomeCategoriesTab: React.FC<AdminHomeCategoriesTabProps> = ({
  onToast,
  onError,
}) => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<HomeCategoryItem[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  // Add New Card Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newTarget, setNewTarget] = useState<string>(
    ALL_TEMPLATE_CATEGORIES[0] || "Products",
  );
  const [newThumbUrl, setNewThumbUrl] = useState("");
  const [newAccent, setNewAccent] = useState("#7c3aed");
  const [creating, setCreating] = useState(false);
  const [uploadingNew, setUploadingNew] = useState(false);

  const loadCategories = () => {
    setLoading(true);
    fetchAdminHomeConfig()
      .then((res) => setCategories(res.categories || []))
      .catch((err) =>
        onError(
          err instanceof Error
            ? err.message
            : "Failed to load home categories.",
        ),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateLocalField = <K extends keyof HomeCategoryItem>(
    id: string,
    field: K,
    value: HomeCategoryItem[K],
  ) => {
    setCategories((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const handleSaveCard = async (item: HomeCategoryItem) => {
    setBusyId(item.id);
    try {
      const updated = await updateHomeCategory(item.id, {
        label: item.label,
        targetCategory: item.target_category,
        thumbnailUrl: item.thumbnail_url,
        accentColor: item.accent_color,
        displayOrder: Number(item.display_order) || 0,
        isActive: item.is_active,
      });
      setCategories((prev) =>
        prev
          .map((c) => (c.id === item.id ? updated : c))
          .sort((a, b) => a.display_order - b.display_order),
      );
      onToast(`Saved "${updated.label}"`);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to save category card.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleUploadForCard = async (
    item: HomeCategoryItem,
    file: File | undefined,
  ) => {
    if (!file) return;
    setUploadingId(item.id);
    try {
      const publicUrl = await uploadHomeCategoryImage(file);
      const updated = await updateHomeCategory(item.id, {
        thumbnailUrl: publicUrl,
      });
      setCategories((prev) =>
        prev.map((c) => (c.id === item.id ? updated : c)),
      );
      onToast(`Uploaded 16:9 cover for "${item.label}"`);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingId(null);
    }
  };

  const handleToggleActive = async (item: HomeCategoryItem) => {
    const nextActive = !item.is_active;
    setBusyId(item.id);
    try {
      const updated = await updateHomeCategory(item.id, {
        isActive: nextActive,
      });
      setCategories((prev) =>
        prev.map((c) => (c.id === item.id ? updated : c)),
      );
      onToast(
        nextActive
          ? `"${item.label}" is now visible on Home`
          : `"${item.label}" hidden from Home`,
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to toggle card.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteCard = async (item: HomeCategoryItem) => {
    const confirmed = window.confirm(
      `Remove "${item.label}" from the Home Categories grid?`,
    );
    if (!confirmed) return;

    setBusyId(item.id);
    try {
      await deleteHomeCategory(item.id);
      setCategories((prev) => prev.filter((c) => c.id !== item.id));
      onToast(`Removed "${item.label}"`);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to delete category card.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleUploadForNew = async (file: File | undefined) => {
    if (!file) return;
    setUploadingNew(true);
    try {
      const publicUrl = await uploadHomeCategoryImage(file);
      setNewThumbUrl(publicUrl);
      onToast("16:9 cover uploaded");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingNew(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) {
      onError("Please enter a category card label.");
      return;
    }
    setCreating(true);
    try {
      const nextOrder =
        categories.reduce((max, c) => Math.max(max, c.display_order), 0) + 1;
      const created = await createHomeCategory({
        label: newLabel.trim(),
        targetCategory: newTarget,
        thumbnailUrl: newThumbUrl.trim(),
        accentColor: newAccent,
        displayOrder: nextOrder,
        isActive: true,
      });
      setCategories((prev) =>
        [...prev, created].sort((a, b) => a.display_order - b.display_order),
      );
      setNewLabel("");
      setNewThumbUrl("");
      setShowAddForm(false);
      onToast(`Added "${created.label}" to Home Categories`);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to create category card.",
      );
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500">
        <Loader2 className="w-5 h-5 text-purple-600 animate-spin" />
        Loading Home Categories...
      </div>
    );
  }

  const activeCount = categories.filter((c) => c.is_active).length;

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-black text-slate-950 flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-purple-600" />
            Home 2-Row Category Grid ({activeCount} Active)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload a <strong>16:9 cover image</strong> (saved to Supabase
            Storage) or paste a URL, then link each card to any{" "}
            <code className="font-mono text-purple-700">/trends</code> category.
            Best with 10 active cards (2 rows of 5).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-purple-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Category Card
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl bg-purple-50/60 border border-purple-200 p-5 space-y-4"
        >
          <h3 className="text-xs font-black uppercase tracking-wider text-purple-900">
            New Home Category Card
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                Card Title
              </label>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g., Wedding Reels"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                Redirects to Category
              </label>
              <select
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
              >
                {ALL_TEMPLATE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                16:9 Thumbnail URL or Upload
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newThumbUrl}
                  onChange={(e) => setNewThumbUrl(e.target.value)}
                  placeholder="https://... or upload →"
                  className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 outline-none"
                />
                <label className="px-2.5 py-2 rounded-xl bg-white border border-purple-200 text-purple-700 hover:bg-purple-50 text-xs font-bold flex items-center gap-1 cursor-pointer flex-shrink-0">
                  {uploadingNew ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UploadCloud className="w-3.5 h-3.5" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleUploadForNew(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">
                Fallback Accent Color
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5">
                <input
                  type="color"
                  value={newAccent}
                  onChange={(e) => setNewAccent(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                />
                <span className="font-mono text-xs font-bold text-slate-600 uppercase">
                  {newAccent}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {creating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              Create Card
            </button>
          </div>
        </form>
      )}

      {/* Existing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((item) => {
          const isBusy = busyId === item.id;
          const isUploading = uploadingId === item.id;

          return (
            <div
              key={item.id}
              className={`rounded-2xl bg-white border shadow-sm overflow-hidden flex flex-col transition-opacity ${
                item.is_active
                  ? "border-slate-200/90"
                  : "border-slate-200 bg-slate-50/70 opacity-75"
              }`}
            >
              {/* 16:9 Live Card Preview */}
              <div
                className="relative aspect-[16/9] w-full overflow-hidden flex items-end p-3.5"
                style={{
                  background: `linear-gradient(135deg, ${item.accent_color}dd, #0f172a)`,
                }}
              >
                {item.thumbnail_url ? (
                  <img
                    src={item.thumbnail_url}
                    alt={item.label}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-white/25">
                    <ImageIcon className="w-10 h-10" />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                {/* Upload 16:9 Overlay Button */}
                <label className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/70 hover:bg-black/85 text-white text-[10px] font-bold backdrop-blur cursor-pointer border border-white/15">
                  {isUploading ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-3 h-3" />
                      Upload 16:9
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploading}
                    className="hidden"
                    onChange={(e) => {
                      void handleUploadForCard(item, e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>

                <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full bg-black/60 text-white/90 text-[10px] font-mono font-bold backdrop-blur">
                  #{item.display_order}
                </span>

                <div className="relative z-10 w-full flex items-end justify-between gap-2 text-white">
                  <div className="min-w-0">
                    <p className="text-sm font-black truncate">{item.label}</p>
                    <p className="text-[10px] text-white/75 truncate">
                      → /trends?category={item.target_category}
                    </p>
                  </div>
                  <span className="h-7 w-7 rounded-full bg-white text-slate-900 flex items-center justify-center flex-shrink-0 shadow">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* Card Fields */}
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2 space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Label
                      </label>
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          updateLocalField(item.id, "label", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Order
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={999}
                        value={item.display_order}
                        onChange={(e) =>
                          updateLocalField(
                            item.id,
                            "display_order",
                            Number(e.target.value),
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2 space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Target Category
                      </label>
                      <select
                        value={item.target_category}
                        onChange={(e) =>
                          updateLocalField(
                            item.id,
                            "target_category",
                            e.target.value,
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-bold text-slate-800 outline-none cursor-pointer"
                      >
                        {ALL_TEMPLATE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Accent
                      </label>
                      <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 py-1 px-1.5">
                        <input
                          type="color"
                          value={item.accent_color || "#7c3aed"}
                          onChange={(e) =>
                            updateLocalField(
                              item.id,
                              "accent_color",
                              e.target.value,
                            )
                          }
                          className="w-full h-6 rounded cursor-pointer border-0 bg-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">
                      Thumbnail Image URL (16:9)
                    </label>
                    <input
                      type="text"
                      value={item.thumbnail_url}
                      onChange={(e) =>
                        updateLocalField(
                          item.id,
                          "thumbnail_url",
                          e.target.value,
                        )
                      }
                      placeholder="Paste URL or click Upload 16:9 above"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-2.5 py-1.5 text-[11px] text-slate-700 outline-none"
                    />
                  </div>
                </div>

                {/* Card Action Row */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleActive(item)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer disabled:opacity-50 ${
                      item.is_active
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    {item.is_active ? (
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

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSaveCard(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-700 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Save className="w-3 h-3" />
                      )}
                      Save
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDeleteCard(item)}
                      title="Delete card"
                      className="p-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
