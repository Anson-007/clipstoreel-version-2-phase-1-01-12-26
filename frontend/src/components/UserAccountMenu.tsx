"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  LogOut,
  Shield,
  User as UserIcon,
  ChevronDown,
  Crown,
  Zap,
  Sparkles,
  FolderOpen,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface UserAccountMenuProps {
  compact?: boolean;
}

export const UserAccountMenu: React.FC<UserAccountMenuProps> = ({
  compact = false,
}) => {
  const { user, profile, loading, signInWithGoogle, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setImgError(false);
  }, [profile?.avatar_url]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  if (loading) {
    return (
      <div className="h-8 w-8 rounded-full bg-slate-100 animate-pulse border border-slate-200" />
    );
  }

  if (!user) {
    if (compact) return null;
    return (
      <button
        type="button"
        onClick={() => signInWithGoogle()}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition-colors cursor-pointer"
      >
        <UserIcon className="w-3.5 h-3.5 text-purple-600" />
        Sign In
      </button>
    );
  }

  const displayName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    "Creator";
  const email = profile?.email || user.email || "";
  const avatarUrl =
    profile?.avatar_url ||
    user.user_metadata?.avatar_url ||
    user.user_metadata?.picture ||
    "";
  const initial = (displayName[0] || email[0] || "U").toUpperCase();
  const isAdmin = profile?.role === "admin";
  const planTier = String(profile?.plan_tier || "basic");
  const isPaid = planTier !== "basic";
  const cleanCredits = Math.max(0, Number(profile?.clean_credits ?? 2));
  const watermarkedCredits = Math.max(
    0,
    Number(profile?.watermarked_credits ?? 3),
  );
  const totalCredits = cleanCredits + watermarkedCredits;

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 p-1 pr-2 text-xs font-bold text-slate-700 shadow-sm transition-colors cursor-pointer"
      >
        {avatarUrl && !imgError ? (
          <img
            src={avatarUrl}
            alt={displayName}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-6 h-6 rounded-full object-cover"
          />
        ) : (
          <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center text-[10px] font-black">
            {initial}
          </span>
        )}

        {!compact && (
          <span className="hidden sm:inline max-w-[90px] truncate text-xs font-bold text-slate-800">
            {displayName.split(" ")[0]}
          </span>
        )}

        <span
          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-black ${
            isAdmin
              ? "bg-purple-100 text-purple-800 border border-purple-200"
              : isPaid
                ? "bg-amber-100 text-amber-800 border border-amber-200"
                : "bg-slate-100 text-slate-600"
          }`}
        >
          {isAdmin ? (
            <Shield className="w-2.5 h-2.5 text-purple-600" />
          ) : isPaid ? (
            <Crown className="w-2.5 h-2.5 fill-amber-500 text-amber-600" />
          ) : null}
          {isAdmin ? "∞" : `${totalCredits}`}
        </span>

        <ChevronDown className="w-3 h-3 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-68 rounded-2xl bg-white border border-slate-200 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-2.5 border-b border-slate-100 space-y-2.5">
            <div>
              <p className="text-xs font-black text-slate-900 truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-slate-500 truncate">{email}</p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-2.5 py-2 space-y-1.5">
              <div className="flex items-center justify-between">
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 text-[9px] font-black uppercase">
                    <Shield className="w-2.5 h-2.5 text-purple-600" />
                    Admin
                  </span>
                ) : isPaid ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-[9px] font-black uppercase">
                    <Crown className="w-2.5 h-2.5 fill-slate-950" />
                    {planTier.toUpperCase()}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[9px] font-black uppercase">
                    Basic
                  </span>
                )}

                <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-500" />
                  {isAdmin
                    ? "Unlimited"
                    : `${totalCredits} ${totalCredits === 1 ? "export" : "exports"} left`}
                </span>
              </div>

              {!isAdmin && (
                <div className="flex items-center justify-between text-[10px] font-bold pt-1 border-t border-slate-200/60">
                  <span className="text-emerald-700">
                    {cleanCredits} Clean (No WM)
                  </span>
                  <span className="text-slate-300">&bull;</span>
                  <span className="text-amber-700">
                    {watermarkedCredits} Watermarked
                  </span>
                </div>
              )}
            </div>

            {isAdmin ? (
              <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                Admin Unlimited Clean Exports
              </span>
            ) : cleanCredits > 0 ? (
              <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                Next export: Watermark-Free
              </span>
            ) : watermarkedCredits > 0 ? (
              <span className="inline-block px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-800">
                Next export: Includes Watermark
              </span>
            ) : (
              <span className="inline-block px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-[10px] font-bold text-red-700">
                0 Exports Left &bull; Top Up to Export
              </span>
            )}
          </div>

          <div className="pt-1.5 space-y-1">
            <Link
              href="/drafts"
              onClick={() => setOpen(false)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <span className="flex items-center gap-2">
                <FolderOpen className="w-3.5 h-3.5 text-indigo-600" />
                My Drafts
              </span>
              {!isPaid && !isAdmin && (
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-black uppercase">
                  Pro
                </span>
              )}
            </Link>

            {isAdmin ? (
              <>
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-purple-700 bg-purple-50/70 hover:bg-purple-100/80 transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Admin Dashboard
                </Link>
                <Link
                  href="/pricing"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  View Pricing Page
                </Link>
              </>
            ) : (
              <Link
                href="/pricing"
                onClick={() => setOpen(false)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold text-amber-800 bg-amber-50/70 hover:bg-amber-100/80 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Crown className="w-3.5 h-3.5 text-amber-600" />
                  {isPaid
                    ? "Top Up +10 Clean Exports"
                    : "Upgrade to Pro (₹500)"}
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={async () => {
                setOpen(false);
                await signOut();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
