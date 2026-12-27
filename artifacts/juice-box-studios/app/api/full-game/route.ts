import { NextResponse } from "next/server";
import { issueSignedToken } from "@vercel/blob";
import { handleUploadPresigned } from "@vercel/blob/client";
import { isOwner } from "@/lib/auth";
import { FULL_GAME_PATH, fullGameLink, fullGameStorageReady, getFullGame, MAX_FULL_GAME_BYTES } from "@/lib/full-game";

const noStore = { "Cache-Control": "private, no-store" };

/** Sends the owner to a short-lived download link for the full game. */
export async function GET() {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: noStore });
  if (!fullGameStorageReady() || !(await getFullGame())) {
    return NextResponse.json({ error: "The full game has not been uploaded yet." }, { status: 404, headers: noStore });
  }
  return NextResponse.redirect(await fullGameLink(), { status: 302, headers: noStore });
}

/** Lets the owner's browser upload the full game straight to private storage. */
export async function POST(request: Request) {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (body?.type !== "blob.generate-presigned-url") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  try {
    const result = await handleUploadPresigned({
      body,
      request,
      // Only used to check upload callbacks, which this route never asks for and rejects above. The helper insists on a value.
      webhookPublicKey: process.env.BLOB_WEBHOOK_PUBLIC_KEY ?? "unused",
      getSignedToken: async (pathname) => {
        if (pathname !== FULL_GAME_PATH) throw new Error("Unexpected file path");
        const limits = { allowedContentTypes: ["application/zip"], maximumSizeInBytes: MAX_FULL_GAME_BYTES, validUntil: Date.now() + 60 * 60 * 1000 };
        const token = await issueSignedToken({ pathname, operations: ["put"], ...limits });
        return { token, urlOptions: { ...limits, allowOverwrite: true, addRandomSuffix: false } };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Could not start the full game upload", error);
    return NextResponse.json({ error: "Could not start the upload." }, { status: 500 });
  }
}
