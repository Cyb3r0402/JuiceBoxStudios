import { AwsClient } from "aws4fetch";

const FULL_GAME_KEY = "full-game/ember-to-orbit-full-windows.zip";

/** The most Cloudflare R2 accepts in one upload. */
export const MAX_FULL_GAME_BYTES = 5 * 1024 ** 3;

const DOWNLOAD_LINK_SECONDS = 5 * 60;
const UPLOAD_LINK_SECONDS = 60 * 60;

/** Names of the Cloudflare R2 settings the hosting account still needs. */
export function missingStorageSettings() {
  return ["R2_ACCOUNT_ID", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"].filter((name) => !process.env[name]?.trim());
}

function storage() {
  const setting = (name: string) => process.env[name]!.trim();
  return {
    client: new AwsClient({ accessKeyId: setting("R2_ACCESS_KEY_ID"), secretAccessKey: setting("R2_SECRET_ACCESS_KEY"), service: "s3", region: "auto" }),
    url: `https://${setting("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com/${setting("R2_BUCKET")}/${FULL_GAME_KEY}`,
  };
}

/** Size and date of the uploaded full game, or null when there is none yet. */
export async function getFullGame() {
  const { client, url } = storage();
  const response = await client.fetch(url, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Cloudflare R2 answered ${response.status}`);
  return { bytes: Number(response.headers.get("content-length") ?? 0), updatedAt: response.headers.get("last-modified") ?? "" };
}

/** A download link that stops working after a few minutes. Only call this for the owner. */
export async function fullGameDownloadLink() {
  const { client, url } = storage();
  const link = new URL(url);
  link.searchParams.set("X-Amz-Expires", String(DOWNLOAD_LINK_SECONDS));
  return (await client.sign(link.toString(), { aws: { signQuery: true } })).url;
}

/** A link the browser can upload one .zip to, replacing the current full game. Only call this for the owner. */
export async function fullGameUploadLink() {
  const { client, url } = storage();
  const link = new URL(url);
  link.searchParams.set("X-Amz-Expires", String(UPLOAD_LINK_SECONDS));
  const signed = await client.sign(link.toString(), { method: "PUT", headers: { "Content-Type": "application/zip" }, aws: { signQuery: true, allHeaders: true } });
  return signed.url;
}
