import { query } from "@/lib/db";
import { imageType } from "@/lib/media";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [file] = await query<{ data: string }>("SELECT data FROM media_files WHERE id::text = $1", [(await params).id]);
  const bytes = file && Buffer.from(file.data.replace(/^data:[^,]*,/, ""), "base64");
  const type = bytes && imageType(bytes);
  if (!bytes || !type) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: { "Content-Type": type, "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
