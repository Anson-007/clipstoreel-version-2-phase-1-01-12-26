import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://clipstoreel.com";
const DEFAULT_TITLE =
  "Clips to Reel — Create Viral Beat-Synced Reels in Seconds";
const DEFAULT_DESCRIPTION =
  "Turn your photos and video clips into viral, beat-synced 9:16 Instagram Reels and Shorts in seconds with instant in-browser GPU export.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Clips to Reel",
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "Instagram Reels maker",
    "beat-synced reel templates",
    "photo to reel converter",
    "viral reel templates",
    "Clips to Reel",
    "in-browser video editor",
  ],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Clips to Reel",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Clips to Reel — Create Viral Reels in Seconds",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
