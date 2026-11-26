import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { UserAccountMenu } from "../../components/UserAccountMenu";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Clips to Reel by IntelEra AI handles your Google account info, browser-only media rendering, and privacy rights.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-800 font-sans flex flex-col">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
              aria-label="Back to home"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link href="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-purple-500/20">
                <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
              </div>
              <span className="text-base sm:text-lg font-black tracking-tight text-slate-900">
                Clips to Reel
              </span>
            </Link>
          </div>
          <UserAccountMenu />
        </div>
      </header>

      {/* CONTENT */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Privacy &amp; Data Protection</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500">
            Effective Date: November 26, 2026 &bull; Operated by{" "}
            <strong className="text-slate-700">IntelEra AI</strong>
          </p>
        </div>

        {/* Highlight Banner */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-black text-emerald-950">
              100% In-Browser Rendering — Your Media Stays on Your Device
            </p>
            <p className="text-xs text-emerald-800 leading-relaxed">
              Photos, video clips, logos, and exported MP4 files are processed
              locally inside your web browser. Clips to Reel never uploads,
              views, or stores your media on our servers.
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-7 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              1. Information We Collect
            </h2>
            <p>
              When you sign in to Clips to Reel using Google OAuth, we receive
              and store only your basic account profile information:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
              <li>Your display name and Google email address</li>
              <li>Your Google profile picture URL</li>
              <li>
                Account settings such as your access role and watermark
                preferences
              </li>
            </ul>
            <p className="pt-1">
              We also collect minimal, non-media usage analytics (such as which
              templates are opened, when media is added to a template, export
              resolution, and timestamp) to improve template quality and site
              performance.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              2. How Your Photos &amp; Videos Are Handled
            </h2>
            <p>
              All beat-syncing, cropping, Brand Outro compositing, and MP4
              encoding run directly on your device&apos;s browser GPU. Your
              uploaded photos, video clips, brand logos, and rendered reels are
              held temporarily in browser memory and are automatically cleared
              when you close or refresh the tab.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              3. How We Use Your Data
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
              <li>
                To authenticate your account and enable template customization
              </li>
              <li>
                To apply account-level settings (such as watermark-free access)
              </li>
              <li>
                To measure aggregate template popularity and export performance
              </li>
              <li>To maintain platform security and prevent abuse</li>
            </ul>
            <p className="pt-1">
              We never sell, rent, or trade your personal information to third
              parties or advertisers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              4. Infrastructure &amp; Third-Party Services
            </h2>
            <p>
              Clips to Reel uses{" "}
              <strong className="text-slate-800">Google OAuth</strong> for
              sign-in, <strong className="text-slate-800">Supabase</strong> for
              secure authentication and database storage, and{" "}
              <strong className="text-slate-800">Vercel</strong> for web
              hosting. These providers process data solely to operate the
              service under their respective security and privacy standards.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              5. Data Retention &amp; Account Deletion
            </h2>
            <p>
              We retain your basic profile record while your account remains
              active. You may request complete deletion of your account and
              associated profile data at any time by emailing{" "}
              <a
                href="mailto:info@inteleraai.com"
                className="text-purple-600 font-bold hover:underline"
              >
                info@inteleraai.com
              </a>{" "}
              from your registered email address. Deletion requests are
              completed within 7 business days.
            </p>
          </section>

          <section className="space-y-2 pt-2 border-t border-slate-100">
            <h2 className="text-base font-black text-slate-950">
              6. Contact IntelEra AI
            </h2>
            <div className="space-y-1.5 text-xs text-slate-600 pt-1">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                <a
                  href="mailto:info@inteleraai.com"
                  className="font-semibold hover:text-purple-600"
                >
                  info@inteleraai.com
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                <a
                  href="tel:+919014068181"
                  className="font-semibold hover:text-purple-600"
                >
                  +91 9014068181
                </a>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-purple-600 flex-shrink-0 mt-0.5" />
                <span>
                  IntelEra AI — 4th Floor, Door Nos. 1-4A 1-4B, Serilingampally,
                  Nallagandla Rd, Gopanpalle, Hyderabad, Telangana 500046, India
                </span>
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} Clips to Reel by IntelEra AI. All
            rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-slate-700 font-semibold">
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="hover:text-purple-600 transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
