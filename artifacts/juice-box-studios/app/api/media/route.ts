import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { isOwner } from "@/lib/auth";
import { query } from "@/lib/db";
import { imageType, MAX_IMAGE_BYTES } from "@/lib/media";

/** Stores one uploaded image. The request body is the file itself. */
export async function POST(request: Request) {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES) return NextResponse.json({ error: "Images can be up to 4 MB." }, { status: 413 });
  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length > MAX_IMAGE_BYTES) return NextResponse.json({ error: "Images can be up to 4 MB." }, { status: 413 });
  const type = imageType(bytes);
  if (!type) return NextResponse.json({ error: "Use a PNG, JPEG, WebP or GIF image." }, { status: 400 });
  const id = randomUUID();
  await query("INSERT INTO media_files (id, filename, mime_type, data) VALUES ($1,$2,$3,$4)", [id, id, type, bytes.toString("base64")]);
  return NextResponse.json({ src: `/api/media/${id}` });
}

/** Deletes uploaded images that no game uses. */
export async function DELETE() {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const removed = await query(
    "DELETE FROM media_files m WHERE NOT EXISTS (SELECT 1 FROM games g WHERE g.image IN ('/api/media/' || m.id, m.id::text, m.data)) RETURNING m.id",
  );
  return NextResponse.json({ ok: true, removed: removed.length });
}
