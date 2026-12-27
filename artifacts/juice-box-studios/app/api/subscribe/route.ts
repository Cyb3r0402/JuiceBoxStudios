import { NextResponse } from "next/server";
import { emailSchema } from "@/lib/email";
import { addSubscriber, cleanSource } from "@/lib/subscribers";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = emailSchema.safeParse(body?.email);
  if (!email.success) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  try {
    await addSubscriber(email.data, cleanSource(body?.source));
  } catch (error) {
    console.error("Could not save subscriber", error);
    return NextResponse.json(
      { error: "We couldn't save your email. Please try again in a moment." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
