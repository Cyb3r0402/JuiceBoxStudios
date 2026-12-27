import { safeLink, type Game } from "@/lib/games";

/** Playable games get a large row. Ideas get smaller cards below, so nobody takes them for finished games. */
export default function GameList({ games }: { games: Game[] }) {
  const playable = games.filter((game) => safeLink(game.gameUrl));
  const others = games.filter((game) => !safeLink(game.gameUrl));

  return (
    <div className="flex flex-col gap-16">
      {playable.map((game) => (
        <article key={game.id} className="grid items-center gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
          <a href={safeLink(game.gameUrl)} tabIndex={-1} aria-hidden="true" className="block overflow-hidden rounded-[2rem]">
            {game.image && <img src={game.image} alt="" loading="lazy" className="aspect-video w-full object-cover" />}
          </a>
          <div className="flex flex-col items-start gap-4">
            <p className="font-bold text-sun">{game.status}</p>
            <h3 className="font-title text-4xl sm:text-5xl">{game.title}</h3>
            <p className="max-w-prose whitespace-pre-line text-lg leading-relaxed text-white/85">{game.description}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <a href={safeLink(game.gameUrl)} className="inline-flex min-h-12 items-center rounded-full bg-sun px-7 text-lg font-bold text-ink transition-transform hover:scale-[1.03]">{game.cta}</a>
              <Trailer game={game} />
            </div>
          </div>
        </article>
      ))}

      {others.length > 0 && (
        <div>
          <h3 className="font-title text-2xl">On the drawing board</h3>
          <p className="mt-2 max-w-prose text-white/80">Ideas we want to make one day. The pictures are concept art.</p>
          <div className={`mt-8 grid gap-10 sm:grid-cols-2 ${others.length > 2 ? "lg:grid-cols-3" : ""}`}>
            {others.map((game) => (
              <article key={game.id}>
                {game.image && <img src={game.image} alt={`Concept art for ${game.title}`} loading="lazy" className="aspect-video w-full rounded-[2rem] object-cover" />}
                <h4 className="font-title mt-5 text-2xl">{game.title}</h4>
                <p className="mt-1 font-semibold text-sun">{game.status}</p>
                <p className="mt-2 whitespace-pre-line leading-relaxed text-white/80">{game.description}</p>
                <div className="mt-4"><Trailer game={game} /></div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Trailer({ game }: { game: Game }) {
  const link = safeLink(game.videoUrl);
  if (!link) return null;
  return <a href={link} target="_blank" rel="noreferrer" aria-label={`Watch the ${game.title} trailer`} className="inline-flex min-h-12 items-center rounded-full border-2 border-white/40 px-6 text-lg font-bold hover:border-white">Watch the trailer</a>;
}
