"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";

const input = "h-12 rounded-xl border border-input bg-background px-4 text-base font-normal";

export default function SetupForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password !== form.get("confirm")) return setError("The two passwords do not match.");
    setBusy(true);
    try {
      const response = await fetch("/api/setup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: form.get("code"), password }) });
      const data = await response.json();
      if (!response.ok) return setError(data.error);
      const result = await signIn.email({ email: data.email, password });
      router.push(result.error ? "/sign-in" : "/admin");
      router.refresh();
    } catch {
      setError("Setup could not finish. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">Create the owner&apos;s password, or replace a forgotten one. The setup code is the STUDIO_SETUP_CODE value from the hosting settings.</p>
      <label className="flex flex-col gap-2 text-sm font-bold">Setup code<input name="code" type="password" required autoComplete="off" className={input} /></label>
      <label className="flex flex-col gap-2 text-sm font-bold">New password<input name="password" type="password" minLength={12} maxLength={128} required autoComplete="new-password" className={input} /></label>
      <label className="flex flex-col gap-2 text-sm font-bold">New password again<input name="confirm" type="password" required autoComplete="new-password" className={input} /></label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <button disabled={busy} className="min-h-12 rounded-full bg-primary text-lg font-bold text-primary-foreground disabled:opacity-60">{busy ? "Setting up..." : "Save password"}</button>
    </form>
  );
}
