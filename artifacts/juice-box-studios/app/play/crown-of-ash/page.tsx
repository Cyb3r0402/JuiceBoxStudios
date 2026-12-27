import type { Metadata, Viewport } from "next";
import CrownOfAsh from "@/components/crown-of-ash/game";

export const metadata: Metadata = {
  title: "Crown of Ash | Juice Box Studios",
  description: "Play Crown of Ash free in your browser. Defeat three fallen lords, gather their ashes and reclaim your humanity.",
  alternates: { canonical: "/play/crown-of-ash" },
  openGraph: { title: "Crown of Ash", description: "Play free in your browser. Three fallen lords, one burning rampart.", url: "/play/crown-of-ash", images: ["/images/crown-of-ash.webp"] },
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#08080c" };

export default function Page() {
  return <CrownOfAsh />;
}
