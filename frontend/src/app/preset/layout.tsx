import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customize Reel Template",
  description:
    "Drop your photos or clips into this beat-synced 9:16 template and export an HD MP4 directly in your browser.",
  openGraph: {
    title: "Customize This Viral Reel Template | Clips to Reel",
    description:
      "Drop your photos or clips into this beat-synced 9:16 template and export an HD MP4 directly in your browser.",
    images: ["/og-image.png"],
  },
};

export default function PresetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
