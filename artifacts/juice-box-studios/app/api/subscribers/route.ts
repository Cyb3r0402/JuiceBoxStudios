import { NextResponse } from "next/server";
import { isOwner } from "@/lib/auth";
import { listSubscribers } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

// A leading quote stops spreadsheets from reading an address such as "+me@example.com" as a formula.
const cell = (value: string) => `"${(/^[=+\-@]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;

/** The email list as a spreadsheet file, for the owner only. */
export async function GET() {
  if (!(await isOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = (await listSubscribers()).map((row) => [row.email, row.source, new Date(row.createdAt).toISOString()].map(cell).join(","));
  return new Response(["email,came from,signed up", ...rows].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="juice-box-studios-emails.csv"',
      "Cache-Control": "no-store",
    },
  });
}
