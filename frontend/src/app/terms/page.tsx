import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Play, FileText, Mail, Phone, MapPin } from "lucide-react";
import { UserAccountMenu } from "../../components/UserAccountMenu";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service, audio copyright guidelines, billing terms, and user media responsibilities for Clips to Reel by IntelEra AI.",
};

export default function TermsOfServicePage() {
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold">
            <FileText className="w-3.5 h-3.5" />
            <span>Terms &amp; Usage Guidelines</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            Terms of Service
          </h1>
          <p className="text-xs text-slate-500">
            Effective Date: December 5, 2026 &bull; Operated by{" "}
            <strong className="text-slate-700">IntelEra AI</strong>
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-7 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using{" "}
              <strong className="text-slate-800">Clips to Reel</strong>{" "}
              (clipstoreel.com), operated by IntelEra AI, you agree to these
              Terms of Service, our{" "}
              <Link
                href="/privacy"
                className="text-purple-600 font-semibold hover:underline"
              >
                Privacy Policy
              </Link>
              , and our{" "}
              <Link
                href="/refund-policy"
                className="text-purple-600 font-semibold hover:underline"
              >
                Refund &amp; Cancellation Policy
              </Link>
              . If you do not agree, please discontinue use of the platform.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              2. Your Media &amp; Content Responsibility
            </h2>
            <p>
              You retain full ownership of all photos, video clips, logos, and
              text you load into Clips to Reel. You confirm that you hold all
              necessary rights and permissions for the media you use, and you
              agree not to use the platform to create unlawful, abusive, or
              infringing content.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              3. Trending Audio &amp; Music Copyright Notice
            </h2>
            <p>
              Trending music tracks included in preset previews are provided
              strictly as beat-synchronization references. All rights to
              third-party music remain with their respective copyright owners.
              When publishing to Instagram Reels, YouTube Shorts, or TikTok, we
              recommend exporting the{" "}
              <strong className="text-slate-800">Silent Beat-Synced MP4</strong>{" "}
              and attaching the official licensed audio natively inside the
              social platform. IntelEra AI is not responsible for copyright
              claims, muted audio, or takedowns resulting from third-party
              tracks.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              4. Credits, Pro Packs &amp; Watermarks
            </h2>
            <p>
              Free accounts include starter exports and may include a{" "}
              <strong className="text-slate-800">clipstoreel</strong> watermark
              once watermark-free credits are exhausted. Paid Pro Packs are
              one-time purchases processed securely via Razorpay with zero
              recurring auto-debit. Refunds and failed-payment resolutions are
              governed by our{" "}
              <Link
                href="/refund-policy"
                className="text-purple-600 font-semibold hover:underline"
              >
                Refund &amp; Cancellation Policy
              </Link>
              . We reserve the right to update templates, credit packs, and
              platform features at any time.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              5. Disclaimer &amp; Limitation of Liability
            </h2>
            <p>
              Clips to Reel is provided on an &quot;as-is&quot; and
              &quot;as-available&quot; basis. Because rendering runs locally
              inside your browser, export speed and compatibility depend on your
              device hardware and browser version. To the fullest extent
              permitted by law, IntelEra AI shall not be liable for any indirect
              or consequential damages arising from your use of the service.
            </p>
          </section>

          <section className="space-y-2 pt-2 border-t border-slate-100">
            <h2 className="text-base font-black text-slate-950">6. Contact</h2>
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
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <Link
              href="/privacy"
              className="hover:text-purple-600 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-slate-700 font-semibold">
              Terms of Service
            </Link>
            <Link
              href="/refund-policy"
              className="hover:text-purple-600 transition-colors"
            >
              Refund Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
