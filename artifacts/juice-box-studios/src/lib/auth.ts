import { betterAuth } from "better-auth";
import { headers } from "next/headers";
import { pool } from "@/lib/db";

export const OWNER_EMAIL = "kalebmay18@gmail.com";

const https = (host?: string) => (host ? [`https://${host}`] : []);

export const auth = betterAuth({
  database: pool,
  baseURL: process.env.BETTER_AUTH_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : process.env.V0_RUNTIME_URL),
  // Nobody can register. The only account is created by /api/setup, which needs the setup code.
  emailAndPassword: { enabled: true, disableSignUp: true },
  // Separate table names, so accounts made while sign-up was open have no access.
  user: { modelName: "studio_user" },
  session: { modelName: "studio_session" },
  account: { modelName: "studio_account" },
  verification: { modelName: "studio_verification" },
  // Kept in the database because serverless instances do not share memory.
  rateLimit: {
    storage: "database",
    modelName: "studio_rate_limit",
    customRules: { "/sign-in/email": { window: 60, max: 5 } },
  },
  trustedOrigins: [
    ...(process.env.NODE_ENV === "development" ? ["http://localhost:3000", ...["V0_RUNTIME_URL", "V0_DEV_APP_URL", "V0_BUILD_URL", "V0_SANDBOX_URL"].map((key) => process.env[key]).filter(Boolean) as string[]] : []),
    ...(process.env.NODE_ENV === "production" ? [...https(process.env.VERCEL_URL), ...https(process.env.VERCEL_BRANCH_URL), ...https(process.env.VERCEL_PROJECT_PRODUCTION_URL)] : []),
  ],
  ...(process.env.NODE_ENV === "development" ? { advanced: { defaultCookieAttributes: { sameSite: "none" as const, secure: true } } } : {}),
});

/** True only when the request carries the studio owner's session. Check this on the server for every change. */
export async function isOwner() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.email.toLowerCase() === OWNER_EMAIL;
}
