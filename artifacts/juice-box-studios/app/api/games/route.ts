import { NextResponse } from "next/server";
import { isOwner } from "@/lib/auth";
import { query } from "@/lib/db";
import { defaultGames, safeImage, safeLink, type Game } from "@/lib/games";

export const dynamic = "force-dynamic";

const tableMissing = (error: unknown) => (error as { code?: string })?.code === "42P01";

async function isSetUp() {
  try {
    return (await query("SELECT 1 FROM studio_user LIMIT 1")).length > 0;
  } catch (error) {
    if (tableMissing(error)) return false;
    throw error;
  }
}

export async function GET() {
  if (!process.env.DATABASE_URL) return NextResponse.json(defaultGames);
  try {
    // game_url is read through to_jsonb because tables made before setup may not have that column.
    const rows = await query<Game>(
      `SELECT id, title, status, description, COALESCE(image, '') AS image, COALESCE(video_url, '') AS "videoUrl",
              to_jsonb(games)->>'game_url' AS "gameUrl", accent, cta
       FROM games ORDER BY sort_order, updated_at`,
    );
    if (!rows.length && !(await isSetUp())) return NextResponse.json(defaultGames);
    // A link that was never set uses the default. One the owner cleared is "" and stays empty.
    return NextResponse.json(rows.map((row) => ({ ...row, gameUrl: row.gameUrl ?? defaultGames.find((game) => game.id === row.id)?.gameUrl ?? "" })));
  } catch (error) {
    if (tableMissing(error)) return NextResponse.json(defaultGames);
    console.error("Could not load games", error);
    return NextResponse.json({ error: "Could not load games." }, { status: 503 });
  }
}

/** Adds a game, or saves changes to the one with the same id. */
export async function PUT(request: Request) {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const game = await request.json().catch(() => null);
  const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
  const id = text(game?.id, 100);
  const title = text(game?.title, 200);
  const description = text(game?.description, 5000);
  if (!id || !title || !description) return NextResponse.json({ error: "A game needs a title and a description." }, { status: 400 });
  for (const [label, link] of [["game", game.gameUrl], ["trailer", game.videoUrl]]) {
    if (link && !safeLink(link)) return NextResponse.json({ error: `The ${label} link must start with https:// or /.` }, { status: 400 });
  }
  const accent = ["primary", "secondary", "accent"].includes(game.accent) ? game.accent : "primary";

  await query(
    `INSERT INTO games (id, title, status, description, image, video_url, game_url, accent, cta, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,(SELECT COALESCE(MAX(sort_order) + 1, 0) FROM games))
     ON CONFLICT (id) DO UPDATE SET title=$2, status=$3, description=$4, image=$5, video_url=$6, game_url=$7, accent=$8, cta=$9, updated_at=now()`,
    [id, title, text(game.status, 100), description, safeImage(game.image) || null, safeLink(game.videoUrl) || null, safeLink(game.gameUrl), accent, text(game.cta, 100) || "Play now"],
  );
  return NextResponse.json({ ok: true });
}
