"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { safeLink, type Game } from "@/lib/games";

export type { Game };

/** The public list of games. Editing happens in game-editor.tsx, on /admin. */
export default function GameManager({ defaults = [] }: { defaults?: Game[] }) {
  const [games, setGames] = useState<Game[] | null>(null);

  useEffect(() => {
    fetch("/api/games")
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data) => setGames(Array.isArray(data) ? data : defaults))
      .catch(() => setGames(defaults));
  }, [defaults]);

  if (!games) return <div className="py-8 text-center text-muted-foreground">Loading published realms...</div>;
  if (!games.length) {
    return (
      <div className="border border-dashed border-primary/30 bg-card/30 px-6 py-16 text-center">
        <h3 className="cinzel text-2xl font-bold uppercase tracking-wide">No games available</h3>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">New realms are on the way. Please check back soon.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-24">
      {games.map((game, index) => {
        const gameLink = safeLink(game.gameUrl);
        const trailerLink = safeLink(game.videoUrl);
        return (
          <article key={game.id} className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className={index % 2 ? "lg:order-2" : ""}>
              {game.image ? (
                <img src={game.image} alt={game.title} className="aspect-video w-full rounded-sm border border-white/10 object-cover" />
              ) : (
                <div className="flex aspect-video items-center justify-center border border-dashed border-white/20 text-muted-foreground">No artwork</div>
              )}
            </div>
            <div className={`flex flex-col gap-5 ${index % 2 ? "lg:order-1" : ""}`}>
              <p className="font-bold uppercase tracking-widest text-primary">{game.status}</p>
              <h3 className="cinzel text-4xl font-black">{game.title.toUpperCase()}</h3>
              <p className="whitespace-pre-line text-lg leading-relaxed text-muted-foreground">{game.description}</p>
              <div className="flex flex-wrap gap-3">
                {gameLink && (
                  <Button asChild>
                    <a href={gameLink}>{game.cta}</a>
                  </Button>
                )}
                {trailerLink && (
                  <Button asChild variant="outline">
                    <a href={trailerLink} target="_blank" rel="noreferrer"><Video data-icon="inline-start" /> Trailer <ExternalLink data-icon="inline-end" /></a>
                  </Button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
