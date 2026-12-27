import type { Metadata, Viewport } from "next";
import CrownOfAsh from "@/components/crown-of-ash/game";

export const metadata: Metadata = {
  title: "Crown of Ash | Juice Box Studios",
  description: "Play Crown of Ash in your browser. Defeat three fallen lords, gather their ashes and reclaim your humanity.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#08080c" };

export default function Page() {
  return <CrownOfAsh />;
}
