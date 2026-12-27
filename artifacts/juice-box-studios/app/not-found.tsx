import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found | Juice Box Studios" };

export default function NotFound() {
  return (
    <main className="font-body flex min-h-screen flex-col items-center justify-center gap-5 bg-ink px-6 text-center text-white">
      <h1 className="font-title text-5xl sm:text-7xl">Lost in space</h1>
      <p className="max-w-md text-lg text-white/85">There is no page at this address. It may have moved, or the link may have a typo.</p>
      <a href="/" className="inline-flex min-h-12 items-center rounded-full bg-sun px-7 text-lg font-bold text-ink">Back to the beach</a>
    </main>
  );
}
