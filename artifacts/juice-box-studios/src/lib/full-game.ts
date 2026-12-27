import { BlobNotFoundError, head, issueSignedToken, presignUrl } from "@vercel/blob";

export const FULL_GAME_PATH = "full-game/planets-full-windows.zip";

/** Vercel's free plan stores 1 GB and blocks the whole store for 30 days past that. */
export const MAX_FULL_GAME_BYTES = 900 * 1000 * 1000;

const LINK_MINUTES = 5;

/** True once a private Blob store is connected to the Vercel project. */
export function fullGameStorageReady() {
  return Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
}

export async function getFullGame() {
  try {
    const { size, uploadedAt } = await head(FULL_GAME_PATH);
    return { bytes: size, updatedAt: uploadedAt.toISOString() };
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

/** A link to the full game that stops working after a few minutes. Only call this for the owner. */
export async function fullGameLink() {
  const validUntil = Date.now() + LINK_MINUTES * 60 * 1000;
  const token = await issueSignedToken({ pathname: FULL_GAME_PATH, operations: ["get"], validUntil });
  const { presignedUrl } = await presignUrl(token, { operation: "get", pathname: FULL_GAME_PATH, access: "private", validUntil, useCache: false });
  return presignedUrl;
}
