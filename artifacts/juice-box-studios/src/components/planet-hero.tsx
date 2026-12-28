"use client";

import { useState, type ReactNode } from "react";
import { track } from "@vercel/analytics";
import GamePicture from "@/components/game-picture";
import { planets } from "@/lib/ember";

/** The first screen. Picking a planet changes the picture behind the title. */
export default function PlanetHero({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState(0);
  // A planet's large picture only loads once somebody picks it.
  const [seen, setSeen] = useState([0]);
  const planet = planets[current];

  function pick(index: number) {
    if (seen.length === 1 && index !== current) track("Picked a planet");
    setSeen((before) => (before.includes(index) ? before : [...before, index]));
    setCurrent(index);
  }

  return (
    <section className="relative isolate flex min-h-[max(100svh,44rem)] flex-col justify-end overflow-hidden bg-ink text-white">
      {seen.map((index) => (
        <div key={planets[index].slug} aria-hidden={index !== current} className={`absolute inset-0 -z-20 transition-opacity duration-700 ${index === current ? "opacity-100" : "opacity-0"}`}>
          <GamePicture name={planets[index].slug} alt={planets[index].alt} eager sizes="max(100vw, 178svh)" className="hero-drift size-full object-cover max-sm:object-[62%]" />
        </div>
      ))}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/30 via-40% to-transparent to-70%" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink/50 to-transparent to-60%" />

      <div className="mx-auto w-full max-w-7xl px-5 pb-6 pt-32 sm:px-8 sm:pb-10">
        {children}

        <div className="mt-10 border-t border-white/25 pt-5 sm:mt-14 lg:flex lg:items-end lg:justify-between lg:gap-10">
          <p aria-live="polite" className="min-h-24 max-w-sm">
            <span className="font-title block text-xl">{planet.name}</span>
            <span className="mt-1 block text-white/85">{planet.text}</span>
            <span className="mt-1 block text-sm font-semibold text-sun">{current === 0 ? "In the free demo" : "In the full game"}</span>
          </p>
          <div role="group" aria-label="Choose a planet" className="-mx-5 mt-4 flex gap-3 overflow-x-auto px-5 py-2 sm:mx-0 sm:px-1 lg:mt-0">
            {planets.map((item, index) => (
              <button key={item.slug} type="button" aria-pressed={index === current} onClick={() => pick(index)} className="group w-24 shrink-0 text-left text-sm font-semibold sm:w-28">
                <span className={`block overflow-hidden rounded-xl ring-2 transition ${index === current ? "ring-white" : "ring-white/0 group-hover:ring-white/60"}`}>
                  <img src={`/images/ember/${item.slug}-thumb.webp`} alt="" width={224} height={140} className="aspect-[8/5] w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                </span>
                <span className={`mt-2 block ${index === current ? "" : "text-white/80"}`}>{item.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
