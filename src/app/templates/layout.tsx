import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Beat-Synced Reel Templates",
  description:
    "Explore hand-crafted cinematic, velocity, and beat-sync 9:16 templates with instant browser GPU export.",
  openGraph: {
    title: "All Beat-Synced Reel Templates | Clips to Reel",
    description:
      "Explore hand-crafted cinematic, velocity, and beat-sync 9:16 templates with instant browser GPU export.",
    images: ["/og-image.png"],
  },
};

export default function TemplatesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
