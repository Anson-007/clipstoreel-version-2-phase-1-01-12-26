import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Clock,
} from "lucide-react";
import { UserAccountMenu } from "../../components/UserAccountMenu";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "Refund, cancellation, and failed-payment resolution policy for Clips to Reel Pro Packs operated by IntelEra AI.",
};

export default function RefundPolicyPage() {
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Billing &amp; Razorpay Payments</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="text-xs text-slate-500">
            Effective Date: December 4, 2026 &bull; Operated by{" "}
            <strong className="text-slate-700">IntelEra AI</strong>
          </p>
        </div>

        {/* Highlight Banner */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 flex items-start gap-3">
          <Clock className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-black text-emerald-950">
              One-Time Credit Packs &bull; Zero Recurring Auto-Debit
            </p>
            <p className="text-xs text-emerald-800 leading-relaxed">
              Every Clips to Reel Pro Pack is a one-time purchase via Razorpay.
              We never auto-renew or auto-charge your card or UPI account.
              Approved refunds are credited back to your original payment method
              within 5&ndash;7 business days.
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-7 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              1. Free Trial &amp; Live Preview Before Purchase
            </h2>
            <p>
              New accounts include free watermark-free and bonus watermarked
              exports, and every template&mdash;including Pro
              templates&mdash;can be previewed with your own photos and clips
              before you pay. Please test templates and check device
              compatibility before purchasing a Pro Pack.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              2. Cancellation Policy
            </h2>
            <p>
              Clips to Reel sells one-time prepaid export credit packs rather
              than recurring subscriptions. Because there is no recurring
              billing cycle, you do not need to cancel a subscription to avoid
              future charges. Once a payment is verified and export credits are
              delivered to your account, the order cannot be cancelled.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              3. Refund Eligibility
            </h2>
            <p>
              Due to the instant digital delivery of export credits and Pro
              template access, purchases are{" "}
              <strong className="text-slate-800">
                non-refundable once any credit or Pro feature from the pack has
                been used
              </strong>
              . However, we provide a full refund or instant credit resolution
              in the following cases:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
              <li>
                <strong className="text-slate-800">
                  Failed or Pending Debit:
                </strong>{" "}
                Your bank, UPI, or card was debited, but the Pro Pack credits
                were not added to your Clips to Reel account.
              </li>
              <li>
                <strong className="text-slate-800">Duplicate Payment:</strong>{" "}
                You were accidentally charged more than once for the same
                purchase.
              </li>
              <li>
                <strong className="text-slate-800">
                  Unused Pack Within 48 Hours:
                </strong>{" "}
                A refund request is submitted within 48 hours of purchase with{" "}
                <strong>zero (0)</strong> Pro Pack credits consumed and no Pro
                exports or Pro cloud drafts created.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              4. Refund Processing Timeline
            </h2>
            <p>
              We review all billing and refund requests within{" "}
              <strong className="text-slate-800">2 business days</strong>. Once
              approved, refunds are initiated via{" "}
              <strong className="text-slate-800">Razorpay</strong> to your
              original payment source (UPI, credit/debit card, or net banking)
              and typically reflect within{" "}
              <strong className="text-slate-800">
                5&ndash;7 business days
              </strong>
              , depending on your bank&apos;s settlement schedule.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-slate-950">
              5. How to Request Support or a Refund
            </h2>
            <p>
              Contact us using your registered Google email address and include
              your{" "}
              <strong className="text-slate-800">
                Razorpay Order ID or Payment ID
              </strong>{" "}
              (visible on your{" "}
              <Link
                href="/pricing"
                className="text-purple-600 font-bold hover:underline"
              >
                Pricing &amp; Recent Purchases
              </Link>{" "}
              page):
            </p>

            <div className="space-y-2 text-xs text-slate-600 pt-2">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                <a
                  href="mailto:info@inteleraai.com?subject=Clips%20to%20Reel%20Billing%20%2F%20Refund%20Request"
                  className="font-semibold hover:text-purple-600"
                >
                  info@inteleraai.com
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <a
                  href="https://wa.me/919014068181?text=Hi%20Clips%20to%20Reel%20team%2C%20I%20need%20help%20with%20a%20payment%20or%20refund."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-700 hover:underline"
                >
                  WhatsApp Support (+91 9014068181)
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
                  IntelEra AI &mdash; 4th Floor, Door Nos. 1-4A 1-4B,
                  Serilingampally, Nallagandla Rd, Gopanpalle, Hyderabad,
                  Telangana 500046, India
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
            <Link
              href="/terms"
              className="hover:text-purple-600 transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href="/refund-policy"
              className="text-slate-700 font-semibold"
            >
              Refund Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
