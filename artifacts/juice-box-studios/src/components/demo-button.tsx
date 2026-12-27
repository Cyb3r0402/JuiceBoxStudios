"use client";

import { track } from "@vercel/analytics";
import type { Demo } from "@/lib/demo";
import { fileDetails } from "@/lib/file-details";

const button = "inline-flex min-h-14 items-center justify-center rounded-full bg-ember px-6 text-center text-lg sm:px-8 font-bold text-ink transition-transform hover:scale-[1.03] active:scale-[0.98]";

/** Downloads the demo once there is one. Until then it leads to the email signup. */
export default function DemoButton({ demo }: { demo: Demo | null }) {
  if (!demo) return <a href="#news" className={button}>Tell me when the demo is out</a>;
  const details = fileDetails(demo.bytes, demo.updatedAt);
  return (
    <span className="inline-flex flex-col items-center gap-2">
      <a href={demo.url} onClick={() => track("Demo download")} className={button}>Download the free demo</a>
      <span className="text-sm font-semibold">Windows PC{details && `, ${details}`}</span>
    </span>
  );
}
