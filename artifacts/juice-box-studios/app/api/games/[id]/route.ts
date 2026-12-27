import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isOwner } from "@/lib/auth";
import { query } from "@/lib/db";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await query("DELETE FROM games WHERE id = $1", [(await params).id]);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
