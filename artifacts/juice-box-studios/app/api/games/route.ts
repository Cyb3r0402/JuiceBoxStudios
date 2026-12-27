import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isOwner } from "@/lib/auth";
import { query } from "@/lib/db";
import { safeImage, safeLink } from "@/lib/games";
import { loadGames } from "@/lib/games-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await loadGames());
  } catch (error) {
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
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
