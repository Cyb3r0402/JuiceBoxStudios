"use client";

import { useState } from "react";
import GamePicture from "@/components/game-picture";
import { ages } from "@/lib/ember";

const last = ages.length - 1;
const start = 3; // Medieval, so there is something to see in both directions.

/** One town from one spot in every age. All pictures stay mounted, so dragging never waits for one to load. */
export default function AgeSlider() {
  const [age, setAge] = useState(start);

  return (
    <div className="overflow-hidden rounded-[2rem] bg-ink text-white">
      <div className="relative aspect-square sm:aspect-[16/9] lg:aspect-[2/1]">
        {ages.map((item, index) => (
          <div key={item.name} aria-hidden={index !== age} className={`absolute inset-0 transition-opacity duration-300 ${index <= age ? "opacity-100" : "opacity-0"}`}>
            <GamePicture name={`age-${index}`} alt={`The town in the ${item.name}`} sizes="(min-width: 1280px) 1216px, (min-width: 640px) 100vw, 178vw" className="size-full object-cover" />
          </div>
        ))}
      </div>

      <div className="p-6 sm:px-10 sm:py-8">
        <p className="font-title text-2xl sm:text-4xl">{ages[age].name}</p>
        <p className="mt-2 min-h-14 text-lg text-white/85 sm:min-h-7">{ages[age].text}</p>
        <input
          type="range"
          min={0}
          max={last}
          step={1}
          value={age}
          onChange={(event) => setAge(Number(event.target.value))}
          aria-label="Age of the town"
          aria-valuetext={ages[age].name}
          className="age-range mt-3 w-full"
        />
        <div aria-hidden="true" className="mt-1 flex justify-between text-sm font-semibold text-white/85">
          <span>Campfire</span>
          <span>Orbit</span>
        </div>
      </div>
    </div>
  );
}
