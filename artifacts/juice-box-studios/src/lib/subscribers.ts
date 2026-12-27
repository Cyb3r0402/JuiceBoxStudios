import { query } from "@/lib/db";

const UNDEFINED_TABLE = "42P01";
const UNDEFINED_COLUMN = "42703";

const needsTable = (error: unknown) => [UNDEFINED_TABLE, UNDEFINED_COLUMN].includes((error as { code?: string })?.code ?? "");

const insertSubscriber = (email: string, source: string) =>
  query("INSERT INTO subscribers (email, source) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING", [email, source]);

/** Keeps the ad or link name short and plain, so it is safe to store and to open in a spreadsheet. */
export const cleanSource = (value: unknown) =>
  typeof value === "string" ? value.toLowerCase().replace(/[^a-z0-9_./-]/g, "").replace(/^[^a-z0-9]+/, "").slice(0, 120) : "";

/** Stores an email once, with the ad or link it first came from. Signing up again is not an error. */
export async function addSubscriber(email: string, source: string) {
  try {
    await insertSubscriber(email, source);
  } catch (error) {
    if (!needsTable(error)) throw error;
    // The project has no migrations, so the first signup creates the table.
    // The lock keeps simultaneous first signups from racing to create it.
    await query(`
      DO $$ BEGIN
        PERFORM pg_advisory_xact_lock(hashtext('create_subscribers'));
        CREATE TABLE IF NOT EXISTS subscribers (
          email text PRIMARY KEY,
          created_at timestamptz NOT NULL DEFAULT now()
        );
        ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT '';
      END $$;
    `);
    await insertSubscriber(email, source);
  }
}

export type Subscriber = { email: string; source: string; createdAt: Date };

/** Everyone who signed up, newest first. */
export async function listSubscribers(): Promise<Subscriber[]> {
  try {
    return await query<Subscriber>(
      `SELECT email, COALESCE(to_jsonb(subscribers)->>'source', '') AS source, created_at AS "createdAt" FROM subscribers ORDER BY created_at DESC`,
    );
  } catch (error) {
    if (needsTable(error)) return [];
    throw error;
  }
}
