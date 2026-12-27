import { NextResponse } from "next/server";
import { getMigrations } from "better-auth/db/migration";
import { createLocalAccountIssuer } from "better-auth/db";
import { auth, OWNER_EMAIL } from "@/lib/auth";
import { pool } from "@/lib/db";
import { createGameTables, seedGames } from "@/lib/schema";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, missingSettings, setupCodeMatches } from "@/lib/setup";

/**
 * Creates the tables and the owner's account, or resets the owner's password.
 * The setup code lives in the hosting settings, so only someone with access to them can use this.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!setupCodeMatches(body?.code)) return NextResponse.json({ error: "That setup code is not right." }, { status: 401 });
  if (missingSettings().length) return NextResponse.json({ error: `Missing settings: ${missingSettings().join(", ")}.` }, { status: 503 });

  const password = body.password;
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    return NextResponse.json({ error: `Use a password of ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters.` }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    // Two setups at once would otherwise race to create the same tables and account.
    await client.query("SELECT pg_advisory_lock(hashtext('studio-setup'))");
    await (await getMigrations(auth.options)).runMigrations();
    await createGameTables(client);

    const { internalAdapter, password: hasher } = await auth.$context;
    const hash = await hasher.hash(password);
    const existing = await internalAdapter.findUserByEmail(OWNER_EMAIL, { includeAccounts: true });
    if (existing?.accounts.some((account) => account.providerId === "credential")) {
      await internalAdapter.updatePassword(existing.user.id, hash);
      await internalAdapter.deleteUserSessions(existing.user.id);
    } else {
      // Only on first setup, so a list the owner has emptied stays empty after a password reset.
      await seedGames(client);
      const user = existing?.user ?? (await internalAdapter.createUser({ email: OWNER_EMAIL, name: "Studio owner", emailVerified: true }, { method: "email-password" } as never));
      await internalAdapter.linkAccount({ userId: user.id, providerId: "credential", issuer: createLocalAccountIssuer("credential"), accountId: user.id, password: hash });
    }
    return NextResponse.json({ ok: true, email: OWNER_EMAIL });
  } catch (error) {
    console.error("Studio setup failed", error);
    return NextResponse.json({ error: "Setup could not finish. Check the database connection and try again." }, { status: 500 });
  } finally {
    // Closing the connection also releases the lock.
    client.release(true);
  }
}
