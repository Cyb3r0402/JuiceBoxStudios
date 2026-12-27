import { query } from "@/lib/db";

const UNDEFINED_TABLE = "42P01";

const insertSubscriber = (email: string) =>
  query("INSERT INTO subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING", [email]);

/** Stores an email once. Signing up again with the same address is not an error. */
export async function addSubscriber(email: string) {
  try {
    await insertSubscriber(email);
  } catch (error) {
    if ((error as { code?: string }).code !== UNDEFINED_TABLE) throw error;
    // The project has no migrations, so the first signup creates the table.
    // The lock keeps simultaneous first signups from racing to create it.
    await query(`
      DO $$ BEGIN
        PERFORM pg_advisory_xact_lock(hashtext('create_subscribers'));
        CREATE TABLE IF NOT EXISTS subscribers (
          email text PRIMARY KEY,
          created_at timestamptz NOT NULL DEFAULT now()
        );
      END $$;
    `);
    await insertSubscriber(email);
  }
}
