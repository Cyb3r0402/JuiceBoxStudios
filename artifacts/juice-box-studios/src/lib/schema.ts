import type { PoolClient } from "pg";
import { defaultGames } from "@/lib/games";

/**
 * Creates the game tables, or adds the columns an older version lacks.
 * Safe to run more than once: it never drops or rewrites existing data.
 */
const gameTables = `
  CREATE TABLE IF NOT EXISTS games (id text PRIMARY KEY);
  ALTER TABLE games
    ADD COLUMN IF NOT EXISTS title text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS image text,
    ADD COLUMN IF NOT EXISTS video_url text,
    ADD COLUMN IF NOT EXISTS game_url text,
    ADD COLUMN IF NOT EXISTS accent text NOT NULL DEFAULT 'primary',
    ADD COLUMN IF NOT EXISTS cta text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

  CREATE TABLE IF NOT EXISTS media_files (id text PRIMARY KEY);
  ALTER TABLE media_files
    ADD COLUMN IF NOT EXISTS game_id text,
    ADD COLUMN IF NOT EXISTS filename text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS mime_type text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS data text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
`;

export async function createGameTables(client: PoolClient) {
  await client.query(gameTables);
}

/** Adds the studio's original games, but only to an empty list. */
export async function seedGames(client: PoolClient) {
  const { rowCount } = await client.query("SELECT 1 FROM games LIMIT 1");
  if (rowCount) return;
  for (const [index, game] of defaultGames.entries()) {
    await client.query(
      "INSERT INTO games (id, title, status, description, image, video_url, game_url, accent, cta, sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
      [game.id, game.title, game.status, game.description, game.image, game.videoUrl || null, game.gameUrl || null, game.accent, game.cta, index],
    );
  }
}
