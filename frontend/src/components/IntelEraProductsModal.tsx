"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ExternalLink, LayoutGrid, Sparkles, Clock } from "lucide-react";
import { INTELERA_PRODUCTS } from "../data/inteleraProducts";

interface IntelEraProductsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IntelEraProductsModal: React.FC<IntelEraProductsModalProps> = ({
  isOpen,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[110] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 340, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-purple-50/40 to-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-2xl bg-purple-100/80 border border-purple-200 text-purple-700 flex items-center justify-center flex-shrink-0">
                  <LayoutGrid className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-black text-slate-950 tracking-tight truncate">
                    IntelEra AI Products
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500">
                    Explore our suite of AI tools &amp; intelligent platforms
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close IntelEra AI Products"
                className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2x2 Product Grid (1:1 Logo Tiles) */}
            <div className="p-5 sm:p-6 max-h-[72vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {INTELERA_PRODUCTS.map((product) => {
                  const displayHost = product.url
                    ? product.url
                        .replace(/^https?:\/\/(www\.)?/, "")
                        .replace(/\/$/, "")
                    : "";

                  if (product.comingSoon) {
                    const Wrapper: React.ElementType = product.url
                      ? "a"
                      : "div";
                    const linkProps = product.url
                      ? {
                          href: product.url,
                          target: "_blank",
                          rel: "noopener noreferrer",
                        }
                      : {};

                    return (
                      <Wrapper
                        key={product.id}
                        {...linkProps}
                        className="group flex flex-col justify-between rounded-2xl border-2 border-dashed border-purple-200/90 hover:border-purple-400 bg-gradient-to-br from-purple-50/50 via-white to-indigo-50/40 hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-0.5 transition-all duration-200 p-4 sm:p-5 space-y-3 cursor-pointer"
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="h-14 w-14 sm:h-16 sm:w-16 aspect-square rounded-2xl bg-gradient-to-br from-purple-600 via-indigo-600 to-fuchsia-500 text-white flex items-center justify-center flex-shrink-0 shadow-md shadow-purple-500/20 transition-transform duration-300 group-hover:scale-105">
                            <Sparkles className="w-6 h-6" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-purple-700 transition-colors leading-tight">
                                {product.name}
                              </h3>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200 text-[9px] font-black uppercase tracking-wide flex-shrink-0">
                                <Clock className="w-2.5 h-2.5" />
                                Soon
                              </span>
                            </div>
                            <p className="text-[11px] font-bold text-purple-700 leading-snug">
                              {product.tagline}
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {product.description}
                        </p>

                        {product.url && (
                          <div className="pt-2 flex items-center justify-between text-[11px] font-bold text-purple-600 group-hover:text-purple-700 transition-colors border-t border-purple-100/80">
                            <span className="truncate">{displayHost}</span>
                            <span className="inline-flex items-center gap-1 flex-shrink-0">
                              Visit IntelEra AI
                              <ExternalLink className="w-3 h-3" />
                            </span>
                          </div>
                        )}
                      </Wrapper>
                    );
                  }

                  return (
                    <a
                      key={product.id}
                      href={product.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white hover:border-purple-300 hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-0.5 transition-all duration-200 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-start gap-3.5">
                        {/* 1:1 Logo Frame */}
                        <div className="h-14 w-14 sm:h-16 sm:w-16 aspect-square rounded-2xl bg-slate-50 border border-slate-200/80 overflow-hidden flex items-center justify-center flex-shrink-0 p-1.5 shadow-xs">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-contain rounded-xl transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm sm:text-base font-black text-slate-950 group-hover:text-purple-700 transition-colors leading-tight">
                              {product.name}
                            </h3>
                            <span className="h-6 w-6 rounded-full bg-slate-50 border border-slate-200 text-slate-400 group-hover:bg-purple-50 group-hover:text-purple-600 group-hover:border-purple-200 flex items-center justify-center flex-shrink-0 transition-colors">
                              <ExternalLink className="w-3 h-3" />
                            </span>
                          </div>
                          <p className="text-[11px] font-bold text-purple-600 leading-snug">
                            {product.tagline}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {product.description}
                      </p>

                      <div className="pt-2 flex items-center justify-between text-[11px] font-bold text-slate-400 group-hover:text-purple-600 transition-colors border-t border-slate-100">
                        <span className="truncate">{displayHost}</span>
                        <span className="flex-shrink-0">Visit &rarr;</span>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between text-[11px] text-slate-500">
              <span>Built by IntelEra AI &bull; Hyderabad, India</span>
              <button
                type="button"
                onClick={onClose}
                className="font-bold text-slate-700 hover:text-purple-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
