"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emailSchema } from "@/lib/email";

type Status = { type: "idle" | "saving" } | { type: "success" | "error"; message: string };

const saveError = "We couldn't save your email. Please try again in a moment.";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const saving = status.type === "saving";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setStatus({ type: "error", message: "Please enter a valid email address." });
      return;
    }

    setStatus({ type: "saving" });
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.data }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setStatus({ type: "error", message: body?.error ?? saveError });
        return;
      }
      setEmail("");
      setStatus({ type: "success", message: "You're on the list. Thanks for joining the order!" });
    } catch {
      setStatus({ type: "error", message: saveError });
    }
  }

  return (
    <>
      <form className="flex flex-col sm:flex-row gap-4" onSubmit={submit} noValidate>
        <Input
          type="email"
          name="email"
          autoComplete="email"
          aria-label="Email address"
          aria-invalid={status.type === "error"}
          aria-describedby="newsletter-status"
          placeholder="ENTER YOUR SIGIL (EMAIL)"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (!saving) setStatus({ type: "idle" });
          }}
          className="h-14 bg-black/60 border-white/20 font-sans text-lg rounded-sm focus-visible:ring-primary"
        />
        <Button type="submit" disabled={saving} className="h-14 px-8 bg-primary text-white font-bold text-lg rounded-sm uppercase hover:bg-primary/80 shrink-0 cinzel tracking-widest">
          {saving ? "Swearing..." : "Swear Oath"} <ArrowRight className="ml-2 w-5 h-5" />
        </Button>
      </form>
      <div id="newsletter-status" aria-live="polite" className="mt-4 min-h-6 font-sans font-bold">
        {status.type === "success" && <p className="text-green-400">{status.message}</p>}
        {status.type === "error" && <p className="text-red-400">{status.message}</p>}
      </div>
    </>
  );
}
