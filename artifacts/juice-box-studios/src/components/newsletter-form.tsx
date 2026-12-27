"use client";

import { useState, type FormEvent } from "react";
import { track } from "@vercel/analytics";
import { emailSchema } from "@/lib/email";

type Status = { type: "idle" | "saving" } | { type: "success" | "error"; message: string };

const saveError = "We couldn't save your email. Please try again in a moment.";

/** Which ad or link brought this visitor: the link's utm tags, or else the site they came from. */
function visitSource() {
  const params = new URLSearchParams(window.location.search);
  const tags = ["utm_source", "utm_campaign", "utm_content"].map((name) => params.get(name)).filter(Boolean);
  if (tags.length) return tags.join("/");
  try {
    const { host } = new URL(document.referrer);
    return host === window.location.host ? "" : host;
  } catch {
    return "";
  }
}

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
        body: JSON.stringify({ email: parsed.data, source: visitSource() }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setStatus({ type: "error", message: body?.error ?? saveError });
        return;
      }
      track("Email signup");
      setEmail("");
      setStatus({ type: "success", message: "You're on the list. We'll write when there is something to play." });
    } catch {
      setStatus({ type: "error", message: saveError });
    }
  }

  return (
    <>
      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={submit} noValidate>
        <input
          type="email"
          name="email"
          autoComplete="email"
          aria-label="Email address"
          aria-invalid={status.type === "error"}
          aria-describedby="newsletter-status"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (!saving) setStatus({ type: "idle" });
          }}
          className="min-h-14 min-w-0 flex-1 rounded-full bg-white px-6 text-lg text-ink placeholder:text-ink/60"
        />
        <button type="submit" disabled={saving} className="min-h-14 rounded-full bg-ember px-8 text-lg font-bold text-ink transition-transform hover:scale-[1.03] disabled:opacity-70">
          {saving ? "Saving..." : "Sign me up"}
        </button>
      </form>
      <div id="newsletter-status" aria-live="polite" className="mt-4 min-h-6 font-bold">
        {status.type === "success" && <p className="text-[#8ff0b4]">{status.message}</p>}
        {status.type === "error" && <p className="text-[#ffb3a1]">{status.message}</p>}
      </div>
    </>
  );
}
