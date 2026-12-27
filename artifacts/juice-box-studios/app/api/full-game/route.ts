import { NextResponse } from "next/server";
import { isOwner } from "@/lib/auth";
import { fullGameDownloadLink, fullGameUploadLink, getFullGame, missingStorageSettings } from "@/lib/full-game";

const headers = { "Cache-Control": "private, no-store" };

/** Sends the owner to a short-lived download link for the full game. */
export async function GET() {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers });
  if (missingStorageSettings().length || !(await getFullGame())) {
    return NextResponse.json({ error: "The full game has not been uploaded yet." }, { status: 404, headers });
  }
  return NextResponse.redirect(await fullGameDownloadLink(), { status: 302, headers });
}

/** Gives the owner's browser a short-lived link to upload the full game straight to private storage. */
export async function POST() {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers });
  if (missingStorageSettings().length) return NextResponse.json({ error: "Cloudflare storage is not set up yet." }, { status: 503, headers });
  return NextResponse.json({ url: await fullGameUploadLink() }, { headers });
}
