import Home from "@/app/home";
import { getDemo } from "@/lib/demo";
import { defaultGames } from "@/lib/games";
import { loadGames } from "@/lib/games-store";
import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";

// How often, in seconds, the page checks for a new demo. Edits in /admin show up right away.
export const revalidate = 300;

export const metadata: Metadata = { alternates: { canonical: "/" } };

const studio = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Juice Box Studios",
  url: siteUrl,
  logo: `${siteUrl}/icon.png`,
};

export default async function Page() {
  const [demo, games] = await Promise.all([
    getDemo(),
    loadGames().catch((error) => {
      console.error("Could not load games", error);
      return defaultGames;
    }),
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(studio) }} />
      <Home demo={demo} games={games} />
    </>
  );
}
