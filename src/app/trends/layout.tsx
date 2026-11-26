import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trending Audio Reel Templates",
  description:
    "Browse viral beat-synced Instagram Reels & Shorts templates. Drop your photos or clips and export instantly in your browser.",
  openGraph: {
    title: "Trending Audio Reel Templates | Clips to Reel",
    description:
      "Browse viral beat-synced Instagram Reels & Shorts templates. Drop your photos or clips and export instantly in your browser.",
    images: ["/og-image.png"],
  },
};

export default function TrendsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
