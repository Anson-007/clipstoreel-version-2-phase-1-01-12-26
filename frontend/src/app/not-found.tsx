import Link from "next/link";
import { ArrowRight, Flame, Home, Play, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-800 font-sans flex flex-col">
      {/* Minimal Header */}
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-purple-500/20">
              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
            </div>
            <span className="text-base sm:text-lg font-black tracking-tight text-slate-900">
              Clips to Reel
            </span>
          </Link>

          <Link
            href="/trends"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-purple-600 text-white text-xs font-bold py-2 px-4 transition-colors"
          >
            Browse Templates
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Main 404 Card */}
      <main className="flex-1 flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] h-[480px] bg-purple-200/35 rounded-full blur-[110px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white border border-slate-200/90 shadow-xl p-8 sm:p-10 text-center space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-xs font-black uppercase tracking-wider">
            Error 404
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
              This reel scene is missing
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
              The page or template link you opened doesn&apos;t exist or may
              have been moved. Jump back in and pick a live template instead.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-950 hover:bg-purple-700 text-white text-xs font-bold shadow-md transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              Back to Home
            </Link>
            <Link
              href="/trends"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition-colors"
            >
              <Flame className="w-3.5 h-3.5" />
              Trending Templates
            </Link>
            <Link
              href="/templates"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              Featured Vault
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 px-4 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} Clips to Reel by IntelEra AI.
      </footer>
    </div>
  );
}
