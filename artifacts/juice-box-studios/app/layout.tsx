import type { Metadata, Viewport } from "next";
import { Cinzel_Decorative, Figtree, Lora, Unbounded } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { siteUrl } from "@/lib/site";
import "../src/index.css";

const title = "Juice Box Studios | Makers of Ember to Orbit";
const description = "Ember to Orbit is a 3D open world game in the making: start at a campfire on the beach and end among the stars. Get news of the free demo, and play Crown of Ash free in your browser.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: { type: "website", siteName: "Juice Box Studios", title, description, url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#07173a" };

// Unbounded and Figtree are for the studio pages. The other two are for Crown of Ash and the owner's pages.
const unbounded = Unbounded({ weight: "700", subsets: ["latin"], variable: "--font-unbounded" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", preload: false });
const cinzel = Cinzel_Decorative({ weight: ["400", "700", "900"], subsets: ["latin"], variable: "--font-cinzel", preload: false });

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${unbounded.variable} ${figtree.variable} ${lora.variable} ${cinzel.variable} bg-background`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
