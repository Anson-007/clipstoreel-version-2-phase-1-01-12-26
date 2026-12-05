"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Home,
  Flame,
  Compass,
  FolderOpen,
  Crown,
  Sparkles,
  Camera,
  Zap,
  Shield,
  ArrowRight,
  MessageCircle,
  LayoutGrid,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useAuth } from "../context/AuthContext";

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenStudio: () => void;
  onOpenProducts?: () => void;
}

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({
  isOpen,
  onClose,
  onOpenStudio,
  onOpenProducts,
}) => {
  const { user, profile, signInWithGoogle } = useAuth();
  const isAdmin = profile?.role === "admin";
  const isPaid = Boolean(profile?.plan_tier && profile.plan_tier !== "basic");

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
          />

          {/* Slide-Out Drawer */}
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="relative z-10 h-full w-[82%] max-w-[310px] bg-white shadow-2xl flex flex-col justify-between overflow-y-auto"
          >
            <div>
              {/* Drawer Header */}
              <div className="px-4 h-16 border-b border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BrandLogo size="sm" />
                  {isPaid && !isAdmin && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-[9px] font-black uppercase">
                      <Crown className="w-2.5 h-2.5 fill-slate-950" />
                      PRO
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close menu"
                  className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="p-3 space-y-1">
                <Link
                  href="/"
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-purple-50 hover:text-purple-700 transition-colors"
                >
                  <Home className="w-4 h-4 text-purple-600" />
                  Home
                </Link>

                <Link
                  href="/trends"
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                >
                  <Flame className="w-4 h-4 text-rose-500" />
                  Trending Templates
                </Link>

                <Link
                  href="/templates"
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-purple-50 hover:text-purple-700 transition-colors"
                >
                  <Compass className="w-4 h-4 text-indigo-600" />
                  Featured Vault
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStudio();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-purple-50 hover:text-purple-700 transition-colors cursor-pointer text-left"
                >
                  <span className="flex items-center gap-3">
                    <Camera className="w-4 h-4 text-purple-600" />
                    Custom Studio
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 text-[9px] font-black uppercase">
                    Beta
                  </span>
                </button>

                <Link
                  href="/drafts"
                  onClick={onClose}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <FolderOpen className="w-4 h-4 text-indigo-600" />
                    My Drafts
                  </span>
                  {!isPaid && !isAdmin && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-black uppercase">
                      Pro
                    </span>
                  )}
                </Link>

                <Link
                  href="/#how-it-works"
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-100 transition-colors"
                >
                  <Zap className="w-4 h-4 text-indigo-500" />
                  How it Works
                </Link>

                <Link
                  href="/pricing"
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-amber-800 bg-amber-50/70 hover:bg-amber-100/80 transition-colors"
                >
                  <Crown className="w-4 h-4 text-amber-500" />
                  {isPaid ? "Top Up Pro Credits" : "Pricing & Pro Pack"}
                </Link>

                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={onClose}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors"
                  >
                    <Shield className="w-4 h-4 text-purple-600" />
                    Admin Dashboard
                  </Link>
                )}
              </nav>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-100 space-y-2.5">
              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    signInWithGoogle();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-950 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  Sign In with Google
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {onOpenProducts && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProducts();
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-purple-50 border border-purple-200/80 text-purple-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-purple-600" />
                  IntelEra AI Products
                </button>
              )}

              <a
                href="https://wa.me/919014068181?text=Hi%20Clips%20to%20Reel%20team%2C%20I%20need%20help%20with%20my%20reel."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                WhatsApp Support
              </a>

              <p className="text-[10px] text-center text-slate-400 flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3 text-purple-500" />
                Clips to Reel by IntelEra AI
              </p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { profile } = useAuth();
  const isPaid = Boolean(profile?.plan_tier && profile.plan_tier !== "basic");

  const items = [
    { label: "Home", href: "/", icon: Home, active: pathname === "/" },
    {
      label: "Trends",
      href: "/trends",
      icon: Flame,
      active:
        pathname.startsWith("/trends") || pathname.startsWith("/templates"),
    },
    {
      label: "Drafts",
      href: "/drafts",
      icon: FolderOpen,
      active: pathname.startsWith("/drafts"),
    },
    {
      label: isPaid ? "Top Up" : "Pro",
      href: "/pricing",
      icon: Crown,
      active: pathname.startsWith("/pricing"),
      isProTab: true,
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-16 max-w-md mx-auto px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const activeClass = item.isProTab
            ? "text-amber-600"
            : "text-purple-600";
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                item.active
                  ? activeClass
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-colors ${
                  item.active
                    ? item.isProTab
                      ? "bg-amber-50"
                      : "bg-purple-50"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold leading-none">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
