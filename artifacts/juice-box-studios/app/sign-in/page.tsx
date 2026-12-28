"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const form = new FormData(event.currentTarget);
    const result = await signIn.email({ email: String(form.get("email")), password: String(form.get("password")) });
    if (result.error) setError(result.error.status === 429 ? "Too many tries. Wait a minute and try again." : result.error.status >= 500 ? "Sign-in is not working. If this is a new site, finish setup first." : "Unable to sign in with those credentials."); else { router.push("/admin"); router.refresh(); }
  }
  return <main className="studio flex min-h-screen items-center justify-center bg-background px-6 text-foreground"><form onSubmit={submit} className="flex w-full max-w-md flex-col gap-5 rounded-[2rem] bg-card p-6 sm:p-8"><div><p className="font-bold text-sun">Juice Box Studios</p><h1 className="font-title mt-2 text-2xl">Studio sign in</h1><p className="mt-2 text-muted-foreground">For the studio owner. Sign in to change the games on the site.</p></div><label className="flex flex-col gap-2 text-sm font-bold">Email<input name="email" type="email" required className="h-12 rounded-xl border border-input bg-background px-4 text-base font-normal" /></label><label className="flex flex-col gap-2 text-sm font-bold">Password<input name="password" type="password" required className="h-12 rounded-xl border border-input bg-background px-4 text-base font-normal" /></label>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<button className="min-h-12 rounded-full bg-primary text-lg font-bold text-primary-foreground">Sign in</button><a href="/setup" className="inline-flex min-h-11 items-center justify-center text-center text-muted-foreground underline underline-offset-4">First time here, or forgot your password?</a></form></main>;
}
