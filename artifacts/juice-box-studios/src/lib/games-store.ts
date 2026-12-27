import { query } from "@/lib/db";
import { defaultGames, type Game } from "@/lib/games";

const tableMissing = (error: unknown) => (error as { code?: string })?.code === "42P01";

async function isSetUp() {
  try {
    return (await query("SELECT 1 FROM studio_user LIMIT 1")).length > 0;
  } catch (error) {
    if (tableMissing(error)) return false;
    throw error;
  }
}

/** The published games, or the original ones until the studio is set up. Throws if the database cannot be reached. */
export async function loadGames(): Promise<Game[]> {
  if (!process.env.DATABASE_URL) return defaultGames;
  try {
    // game_url is read through to_jsonb because tables made before setup may not have that column.
    const rows = await query<Game>(
      `SELECT id, title, status, description, COALESCE(image, '') AS image, COALESCE(video_url, '') AS "videoUrl",
              to_jsonb(games)->>'game_url' AS "gameUrl", accent, cta
       FROM games ORDER BY sort_order, updated_at`,
    );
    if (!rows.length && !(await isSetUp())) return defaultGames;
    // A link that was never set uses the default. One the owner cleared is "" and stays empty.
    return rows.map((row) => ({ ...row, gameUrl: row.gameUrl ?? defaultGames.find((game) => game.id === row.id)?.gameUrl ?? "" }));
  } catch (error) {
    if (tableMissing(error)) return defaultGames;
    throw error;
  }
}
