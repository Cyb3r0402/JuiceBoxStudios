"use client";

import { track } from "@vercel/analytics";
import type { Demo } from "@/lib/demo";
import { fileDetails } from "@/lib/file-details";

const button = "inline-flex min-h-14 items-center justify-center rounded-full bg-ember px-5 text-center max-[359px]:text-base text-lg font-bold text-ink transition-transform hover:scale-[1.03] active:scale-[0.98] sm:px-8";

/** One download for each system with a published demo. Until there is one, it leads to the email signup. */
export default function DemoButtons({ demos, details = false }: { demos: Demo[]; details?: boolean }) {
  if (!demos.length) return <a href="#news" className={button}>Tell me when the demo is out</a>;
  const only = demos.length === 1;
  return (
    <div>
      {!only && <p className="mb-3 text-lg font-bold">Download the free demo</p>}
      <ul className={`flex flex-wrap gap-3 ${details ? "" : "justify-center"}`}>
        {demos.map((demo) => (
          <li key={demo.platform}>
            <a href={demo.url} onClick={() => track("Demo download", { system: demo.platform })} aria-label={`Download the free demo for ${demo.platform}`} className={button}>
              {only ? `Free demo for ${demo.platform}` : demo.platform}
            </a>
            {details && <p className="mt-2 max-w-56 text-sm">{[demo.kind, fileDetails(demo.bytes, demo.updatedAt)].filter(Boolean).join(", ")}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
