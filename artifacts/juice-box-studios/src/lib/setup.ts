import { createHash, timingSafeEqual } from "node:crypto";

export const MIN_CODE_LENGTH = 20;
export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 128;

/** Names of the settings the hosting account still needs before anyone can sign in. */
export function missingSettings() {
  return ["DATABASE_URL", "BETTER_AUTH_SECRET"].filter((name) => !process.env[name]);
}

/** Setup is off unless a long enough STUDIO_SETUP_CODE is set. */
export function setupEnabled() {
  return (process.env.STUDIO_SETUP_CODE?.trim().length ?? 0) >= MIN_CODE_LENGTH;
}

export function setupCodeMatches(value: unknown) {
  if (!setupEnabled() || typeof value !== "string") return false;
  const digest = (text: string) => createHash("sha256").update(text.trim()).digest();
  return timingSafeEqual(digest(value), digest(process.env.STUDIO_SETUP_CODE!));
}
